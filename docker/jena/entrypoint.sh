#!/usr/bin/env bash
set -euo pipefail

DATA_DIR="${JENA_DATA_DIR:-/data}"
TDB_DIR="${DATA_DIR}/tdb2"
SOURCE_FILE="${JENA_SOURCE:-/lab/data/cheeses-0.1.ttl}"
DATASET_PATH="${JENA_DATASET:-/CHEESE}"
MARKER_FILE="${DATA_DIR}/.loaded"

if [[ ! -f "${MARKER_FILE}" ]]; then
    echo "[jena] loading ${SOURCE_FILE} into ${TDB_DIR}"
    rm -rf "${TDB_DIR}"
    tdb2.tdbloader --loc "${TDB_DIR}" "${SOURCE_FILE}"
    date -u +"%Y-%m-%dT%H:%M:%SZ" > "${MARKER_FILE}"
fi

echo "[jena] starting Fuseki dataset ${DATASET_PATH}"
exec fuseki-server --loc "${TDB_DIR}" "${DATASET_PATH}"
