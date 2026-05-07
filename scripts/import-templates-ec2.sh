#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SSH_KEY="${SSH_KEY:-$HOME/aws/xuechengwu-ohio.pem}"
SSH_USER="${SSH_USER:-ubuntu}"
TARGET_HOST="${TARGET_HOST:-3.137.155.114}"
REMOTE_DIR="${REMOTE_DIR:-/home/${SSH_USER}/cloz-design}"
REMOTE_IMPORT_ROOT="${REMOTE_IMPORT_ROOT:-/tmp/cloz-template-import}"
ARCHIVE_PATH="${ARCHIVE_PATH:-$ROOT_DIR/.deploy/template-import.tar.gz}"
TEMPLATE_IMPORT_SOURCE_DIR="${TEMPLATE_IMPORT_SOURCE_DIR:-$HOME/3D模型}"

if [[ ! -f "$SSH_KEY" ]]; then
  echo "SSH key not found: $SSH_KEY" >&2
  exit 1
fi

for cmd in python3 scp ssh tar; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd" >&2
    exit 1
  fi
done

mkdir -p "$ROOT_DIR/.deploy"

echo "==> Preparing local template manifest"
(cd "$ROOT_DIR/apps/api" && TEMPLATE_IMPORT_SOURCE_DIR="$TEMPLATE_IMPORT_SOURCE_DIR" node --import tsx scripts/import-3d-templates.ts --dry-run)

echo "==> Building import archive"
ROOT_DIR="$ROOT_DIR" ARCHIVE_PATH="$ARCHIVE_PATH" python3 - <<'PY'
import json, os, tarfile
from pathlib import Path

root = Path(os.environ["ROOT_DIR"])
archive_path = Path(os.environ["ARCHIVE_PATH"])
manifest_path = root / "apps/api/imported-templates.manifest.json"
manifest = json.loads(manifest_path.read_text("utf-8"))
models_root = Path(os.environ["TEMPLATE_IMPORT_SOURCE_DIR"]).expanduser()

with tarfile.open(archive_path, "w:gz") as tar:
    tar.add(manifest_path, arcname="imported-templates.manifest.json")
    for item in manifest:
        folder = models_root / item["folderName"]
        for name in ["preview.png", "model.glb", "pattern.svg", "project.zprj", "SEO.txt"]:
            file_path = folder / name
            if file_path.exists():
                tar.add(file_path, arcname=f"{item['folderName']}/{name}")

print(archive_path)
print(f"{archive_path.stat().st_size / 1024 / 1024:.2f} MB")
PY

echo "==> Validating remote import helper"
(cd "$ROOT_DIR" && python3 -m py_compile scripts/import_templates_via_remote_api.py)

echo "==> Uploading archive and import helper"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
  "$ARCHIVE_PATH" \
  "$ROOT_DIR/scripts/import_templates_via_remote_api.py" \
  "${SSH_USER}@${TARGET_HOST}:${REMOTE_DIR}/"

echo "==> Running import on EC2"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "
  set -euo pipefail
  cd '${REMOTE_DIR}'
  rm -rf '${REMOTE_IMPORT_ROOT}'
  mkdir -p '${REMOTE_IMPORT_ROOT}'
  tar -xzf '$(basename "$ARCHIVE_PATH")' -C '${REMOTE_IMPORT_ROOT}'
  IMPORT_ROOT='${REMOTE_IMPORT_ROOT}' python3 import_templates_via_remote_api.py
"

echo "==> Cleaning remote import artifacts"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "
  rm -rf '${REMOTE_IMPORT_ROOT}' '${REMOTE_DIR}/$(basename "$ARCHIVE_PATH")' '${REMOTE_DIR}/import_templates_via_remote_api.py'
"

echo "==> Import complete"
