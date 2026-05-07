#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/.deploy/material-import"
ARCHIVE_PATH="${ARCHIVE_PATH:-$ROOT_DIR/.deploy/material-import.tar.gz}"
SSH_KEY="${SSH_KEY:-$HOME/aws/xuechengwu-ohio.pem}"
SSH_USER="${SSH_USER:-ubuntu}"
TARGET_HOST="${TARGET_HOST:-3.137.155.114}"
REMOTE_DIR="${REMOTE_DIR:-/home/${SSH_USER}/cloz-design}"
REMOTE_IMPORT_ROOT="${REMOTE_IMPORT_ROOT:-/tmp/cloz-material-import}"
LOCAL_MONGODB_URI="${LOCAL_MONGODB_URI:-mongodb://admin:password123@127.0.0.1:27017/cloz_design?authSource=admin}"

if [[ ! -f "$SSH_KEY" ]]; then
  echo "SSH key not found: $SSH_KEY" >&2
  exit 1
fi

for cmd in node python3 scp ssh tar; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd" >&2
    exit 1
  fi
done

rm -rf "$DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR/assets"

echo "==> Exporting local materials and referenced upload assets"
ROOT_DIR="$ROOT_DIR" DEPLOY_DIR="$DEPLOY_DIR" LOCAL_MONGODB_URI="$LOCAL_MONGODB_URI" node <<'NODE'
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const root = process.env.ROOT_DIR;
const deployDir = process.env.DEPLOY_DIR;
const localMongoUri = process.env.LOCAL_MONGODB_URI;

const isLocalUpload = (value) => typeof value === 'string' && value.startsWith('/uploads/');

const collectRefs = (value, refs = new Set()) => {
  if (!value) return refs;
  if (typeof value === 'string') {
    if (isLocalUpload(value)) refs.add(value);
    return refs;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectRefs(item, refs));
    return refs;
  }
  if (typeof value === 'object') {
    Object.values(value).forEach((item) => collectRefs(item, refs));
  }
  return refs;
};

(async () => {
  await mongoose.connect(localMongoUri, { serverSelectionTimeoutMS: 5000 });
  const materials = await mongoose.connection.db
    .collection('materials')
    .find({}, { projection: { _id: 0, __v: 0, createdAt: 0, updatedAt: 0 } })
    .sort({ sortOrder: 1 })
    .toArray();

  const refs = collectRefs(materials);
  const assetMap = {};

  for (const ref of refs) {
    const relative = ref.replace(/^\/+/, '');
    if (relative.includes('..')) {
      throw new Error(`Unsafe upload path: ${ref}`);
    }

    const sourcePath = path.join(root, 'apps/api', relative);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Referenced upload asset not found: ${sourcePath}`);
    }

    const targetRelative = path.join('assets', relative);
    const targetPath = path.join(deployDir, targetRelative);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.copyFileSync(sourcePath, targetPath);
    assetMap[ref] = targetRelative;
  }

  fs.writeFileSync(path.join(deployDir, 'materials.json'), JSON.stringify(materials, null, 2));
  fs.writeFileSync(path.join(deployDir, 'asset-map.json'), JSON.stringify(assetMap, null, 2));
  console.log(`materials=${materials.length}`);
  console.log(`uploadAssets=${Object.keys(assetMap).length}`);
  await mongoose.disconnect();
})().catch(async (error) => {
  console.error(error);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
NODE

echo "==> Building material import archive"
mkdir -p "$(dirname "$ARCHIVE_PATH")"
tar -czf "$ARCHIVE_PATH" -C "$DEPLOY_DIR" .
python3 -m py_compile "$ROOT_DIR/scripts/sync_materials_via_remote_api.py"

echo "==> Uploading material import bundle"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "mkdir -p '$REMOTE_DIR'"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
  "$ARCHIVE_PATH" \
  "$ROOT_DIR/scripts/sync_materials_via_remote_api.py" \
  "${SSH_USER}@${TARGET_HOST}:$REMOTE_DIR/"

echo "==> Uploading material assets to S3 and replacing remote data"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "
  set -euo pipefail
  cd '$REMOTE_DIR'
  rm -rf '$REMOTE_IMPORT_ROOT'
  mkdir -p '$REMOTE_IMPORT_ROOT'
  tar -xzf '$(basename "$ARCHIVE_PATH")' -C '$REMOTE_IMPORT_ROOT'
  IMPORT_ROOT='$REMOTE_IMPORT_ROOT' python3 sync_materials_via_remote_api.py

  ts=\$(date +%Y%m%d%H%M%S)
  docker exec cloz-mongodb mongosh 'mongodb://admin:password123@localhost:27017/cloz_design?authSource=admin' --quiet --eval 'print(JSON.stringify(db.materials.find({}).toArray(), null, 2))' > '$REMOTE_DIR/materials.backup.'\"\$ts\"'.json'
  docker cp '$REMOTE_IMPORT_ROOT/materials.synced.json' cloz-mongodb:/tmp/materials.synced.json
  docker exec cloz-mongodb mongosh 'mongodb://admin:password123@localhost:27017/cloz_design?authSource=admin' --quiet --eval 'const fs=require(\"fs\"); const docs=JSON.parse(fs.readFileSync(\"/tmp/materials.synced.json\", \"utf8\")); db.materials.deleteMany({}); if (docs.length) db.materials.insertMany(docs); db.materials.createIndex({type:1}); db.materials.createIndex({isPro:1}); db.materials.createIndex({isActive:1}); db.materials.createIndex({tags:1}); printjson({inserted: db.materials.countDocuments({}), backup: \"materials.backup.'\"\$ts\"'.json\"});'
"

echo "==> Cleaning remote material import artifacts"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "
  rm -rf '$REMOTE_IMPORT_ROOT' '$REMOTE_DIR/$(basename "$ARCHIVE_PATH")' '$REMOTE_DIR/sync_materials_via_remote_api.py'
"

echo "==> Material sync complete"
