#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import time
from pathlib import Path


API_BASE = os.environ.get("API_BASE", "http://127.0.0.1:5001/api").rstrip("/")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@cloz.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Admin123!")
IMPORT_ROOT = Path(os.environ.get("IMPORT_ROOT", "/tmp/cloz-material-import"))
UPLOAD_RETRIES = int(os.environ.get("UPLOAD_RETRIES", "8"))
UPLOAD_RETRY_DELAY = float(os.environ.get("UPLOAD_RETRY_DELAY", "10"))


def request_json(method: str, path: str, token: str | None = None, payload: dict | None = None):
    import urllib.request

    url = f"{API_BASE}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def get_token() -> str:
    response = request_json(
        "POST",
        "/auth/login",
        payload={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
    )
    return response["token"]


def upload_file(token: str, file_path: Path):
    cmd = [
        "curl",
        "-sS",
        "--max-time",
        "180",
        "-X",
        "POST",
        f"{API_BASE}/upload/single",
        "-H",
        f"Authorization: Bearer {token}",
        "-F",
        f"file=@{file_path}",
        "-F",
        "subDir=materials",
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
            return data["url"]

        error = str(data.get("error", "")) if isinstance(data, dict) else ""
        retryable = not output.strip() or "Too many requests" in error or "429" in output
        if not retryable or attempt == UPLOAD_RETRIES:
            break

        wait_seconds = UPLOAD_RETRY_DELAY * attempt
        print(f"retry upload {file_path} after {wait_seconds:.0f}s: {output.strip() or 'empty response'}", file=sys.stderr)
        time.sleep(wait_seconds)

    raise RuntimeError(f"Upload failed for {file_path}: {last_output}")


def replace_values(value, uploaded: dict[str, str]):
    if isinstance(value, str):
        return uploaded.get(value, value)
    if isinstance(value, list):
        return [replace_values(item, uploaded) for item in value]
    if isinstance(value, dict):
        return {key: replace_values(item, uploaded) for key, item in value.items()}
    return value


def main():
    materials_path = IMPORT_ROOT / "materials.json"
    asset_map_path = IMPORT_ROOT / "asset-map.json"
    if not materials_path.exists() or not asset_map_path.exists():
        raise SystemExit(f"Missing material import files in {IMPORT_ROOT}")

    materials = json.loads(materials_path.read_text("utf-8"))
    asset_map = json.loads(asset_map_path.read_text("utf-8"))
    token = get_token()
    uploaded: dict[str, str] = {}

    for original_url, relative_path in asset_map.items():
        file_path = IMPORT_ROOT / relative_path
        if not file_path.exists():
            raise RuntimeError(f"Missing asset file: {file_path}")
        uploaded[original_url] = upload_file(token, file_path)
        print(f"uploaded {original_url} -> {uploaded[original_url]}")

    synced = replace_values(materials, uploaded)
    output_path = IMPORT_ROOT / "materials.synced.json"
    output_path.write_text(json.dumps(synced, ensure_ascii=False, indent=2), "utf-8")
    print(f"materials={len(materials)}")
    print(f"uploadedAssets={len(uploaded)}")
    print(f"output={output_path}")


if __name__ == "__main__":
    main()
