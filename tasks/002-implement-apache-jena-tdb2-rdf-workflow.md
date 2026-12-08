---
id: "002"
title: "Implement Apache Jena TDB2 RDF workflow"
type: "feature"
status: "in-progress"
created_at: "2026-12-08"
updated_at: "2026-12-08"
---

# [Feature] Implement Apache Jena TDB2 RDF workflow

## Description
Load the Apache Jena cheese dataset into TDB2 and expose it through Fuseki. Provide a SPARQL query catalogue that covers the lecture baseline and the principal RDF query forms, with reproducible result evidence.

## Acceptance Criteria
- [ ] Cheese dataset is pinned with a checksum and license attribution
- [ ] TDB2 loads the dataset and serves `/CHEESE` over Fuseki
- [ ] SPARQL catalogue covers SELECT, ASK, CONSTRUCT, aggregation, OPTIONAL, and filtering
- [ ] `tdb2.tdbquery` output reproduces the lecture baseline
- [ ] HTTP evidence exporter writes JSON and Turtle results
- [ ] Fuseki endpoints pass automated checks

## Context / Notes
- Target files: `lab/jena/`, `scripts/jena-evidence.mjs`, `docker-compose.yml`, `deploy.sh`
- Dependencies: Apache Jena 6.3.0, Java 21, cheeses-0.1.ttl (CC BY-SA 3.0)
