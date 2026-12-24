#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

bash scripts/test.sh

docker compose up -d --no-build
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
