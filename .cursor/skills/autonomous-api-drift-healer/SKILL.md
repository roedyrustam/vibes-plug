---
name: autonomous-api-drift-healer
description: "Autonomous API schema drift detection and breaking change healing / Deteksi drift skema API otonom dan perbaikan breaking change."
author: "Roedy Rustam"
version: "5.2.0"

---

# autonomous-api-drift-healer — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Specs & Contract SSoT**: `api-design-expert`, `spec-driven-development-expert`, `prd-architect`
- **Client & SDK Codegen**: `spec-driven-development-expert`, `typescript-expert`, `tanstack-query-expert`
- **Testing & Verification Sandbox**: `e2e-testing-expert`, `wasm-edge-computing-expert`, `autonomous-tdd-debugger`
- **Debt Auditing & Cleanup**: `zero-tech-debt-auditor`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`

### Description
Production guide for architecting autonomous API drift detection and self-healing pipelines across microservices and fullstack applications. Continuously analyzes schema differences across OpenAPI 3.1 specifications, gRPC Protocol Buffers, and GraphQL schemas, automatically synthesizing backward-compatible adapter layers, updating frontend Zod schemas, and issuing self-healing pull requests to eliminate client-server desynchronization.

### Trigger Conditions
Activate this skill when:
- Backend API endpoints or payload schemas are updated and frontend client calls risk desynchronization.
- Migrating between major API versions while requiring zero downtime for existing mobile and web clients.
- Auditing microservice contracts for breaking changes prior to deployment.
- Generating automated backward-compatibility shims when deprecating legacy fields.

---

### Core Concepts & Patterns

#### 1. API Drift Classification Taxonomy

| Drift Type | Severity | Impact | Self-Healing Strategy |
| :--- | :--- | :--- | :--- |
| **Field Renaming** | High (Breaking) | Old clients crash on `undefined` property | Synthesize getter shim translating old field name to new name |
| **New Required Param** | High (Breaking) | Old client requests rejected with 400 Bad Request | Introduce server-side default fallback in middleware |
| **Type Broadening** (e.g. `string` $\to$ `string \| string[]`) | Medium | Downstream callers may fail on single-item assumptions | Synthesize client normalizer normalizing to array |
| **Field Addition (Optional)** | Low (Additive) | Non-breaking | Regenerate TypeScript types and Zod schemas automatically |

#### 2. Autonomous Schema Drift Detector (TypeScript Implementation)

> **Code Blueprint #1** (`typescript`, 71 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Continuous Self-Healing Loop

> **Code Blueprint #2** (`text`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Best Practices

1. **Enforce Contract Verification in CI**: Block merge requests that introduce unannounced breaking schema changes without adapters.
2. **Auto-Generate Compatibility Shims**: When deprecating fields, keep them active for at least one minor release cycle via transformation adapters.
3. **Keep Zod Schemas Synchronized**: Automatically run code generation from OpenAPI specs so frontend types and runtime validators stay in lockstep.
4. **Log Adapter Usage**: Track telemetry on how often legacy adapters are triggered to safely decommission them when usage reaches zero.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Operational Risk | Engineering Remedy |
| :--- | :--- | :--- |
| Deleting an API field without client audit | Instant client crashes on mobile apps where updates are delayed | Mark field `@deprecated` and synthesize compatibility getter |
| Silently ignoring unmapped fields | Data loss and corrupted downstream state | Validate payloads strictly using Zod `.strict()` or `.passthrough()` |
| Manual manual updating of API types | Drift builds up, leading to painful quarterly migrations | Automate codegen via `openapi-typescript` on every commit |

---

#### Runtime Schema Drift Detector & Adapter Coercer (TypeScript)
> **Code Blueprint #3** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Strict Prohibition of Silent Property Removal**:
   - Removing or renaming an API response or request property without generating a backward-compatible translation shim or migration adapter is strictly prohibited.
2. **Mandatory Runtime Schema Synchronization**:
   - Client validators (Zod / TypeSpec) MUST be regenerated or updated concurrently with API contract modifications. Manual untyped client property access bypassing schema validation is forbidden.
3. **Strict Prohibition of Unversioned Breaking Changes**:
   - Breaking schema changes (new required request parameters, changing existing primitive types) MUST either declare a server-side default fallback or be versioned under an explicit route prefix (`/v2/`).
4. **Adapter Deprecation Telemetry & Sunsetting**:
   - Synthesized backward-compatibility adapters MUST attach telemetry logging or deprecation headers (`Sunset: ...`) to enable data-backed decommissioning.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `autonomous-api-drift-healer` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
