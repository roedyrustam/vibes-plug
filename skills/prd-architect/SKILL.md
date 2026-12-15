---
name: prd-architect
description: "Continuous PRD, ERD, and architectural documentation generation / Pembuatan dokumen PRD, ERD, dan arsitektur sistem secara kontinu."
author: "Roedy Rustam"
version: "5.2.0"

---

# PRD Architect & Documentation Lifecycle (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 1 - Discovery & PRD, and Phase 8 - Docs Handoff) as the primary specification guardrail.
- **Downstream Cooperating Skills**:
  - `spec-driven-development-expert` — Convert PRD requirements into executable OpenAPI and TypeSpec contracts.
  - `domain-driven-design-expert` — Model domain bounded contexts and ubiquitous language in PRD sections.
  - `session-memory-manager` — Ground session memory on approved PRD/ERD specifications and ADR records.
  - `anti-slop` — Enforce concrete DDL schemas, verifiable NFR targets, and zero marketing buzzwords.
  - `production-ready-hardener` — Audit documentation completeness before final release.
  - `documentation-site-expert` — Publish approved PRD, API references, and architecture guides to Mintlify, VitePress, or Fumadocs sites.

### Description
A mandatory lifecycle guardrail covering two distinct phases:
- **Phase 1 (Pre-Code):** Enforces creating a comprehensive Product Requirements Document (PRD), ERD, and general Documentation before generating code. Introduces PRD-as-Code — machine-readable and version-controlled.
- **Phase 2 (Post-Code / Maintenance):** Automatically maintains project documentation after every successful build or feature implementation, updating `CHANGELOG.md`, `BLUEPRINT.md`, `PROGRESS.md`, and Architecture Decision Records (ADRs).

### Trigger Conditions
- **Phase 1:** User requests building a new app/SaaS/feature from scratch; no existing PRD/blueprint; unclear scope.
- **Phase 2:** A feature, bug fix, or refactor is successfully implemented; user asks to "update docs" or "save progress"; a significant architectural decision is made; milestone completion.

### Phase 1: Pre-Code Requirements & Enforcement
**Why PRD Before Code:** Prevents scope creep, aligns AI output, enables traceability, reduces rework, version-controlled.

### Hard Guardrails (Declarative Invariants)
- **Mandatory Pre-Code PRD Gate**: Code generation must NEVER commence before `PRD.md`, `ERD.md`, and `DOCUMENTATION.md` are drafted, structured, and reviewed. Any attempt to write application code prior to PRD approval violates Phase 1.
- **Mandatory Legal & Privacy Trio Inclusion**: Every generated PRD for web/mobile applications MUST define concrete requirements, public routes, and backend deletion handlers for: (1) Privacy Policy (`/privacy`), (2) Terms & Conditions (`/terms`), and (3) User Data Deletion flow (`/delete-account` or `/data-deletion`) compliant with UU PDP No. 27/2022 and GDPR Art. 17.
- **Zero-Buzzword Technical Concrete Schema**: PRDs must completely exclude marketing buzzwords (`revolutionary`, `game-changing`, `cutting-edge`, `unleash`) and provide concrete PostgreSQL DDL tables with primary keys, indexes, foreign keys, and RLS policies.
- **Verifiable Quantitative NFR Floors**: Every requirement must define measurable numeric criteria (e.g. p95 API latency $< 150\text{ ms}$, LCP $< 1.2\text{ s}$, and 99.9% uptime SLA).

### Non-Functional Requirements (NFR Contract)
- **Document Coverage**: 100% of bounded contexts identified in PRD must map to corresponding ERD tables and API contract routes.
- **Audit Cadence**: PRD and blueprint files must be updated atomically on every completed feature phase or breaking schema migration.

#### Enforcement Protocol
1. **Detect**: When user requests a new project build.
2. **Pause**: Do NOT generate any code.
3. **Generate Assets (Zero-Slop Standard)**: Automatically draft `PRD.md`, `ERD.md`, `DOCUMENTATION.md`, and `ROADMAP.md` (or `PROGRESS.md`). Enforce `anti-slop`: zero marketing buzzwords; mandate concrete PostgreSQL DDL schemas, explicit REST/RPC contracts, verified latency NFR budgets, and mandatory Legal & Privacy Trio specifications (Privacy Policy, Terms & Conditions, and User Data Deletion).
4. **Review**: Present to user for approval/edits.
5. **Confirm**: Proceed to code generation ONLY after approval.
6. **Reference**: Cite these documents in all subsequent decisions.

#### PRD-as-Code Template (12 Sections)
> **Code Blueprint #1** (`markdown`, 74 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Phase 2: Post-Code Maintenance & Update Protocol

After every successful feature implementation:
1. **CHANGELOG.md**: Add entry under `[Unreleased]` (Keep-a-Changelog standard: Added/Changed/Fixed/Removed/Security).
2. **BLUEPRINT.md**: Update only if architecture, schema, stack, or entry points changed.
3. **PROGRESS.md**: Mark completed tasks `[x]`, update next steps.
4. **ADR**: Create a new ADR (`docs/adr/ADR-NNN-title.md`) if a significant architectural decision was made and update index (`docs/adr/README.md`).

#### Files Maintained Frequency Matrix
| File | Purpose | Update Frequency |
|---|---|---|
| `CHANGELOG.md` | User-facing list of changes | Every PR / feature |
| `BLUEPRINT.md` | Technical architecture overview | Major structural changes |
| `PROGRESS.md` | Development roadmap and status | Each work session |
| `docs/adr/` | Architecture Decision Records | Each key decision |

#### ADR Template
```markdown
# ADR-001: [Title]
**Status**: Accepted | Rejected | Proposed | Deprecated
**Date**: YYYY-MM-DD
**Deciders**: [Team/Individual]
## Context
[What motivated this decision?]
## Decision
[What is being decided?]
## Rationale
[Why this choice?]
## Consequences
**Positive:** / **Negative:**
## Superseded By
[ADR-XXX] (if applicable)
```

### 🎨 Automatic Visual Assets Generation Mandate (CRITICAL)
**MANDATORY**: When building a new application, use `generate_image` to create a custom logo. Use it as:
1. The primary application logo (header/navbar).
2. The website favicon (`favicon.ico`).
3. The Open Graph (OG) image for SEO (`og:image`).

### ⚖️ Mandatory Legal & Privacy Trio Mandate (CRITICAL)
**MANDATORY**: Every new application specification generated by `prd-architect` MUST mandate the implementation of the **Legal & Privacy Trio**:
1. **Privacy Policy / Kebijakan Privasi** (`/privacy` or `/privacy-policy`): Documenting all PII collections, third-party disclosures, retention limits, and data subject rights under UU No. 27/2022 (UU PDP) and GDPR.
2. **Terms & Conditions / Syarat & Ketentuan** (`/terms` or `/terms-and-conditions`): Legally binding terms covering service access, acceptable use, liability caps, and dispute resolution.
3. **User Data Deletion / Hapus Data** (`/delete-account` or `/data-deletion`): Public web URL + in-app settings action allowing users to request complete account and personal data erasure, wired to backend crypto-shredding endpoints.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `prd-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
