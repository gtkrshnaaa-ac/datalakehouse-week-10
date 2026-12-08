#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${ROOT_DIR}"

echo "======================================================================"
echo " Data Lakehouse Week 10 - Graph Laboratory"
echo " Apache Jena TDB2 and ArcadeDB in Docker"
echo "======================================================================"

for tool in docker ss; do
    if ! command -v "${tool}" >/dev/null 2>&1; then
        echo "[x] required tool not found: ${tool}" >&2
        exit 1
    fi
done

if ! docker info >/dev/null 2>&1; then
    echo "[x] Docker daemon is not reachable" >&2
    exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
    echo "[x] Docker Compose v2 or newer is required" >&2
    exit 1
fi

echo "[*] Sampling host capacity and writing runtime limits"
./scripts/detect-resources.sh

echo "[*] Removing previous project containers"
docker compose down --remove-orphans

for port in 3030 2480; do
    if ss -ltnH | grep -qE "[:.]${port}[[:space:]]"; then
        echo "[x] port ${port} is already in use by another process" >&2
        exit 1
    fi
done

echo "[*] Building the Jena image"
docker compose build jena

echo "[*] Pulling the pinned ArcadeDB image"
docker compose pull --quiet arcadedb

echo "[*] Starting the graph services"
docker compose up -d --wait --wait-timeout 180 jena arcadedb

echo "[*] Provisioning the ArcadeDB movie graph in db-07"
mkdir -p docs/evidence/arcadedb
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-bootstrap.mjs

echo
docker compose ps
echo
echo "Fuseki UI      : http://localhost:3030/"
echo "ArcadeDB Studio: http://localhost:2480/"
echo "ArcadeDB user  : root"
echo "ArcadeDB pass  : $(awk -F= '/^ARCADEDB_ROOT_PASSWORD=/{print $2}' .env)"
echo
echo "[OK] graph services are healthy"
