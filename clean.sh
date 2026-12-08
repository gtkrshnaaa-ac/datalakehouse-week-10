#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${ROOT_DIR}"

force=false
if [[ "${1:-}" == "--force" ]]; then
    force=true
elif [[ -n "${1:-}" ]]; then
    echo "usage: ./clean.sh [--force]" >&2
    exit 1
fi

if [[ "${force}" != true ]]; then
    read -r -p "Remove containers, networks, database volumes, and the Jena image? [y/N] " answer
    if [[ ! "${answer}" =~ ^[Yy]$ ]]; then
        echo "aborted"
        exit 0
    fi
fi

echo "[*] Removing the laboratory stack and its volumes"
docker compose down --remove-orphans --volumes

echo "[*] Removing the local Jena image"
docker image rm dlh10-jena:6.3.0 >/dev/null 2>&1 || true

echo "[OK] laboratory resources removed"
