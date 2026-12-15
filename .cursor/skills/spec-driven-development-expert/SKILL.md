---
name: spec-driven-development-expert
description: "Spec-Driven Development: TypeSpec, OpenAPI 3.1, Swagger UI, Orval/openapi-fetch typed codegen, and contract testing / Pengembangan berbasis spesifikasi: TypeSpec, OpenAPI 3.1, Swagger UI, codegen Orval/openapi-fetch, dan kontrak."
author: "Roedy Rustam"
version: "5.2.0"

---

# 📐 Spec-Driven Development (SDD) & Contract-First Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Specs & Discovery**: `prd-architect`, `brainstorming`, `domain-driven-design-expert`
- **Contract & Spec Tooling**: `api-design-expert`, `autonomous-api-drift-healer`
- **Formal Verification & Typing**: `formal-spec-z3-verifier`, `typescript-expert`, `ai-prompt-engineering-expert`
- **Testing & Verification**: `autonomous-tdd-debugger`, `e2e-testing-expert`, `property-mutation-testing-expert`
- **Backend Implementation**: `js-backend-expert`, `database-orm-expert`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `graphql-apollo-expert`

### Description
Spec-Driven Development (SDD) is the foundational engineering antidote to unstructured AI code generation. Instead of prompting AI agents to write code directly from vague conversational prompts, SDD enforces a strict **Contract-First Lifecycle**: formal, machine-readable specifications (TypeSpec, OpenAPI 3.1, JSON Schema Draft 2020-12, Gherkin BDD, and Pact Consumer-Driven Contracts) are authored, linted, and mathematically verified *before* any production code or test suite is generated.

This skill equips the AI agent to act as a **Principal Specifications Architect**, turning business requirements into unambiguous type-safe schemas, executable behavioral specifications, and automated contract drift verification pipelines.

### Trigger Conditions
Activate this skill when:
- Designing new microservices, REST APIs, or full-stack application contracts.
- Defining cross-team or cross-agent API boundaries before parallel development.
- Preventing schema drift between frontend clients and backend services.
- Implementing Consumer-Driven Contract testing with Pact and Vitest.
- Authoring high-level modular API definitions using Microsoft TypeSpec (`tsp`).
- Translating PRD functional requirements into executable Gherkin behavioral scenarios (`.feature` files).

---

### The 5 Laws of Spec-Driven Development (SDD Invariants)

1. **Spec as Single Source of Truth (SSoT)**:
   - Code never dictates the specification; the specification generates or strictly validates the code.
   - Hand-edited DTOs or models without corresponding spec updates are treated as anti-slop violations.

2. **Zero-Drift Bi-Directional Gate**:
   - Every CI/CD commit verifies client and server implementations against the canonical specification using Spectral linter and schema validators.

3. **Behavioral Invariant Locking (BDD)**:
   - Business edge cases are locked as executable Gherkin scenarios with deterministic Given-When-Then steps before feature coding commences.

4. **Hermetic Mockability**:
   - Specifications must be immediately compilable into zero-latency mock servers (e.g. Prism, MSW) allowing frontend and backend swarms to develop concurrently.

5. **Strict Semantic Versioning & Non-Breaking Evolution**:
   - Field removals or type mutations must follow a formal deprecation schedule. Breaking schema changes without major version bumps are rejected at the linting stage.

---

### Production Specification Examples

#### 1. Microsoft TypeSpec Schema Definition (`specs/billing-api.tsp`)

> **Code Blueprint #1** (`tsp`, 116 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. Executable Gherkin Behavioral Specification (`specs/features/invoice-settlement.feature`)

> **Code Blueprint #2** (`gherkin`, 38 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. Automated Consumer-Driven Contract Test (`tests/contracts/billing.contract.test.ts`)

> **Code Blueprint #3** (`typescript`, 82 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Spec-First Authority & Zero Spec Drift**:
   - The TypeSpec / OpenAPI specification is the canonical Single Source of Truth (SSOT). Code, database models, and client SDKs MUST be generated or validated against the spec; never hand-code endpoints that diverge from the spec.
2. **Strict Schema Parsing on Request Boundaries**:
   - All server route handlers MUST parse incoming `request.body` and query parameters using strict generated schemas (Zod or TypeSpec codegen) before accessing business fields. Direct unvalidated access is prohibited.
3. **No Unsafe Type-Casting Bypasses (`as any` / `as unknown as T`)**:
   - Implementations MUST NOT bypass spec type contracts using force-casting (`as any` or `as unknown as T`). All boundary payloads must be proven compliant at runtime and compile time.
4. **Mandatory BDD / Contract Verification Tests**:
   - Every domain feature specification MUST be accompanied by executable Gherkin scenarios or consumer-driven contract tests (Pact / Vitest) that run in CI gates.


---
### Consolidated OpenAPI 3.1 & Typed Codegen
Includes OpenAPI 3.1 specs with strict `operationId`, Swagger UI, Orval TanStack Query v5 hooks, and `openapi-fetch` typed clients — see [references/openapi-swagger-codegen-expert.md](references/openapi-swagger-codegen-expert.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `spec-driven-development-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
