# Third-Party Notices

This repository uses the following third-party software and data. The notices
below record the upstream projects and licenses. They do not replace the
license files distributed with each component.

## Apache Jena and Apache Fuseki

- Project: Apache Jena, including TDB2 and Fuseki
- Version: 6.3.0
- License: Apache License 2.0
- Source: https://jena.apache.org/
- Distribution: https://archive.apache.org/dist/jena/binaries/
- Integrity: SHA-512 digests pinned in `docker/jena/Dockerfile`

## ArcadeDB

- Project: ArcadeDB Multi-Model Database
- Version: 26.11.1
- License: Apache License 2.0
- Source: https://github.com/ArcadeData/arcadedb
- Image: `arcadedata/arcadedb:26.11.1`

## Eclipse Temurin

- Project: Eclipse Temurin JDK/JRE
- Version: 21
- License: GPLv2 with Classpath Exception
- Source: https://adoptium.net/
- Image: `eclipse-temurin:21-jre`

## Playwright

- Project: Microsoft Playwright
- Version: 1.65.2
- License: Apache License 2.0
- Source: https://github.com/microsoft/playwright
- Image: `mcr.microsoft.com/playwright:v1.65.2-noble`

## Node.js

- Project: Node.js
- Version: 24
- License: MIT and third-party licenses
- Source: https://nodejs.org/
- Image: `node:24-alpine`

## Cheese dataset

- File: `lab/jena/data/cheeses-0.1.ttl`
- Source: Apache Jena examples and the Kasabi cheese dataset
- License: Creative Commons Attribution-ShareAlike 3.0
- License statement: `dcterms:license <http://creativecommons.org/licenses/by-sa/3.0/>`
- SHA-256: `44cf69aa5193b0039001b2d842190dae43855505fe6347e45a3be9a6d50f1ec3`
- Attribution: see `lab/jena/data/README.md`

## Docker

- Project: Docker Engine and Docker Compose
- License: Apache License 2.0 for the Compose specification and Docker CLI
- Source: https://docs.docker.com/

## Lecture notes

- Document: `lecturer-notes/lecture-notes-07--ApacheJena-n-ArcadeDB.pdf`
- Title: RDF Graph Menggunakan Apache Jena dan Property Graph Menggunakan
  ArcadeDB
- Author: Dr. Bambang Purnomosidi D. P.
- Course: Data Lakehouse, Magister Teknologi Informasi, Universitas Teknologi
  Digital Indonesia
- Last updated by the author: 19 May 2026
- Pages: 7
- SHA-256: `c802508199a33cac5725722f26d4759f689f5a92b89331878f037ccb47d467db`

The PDF is included for course reference. Copyright remains with the author and
the document is not covered by the MIT License. The laboratory implements the
exercises described in the notes and cites the notes in the README.
