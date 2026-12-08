#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${ROOT_DIR}"

echo "======================================================================"
echo " Data Lakehouse Week 10 - Verification Suite"
echo "======================================================================"

if ! docker info >/dev/null 2>&1; then
    echo "[x] Docker daemon is not reachable" >&2
    exit 1
fi

if [[ ! -f .env ]]; then
    echo "[!] runtime limits are missing, running a fresh deployment"
    ./deploy.sh
fi

if ! docker compose ps --status running --services | grep -qx jena \
    || ! docker compose ps --status running --services | grep -qx arcadedb; then
    echo "[!] graph services are not running, running a fresh deployment"
    ./deploy.sh
else
    echo "[*] Ensuring graph services are healthy"
    docker compose up -d --wait --wait-timeout 180 jena arcadedb
fi

if ! docker image inspect dlh10-playwright:1.65.2 >/dev/null 2>&1; then
    echo "[*] Building the Playwright evidence image"
    docker compose build playwright
fi

echo "[*] Provisioning the ArcadeDB movie graph"
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-bootstrap.mjs

echo "[*] Exporting ArcadeDB query and mutation evidence"
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-evidence.mjs
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-mutations.mjs

echo "[*] Exporting Jena SPARQL evidence"
docker compose --profile tools run --rm --no-deps tools node scripts/jena-evidence.mjs

echo "[*] Exporting Jena command line evidence"
./scripts/jena-cli-evidence.sh

echo "[*] Running automated assertions"
docker compose --profile tools run --rm --no-deps tools node tests/verify.mjs

echo "[*] Capturing browser screenshots"
docker compose --profile tools run --rm --no-deps playwright node tests/capture-evidence.mjs

echo "[*] Validating screenshot dimensions and manifest"
docker compose --profile tools run --rm --no-deps tools node tests/verify-screenshots.mjs

echo
echo "[OK] verification complete"
echo "Report      : docs/evidence/verification.md"
echo "Screenshots : docs/evidence/screenshots.md"
