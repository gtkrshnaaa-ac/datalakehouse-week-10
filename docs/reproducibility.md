# Reproducibility Guide

## Prerequisites

The laboratory is designed for a Linux host with:

- Docker Engine 29.x
- Docker Compose v2 or the v5 plugin
- At least 4 idle CPU cores at launch
- At least 8,192 MB of available RAM at launch
- Free TCP ports 3030 and 2480 on the loopback interface
- Outbound HTTPS access for the first image build and pull

No JDK, Node.js, Playwright browser, Jena distribution, or ArcadeDB binary is
installed on the host. Every service and tool runs in a container.

The lecturer notes PDF is included under `lecturer-notes/` for course reference.
It documents the source exercises, but it is not required to build or run the
stack. The laboratory data and query catalogue are self-contained in this
repository.

## First deployment

```bash
git clone https://github.com/gtkrshnaaa-ac/datalakehouse-week-10.git
cd datalakehouse-week-10
./deploy.sh
```

The script:

1. Verifies Docker and Docker Compose.
2. Samples idle CPU and available RAM and writes 50 percent of that capacity to
   `.env`.
3. Removes previous project containers and checks ports 3030 and 2480.
4. Builds the Jena image with checksum-verified Jena and Fuseki archives.
5. Pulls the pinned ArcadeDB image.
6. Starts both services and waits for their health checks.
7. Rebuilds the `db-07` property graph through the ArcadeDB HTTP API.
8. Prints the endpoints and access credentials.

The generated `.env` file is ignored by Git. It contains only runtime limits and
the local ArcadeDB password.

## Endpoints

| Service | URL | Credentials |
| --- | --- | --- |
| Fuseki | http://localhost:3030/ | none |
| Fuseki dataset | http://localhost:3030/CHEESE | none |
| ArcadeDB Studio | http://localhost:2480/ | `root` / value in `.env` |
| ArcadeDB API | http://localhost:2480/api/v1 | same as Studio |

The default local password is `arcadedb-lab-07`. Change
`ARCADEDB_ROOT_PASSWORD` in `.env` and redeploy if the loopback binding is not
sufficient isolation for your environment.

## Full verification

```bash
./test.sh
```

The suite rebuilds the ArcadeDB graph, exports Jena and Cypher evidence, runs 29
assertions, captures eight screenshots, and validates the screenshot manifest.
It exits non-zero on any failure.

Generated evidence:

| Path | Content |
| --- | --- |
| `docs/evidence/verification.md` | Human-readable check table |
| `docs/evidence/verification.json` | Machine-readable check results |
| `docs/evidence/screenshots.md` | Visual evidence catalogue |
| `docs/evidence/screenshots/manifest.json` | Dimensions, sizes, and hashes |
| `docs/evidence/jena/` | SPARQL JSON, Turtle, and CLI output |
| `docs/evidence/arcadedb/` | Cypher JSON and mutation log |

## Individual steps

Run each step inside the project environment:

```bash
# Sample resources and write .env without starting the stack
./scripts/detect-resources.sh

# Rebuild the ArcadeDB graph only
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-bootstrap.mjs

# Export Jena query results
docker compose --profile tools run --rm --no-deps tools node scripts/jena-evidence.mjs

# Export ArcadeDB query results
docker compose --profile tools run --rm --no-deps tools node scripts/arcadedb-evidence.mjs

# Run the assertion suite
docker compose --profile tools run --rm --no-deps tools node tests/verify.mjs

# Capture screenshots
docker compose --profile tools run --rm --no-deps playwright node tests/capture-evidence.mjs

# Validate screenshots
docker compose --profile tools run --rm --no-deps tools node tests/verify-screenshots.mjs
```

## Updating a deployed checkout

```bash
./redeploy.sh
```

`redeploy.sh` refuses to run when the working tree is dirty, pulls the current
branch with `--ff-only`, removes the project containers, and calls
`./deploy.sh`. It does not use `git reset --hard`, so uncommitted work is never
destroyed silently.

## Cleanup

```bash
./clean.sh
```

The script asks for confirmation before removing containers, the network, the
database volumes, and the local Jena image. Use `./clean.sh --force` for
non-interactive cleanup.

The Playwright image and the ArcadeDB image are shared with other Docker work.
They are not removed by `clean.sh` beyond the project containers.

## Troubleshooting

### Port already in use

`deploy.sh` stops the project containers first, then checks ports 3030 and 2480.
If another container or host process owns either port, stop that process or
change the published port in `docker-compose.yml`. The script does not stop
unrelated containers.

### Jena container restarts

Inspect the logs:

```bash
docker compose logs jena
```

The entrypoint loads the Turtle file on the first start. If the file is missing
or unreadable, the container exits. Confirm that
`lab/jena/data/cheeses-0.1.ttl` exists and that the volume is writable by UID
10001.

### TDB2 lock error

TDB2 allows one process to open the database directory at a time. Stop Fuseki
before running `tdb2.tdbquery`:

```bash
docker compose stop jena
docker compose run --rm --no-deps --entrypoint tdb2.tdbquery jena \
  --loc /data/tdb2 'SELECT * { ?s ?p ?o } LIMIT 10'
docker compose start jena
```

This is exactly what `scripts/jena-cli-evidence.sh` automates.

### Fuseki statistics toast

The optional Fuseki statistics endpoint returns HTTP 403 when the browser
request originates from the Docker network. The SPARQL endpoint remains
available. The screenshot capture hides the optional toast and the limitation is
documented in `docs/verification.md`.

### ArcadeDB authentication failure

Confirm the password in `.env` and the Studio login. Recreating the ArcadeDB
volume resets runtime users:

```bash
docker compose down --remove-orphans --volumes
./deploy.sh
```

### Low resource refusal

`scripts/detect-resources.sh` refuses to start when fewer than four CPU cores or
less than 8,192 MB of RAM are available. Stop other containers or workloads and
retry. The limits are deliberately conservative because two JVM databases and a
Chromium browser share the same host.

## Reproducibility limits

The exact query result counts depend on the pinned dataset and on the pinned
ArcadeDB graph authored in this repository. Both are versioned. Container image
digests are pinned by tag and repository, and the Jena archives are checked by
SHA-512. A future upstream release will not silently change the laboratory data.
