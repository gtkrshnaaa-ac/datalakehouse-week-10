---
id: "004"
title: "Add automated verification and browser evidence"
type: "test"
status: "in-progress"
created_at: "2026-12-08"
updated_at: "2026-12-08"
---

# [Test] Add automated verification and browser evidence

## Description
Add a deterministic verification suite that runs inside Docker, asserts the state of both graph databases, and captures documented browser evidence from Fuseki and ArcadeDB Studio.

## Acceptance Criteria
- [ ] Gated assertions cover Jena and ArcadeDB counts and query semantics
- [ ] Playwright captures eight 1920x1080 JPEG screenshots
- [ ] Screenshot manifest records dimensions, sizes, and SHA-256 digests
- [ ] `test.sh` runs the full suite inside Docker
- [ ] Verification report is generated with every check passing
- [ ] No probe or temporary browser artifacts remain

## Context / Notes
- Target files: `tests/`, `test.sh`, `docker/playwright/`, `docs/evidence/`
- Dependencies: Playwright 1.65.2, Node.js 24, ArcadeDB 26.11.1, Jena 6.3.0
