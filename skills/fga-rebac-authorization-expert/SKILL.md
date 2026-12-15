---
name: fga-rebac-authorization-expert
description: "Fine-grained ReBAC authorization (OpenFGA, SpiceDB) and permissions / Otorisasi granular ReBAC (OpenFGA, SpiceDB) dan kontrol izin."
author: "Roedy Rustam"
version: "5.2.0"

---

# Fine-Grained Authorization (FGA) & ReBAC Expert (2026 Zanzibar Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Identity & Authentication**: `authentication-identity-expert`, `passkeys-webauthn-identity-expert`, `zero-trust-secret-vault`
- **Multi-Tenant SaaS & Database**: `saas-multi-tenant`, `database-orm-expert`, `supabase-security-expert`
- **Permission-Aware AI & RAG**: `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `ai-safety-governance-expert`
- **Formal Verification & Lifecycle**: `formal-spec-z3-verifier`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Enterprise authorization engineering guide for **Relationship-Based Access Control (ReBAC)** modeled on **Google Zanzibar** (**OpenFGA**, **SpiceDB**, **Permify**) and attribute/policy engines (**AWS Cedar**, **Cerbos**). Moves beyond flat `user.role === 'admin'` checks to model nested organizational hierarchies (`Organization -> Team -> Folder -> Document`), sub-millisecond permission checks (`Check(user, relation, object)`), and **Permission-Aware Vector RAG** so AI agents never leak unauthorized documents across users.

### Trigger Conditions
- Designing B2B SaaS permissions with nested inheritance (Workspace $\rightarrow$ Project $\rightarrow$ Document sharing).
- Integrating OpenFGA, SpiceDB, or AWS Cedar into API middlewares.
- Enforcing document-level access control on pgvector / RAG knowledge retrieval pipelines.
- Replacing brittle, deeply nested SQL permission joins with relationship tuples.

### Hard Guardrails (Declarative Invariants)
- **Pin `authorizationModelId` in Production**: Always configure `OpenFgaClient` with an explicit immutable `authorizationModelId` in production so schema edits never alter live permission evaluations without a controlled rollout.
- **Eliminate N+1 Check Loops**: Never call `.check()` inside a `for` loop or `.map()`; use `batchCheck` for known object sets or `listObjects` for collection filtering in a single round-trip.
- **Never Grant Privileged Relations to `user:*`**: Restrict public wildcard subjects (`user:*`) strictly to read-only relations (`viewer`); never bind `user:*` to `owner`, `admin`, `editor`, or `can_write`.
- **Pre-Filter Vector RAG Queries**: Resolve accessible document IDs via `listObjects` before querying `pgvector` (`WHERE document_id = ANY($1)`); never filter top-K embeddings post-search.
- **Transactional Outbox for Tuple Sync**: Write relationship tuple changes to a PostgreSQL transactional outbox table inside the same ACID transaction as the domain mutation, then relay idempotently to OpenFGA/SpiceDB.
- **Propagate Consistency Tokens on Write-to-Read Paths**: Pass `ZedToken` (SpiceDB) or `ConsistencyPreference.HigherConsistency` (OpenFGA) immediately after permission revocations to prevent the "New Enemy" stale-cache vulnerability.

---

### Authorization Paradigm Selection Matrix

| Paradigm | Engine Examples | Granularity | Best Use Case |
| :--- | :--- | :---: | :--- |
| **RBAC (Role-Based)** | Custom JWT claims, Clerk Org Roles | Coarse | Simple tenant roles (`owner`, `admin`, `member`) |
| **ABAC (Attribute-Based)** | AWS Cedar, Cerbos, OPA | Medium-High | Context rules (IP range, time window, department, spend limit) |
| **ReBAC (Relationship-Based)** | OpenFGA, SpiceDB (Zanzibar) | Ultra-Fine | Google Drive / Notion / Linear nested resource sharing & graphs |

---

### Core Implementation Patterns

#### 1. OpenFGA Authorization Model DSL (Nested Inheritance)
> **Code Blueprint #5** (`dsl`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

#### 2. Type-Safe ReBAC Enforcement & Permission-Aware RAG Pre-Filter (TypeScript)
Never perform vector similarity search first and filter unauthorized chunks in memory afterward (which starves top-K results). Always resolve authorized object IDs or security principals first and push them into the vector query filter:

> **Code Blueprint #1** (`typescript`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 3. SpiceDB Zanzibar Client with ZedToken Consistency Routing (TypeScript)
Prevent the classic "New Enemy" problem (stale read allowing revoked access) by propagating `ZedToken` across write-to-read causal boundaries:

> **Code Blueprint #2** (`typescript`, 109 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 4. OpenFGA ABAC Conditions (CEL Time-Bound & IP-Restricted Grants)
Combine Zanzibar relationship graphs with Google CEL attribute conditions for expiring contractor access or corporate CIDR restrictions:

```dsl
model
  schema 1.1

type user

type document
  relations
    define owner: [user]
    define viewer: [user, user with non_expired_grant] or owner

condition non_expired_grant(current_time: timestamp, expires_at: timestamp) {
  current_time < expires_at
}
```

---

#### 5. BatchCheck & HigherConsistency Evaluation (`@openfga/sdk`)
Evaluate dozens of object permissions in a single network call using `batchCheck` and bypass read caches with `ConsistencyPreference.HigherConsistency` right after ACL mutations:

> **Code Blueprint #3** (`typescript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### 6. PostgreSQL Transactional Outbox for Atomic ReBAC Tuple Synchronization
Never dual-write to PostgreSQL and OpenFGA in separate non-transactional network calls. Persist tuple mutations in a PostgreSQL outbox table within the same ACID transaction and relay with `FOR UPDATE SKIP LOCKED`:

> **Code Blueprint #6** (`sql`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

#### 7. Automated OpenFGA Model Regression Test Suite (`fga/tests/document-model.fga.yaml`)
Run `fga model test --tests fga/tests/document-model.fga.yaml` in CI on every PR to prove inheritance rules and prevent accidental privilege escalation:

> **Code Blueprint #4** (`yaml`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### Verification Checklist
- [ ] Every resource mutation endpoint verifies object-level authorization (`Check(user, can_write, object)`) to prevent IDOR vulnerabilities.
- [ ] Vector RAG pipelines filter embeddings by authorized document IDs (`WHERE document_id = ANY($1)`) prior to LLM context injection.
- [ ] Relationship tuples are deleted atomically within the same saga/outbox flow when underlying database entities are deleted.
- [ ] Zanzibar consistency tokens (`ZedToken` / `consistency: HIGHER_CONSISTENCY`) are passed after permission mutations to prevent New-Enemy stale reads.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `fga-rebac-authorization-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
