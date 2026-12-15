---
name: fullstack-expert
description: "Polyglot fullstack development: TypeScript, Python, Go, and Rust / Pengembangan fullstack polyglot: TypeScript, Python, Go, dan Rust."
author: "Roedy Rustam"
version: "5.2.0"

---

# Fullstack Expert (2026 Polyglot & Systems Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Frontend & Fullstack DX**: `senior-frontend`, `nextjs-app-router-expert`, `design-system-architect`, and `monorepo-architect` for shared workspace types and end-to-end type safety.
- **Polyglot Backends**: `js-backend-expert`, `python-programming-expert`, `go-programming-expert`, and `rust-programming-expert` for heterogeneous microservices and high-throughput pipelines.
- **Contracts & APIs**: `api-design-expert`, `spec-driven-development-expert`, and `graphql-apollo-expert`.
- **Database & State**: `database-orm-expert` (Prisma/Drizzle/SQLx) and `vector-db-rag-expert` (pgvector).
- **Quality & Anti-Slop**: `anti-slop`, `autonomous-tdd-debugger`, and `e2e-testing-expert`.
- **Master Orchestrator**: `brainstorming` and `zero-to-prod-orchestrator`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `legacy-code-translator`, `domain-driven-design-expert`

### Description
Expert-level fullstack development across multiple languages and frameworks. Focuses on polyglot backend architectures, system design patterns (Event-Driven Saga, CQRS), API contracts (OpenAPI 3.1, gRPC), and monorepo shared types.

### Trigger Conditions
- Choosing the right language and framework for a multi-service architecture.
- Designing API contracts (REST, gRPC, Hono RPC) between heterogeneous services.
- Implementing distributed system design patterns (Saga, CQRS).
- Setting up a polyglot monorepo with shared types across frontend and backend.

---

### 2026 Polyglot Architecture Matrix

> For comprehensive frontend UI architecture, see `senior-frontend` and `nextjs-app-router-expert`.
> For dedicated AI agent workflows and LLM integrations, see `ai-llm-integration-expert` and `multi-agent-orchestration`.

| Language | Primary Frameworks | Ideal Workloads |
|---|---|---|
| **TypeScript** | Hono, Fastify 5, NestJS | Serverless, Edge APIs, type-safe RPC |
| **Python** | FastAPI 0.115+, Django 5 | Data science, LLM orchestration, async queues |
| **Go** | net/http (Go 1.25+), Gin, Echo | Ultra-high throughput microservices, networking, CLIs |
| **Rust** | Axum 0.8, Actix-web 4 | High-performance compute, memory safety, WASM |

#### Infrastructure & Multi-Service Storage
- **Primary OLTP**: PostgreSQL with connection pooling (PgBouncer / Supavisor).
- **Analytics OLAP**: ClickHouse / DuckDB for high-speed aggregations.
- **Cache & Ephemeral State**: Redis / Upstash with TTL.
- **Vector Search**: pgvector or Qdrant for semantic search.

---

### API Design Standards

#### REST — OpenAPI 3.1
> **Code Blueprint #2** (`yaml`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### gRPC — Protocol Buffers (`proto3`)
> **Code Blueprint #3** (`protobuf`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### Microservice Patterns

#### Event-Driven (Saga Pattern with Compensations)
```
Order Service ──publishes──> "order.created" ──> Payment Service
                                                      │
                                               ┌──────┴──────┐
                                          success?       failure?
                                               │               │
                                    "payment.succeeded"  "payment.failed"
                                               │               │
                                       Inventory Service  Order Service
                                       (reserve stock)    (cancel order)
```

#### CQRS (Command Query Responsibility Segregation)
- **Write side**: Commands validate and update the primary relational database.
- **Read side**: Events project into read-optimized denormalized views or ClickHouse tables for high-frequency queries.

---

### AI-Native Backend Integration
> **Code Blueprint #1** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Monorepo with Shared Types
```typescript
// packages/types/src/index.ts — single source of truth
export interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro' | 'enterprise';
  isSuperAdmin: boolean;
}
```

### Production Security Checklist
- [ ] User inputs validated with Zod / Pydantic on the server.
- [ ] Parameterized queries enforced across all database layers.
- [ ] Rate limiting on all public endpoints (`rate-limit-abuse-prevention`).
- [ ] Super Admin routes strictly isolated to dedicated subdomain.

### Hard Guardrails (Declarative Invariants)
1. **End-to-End Type Safety & Single Source of Truth**:
   - Shared domain models and DTOs MUST be declared in shared workspace packages (e.g., `packages/types` or TypeSpec schemas). Re-declaring untyped ad-hoc object structures on the client or server without contract verification is strictly prohibited.
2. **Strict Server-Side Validation Boundary**:
   - Client-side form validation is for user feedback only; every backend endpoint across TypeScript, Python, Go, or Rust MUST independently re-validate all incoming payloads through strict schema validators (Zod, Pydantic, validator tags).
3. **Parameterized Persistence Invariant**:
   - Database operations across all polyglot services MUST use parameterized queries, typed ORMs (Drizzle, Prisma, SQLx), or prepared statements. Raw string interpolation in SQL or NoSQL queries is strictly prohibited.
4. **Isolated Super-Admin & Sensitive Route Guard**:
   - Super-admin dashboards and privileged mutations MUST be isolated to dedicated subdomain routes with multi-factor authentication (MFA) and RBAC verification, never exposed on unauthenticated public client paths.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `fullstack-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `fullstack-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
