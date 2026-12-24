#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

build_target="${1:-all}"

case "$build_target" in
  all|frontend|backend) ;;
  *) echo "Использование: bash scripts/build.sh [all|frontend|backend]" >&2; exit 1 ;;
esac

if [ "$build_target" != "backend" ]; then
  docker run --rm --user "$(id -u):$(id -g)" -e npm_config_cache=/tmp/npm-cache -v "$PWD/frontend:/app" -w /app node:24-bookworm-slim bash -lc 'if [ -f package-lock.json ]; then npm ci; else npm install; fi && npm run build'
  echo "Сборка фронтенда готова: frontend/dist/"
fi

if [ "$build_target" != "frontend" ]; then
  if [ ! -f backend/package-lock.json ]; then
    docker run --rm --user "$(id -u):$(id -g)" -e npm_config_cache=/tmp/npm-cache -v "$PWD/backend:/app" -w /app node:24-bookworm-slim npm install --package-lock-only --ignore-scripts
    echo "Создан backend/package-lock.json. Сохраните его в Git."
  fi

  docker compose build backend
  echo "Образ API собран."
fi
