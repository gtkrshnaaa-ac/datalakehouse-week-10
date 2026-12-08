---
id: "003"
title: "Implement ArcadeDB property graph workflow"
type: "feature"
status: "in-progress"
created_at: "2026-12-08"
updated_at: "2026-12-08"
---

# [Feature] Implement ArcadeDB property graph workflow

## Description
Create the `db-07` database in ArcadeDB, apply the movie graph schema from the lecture notes, load a property graph that exercises all vertex and edge types, and execute the OpenCypher tutorial query patterns.

## Acceptance Criteria
- [ ] Bootstrap creates `db-07` with Person, Movie, and Company vertex types
- [ ] Bootstrap creates ACTED_IN, DIRECTED, WORKS_AT, and KNOWS edge types
- [ ] Dataset contains 10 vertices and 17 edges distributed across all types
- [ ] Query catalogue covers MATCH, WHERE, OPTIONAL MATCH, aggregation, WITH, UNWIND, CASE, and graph functions
- [ ] Evidence exporter writes one JSON result per query
- [ ] `deploy.sh` provisions the database automatically

## Context / Notes
- Target files: `lab/arcadedb/`, `scripts/arcadedb-*.mjs`, `scripts/lib/arcadedb.mjs`, `docker-compose.yml`, `deploy.sh`
- Dependencies: ArcadeDB 26.11.1, OpenCypher
