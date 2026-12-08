# RDF and Property Graph Laboratory with Apache Jena TDB2 and ArcadeDB

**Course:** Data Lakehouse, Week 10<br>
**Program:** Magister Teknologi Informasi, Universitas Teknologi Digital Indonesia<br>
**Author:** gtkrshnaaa<br>
**Repository:** https://github.com/gtkrshnaaa-ac/datalakehouse-week-10

## Abstract

This repository completes the week 10 lecture notes on graph data models. It
builds two graph databases inside Docker: an RDF store using Apache Jena TDB2 and
Fuseki, and a property graph using ArcadeDB and OpenCypher. The RDF dataset is the
Apache Jena cheese dataset, loaded as 7,744 triples and served as the `/CHEESE`
dataset. The property graph is a movie graph with 10 vertices and 17 edges,
covering the three vertex types and four edge types required by the lecture.

The laboratory includes 15 SPARQL queries, 23 Cypher queries, a parameterised
query, a MERGE and DELETE lifecycle demonstration, 29 automated assertions, and
eight browser screenshots. All runtime services, builds, tests, and browser
captures execute in containers. The host is used only for Git, shell
orchestration, and HTTP clients. The verification suite reports 29 of 29 checks
passing.

## Table of Contents

- [1. Introduction](#1-introduction)
- [2. Learning Objectives](#2-learning-objectives)
- [3. Theoretical Background](#3-theoretical-background)
- [4. Laboratory Architecture](#4-laboratory-architecture)
- [5. Methodology](#5-methodology)
- [6. Results](#6-results)
- [7. Verification](#7-verification)
- [8. Discussion](#8-discussion)
- [9. Limitations](#9-limitations)
- [10. Repository Structure](#10-repository-structure)
- [11. Reproduction](#11-reproduction)
- [12. Work Completed Against the Lecture Notes](#12-work-completed-against-the-lecture-notes)
- [13. References](#13-references)
- [14. License and Data Attribution](#14-license-and-data-attribution)

## 1. Introduction

A data lakehouse stores large volumes of raw and curated data, but data is useful
only when its relationships are queryable. Graph models make relationships
explicit. RDF represents data as subject-predicate-object triples and uses IRIs
for global identity. Property graphs represent data as vertices and edges and
allow properties on both. The two models answer similar questions with different
trade-offs.

The week 10 lecture notes introduce RDF graphs with Apache Jena TDB2 and Fuseki,
then property graphs with ArcadeDB and OpenCypher. This repository implements
every step of those notes in a reproducible environment. The work is not a
collection of screenshots of manual commands. Each dataset, schema statement,
query, and verification check is stored as a file, executed through a script, and
recorded as evidence.

The main contributions are:

1. A Docker-based laboratory that runs Jena and ArcadeDB without installing a
   JDK, database binary, Node.js runtime, or browser on the host.
2. A pinned and checksum-verified Jena image with TDB2 and Fuseki.
3. A deterministic ArcadeDB bootstrap that recreates `db-07` from SQL and Cypher
   source files.
4. A query catalogue for SPARQL and OpenCypher with exported JSON and Turtle
   results.
5. A 29-check verification suite and eight 1920x1080 browser screenshots with a
   hashed manifest.
6. An academic comparison of RDF and property graphs using the laboratory data.

## 2. Learning Objectives

After completing this laboratory, the following objectives are met:

- Explain the RDF triple model, IRIs, literals, language tags, and Turtle syntax.
- Load a Turtle graph into TDB2 and query it from the command line.
- Serve a TDB2 dataset through Fuseki and query it with SPARQL 1.1.
- Explain the property graph model, vertex and edge types, and edge properties.
- Create a schema and graph in ArcadeDB and query it with OpenCypher.
- Compare SPARQL and OpenCypher query patterns on comparable graph questions.
- Reproduce the entire laboratory with one command on a Docker-capable host.

## 3. Theoretical Background

### 3.1 RDF and Turtle

RDF 1.1 represents a statement as a triple of subject, predicate, and object.
Subjects are IRIs or blank nodes, predicates are IRIs, and objects are IRIs,
blank nodes, or literals. A literal can carry a datatype or a language tag. The
Turtle serialisation writes the same model in a compact form:

```turtle
<http://data.kasabi.com/dataset/cheese/halloumi>
    a cheese:Cheese ;
    rdfs:label "Halloumi"@el , "Halloumi"@en ;
    cheese:country europe:cyprus .
```

The IRIs make the data mergeable across systems. The language tags make the
labels multilingual without adding a separate label table.

### 3.2 SPARQL and TDB2

SPARQL 1.1 queries RDF as graph patterns. A basic graph pattern matches triples;
`FILTER`, `OPTIONAL`, `GROUP BY`, `HAVING`, `ASK`, and `CONSTRUCT` extend the
language. TDB2 is Apache Jena's transactional storage layer for RDF. It indexes
triples for pattern matching and supports persistent datasets.

Fuseki is the HTTP server for Jena datasets. It exposes SPARQL Query and Update
endpoints and provides a browser interface. TDB2 holds an exclusive process lock
on its directory, so a command line query and a running Fuseki server cannot open
the same database simultaneously.

### 3.3 Property Graphs and OpenCypher

A property graph has vertices and directed edges. Both can have types and
properties. OpenCypher expresses graph patterns with ASCII-art syntax:

```cypher
MATCH (p:Person)-[r:ACTED_IN]->(m:Movie)
RETURN p.name AS actor, r.role AS role, m.title AS movie
```

Cypher's pattern matching is path-oriented. Relationships are first-class records,
which makes edge properties such as `role` and `department` directly queryable.

### 3.4 ArcadeDB and GQL

ArcadeDB is a multi-model database. The graph model supports OpenCypher, Gremlin,
and SQL. OpenCypher influenced the ISO/IEC 39075:2024 Graph Query Language
standard, usually called GQL. ArcadeDB also provides Studio, a browser interface
for schema inspection, queries, and graph visualisation.

### 3.5 Detailed notes

The full theoretical and practical notes are in:

- [`docs/jena-rdf.md`](docs/jena-rdf.md)
- [`docs/arcadedb-property-graph.md`](docs/arcadedb-property-graph.md)
- [`docs/comparative-analysis.md`](docs/comparative-analysis.md)

## 4. Laboratory Architecture

The stack has four containers:

| Service | Image | Role |
| --- | --- | --- |
| `jena` | `dlh10-jena:6.3.0` | TDB2 storage and Fuseki 6.3.0 |
| `arcadedb` | `arcadedata/arcadedb:26.11.1` | Property graph and Studio |
| `tools` | `node:24-alpine` | Bootstrap, export, assertions |
| `playwright` | `dlh10-playwright:1.65.2` | Browser screenshots |

Only ports 3030 and 2480 are published, both on `127.0.0.1`. The tools and
browser containers use the internal `dlh10-net` network. Database files live in
named volumes. The host home directory, SSH keys, Git credentials, and Docker
socket are not mounted.

Resource limits are sampled at launch. The project receives 50 percent of
currently idle CPU and available RAM, split across the four containers (30, 35,
10, and 25 percent). The detector refuses to start below four idle cores or
8,192 MB of free RAM. No core count or memory ceiling is hardcoded.

The complete architecture, including the Mermaid diagram and failure handling,
is in [`docs/architecture.md`](docs/architecture.md).

## 5. Methodology

### 5.1 Apache Jena path

1. Select the cheese Turtle dataset from the Apache Jena examples and record its
   SHA-256 digest and CC BY-SA 3.0 license.
2. Build a Java 21 image with checksum-verified Apache Jena 6.3.0 and Fuseki
   6.3.0 archives.
3. Load the dataset with `tdb2.tdbloader --loc /data/tdb2`.
4. Query the graph with `tdb2.tdbquery` while Fuseki is stopped.
5. Start `fuseki-server --loc /data/tdb2 /CHEESE`.
6. Run 15 SPARQL queries covering SELECT, ASK, CONSTRUCT, aggregation, OPTIONAL,
   filtering, and language tags.
7. Export every result as JSON or Turtle under `docs/evidence/jena`.

### 5.2 ArcadeDB path

The lecture installs ArcadeDB from a binary archive and starts it with
`server.sh`. This laboratory uses the official ArcadeDB 26.11.1 container image,
which runs the same server, Studio, and HTTP API. The first-run password prompt
is replaced by a non-interactive setting so the deployment remains reproducible.

1. Start the pinned ArcadeDB 26.11.1 image with a generated local password.
2. Drop and recreate database `db-07`.
3. Create the Person, Movie, and Company vertex types and the ACTED_IN,
   DIRECTED, WORKS_AT, and KNOWS edge types with SQL.
4. Declare properties and create indexes on Person.name, Movie.title, and
   Company.name.
5. Load the graph with Cypher statements that exercise all four edge types.
6. Run 23 OpenCypher queries covering MATCH, WHERE, OPTIONAL MATCH, aggregation,
   WITH, UNWIND, CASE, string and list functions, graph metadata, and
   variable-length paths.
7. Run a temporary MERGE, SET, and DETACH DELETE lifecycle and verify that the
   final graph returns to six people.
8. Export every result as JSON under `docs/evidence/arcadedb`.

### 5.3 Verification path

1. `tests/verify.mjs` queries the live services and checks 29 expected values.
2. `tests/capture-evidence.mjs` drives Chromium through Fuseki and ArcadeDB
   Studio and captures eight screenshots.
3. `tests/verify-screenshots.mjs` validates JPEG format, 1920x1080 dimensions,
   minimum file size, and SHA-256 digests.
4. Reports are written to `docs/evidence`.

## 6. Results

### 6.1 Apache Jena RDF results

The default graph contains **7,744 triples** and **271 cheese resources**. The
graph references 20 distinct country resources; 18 have English labels. The
certification distribution is PDO 192 and PGI 39. English is the most complete
label language with 310 labels, followed by Italian (111), French (78), Spanish
(51), and German (36).

| Country | Cheeses |
| --- | ---: |
| France | 51 |
| Spain | 28 |
| Greece | 21 |
| United Kingdom | 15 |
| Portugal | 12 |
| Germany | 8 |
| Other labelled countries | 41 |

The Halloumi resource has eight statements: a type, Greek and English labels,
PDO certification, a Cyprus country link, and SKOS labels. The `ASK` query
returns true. The `CONSTRUCT` query produces a 1,663-byte Turtle graph of
Cypriot cheese labels.

The command line baseline reproduces the lecture output:

```text
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/1999/02/22-rdf-syntax-ns#type> | <http://data.kasabi.com/dataset/cheese/schema/Cheese> |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/2000/01/rdf-schema#label> | "Halloumi"@el |
| <http://data.kasabi.com/dataset/cheese/halloumi> | <http://www.w3.org/2000/01/rdf-schema#label> | "Halloumi"@en |
```

![Fuseki dataset catalogue](docs/evidence/screenshots/01-fuseki-datasets.jpg)

![Fuseki SPARQL editor](docs/evidence/screenshots/02-fuseki-query-editor.jpg)

![Fuseki query results](docs/evidence/screenshots/03-fuseki-query-results.jpg)

The full query catalogue and result discussion are in
[`docs/jena-rdf.md`](docs/jena-rdf.md). Raw results are in
[`docs/evidence/jena`](docs/evidence/jena).

### 6.2 ArcadeDB property graph results

The `db-07` graph has 10 vertices and 17 edges:

| Element | Count |
| --- | ---: |
| Person | 6 |
| Movie | 2 |
| Company | 2 |
| ACTED_IN | 6 |
| DIRECTED | 4 |
| WORKS_AT | 3 |
| KNOWS | 4 |

The acting query returns three actors for each of the two Matrix films. The
employment query shows the department on the edge: Directing (2) and Production
(1) at Warner Bros. The two-hop traversal from Keanu Reeves reaches Laurence
Fishburne through Carrie-Anne Moss and Lilly Wachowski through Lana Wachowski.
The variable-length query returns four reachable people at one or two hops.

The temporary MERGE demonstration creates Grace Hopper, adds a KNOWS edge,
increments a property, deletes the vertex, and leaves the final Person count at
six. This verifies that the bootstrap and the mutation path are both
deterministic.

![ArcadeDB Studio sign-in](docs/evidence/screenshots/04-arcadedb-login.jpg)

![ArcadeDB schema view](docs/evidence/screenshots/05-arcadedb-schema.jpg)

![ArcadeDB OpenCypher table](docs/evidence/screenshots/06-arcadedb-query-table.jpg)

![ArcadeDB graph view](docs/evidence/screenshots/07-arcadedb-graph.jpg)

![ArcadeDB aggregation](docs/evidence/screenshots/08-arcadedb-aggregation.jpg)

The full catalogue, schema, and mutation discussion are in
[`docs/arcadedb-property-graph.md`](docs/arcadedb-property-graph.md). Raw results
are in [`docs/evidence/arcadedb`](docs/evidence/arcadedb).

### 6.3 Version matrix

| Component | Version | Pin |
| --- | --- | --- |
| Apache Jena and Fuseki | 6.3.0 | Archive SHA-512 in `docker/jena/Dockerfile` |
| Eclipse Temurin JRE | 21 | `eclipse-temurin:21-jre` |
| ArcadeDB | 26.11.1 | Pinned Docker tag |
| Playwright | 1.65.2 | Pinned npm package and browser image |
| Node.js tools | 24 | `node:24-alpine` |
| Docker Compose | v2 or newer | Validated by `deploy.sh` |

The Jena release was published on 17 November 2026. ArcadeDB 26.11.1 was
released on 4 November 2026. Playwright 1.65.2 is the current npm release at the
time of the laboratory. The `latest` ArcadeDB tag is a development snapshot and
is deliberately not used.

## 7. Verification

The automated suite reports **29 of 29 checks passing**. The checks cover:

- Fuseki 6.3.0 and ArcadeDB 26.11.1 runtime versions.
- 7,744 Jena triples, 271 cheeses, 20 countries, 18 labelled countries.
- PDO 192, PGI 39, 310 English labels, Halloumi `ASK`, and Cyprus `CONSTRUCT`.
- 6 Person, 2 Movie, 2 Company vertices and 17 total edges.
- ACTED_IN 6, DIRECTED 4, WORKS_AT 3, KNOWS 4.
- Query rows for ACTED_IN, two-hop traversal, OPTIONAL nulls, variable-length
  paths, and parameterised queries.
- Person, Movie, and Company indexes.
- Final Person count after the temporary mutation.

The complete table is in
[`docs/evidence/verification.md`](docs/evidence/verification.md). The visual
manifest with dimensions and SHA-256 digests is in
[`docs/evidence/screenshots.md`](docs/evidence/screenshots.md).

## 8. Discussion

RDF and property graphs solve overlapping problems with different defaults. RDF
prioritises global identity and interoperability. A cheese resource can be
merged with another graph because its IRI is global, and labels can carry
language tags without schema changes. The cost is that relationship properties
require additional modelling patterns.

Property graphs prioritise local traversal and explicit relationships. The
`WORKS_AT` edge carries the department, so the employment query groups directly
by an edge property. The cost is database-local identity and more explicit schema
management.

For a data lakehouse, RDF is a natural fit for catalogues, lineage, provenance,
and governance metadata. Property graphs are a natural fit for operational
entity graphs such as customer 360, fraud detection, and recommendation paths.
The models are complementary rather than mutually exclusive.

The complete comparison is in
[`docs/comparative-analysis.md`](docs/comparative-analysis.md).

## 9. Limitations

The laboratory is intentionally small and single-node. It does not test
replication, high availability, or distributed query planning. TDB2 and ArcadeDB
run as one instance each.

The movie graph is a teaching dataset derived from the ArcadeDB Cypher tutorial.
Cast, director, and studio links follow public film credits at a simplified
level. The `KNOWS` edges are illustrative and are not factual claims about the
people represented. Village Roadshow Pictures is an orphan vertex in the current
data, which is useful for explaining the difference between a schema count and an
edge projection but is not a complete production model.

The RDF source has data quality issues: a trailing space in one label, duplicate
`Bra (cheese)` labels, and case variants of one Vastedda label. These are
reported as observations, not silently cleaned.

The browser runs in a container, so Fuseki's optional statistics endpoint rejects
the Docker network origin with HTTP 403. The SPARQL endpoint is unaffected. The
capture hides the optional toast and documents the limitation in
[`docs/verification.md`](docs/verification.md).

## 10. Repository Structure

```text
.
├── README.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── CITATION.cff
├── lecturer-notes/
│   ├── README.md
│   └── lecture-notes-07--ApacheJena-n-ArcadeDB.pdf
├── docker-compose.yml
├── deploy.sh
├── redeploy.sh
├── clean.sh
├── test.sh
├── docker/
│   ├── jena/
│   │   ├── Dockerfile
│   │   └── entrypoint.sh
│   └── playwright/
│       └── Dockerfile
├── lab/
│   ├── jena/
│   │   ├── data/cheeses-0.1.ttl
│   │   └── queries/*.rq
│   └── arcadedb/
│       ├── schema/*.sql
│       ├── cypher/01-movie-graph.cypher
│       └── queries/*.cypher
├── scripts/
│   ├── detect-resources.sh
│   ├── compose.sh
│   ├── jena-evidence.mjs
│   ├── jena-cli-evidence.sh
│   ├── arcadedb-bootstrap.mjs
│   ├── arcadedb-evidence.mjs
│   ├── arcadedb-mutations.mjs
│   └── lib/arcadedb.mjs
├── tests/
│   ├── verify.mjs
│   ├── capture-evidence.mjs
│   └── verify-screenshots.mjs
├── docs/
│   ├── architecture.md
│   ├── jena-rdf.md
│   ├── arcadedb-property-graph.md
│   ├── comparative-analysis.md
│   ├── verification.md
│   ├── reproducibility.md
│   └── evidence/
│       ├── verification.md
│       ├── screenshots.md
│       ├── jena/
│       ├── arcadedb/
│       └── screenshots/
└── tasks/
```

The `tasks/` directory records the engineering work items and their acceptance
criteria. It contains no runtime dependency.

## 11. Reproduction

### Requirements

- Docker Engine 29.x
- Docker Compose v2 or newer
- Four idle CPU cores and 8,192 MB of free RAM at launch
- Ports 3030 and 2480 free on loopback
- Outbound HTTPS for the first build and pull

### Commands

```bash
./deploy.sh     # sample resources, build, start, and bootstrap the graph
./test.sh       # rebuild the graph, export evidence, verify, and capture screenshots
./redeploy.sh   # pull the current branch and redeploy
./clean.sh      # remove containers, volumes, and the local Jena image
```

Endpoints:

- Fuseki: http://localhost:3030/
- Fuseki dataset: http://localhost:3030/CHEESE
- ArcadeDB Studio: http://localhost:2480/
- ArcadeDB user: `root`
- ArcadeDB password: printed by `deploy.sh` and stored in the ignored `.env`

The detailed sequence, troubleshooting, and cleanup notes are in
[`docs/reproducibility.md`](docs/reproducibility.md).

## 12. Work Completed Against the Lecture Notes

| Lecture note item | Implementation | Evidence |
| --- | --- | --- |
| JDK 21 or newer | Jena image uses Temurin 21; ArcadeDB image uses Java 25 | `docs/evidence/jena/java-version.txt` |
| Create TDB2 database with `tdb2.tdbloader` | Entrypoint loads 7,744 triples into `/data/tdb2` | Jena container log, `docs/evidence/jena/summary.json` |
| Query TDB2 from the shell | `tdb2.tdbquery` baseline with 10 triples | `docs/evidence/jena/tdbquery-limit10.txt` |
| Serve TDB2 with Fuseki | `fuseki-server --loc /data/tdb2 /CHEESE` | `01-fuseki-datasets.jpg` |
| SPARQL query through the web UI | English-label query and 10-row result | `02`, `03` screenshots |
| Run ArcadeDB from the distribution | Pinned official Docker image 26.11.1 | `docker-compose.yml` |
| First-run root password and Studio login | Password set through `ARCADEDB_SETTINGS` | `04-arcadedb-login.jpg` |
| Create an empty database named `db-07` | Bootstrap drops and creates `db-07` | `docs/evidence/arcadedb/bootstrap.json` |
| Create Person, Movie, and Company vertices | SQL schema with 3 vertex types | `05-arcadedb-schema.jpg` |
| Create ACTED_IN, DIRECTED, WORKS_AT, and KNOWS edges | SQL schema with 4 edge types, all populated | `06`, `07`, `08` screenshots |
| Follow the ArcadeDB Cypher tutorial queries | 23 OpenCypher queries plus parameterised and mutation evidence | `docs/evidence/arcadedb/summary.json` |
| Record what was done and publish it | This README, the documentation set, 29 checks, and 8 screenshots | Repository root and `docs/` |

## 13. References

1. World Wide Web Consortium. *RDF 1.1 Concepts and Abstract Syntax*. W3C
   Recommendation, 25 February 2014. https://www.w3.org/TR/rdf11-concepts/
2. World Wide Web Consortium. *RDF 1.1 Turtle*. W3C Recommendation, 25 February
   2014. https://www.w3.org/TR/turtle/
3. World Wide Web Consortium. *SPARQL 1.1 Query Language*. W3C Recommendation,
   21 March 2013. https://www.w3.org/TR/sparql11-query/
4. Apache Software Foundation. *Apache Jena*. https://jena.apache.org/
5. Apache Software Foundation. *Apache Jena TDB2*.
   https://jena.apache.org/documentation/tdb2/
6. Apache Software Foundation. *Apache Jena Fuseki*.
   https://jena.apache.org/documentation/fuseki2/
7. Arcade Data Ltd. *ArcadeDB Multi-Model Database*. https://arcadedb.com/
8. Arcade Data Ltd. *Cypher Tutorial*.
   https://docs.arcadedb.com/arcadedb/reference/cypher/cypher-tutorial
9. Arcade Data Ltd. *Running ArcadeDB with Docker*.
   https://docs.arcadedb.com/arcadedb/how-to/operations/docker
10. International Organization for Standardization. *ISO/IEC 39075:2024
    Information technology - Database languages - GQL*.
    https://www.iso.org/standard/76120.html
11. openCypher. *openCypher Specification*. https://opencypher.org/
12. Apache Software Foundation. *Cheese dataset used by the Jena examples*.
    https://github.com/apache/jena/blob/main/jena-examples/src/main/resources/data/cheeses-0.1.ttl
13. Kasabi. *Cheese dataset*. http://data.kasabi.com/dataset/cheese/
14. Microsoft. *Playwright Documentation*. https://playwright.dev/
15. Docker Inc. *Docker Compose Documentation*.
    https://docs.docker.com/compose/
16. B. Purnomosidi. *RDF Graph Menggunakan Apache Jena dan Property Graph
    Menggunakan ArcadeDB*. Lecture notes, materi 07, Magister Teknologi
    Informasi, Universitas Teknologi Digital Indonesia, 19 May 2026.

## 14. License and Data Attribution

The original source code, scripts, and documentation in this repository are
released under the MIT License. See [`LICENSE`](LICENSE).

The cheese dataset is not covered by the MIT License. It is distributed under
Creative Commons Attribution-ShareAlike 3.0, as declared inside the Turtle file.
Its source, checksum, and attribution are recorded in
[`lab/jena/data/README.md`](lab/jena/data/README.md).

Apache Jena, Apache Fuseki, ArcadeDB, Playwright, and their container images
retain their own licenses. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

The week 10 lecture notes PDF is included in `lecturer-notes/` as the course
source for this laboratory. Copyright remains with the author, and the PDF is
not covered by the MIT License. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)
and [`lecturer-notes/README.md`](lecturer-notes/README.md).
