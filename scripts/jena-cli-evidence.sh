#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

OUTPUT_DIR="docs/evidence/jena"
mkdir -p "${OUTPUT_DIR}"

restart_jena=false
if docker compose ps --status running --services | grep -qx jena; then
    restart_jena=true
fi

cleanup() {
    if [[ "${restart_jena}" == true ]]; then
        docker compose start jena >/dev/null 2>&1 || true
        for _ in $(seq 1 30); do
            if curl -fsS http://localhost:3030/\$/ping >/dev/null 2>&1; then
                break
            fi
            sleep 1
        done
    fi
}
trap cleanup EXIT

echo "[*] Capturing Java runtime information"
docker compose exec -T jena java -version > "${OUTPUT_DIR}/java-version.txt" 2>&1

echo "[*] Stopping Fuseki to release the TDB2 process lock"
docker compose stop jena >/dev/null

echo "[*] Running the lecture baseline through tdb2.tdbquery"
docker compose run --rm --no-deps --entrypoint tdb2.tdbquery jena \
    --loc /data/tdb2 'SELECT * { ?s ?p ?o } LIMIT 10' \
    > "${OUTPUT_DIR}/tdbquery-limit10.txt" 2> /tmp/dlh10-tdbquery.stderr

if ! grep -q '^|' "${OUTPUT_DIR}/tdbquery-limit10.txt"; then
    echo "[x] tdb2.tdbquery did not produce a result table" >&2
    exit 1
fi

cat > "${OUTPUT_DIR}/cli-environment.md" <<'EOF'
# Jena CLI environment

The following commands were executed inside the `dlh10-jena` container while
Fuseki was stopped, because TDB2 takes an exclusive process lock on the
database directory.

```bash
java -version
tdb2.tdbquery --loc /data/tdb2 'SELECT * { ?s ?p ?o } LIMIT 10'
```

The raw outputs are stored in `java-version.txt` and `tdbquery-limit10.txt`.
EOF

echo "[OK] CLI evidence written to ${OUTPUT_DIR}"
