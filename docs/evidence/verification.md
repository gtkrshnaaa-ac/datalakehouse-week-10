# Automated Verification Report

Generated at: 2026-12-08T09:20:00.185Z

## Environment

| Component | Version |
| --- | --- |
| Apache Jena Fuseki | 6.3.0 |
| ArcadeDB | 26.11.1 |
| Java runtime | openjdk version "21.0.13.1" 2026-11-17 LTS |
| ArcadeDB database | db-07 |

## Results

Summary: 29 of 29 checks passed, 0 failed.

| ID | Area | Assertion | Expected | Actual | Status |
| --- | --- | --- | --- | --- | --- |
| JENA-01 | Jena runtime | Fuseki server version | 6.3.0 | 6.3.0 | PASS |
| JENA-02 | Jena data | Triple count in the default graph | 7744 | 7744 | PASS |
| JENA-03 | Jena data | Cheese resources | 271 | 271 | PASS |
| JENA-04 | Jena data | Distinct cheese country resources | 20 | 20 | PASS |
| JENA-05 | Jena data | Countries with an English label | 18 | 18 | PASS |
| JENA-06 | Jena data | PDO certified cheeses | 192 | 192 | PASS |
| JENA-07 | Jena data | PGI certified cheeses | 39 | 39 | PASS |
| JENA-08 | Jena query | English cheese labels | 310 | 310 | PASS |
| JENA-09 | Jena query | Halloumi is typed as a cheese | true | true | PASS |
| JENA-10 | Jena query | Cypriot cheeses | 1 | 1 | PASS |
| JENA-11 | Jena query | CONSTRUCT returns a Turtle graph containing Halloumi | contains halloumi | contains halloumi | PASS |
| ARC-01 | ArcadeDB runtime | ArcadeDB server version | 26.11.1 | 26.11.1 | PASS |
| ARC-02 | ArcadeDB graph | Person vertices | 6 | 6 | PASS |
| ARC-03 | ArcadeDB graph | Movie vertices | 2 | 2 | PASS |
| ARC-04 | ArcadeDB graph | Company vertices | 2 | 2 | PASS |
| ARC-05 | ArcadeDB graph | ACTED_IN edges | 6 | 6 | PASS |
| ARC-06 | ArcadeDB graph | DIRECTED edges | 4 | 4 | PASS |
| ARC-07 | ArcadeDB graph | WORKS_AT edges | 3 | 3 | PASS |
| ARC-08 | ArcadeDB graph | KNOWS edges | 4 | 4 | PASS |
| ARC-09 | ArcadeDB graph | Total edges | 17 | 17 | PASS |
| ARC-10 | Cypher query | ACTED_IN rows | 6 | 6 | PASS |
| ARC-11 | Cypher query | Two-hop KNOWS rows | 2 | 2 | PASS |
| ARC-12 | Cypher query | People without an ACTED_IN edge | 3 | 3 | PASS |
| ARC-13 | Cypher query | Actors per movie | 3,3 | 3,3 | PASS |
| ARC-14 | Cypher query | Variable-length reachable rows | 4 | 4 | PASS |
| ARC-15 | Cypher query | Average birth year | 1962.6667 | 1962.6667 | PASS |
| ARC-16 | Cypher query | Parameterised query rows | 1 | 1 | PASS |
| ARC-17 | ArcadeDB schema | Property indexes exist | Person[name], Movie[title], Company[name] | Person[name], Movie[title], Company[name] | PASS |
| ARC-18 | Cypher mutation | Person count after temporary MERGE and DELETE | 6 | 6 | PASS |
