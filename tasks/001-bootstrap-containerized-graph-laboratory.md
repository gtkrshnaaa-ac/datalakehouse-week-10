---
id: "001"
title: "Bootstrap containerized graph laboratory"
type: "feature"
status: "done"
created_at: "2026-12-08"
updated_at: "2026-12-08"
---

# [Feature] Bootstrap containerized graph laboratory

## Description
Create the repository foundation for a reproducible graph database laboratory. The stack must run Apache Jena Fuseki with TDB2 and ArcadeDB inside Docker, with runtime limits derived from the host capacity available at launch.

## Acceptance Criteria
- [x] Git identity is local to the repository and work happens on `devv`
- [x] Docker Compose defines pinned Jena 6.3.0 and ArcadeDB 26.11.1 services
- [x] Jena image verifies the distribution SHA-512 and runs as an unprivileged user
- [x] Runtime limits are derived from 50 percent of free CPU and RAM at launch
- [x] `deploy.sh`, `redeploy.sh`, and `clean.sh` exist at repository root
- [x] Compose configuration and shell scripts pass static checks

## Context / Notes
- Target files: `docker-compose.yml`, `docker/jena/`, `scripts/`, `deploy.sh`, `redeploy.sh`, `clean.sh`, `.gitignore`
- Dependencies: Docker Engine 29.x and Docker Compose v5.x
