# Architecture

## Deployment topology

```mermaid
flowchart LR
    user["Host user"] -->|"127.0.0.1:3030"| fuseki
    user -->|"127.0.0.1:2480"| arcadedb

    subgraph docker["Docker network dlh10-net"]
        fuseki["Jena 6.3.0<br/>Fuseki + TDB2<br/>UID 10001"]
        arcadedb["ArcadeDB 26.11.1<br/>OpenCypher<br/>UID 1000"]
        tools["Tools<br/>Node.js 24<br/>UID 1000"]
        playwright["Playwright 1.65.2<br/>Chromium<br/>UID 1000"]
        tools --> fuseki
        tools --> arcadedb
        playwright --> fuseki
        playwright --> arcadedb
    end

    fuseki --> jenaVolume["dlh10-jena-data"]
    arcadedb --> arcadeData["dlh10-arcadedb-databases"]
    arcadedb --> arcadeConfig["dlh10-arcadedb-config"]
```

Only the two user interfaces are published, and both bind to the loopback
address. The tools and browser containers reach the databases over the internal
bridge network. No container mounts the host home directory, SSH directory,
GitHub credentials, or Docker socket.

## Services

| Service | Image | User | Purpose |
| --- | --- | --- | --- |
| `jena` | `dlh10-jena:6.3.0` | 10001:10001 | TDB2 storage and Fuseki SPARQL endpoint |
| `arcadedb` | `arcadedata/arcadedb:26.11.1` | 1000:1000 | Property graph database and Studio |
| `tools` | `node:24-alpine` | 1000:1000 | Bootstrap, query export, assertions, screenshot validation |
| `playwright` | `dlh10-playwright:1.65.2` | 1000:1000 | Browser screenshots of both user interfaces |

The `tools` and `playwright` services use the `tools` Compose profile. They are
started on demand with `docker compose --profile tools run --rm`, not by the
normal `up` command.

## Jena image

The Jena image is built from `eclipse-temurin:21-jre`. The Apache Jena binary
distribution provides `tdb2.tdbloader`, `tdb2.tdbquery`, and the TDB2 libraries.
Fuseki is distributed separately, so the image installs both archives and
verifies each with a pinned SHA-512 digest before extraction.

The entrypoint loads the Turtle file only when the persistent volume has no
`.loaded` marker. It then starts Fuseki with the TDB2 directory as the `/CHEESE`
dataset. TDB2 holds an exclusive file lock, so the CLI evidence step stops
Fuseki before running `tdb2.tdbquery`, then restarts the service.

## ArcadeDB image

The official ArcadeDB image runs as UID 1000. The root password and database
directory are passed through `ARCADEDB_SETTINGS`, which keeps ArcadeDB
properties separate from `JAVA_OPTS`. Database and configuration files live in
named volumes.

The bootstrap script is deterministic. It drops `db-07` if present, creates a
new database, applies the SQL schema, executes the Cypher data statements,
creates the indexes, and counts every type. This makes repeated test runs
comparable even when the container has been running for days.

## Dynamic resource limits

`scripts/detect-resources.sh` samples `/proc/stat` over a 0.5 second interval and
reads `MemAvailable` from `/proc/meminfo`. It computes:

```text
project budget = 50 percent of currently idle CPU and currently available RAM
```

The budget is distributed across the four containers:

| Container | Share of project budget |
| --- | ---: |
| Jena | 30 percent |
| ArcadeDB | 35 percent |
| Tools | 10 percent |
| Playwright | 25 percent |

Each container therefore receives less than 50 percent of free host capacity,
and the sum equals the project budget. The values are written to `.env` and
consumed as `cpus`, `mem_limit`, and `memswap_limit`. The script refuses to
start when fewer than four CPU cores or less than 8,192 MB of RAM are free.

The limits are resampled on every `deploy.sh` run. They are not hardcoded to the
test machine, and a laptop with less headroom fails before starting a workload
that would make the host unresponsive.

## Ports

| Port | Binding | Purpose |
| --- | --- | --- |
| 3030 | `127.0.0.1:3030` | Fuseki UI and SPARQL endpoint |
| 2480 | `127.0.0.1:2480` | ArcadeDB Studio and HTTP API |

Ports 2434, 5432, 6379, 8182, 27017, and 50051 are declared by the ArcadeDB
image but are not published. They remain reachable only from the project
network, and the corresponding protocol plugins are not enabled.

## Data flow

The Jena path is:

```text
cheeses-0.1.ttl
  -> tdb2.tdbloader
  -> /data/tdb2 (TDB2 indexes)
  -> fuseki-server /CHEESE
  -> SPARQL HTTP and browser results
```

The ArcadeDB path is:

```text
SQL schema + Cypher data
  -> ArcadeDB HTTP command endpoint
  -> db-07 (vertices and edges)
  -> OpenCypher query endpoint
  -> table and graph views
```

The verification path is:

```text
live services
  -> tests/verify.mjs
  -> docs/evidence/verification.json and .md

live services
  -> tests/capture-evidence.mjs
  -> eight JPEG screenshots
  -> tests/verify-screenshots.mjs
  -> manifest.json and screenshots.md
```

## Failure handling

Jena and ArcadeDB define container health checks. `deploy.sh` uses
`docker compose up -d --wait`, so a failed health check stops the deployment
before bootstrap runs. The bootstrap and evidence scripts exit non-zero on any
HTTP error, which preserves failures in the shell exit code. `test.sh` does not
swallow failures and does not use `|| true` around verification steps.

## Design trade-offs

A single-node deployment is sufficient for a laboratory. TDB2 and ArcadeDB are
not configured for replication or high availability, because the learning
objectives are the data models and query languages, not cluster operations.
The ArcadeDB image includes Studio, which adds a large browser surface; the port
is loopback-only to keep that surface local.

The browser runs in a separate container to keep the host clean. This changes
the network origin of Fuseki's optional statistics request, which is denied by
default. The query endpoint and the UI itself are unaffected. The limitation is
documented rather than hidden.
