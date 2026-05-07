#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/.deploy"

ENV_FILE="$DEPLOY_DIR/.env.ec2"
if [[ -f "$ENV_FILE" ]]; then
  while IFS='=' read -r key value; do
    [[ "$key" =~ ^[A-Z0-9_]+$ ]] || continue
    if [[ -z "${!key:-}" ]]; then
      export "$key=$value"
    fi
  done < "$ENV_FILE"
fi

SSH_KEY="${SSH_KEY:-$HOME/aws/xuechengwu-ohio.pem}"
SSH_USER="${SSH_USER:-ubuntu}"
TARGET_HOST="${1:-3.137.155.114}"
PUBLIC_DNS="${PUBLIC_DNS:-ec2-3-137-155-114.us-east-2.compute.amazonaws.com}"
JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 32)}"
REMOTE_DIR="${REMOTE_DIR:-/home/${SSH_USER}/cloz-design}"
AWS_REGION="${AWS_REGION:-us-east-2}"
AWS_S3_BUCKET="${AWS_S3_BUCKET:-}"
AWS_ACCESS_KEY_ID="${AWS_ACCESS_KEY_ID:-}"
AWS_SECRET_ACCESS_KEY="${AWS_SECRET_ACCESS_KEY:-}"
AWS_SESSION_TOKEN="${AWS_SESSION_TOKEN:-}"
AWS_S3_ENDPOINT="${AWS_S3_ENDPOINT:-}"
AWS_S3_PUBLIC_BASE_URL="${AWS_S3_PUBLIC_BASE_URL:-}"
MAX_FILE_SIZE="${MAX_FILE_SIZE:-536870912}"
ROOT_DOMAIN="${ROOT_DOMAIN:-cloz-design.com}"
WWW_DOMAIN="${WWW_DOMAIN:-www.cloz-design.com}"
FRONTEND_URL="${FRONTEND_URL:-https://${WWW_DOMAIN}}"
CORS_ORIGINS="${CORS_ORIGINS:-http://${TARGET_HOST},http://${TARGET_HOST}:3002,http://${PUBLIC_DNS},http://${PUBLIC_DNS}:3002,http://${ROOT_DOMAIN},https://${ROOT_DOMAIN},http://${WWW_DOMAIN},https://${WWW_DOMAIN},http://${WWW_DOMAIN}:3002,https://${WWW_DOMAIN}:3002}"

if [[ ! -f "$SSH_KEY" ]]; then
  echo "SSH key not found: $SSH_KEY" >&2
  exit 1
fi

for cmd in npm docker ssh scp gzip tar; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Missing required command: $cmd" >&2
    exit 1
  fi
done

mkdir -p "$DEPLOY_DIR"

echo "==> Building local artifacts"
(cd "$ROOT_DIR" && npm run build --workspace=apps/api)
(cd "$ROOT_DIR" && VITE_API_URL=/api npm run build --workspace=apps/web)
(cd "$ROOT_DIR" && VITE_API_URL=/api npm run build --workspace=apps/admin)

echo "==> Building linux/amd64 runtime images"
(cd "$ROOT_DIR" && docker buildx build --platform linux/amd64 -f deploy/docker/api.runtime.Dockerfile -t cloz-api:prod --load .)
(cd "$ROOT_DIR" && docker buildx build --platform linux/amd64 -f deploy/docker/web.runtime.Dockerfile -t cloz-web:prod --load .)
(cd "$ROOT_DIR" && docker buildx build --platform linux/amd64 -f deploy/docker/admin.runtime.Dockerfile -t cloz-admin:prod --load .)

echo "==> Packing deployment bundle"
(cd "$ROOT_DIR" && docker save cloz-api:prod cloz-web:prod cloz-admin:prod | gzip > "$DEPLOY_DIR/cloz-images.tar.gz")
(cd "$ROOT_DIR" && tar -czf "$DEPLOY_DIR/uploads.tar.gz" -C apps/api uploads)
cat > "$DEPLOY_DIR/.env.ec2" <<EOF
PUBLIC_HOST=${TARGET_HOST}
PUBLIC_DNS=${PUBLIC_DNS}
JWT_SECRET=${JWT_SECRET}
FRONTEND_URL=${FRONTEND_URL}
CORS_ORIGINS=${CORS_ORIGINS}
AWS_REGION=${AWS_REGION}
AWS_S3_BUCKET=${AWS_S3_BUCKET}
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_SESSION_TOKEN=${AWS_SESSION_TOKEN}
AWS_S3_ENDPOINT=${AWS_S3_ENDPOINT}
AWS_S3_PUBLIC_BASE_URL=${AWS_S3_PUBLIC_BASE_URL}
MAX_FILE_SIZE=${MAX_FILE_SIZE}
EOF

echo "==> Checking remote docker"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "docker --version && (docker compose version || docker-compose version)"

echo "==> Uploading bundle to EC2"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "mkdir -p '$REMOTE_DIR/deploy/docker' '$REMOTE_DIR/docker/mongodb'"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
  "$ROOT_DIR/deploy/docker-compose.ec2.yml" \
  "$DEPLOY_DIR/.env.ec2" \
  "$DEPLOY_DIR/cloz-images.tar.gz" \
  "$DEPLOY_DIR/uploads.tar.gz" \
  "${SSH_USER}@${TARGET_HOST}:$REMOTE_DIR/"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
  "$ROOT_DIR/deploy/Caddyfile" \
  "${SSH_USER}@${TARGET_HOST}:$REMOTE_DIR/deploy/Caddyfile"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
  "$ROOT_DIR/docker/mongodb/init.js" \
  "${SSH_USER}@${TARGET_HOST}:$REMOTE_DIR/docker/mongodb/init.js"

echo "==> Loading images and starting containers"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "${SSH_USER}@${TARGET_HOST}" "
  set -euo pipefail
  cd '$REMOTE_DIR'
  gzip -dc cloz-images.tar.gz | docker load
  rm -rf uploads
  tar -xzf uploads.tar.gz
  if docker compose version >/dev/null 2>&1; then
    docker compose --env-file .env.ec2 -f docker-compose.ec2.yml up -d
  else
    docker-compose --env-file .env.ec2 -f docker-compose.ec2.yml up -d
  fi
"

echo "==> Deployment complete"
echo "Web:   http://${TARGET_HOST}"
echo "Admin: http://${TARGET_HOST}:3002"
echo "API:   http://${TARGET_HOST}:5001/health"
