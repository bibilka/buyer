#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../frontend"

docker run --rm --user "$(id -u):$(id -g)" -e npm_config_cache=/tmp/npm-cache -v "$PWD:/app" -w /app node:24-bookworm-slim bash -lc 'if [ -f package-lock.json ]; then npm ci; else npm install; fi && npm run build'

echo "Сборка готова: frontend/dist/"
