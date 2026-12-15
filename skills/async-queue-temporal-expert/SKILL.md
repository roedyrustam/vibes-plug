---
name: async-queue-temporal-expert
description: "Async queues, distributed cron scheduling, durable sagas: BullMQ v5, Inngest, Trigger.dev, and Temporal.io / Antrean async, penjadwalan cron terdistribusi, & workflow tahan-gagal: BullMQ, Inngest, Trigger.dev, Temporal."
author: "Roedy Rustam"
version: "5.2.0"

---

# Async Queue & Durable Workflow Expert (2026 Unified Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Triggers & APIs**: `api-design-expert`, `js-backend-expert`, `database-orm-expert`
- **Billing & Payment Sagas**: `saas-billing`, `payment-gateway-expert`, `doku-payment-gateway`
- **Scheduled & Recurring**: `event-driven-architect`, `n8n-automation-expert`, `pdf-document-generation-expert`
- **Resilience & Observability**: `error-resilience-expert`, `data-telemetry-expert`, `logging-error-tracking-expert`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `chatbot-messaging-expert`, `durable-agent-execution-expert`

### Purpose & Overview
Unified production-grade guide for background execution pipelines, async job queues, and distributed state machines. Covers the full spectrum from simple Redis-backed task queues to complex multi-service sagas with compensating rollbacks.

### 3-Tier Execution Model
| Tier | Engine | Best For |
|------|--------|----------|
| **Tier 1: Redis Task Queues** | BullMQ v5 | High-throughput worker jobs, priority queues, rate limiting, DLQ |
| **Tier 2: Serverless Durable Tasks** | Trigger.dev v3 / Inngest | Step-checkpointed tasks, automatic resume across crashes, zero infra |
| **Tier 3: Distributed Sagas** | Temporal.io | Multi-service orchestration, compensating rollbacks, long-running workflows |

### Core Capabilities
1. **Idempotency & Deduplication**: Deterministic `jobId` keys prevent double billing or duplicate emails.
2. **Dead Letter Queues (DLQ)**: Auto-relocate permanently failing jobs for audit and alerting.
3. **Exponential Backoff with Jitter**: Prevents thundering herds on upstream services.
4. **Tenant Priority Queues**: VIP/enterprise tiers get lower BullMQ priority numbers (higher throughput).
5. **Durable State Machines**: Workflows survive restarts, deployments, and network partitions.
6. **Saga Compensations**: Multi-step transactions with automated reverse-order rollbacks.

---

### Tier 1: BullMQ v5 — Redis Task Queues (TypeScript)

> **Code Blueprint #1** (`typescript`, 61 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Tier 2: Trigger.dev v3 — Serverless Durable Tasks

> **Code Blueprint #5** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Tier 3: Temporal.io — Distributed Saga with Compensations

> **Code Blueprint #2** (`typescript`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

> **Temporal Determinism Rule**: Never use `Math.random()`, `Date.now()`, or direct DB calls inside workflow files. Run them inside activities.

---

### Tier 4: BullMQ `FlowProducer` Parent-Child Fan-Out/Fan-In DAG (TypeScript)
Coordinate parallel child chunk workers (e.g., document OCR pages or multi-tenant invoice batches) and trigger the parent aggregation job only after all children succeed:

> **Code Blueprint #3** (`typescript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Tier 5: Long-Running Temporal Activity Heartbeat & Cooperative Cancellation (TypeScript)
Long-running activities (video transcoding, large dataset exports) must emit periodic heartbeats with checkpoint progress so Temporal detects stalled workers quickly and resumes from the last saved cursor:

> **Code Blueprint #4** (`typescript`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Mandatory `maxRetriesPerRequest: null` on BullMQ Redis Connections**: BullMQ blocking commands (`BRPOPLPUSH` / `BZPOPMIN`) crash if `ioredis` uses the default `maxRetriesPerRequest: 20`.
- **Strict Temporal Workflow Determinism**: Files imported by `@temporalio/workflow` must never call `Date.now()`, `Math.random()`, `process.env`, `fetch()`, or filesystem/DB I/O directly; isolate all non-deterministic side effects inside Activities.
- **Deterministic Business `jobId` Deduplication**: Always pass a deterministic `jobId` derived from the domain idempotency key (`jobId: \`notif_${idempotencyKey}\``) when enqueueing jobs.
- **Pointer-Only Queue Payloads**: Never push multi-megabyte buffers or raw PDFs into Redis/Temporal job payloads; upload blobs to S3/R2 and pass only the object key URI.

---

### Implementation Checklist
- [ ] Configure `maxRetriesPerRequest: null` on ioredis for BullMQ v5.
- [ ] Use deterministic `jobId` from business logic (`order_${orderId}`) for deduplication.
- [ ] Forward permanently dead jobs to DLQ via `worker.on('failed')` listener.
- [ ] Implement rate limiting via worker `limiter` to protect third-party APIs.
- [ ] Enforce deterministic code inside Temporal workflows (activities for side-effects).
- [ ] Store large payloads in S3/R2; pass only IDs through queues.
- [ ] Implement Saga rollback handlers for multi-step distributed payments.

## Orchestration & Integration
- Integrates with: `js-backend-expert`, `error-resilience-expert`, `saas-billing`, `doku-payment-gateway`, `data-telemetry-expert`.


---
### Consolidated Distributed Cron Scheduling
Includes Redis-locked idempotent cron jobs, Vercel Cron, Inngest scheduled functions, and BullMQ repeatable queues — see [references/cron-scheduler-expert.md](references/cron-scheduler-expert.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `async-queue-temporal-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
