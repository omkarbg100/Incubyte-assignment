#!/usr/bin/env bash
set -euo pipefail

# Example EC2 bootstrap for Ubuntu 22.04.
# Review before use. Set REPO_URL and create /opt/bandbook/.env (or project dir) with real secrets.

REPO_URL="${REPO_URL:-https://github.com/omkarbg100/Incubyte-assignment.git}"
APP_DIR="${APP_DIR:-/home/ubuntu/BandBook}"

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi
usermod -aG docker ubuntu || true

if [ ! -d "$APP_DIR/.git" ]; then
  mkdir -p "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"

if [ ! -f .env ]; then
  cat > .env <<'ENV'
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://mongo:27017/bandbook
JWT_SECRET=replace-with-long-random-secret
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-strong-password
ADMIN_NAME=Administrator
CORS_ORIGIN=http://localhost:5000
ENV
  echo "Created placeholder .env - edit with real production values before exposing publicly."
fi

docker compose up -d --build
docker compose ps
