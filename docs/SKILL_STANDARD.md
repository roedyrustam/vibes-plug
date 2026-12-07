# Vibes-Plug Skill Ecosystem Gold Standard (Learning Graph)

This document defines the mandatory authoring specification for creating or auditing skills in `vibes-plug`. Kept outside `rules/AGENTS.md` to avoid per-turn prompt bloat during normal coding sessions.

## 1. File Structure & Frontmatter
Every `skills/<name>/SKILL.md` MUST begin with YAML frontmatter:
```yaml
---
name: skill-name
description: Brief description in English / Deskripsi singkat dalam Bahasa Indonesia
author: "Roedy Rustam"
version: "4.9.0"
---
```

## 2. Progressive Disclosure (Token Budget)
- Keep `SKILL.md` lean (**target < 1,500 tokens**, hard warning > 2,500 tokens): core trigger conditions, non-negotiable invariants, concise blueprint, and `## Orchestration & Integration`.
- Move long multi-file blueprints, verbose examples, and secondary-language deep dives into `skills/<name>/references/` (e.g. `references/blueprints.md`, `references/id.md`).

## 3. Bilingual Requirement
- Frontmatter `description` MUST be bilingual (English / Bahasa Indonesia).
- Core invariants must be understandable in both English and Bahasa Indonesia; deep translations may live in `references/id.md`.

## 4. Integration Matrix & Registration
- Every `SKILL.md` MUST contain `## Orchestration & Integration` (or `## Integrasi Orkestrasi`) listing connected skills.
- Every new skill MUST be registered in `skills/brainstorming/SKILL.md`, `skills/zero-to-prod-orchestrator/SKILL.md`, and `CATALOG.json` (`npm run catalog:sync`).

## 5. Verification Gates
Before merging any skill change:
```bash
npm run verify:sync
npm run audit:graph
npm run audit:bloat
npm test
```
