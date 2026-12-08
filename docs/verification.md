# Verification Strategy

## Layers

The laboratory uses six verification layers. Each layer produces a file under
`docs/evidence`, so a reader can inspect the proof without rerunning the stack.

1. Static configuration checks. `docker compose config` validates interpolation,
   and `bash -n` checks every shell entrypoint.
2. Data-level assertions. The verification runner counts triples, cheese
   resources, countries, certifications, vertices, edges, and indexes.
3. Query-level assertions. The runner exercises SELECT, ASK, CONSTRUCT,
   aggregation, OPTIONAL MATCH, variable-length traversal, and parameterised
   Cypher.
4. Command line evidence. The Jena `tdb2.tdbquery` baseline runs inside the Jena
   container while Fuseki is stopped, because TDB2 holds an exclusive lock.
5. Browser evidence. Playwright captures the Fuseki and ArcadeDB Studio
   interfaces at 1920x1080 as JPEG quality 80.
6. Evidence integrity. The screenshot verifier checks JPEG signatures,
   dimensions, file sizes, and SHA-256 digests, then writes a manifest.

## Command

The complete suite runs with one command:

```bash
./test.sh
```

The script starts the graph services if necessary, rebuilds the ArcadeDB graph,
exports query and mutation evidence, captures screenshots, and validates every
artifact. The exit code is non-zero if any assertion or screenshot check fails.

## Automated checks

`tests/verify.mjs` executes 29 checks and writes
`docs/evidence/verification.json` plus `docs/evidence/verification.md`.

| Area | Checks | Examples |
| --- | ---: | --- |
| Jena runtime and data | 7 | Fuseki 6.3.0, 7,744 triples, 271 cheeses |
| Jena query semantics | 4 | English labels, ASK, CONSTRUCT, Cyprus |
| ArcadeDB runtime and graph | 9 | 26.11.1, 6 people, 17 edges |
| Cypher query semantics | 7 | OPTIONAL nulls, variable-length paths, parameters |
| ArcadeDB schema | 1 | Person, Movie, and Company indexes |
| Mutation lifecycle | 1 | Temporary MERGE and DELETE leaves 6 people |

The verification runner queries the live services. It does not read the
pre-generated JSON files except for the mutation summary and the Java runtime
line, so a stale query export cannot make a check pass.

## Screenshot contract

`tests/capture-evidence.mjs` captures the following views in order:

1. Fuseki dataset catalogue.
2. Fuseki SPARQL editor.
3. Fuseki result table.
4. ArcadeDB Studio sign-in.
5. ArcadeDB schema view for the Person type.
6. ArcadeDB OpenCypher table result.
7. ArcadeDB graph visualization.
8. ArcadeDB aggregation result.

`tests/verify-screenshots.mjs` enforces eight files, 1920x1080 pixels, JPEG
format, at least 20,000 bytes per file, and records SHA-256 digests in
`docs/evidence/screenshots/manifest.json`. The human-readable catalogue is
`docs/evidence/screenshots.md`.

## Failure policy

A failed assertion or screenshot check blocks the suite. Failures are printed
with the expected and actual values. The corresponding JSON report is still
written so the failure can be inspected. A passing run requires every check to
be green, not an average score.

## Environment constraints

The browser runs inside the Playwright container, so its requests to Fuseki come
from the Docker network rather than from the loopback interface. Fuseki denies
the optional `/$/stats/CHEESE` panel to that origin with HTTP 403. The SPARQL
query endpoint `/CHEESE/query` is allowed and is the endpoint used by every
query and screenshot. The capture script hides the optional statistics toast
and documents this limitation here rather than presenting a misleading error
state.

The `KNOWS` edges are illustrative teaching data, as described in
`docs/arcadedb-property-graph.md`. They are not factual claims about the people
represented.

## Verification artifacts

| File | Content |
| --- | --- |
| `docs/evidence/verification.json` | Machine-readable check results |
| `docs/evidence/verification.md` | Check table with environment versions |
| `docs/evidence/screenshots/manifest.json` | Dimensions, sizes, and SHA-256 |
| `docs/evidence/screenshots.md` | Visual evidence catalogue |
| `docs/evidence/jena/` | SPARQL result JSON, Turtle output, CLI output |
| `docs/evidence/arcadedb/` | Cypher result JSON and mutation log |
