#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import time
import http.client
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


API_BASE = os.environ.get("API_BASE", "http://127.0.0.1:5001/api").rstrip("/")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@cloz.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Admin123!")
IMPORT_ROOT = Path(os.environ.get("IMPORT_ROOT", "/tmp/cloz-template-import"))
MANIFEST_PATH = Path(os.environ.get("MANIFEST_PATH", IMPORT_ROOT / "imported-templates.manifest.json"))
UPLOAD_RETRIES = int(os.environ.get("UPLOAD_RETRIES", "6"))
UPLOAD_RETRY_DELAY = float(os.environ.get("UPLOAD_RETRY_DELAY", "20"))
REQUEST_RETRIES = int(os.environ.get("REQUEST_RETRIES", "8"))
REQUEST_RETRY_DELAY = float(os.environ.get("REQUEST_RETRY_DELAY", "75"))
REQUEST_DELAY = float(os.environ.get("REQUEST_DELAY", "0"))


def request_json(method: str, path: str, token: str | None = None, payload: dict | None = None):
    url = f"{API_BASE}{path}"
    data = None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
    for attempt in range(1, REQUEST_RETRIES + 1):
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                if REQUEST_DELAY:
                    time.sleep(REQUEST_DELAY)
                return result
        except urllib.error.HTTPError as error:
            if error.code != 429 or attempt == REQUEST_RETRIES:
                raise
            wait_seconds = REQUEST_RETRY_DELAY * attempt
            print(f"retry request {method} {path} after {wait_seconds:.0f}s: HTTP 429", file=sys.stderr)
            time.sleep(wait_seconds)
        except (urllib.error.URLError, ConnectionResetError, TimeoutError, http.client.HTTPException) as error:
            if attempt == REQUEST_RETRIES:
                raise
            wait_seconds = min(REQUEST_RETRY_DELAY * attempt, 30)
            print(f"retry request {method} {path} after {wait_seconds:.0f}s: {error}", file=sys.stderr)
            time.sleep(wait_seconds)

    raise RuntimeError(f"Request failed: {method} {path}")


def upload_file(token: str, file_path: Path, upload_name: str | None = None):
    field_value = f"file=@{file_path}"
    if upload_name:
        field_value += f";filename={upload_name}"
    cmd = [
        "curl",
        "-sS",
        "-X",
        "POST",
        f"{API_BASE}/upload/single",
        "-H",
        f"Authorization: Bearer {token}",
        "-F",
        field_value,
    ]
    last_output = ""
    for attempt in range(1, UPLOAD_RETRIES + 1):
        output = subprocess.check_output(cmd, text=True)
        last_output = output
        try:
            data = json.loads(output)
        except json.JSONDecodeError:
            data = {}

        if "url" in data:
            if REQUEST_DELAY:
                time.sleep(REQUEST_DELAY)
            return data

        error = str(data.get("error", "")) if isinstance(data, dict) else ""
        retryable = not output.strip() or "Too many requests" in error or "429" in output
        if not retryable or attempt == UPLOAD_RETRIES:
            break

        wait_seconds = UPLOAD_RETRY_DELAY * attempt
        print(f"retry upload {file_path} after {wait_seconds:.0f}s: {output.strip() or 'empty response'}", file=sys.stderr)
        time.sleep(wait_seconds)

    raise RuntimeError(f"Upload failed for {file_path}: {last_output}")


