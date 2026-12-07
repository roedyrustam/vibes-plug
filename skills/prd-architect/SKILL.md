---
name: prd-architect
description: "Continuous PRD, ERD, and architectural documentation generation / Pembuatan dokumen PRD, ERD, dan arsitektur sistem secara kontinu."
author: "Roedy Rustam"
version: "4.8.0"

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
```markdown
# Product Requirements Document (PRD)
**Project**: [Project Name]
**Version**: 1.0.0
**Status**: Draft | In Review | Approved
**Created**: YYYY-MM-DD
**Last Updated**: YYYY-MM-DD

---
## 1. Executive Summary
[2-3 sentences: What is this product? Who is it for? What problem does it solve?]

## 2. Problem Statement
**Problem**: [Clear description]
**Target Users**: [Specific segments]
**Current Pain Points**: [List]

## 3. Goals & Success Metrics
| Goal | Metric | Target |
|---|---|---|
| [Goal] | [Metric] | [Target] |

## 4. User Personas
### Persona 1: [Name]
- **Role**: [Job title]
- **Goals**: [What they want to achieve]
- **Frustrations**: [What currently doesn't work]
- **Key Behaviors**: [How they'll use this product]

## 5. Feature Requirements
### MVP Features (Must Have — v1.0)
- [ ] **[Core Business Feature]**: [Description. Acceptance criteria: ...]
- [ ] **Legal & Privacy Trio (Mandatory)**: Functional implementations for (1) Privacy Policy (`/privacy`), (2) Terms & Conditions (`/terms`), and (3) User Data Deletion (`/delete-account` or `/data-deletion` + backend deletion endpoint) compliant with UU No. 27/2022 (UU PDP), GDPR Art. 17, Apple 5.1.1(v), and Google Play Data Safety policies.
### Phase 2 Features (Should Have — v1.x)
- [ ] **[Feature Name]**: [Description]
### Future Features (Nice to Have — v2.0+)
- [ ] **[Feature Name]**: [Description]

## 6. Technical Architecture
### Stack Decision
| Layer | Technology | Rationale |
|---|---|---|
| [Layer] | [Technology] | [Reason] |
### Architecture Decisions (ADRs)
- **ADR-001**: [Decision title] — [Decision made and why]
### Multi-Entry Points (if SaaS)
| Entry Point | Domain | Purpose |
|---|---|---|
| [Entry] | [Domain] | [Purpose] |

## 7. Data Model (High-Level)
users ──belongs_to──> workspaces (via workspace_members)
workspaces ──has_many──> projects

## 8. User Flows
### Primary Flow: [Name]
1. User [action 1]
2. System [response 1]

## 9. Non-Functional Requirements
| Requirement | Target |
|---|---|
| Performance | LCP < 2.5s, INP < 200ms |
| Compliance & Privacy | UU No. 27/2022 (UU PDP), GDPR Art. 17, Apple 5.1.1(v), Google Play Data Safety |

## 10. Out of Scope
- [Explicitly excluded item]

## 11. Open Questions
- [ ] [Question that needs decision]

## 12. Approval & Sign-off
| Stakeholder | Role | Status |
|---|---|---|
| [Name] | [Role] | [Status] |
```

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

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec prd-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 API Gateway Latency < 85ms, OpenAPI 3.1 / TypeSpec strict schema parity, RFC 9457 Problem Details error contracts, Idempotency-Key enforcement; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `prd-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
