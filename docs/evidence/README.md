# Evidence Bundle

This directory contains the evidence produced by `./test.sh`. Every file is
generated from the running containers, not written by hand.

| Path | Content |
| --- | --- |
| `verification.md` | 29-check report with expected and actual values |
| `verification.json` | Machine-readable version of the same report |
| `screenshots.md` | Visual catalogue with descriptions and hashes |
| `screenshots/manifest.json` | Dimensions, sizes, timestamps, and SHA-256 digests |
| `screenshots/*.jpg` | Eight 1920x1080 browser captures |
| `jena/summary.json` | Triple count and query row counts |
| `jena/q*.json` | SPARQL SELECT and ASK result bindings |
| `jena/q12-construct-cyprus.ttl` | CONSTRUCT output as Turtle |
| `jena/tdbquery-limit10.txt` | Lecture baseline from `tdb2.tdbquery` |
| `jena/java-version.txt` | Java runtime inside the Jena container |
| `arcadedb/bootstrap.json` | Schema, data, index statement counts and graph counts |
| `arcadedb/summary.json` | Cypher query row counts |
| `arcadedb/q*.json` | Full OpenCypher response payloads |
| `arcadedb/parameterized.json` | Parameterised Cypher request and response |
| `arcadedb/mutations.json` | MERGE, SET, and DETACH DELETE lifecycle |

## Regeneration

```bash
./test.sh
```

The suite is deterministic for the pinned datasets and images. The report
timestamps and screenshot hashes change when the files are regenerated, but the
asserted counts and dimensions do not.
