---
name: domain-driven-design-expert
description: "Domain-Driven Design (DDD), aggregates, bounded contexts, and CQRS / Desain Berbasis Domain (DDD), aggregate, bounded context, dan CQRS."
author: "Roedy Rustam"
version: "5.2.0"
---

# Domain-Driven Design (DDD) Expert (Strategic & Tactical 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

#### 3. Transactional Outbox Relay & Aggregate Event Dispatcher / Relay Outbox Transaksional & Dispatcher Event

> **Code Blueprint #5** (`typescript`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

## Orchestration & Integration
Connects and orchestrates with domain skills:
- **Architecture & Modularity**: `scalability-clean-code` (SOLID, Hexagonal/Ports & Adapters), `event-driven-architect` (Domain Events, Kafka/RabbitMQ), and `saas-architect` (Bounded Context isolation).
- **Persistence & Mapping**: `database-orm-expert` (Repository pattern, Data Mappers, pure domain models without ORM leakage), `double-entry-ledger-fintech-expert`.
- **Formal Verification & Quality**: `formal-spec-z3-verifier` (mathematical invariant verification) and `anti-slop` (pure domain model hygiene, zero anemic domain models).
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` (Phase 2 & Phase 3: Domain Discovery & Architecture).

### Description
Comprehensive architectural guide for tackling core business complexity using Domain-Driven Design (DDD). Covers Strategic Design (Bounded Contexts, Context Mapping, Anti-Corruption Layers, Ubiquitous Language) and Tactical Design (immutable Value Objects, Aggregate Roots, Domain Events, Repositories, Specification pattern, and CQRS separation).

### 1. Strategic & Tactical DDD Pattern Matrix

| DDD Pattern | Architectural Role | Boundary Rule | Anti-Pattern to Reject |
| :--- | :--- | :--- | :--- |
| **Bounded Context** | Autonomous semantic boundary (`Billing`, `Identity`, `Catalog`) | Communicates across contexts via Domain Events or Anti-Corruption Layer (ACL) | Sharing mutable ORM database models across microservice boundaries |
| **Value Object** | Immutable domain measure (`Money`, `Percentage`, `EmailAddress`) | Validated on construction; equality by structural value, never by ID | Primitive Obsession (passing raw `number` for currency or `string` for status) |
| **Aggregate Root** | Transactional consistency boundary (`OrderAggregate`, `InvoiceAggregate`) | 1 transaction = 1 Aggregate Root mutated; referenced externally only by ID | Modifying child entities directly or spanning 5 aggregates in one lock |
| **Anti-Corruption Layer (ACL)** | Translates external 3rd-party payloads (Stripe/DOKU/Legacy) into pure Domain types | Lives in the Infrastructure layer (`src/infrastructure/acl/`) | Leaking external webhook DTO shapes into core Domain Entities |

### 2. Tactical Pattern: Immutable Value Object & Aggregate Root (TypeScript)

> **Code Blueprint #1** (`typescript`, 92 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### 3. Production Verification Checklist
- [ ] **Model Purity**: Domain Entities and Value Objects in `src/domain/` have zero imports from ORM (`drizzle-orm`, `@prisma/client`) or HTTP (`hono`, `next`, `express`) packages.
- [ ] **Access Strictly Through Aggregate Roots**: Child entities are mutated exclusively via invariant-checked methods on their Aggregate Root.
- [ ] **Optimistic Concurrency Version**: Every Aggregate Root tracks a monotonic `version` column checked during `Repository.save()` to prevent lost updates.
- [ ] **Anti-Corruption Layer (ACL)**: External API responses and webhooks are mapped through an ACL translator before entering the domain layer.

---

#### Transactional Outbox & Domain Event Dispatcher (TypeScript)
> **Code Blueprint #2** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Composable Specification Pattern & Optimistic Concurrency Repository (TypeScript)
Encapsulate complex domain business rules into reusable, unit-testable `Specification<T>` objects and enforce optimistic locking (`version`) on repository persistence:

> **Code Blueprint #3** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Anti-Corruption Layer (ACL) External Webhook Translator (TypeScript)
Never leak external payment gateway or legacy ERP JSON payloads into core Domain Entities. Translate and validate at the infrastructure boundary:

> **Code Blueprint #4** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Strict Domain Layer Purity**: Files inside `src/domain/` must never import ORM packages (`drizzle-orm`, `@prisma/client`, `typeorm`), HTTP frameworks (`next`, `hono`, `express`), or cloud SDKs.
- **Single Aggregate Root Per Transaction**: Each database transaction must mutate at most one Aggregate Root instance; cross-aggregate side effects must propagate asynchronously via Domain Events.
- **Value Object Immutability**: Monetary amounts, percentages, and identifiers must be encapsulated in immutable Value Objects using `bigint` minor units—never raw IEEE-754 `number` floats.
- **Mandatory Optimistic Concurrency Control**: Every Aggregate Root repository `save()` operation must assert `WHERE id = $1 AND version = $2` and increment `version` atomically.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `domain-driven-design-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
