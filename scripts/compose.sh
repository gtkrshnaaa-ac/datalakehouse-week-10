#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

if [[ ! -f .env ]]; then
    echo "[!] runtime limits are missing, sampling host capacity first"
    ./scripts/detect-resources.sh
fi

exec docker compose "$@"
