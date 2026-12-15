---
name: event-driven-architect
description: "Event-driven microservices, message queues, and event sourcing / Arsitektur event-driven, antrean pesan, dan event sourcing."
author: "Roedy Rustam"
version: "5.2.0"

---

# Event-Driven Architecture Expert (Transactional Outbox & Sagas 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 4 - Distributed Backend & Messaging Architecture) to decouple asynchronous services.
- **Downstream Cooperating Skills**:
  - `domain-driven-design-expert` — Source domain events directly from Aggregate Roots and bounded contexts.
  - `async-queue-temporal-expert` — Extend BullMQ queues with durable Temporal distributed saga orchestration.
  - `database-orm-expert` — Maintain transactional outbox schema tables and atomic SQL transaction boundaries.
  - `logging-error-tracking-expert` — Correlate distributed trace IDs (`x-trace-id`) across async event workers.
  - `session-memory-manager` — Persist event topology contracts and message schema checkpoints.

### Description
Production architectural guide for Event-Driven Architecture (EDA), asynchronous messaging topologies, and distributed consistency. Covers transactional Outbox patterns (preventing dual-write anomalies), distributed Saga orchestrations with compensating transactions, consumer idempotency keys, Event Sourcing, and message brokers (BullMQ v5, Apache Kafka / Redpanda, RabbitMQ, and AWS SQS).

### Trigger Conditions
- Decomposing synchronous HTTP request chains between microservices to prevent cascading failures.
- Designing high-volume asynchronous background workers (video rendering, batch billing, analytics).
- Preventing dual-write failures (e.g., writing to PostgreSQL succeeds, but publishing to message broker fails).
- Coordinating multi-service distributed transactions (Saga choreography vs orchestration).

### The Transactional Outbox Pattern (PostgreSQL / TypeScript)
Guarantees at-least-once delivery without distributed dual-write race conditions:

> **Code Blueprint #1** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Idempotent Consumer Pattern (BullMQ / Redis)
Ensures duplicate messages delivered by the broker do not cause duplicate charges:

> **Code Blueprint #2** (`typescript`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Concurrent Outbox Relay Worker (`FOR UPDATE SKIP LOCKED` + DLQ Transition)
Poll the transactional `outbox_events` table safely across multiple worker replicas without duplicate publishing or lock contention:

> **Code Blueprint #3** (`typescript`, 71 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Distributed Saga Orchestrator with Compensating Rollback (TypeScript)
When a business workflow spans multiple bounded contexts (e.g., Reserve Inventory $\rightarrow$ Charge Card $\rightarrow$ Issue Shipment), execute compensating steps in reverse order on failure:

> **Code Blueprint #4** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Key Event-Driven Invariants
1. **Never Make Synchronous State Mutations Over HTTP**: Service A should not call Service B's `/mutate` endpoint synchronously. Publish an event and let Service B consume it asynchronously.
2. **Always Enforce Idempotency**: Network retries will cause message duplicates. Every consumer MUST check an `idempotency_key` or message UUID before executing side effects.
3. **Dead Letter Queues (DLQ)**: Failed jobs must be routed to a DLQ after 3-5 retries with exponential backoff to prevent poison pills from blocking the queue.
4. **No Dual-Write Without Outbox**: Never call `kafka.send()`, `queue.add()`, or `eventBus.publish()` directly inside an HTTP handler alongside a separate database commit; always persist to `outbox_events` in the same SQL transaction and relay with `FOR UPDATE SKIP LOCKED`.
5. **Partition Ordering by Aggregate ID**: Route domain events to broker partitions keyed by `aggregate_id` so state transitions for a single entity are processed strictly in order.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `event-driven-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
