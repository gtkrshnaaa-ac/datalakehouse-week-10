---
id: "001"
title: "Bootstrap containerized graph laboratory"
type: "feature"
status: "in-progress"
created_at: "2026-12-08"
updated_at: "2026-12-08"
---

# [Feature] Bootstrap containerized graph laboratory

## Description
Create the repository foundation for a reproducible graph database laboratory. The stack must run Apache Jena Fuseki with TDB2 and ArcadeDB inside Docker, with runtime limits derived from the host capacity available at launch.

## Acceptance Criteria
- [ ] Git identity is local to the repository and work happens on `devv`
- [ ] Docker Compose defines pinned Jena 6.3.0 and ArcadeDB 26.11.1 services
- [ ] Jena image verifies the distribution SHA-512 and runs as an unprivileged user
- [ ] Runtime limits are derived from 50 percent of free CPU and RAM at launch
- [ ] `deploy.sh`, `redeploy.sh`, and `clean.sh` exist at repository root
- [ ] Compose configuration and shell scripts pass static checks

## Context / Notes
- Target files: `docker-compose.yml`, `docker/jena/`, `scripts/`, `deploy.sh`, `redeploy.sh`, `clean.sh`, `.gitignore`
- Dependencies: Docker Engine 29.x and Docker Compose v5.x