def get_token() -> str:
    response = request_json(
        "POST",
        "/auth/login",
        payload={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    return response["token"]


def load_manifest():
    return json.loads(MANIFEST_PATH.read_text("utf-8"))


def fetch_existing_templates(token: str):
    response = request_json(
        "GET",
        "/templates?limit=500&sortBy=sortOrder&order=asc",
        token=token,
    )
    return {item["slug"]: item for item in response.get("templates", [])}


def fetch_existing_categories():
    response = request_json("GET", "/categories")
    return {item["slug"]: item for item in response.get("categories", [])}


def ensure_category(token: str, category_payload: dict, categories: dict):
    existing = categories.get(category_payload["slug"])
    if existing:
        category_id = existing["_id"]
        request_json("PATCH", f"/categories/{category_id}", token=token, payload=category_payload)
        return
    created = request_json("POST", "/categories", token=token, payload=category_payload)
    category = created.get("category", {})
    if category.get("slug"):
        categories[category["slug"]] = category


def build_category_payload(item: dict):
    category = item["category"]
    return {
        "name": category["label"],
        "slug": category["slug"],
        "description": category["description"],
        "icon": "",
        "thumbnail": item["thumbnailUrl"],
        "seo": {
            "title": category["seoTitle"],
            "description": category["seoDescription"],
            "image": item["thumbnailUrl"],
            "keywords": category["keywords"],
        },
        "sortOrder": 0,
        "isActive": True,
    }


def build_template_payload(item: dict, uploaded: dict, sort_order: int):
    return {
        "name": item["templateName"],
        "slug": item["slug"],
        "description": item["description"],
        "category": item["category"]["slug"],
        "subcategory": "",
        "thumbnail": uploaded["preview"],
        "images": [uploaded["preview"]],
        "tags": list(dict.fromkeys([*item["seoKeywords"][:8], item["category"]["slug"]])),
        "isPro": False,
        "isNewTemplate": True,
        "isActive": True,
        "sortOrder": sort_order,
        "model3D": {"glb": uploaded["glb"], "obj": "", "mtl": "", "textures": []},
        "pattern2D": {"svg": uploaded["svg"], "width": item["patternWidth"], "height": item["patternHeight"], "pieces": []},
        "mdContent": uploaded["project"],
        "featureList": [
            f"Optimized for {item['category']['label'].lower()} online design workflows",
            "Includes downloadable GLB, SVG, and project source resources",
            "Supports product mockups, branding previews, and template-based customization",
        ],
        "specifications": [
            {"label": "3D Model Format", "value": "GLB"},
            {"label": "Canvas Format", "value": "SVG"},
            {"label": "Project Source", "value": "ZPRJ"},
            {"label": "Preview Format", "value": "PNG"},
            {"label": "Pattern Canvas Size", "value": f"{item['patternWidth']} x {item['patternHeight']}"},
        ],
        "seo": {
            "title": item["seoTitle"],
            "description": item["seoDescription"],
            "keywords": item["seoKeywords"],
        },
    }


def main():
    if not MANIFEST_PATH.exists():
        raise SystemExit(f"Manifest not found: {MANIFEST_PATH}")

    token = get_token()
    existing_templates = fetch_existing_templates(token)
    existing_categories = fetch_existing_categories()
    manifest = load_manifest()

    for sort_order, item in enumerate(manifest, start=1):
        folder = IMPORT_ROOT / item["folderName"]
        files = {
            "preview": folder / "preview.png",
            "glb": folder / "model.glb",
            "svg": folder / "pattern.svg",
            "project": folder / "project.zprj",
        }
        if not all(path.exists() for path in files.values()):
            print(f"skip {item['folderName']}: missing uploaded files", file=sys.stderr)
            continue

        ensure_category(token, build_category_payload(item), existing_categories)

        uploaded = {
            "preview": upload_file(token, files["preview"])["url"],
            "glb": upload_file(token, files["glb"])["url"],
            "svg": upload_file(token, files["svg"])["url"],
            "project": upload_file(token, files["project"], upload_name="project.md")["url"],
        }
        payload = build_template_payload(item, uploaded, sort_order)

        existing = existing_templates.get(item["slug"])
        if existing:
          result = request_json("PATCH", f"/templates/{existing['_id']}", token=token, payload=payload)
          existing_templates[item["slug"]] = result.get("template", existing)
          print(f"updated {item['slug']}")
        else:
          result = request_json("POST", "/templates", token=token, payload=payload)
          existing_templates[item["slug"]] = result.get("template", {})
          print(f"created {item['slug']}")


if __name__ == "__main__":
    main()
