#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${ROOT_DIR}"

if [[ -n "$(git status --porcelain)" ]]; then
    echo "[x] working tree is not clean; commit or discard local changes before redeploying" >&2
    exit 1
fi

branch="$(git branch --show-current)"
if [[ -z "${branch}" ]]; then
    echo "[x] detached HEAD is not supported" >&2
    exit 1
fi

echo "[*] Updating ${branch} from origin"
git pull --ff-only origin "${branch}"

echo "[*] Recreating the laboratory stack"
docker compose down --remove-orphans
exec ./deploy.sh
