---
name: durable-agent-execution-expert
description: "Durable agent execution, Temporal AI workflows, and state replay / Eksekusi agen AI tahan-gagal, workflow Temporal, dan replay state."
author: "Roedy Rustam"
version: "5.2.0"

---

# Durable Agent Execution & Crash-Resilient Workflow Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Async Queues & Distributed Sagas**: `async-queue-temporal-expert`, `event-driven-architect`, `error-resilience-expert`
- **AI Agents & Orchestration**: `multi-agent-orchestration`, `ai-llm-integration-expert`, `a2a-agent-protocol-expert`, `agentic-memory-architect`
- **Edge & Serverless Runtimes**: `cloudflare-workers-expert`, `js-backend-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production engineering guide for building **crash-proof, long-running AI Agents** using **Durable Execution Engines** (**Temporal.io**, **Restate**, **Cloudflare Workflows**, and **LangGraph Durable Checkpointers**). Standard HTTP handlers fail when an LLM loop takes 5 minutes, hits a rate-limit, or waits 48 hours for human approval. Durable execution journals every LLM call and tool result so if a worker container crashes at step 9 of 10, it resumes immediately at step 9 without re-billing tokens or re-executing side effects.

### Trigger Conditions
- Building autonomous coding, research, or FinTech reconciliation agents that run for minutes, hours, or days.
- Implementing Human-in-the-Loop (HITL) approval gates where an agent pauses execution without holding open a server thread.
- Preventing duplicate LLM token charges or duplicate external API calls when a worker restarts mid-loop.
- Deploying stateful multi-step workflows on Cloudflare Workflows or Restate.

### Hard Guardrails (Declarative Invariants)
- **Wrap All Non-Deterministic Operations in Journaled Steps**: Never invoke LLM APIs, `fetch()`, `Date.now()`, `Math.random()`, or `crypto.randomUUID()` directly inside a workflow orchestrator body; wrap every side effect inside `step.do()` or a Temporal Activity.
- **Deterministic Step Idempotency Keys**: Pass `${workflowId}:${stepName}` as the `Idempotency-Key` header on every external mutation tool call so activity retries never double-charge or double-post.
- **Zero-Compute HITL Signals (`waitForEvent`)**: Pause for human approval using durable events (`step.waitForEvent` or Temporal Signals + `condition()`) with an explicit timeout—never `setInterval` or busy-wait loops.
- **Bound Journal Payload Sizes (< 512 KB)**: Store large PDFs, screenshots, or embeddings in S3/R2 and pass only content-addressed URIs + SHA-256 digests through the workflow journal.
- **Explicit Retry & Non-Retryable Error Classification**: Configure exponential backoff for transient `429`/`503` LLM errors while marking schema validation (`400`) and auth (`401`/`403`) errors as non-retryable (`ApplicationFailure.nonRetryable`).
- **Token Budget & Max-Iteration Circuit Breaker**: Enforce a hard `maxIterations` and cumulative token cost ceiling inside the durable workflow state to prevent runaway agent loops.

---

### Durable Engine Selection Matrix

| Engine | Runtime Model | State Storage | Best For |
| :--- | :--- | :--- | :--- |
| **Temporal.io** | Long-polling workers (Node/Go/Python/Rust) | Postgres / Cassandra | Complex enterprise sagas, multi-day agent loops |
| **Restate** | Push/RPC Durable Invocations (TS/Rust/Go) | Built-in RocksDB / Raft log | Low-latency microservices, durable idempotency & virtual objects |
| **Cloudflare Workflows** | Serverless Edge (`WorkflowEntrypoint`) | Cloudflare Durable Storage | Zero-infra edge agents, `step.do()` & `step.sleep()` |
| **LangGraph Checkpointer** | Graph State Snapshots | Postgres (`PostgresSaver`) | Conversational time-travel, state branching, thread resume |

---

### Core Implementation Patterns

#### 1. Cloudflare Workflows Durable Agent Loop (`step.do` & `step.waitForEvent`)
Every non-deterministic operation (LLM generation, external tool fetch, `Date.now()`) MUST be wrapped inside a durable `step.do()` block so its return value is persisted in the execution journal:

> **Code Blueprint #1** (`typescript`, 63 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Verification Checklist
- [ ] All non-deterministic calls (`fetch`, LLM inference, `crypto.randomUUID()`, `Date.now()`) are executed inside journaled `step.do()` / Activity boundaries.
- [ ] External side-effect tools pass deterministic idempotency keys (`${workflowId}:${stepName}`) to downstream APIs.
- [ ] Human-in-the-Loop pauses use durable signals/events (`waitForEvent` / Temporal `defineSignal`) with explicit timeout fallbacks rather than `setInterval` polling.
- [ ] Workflow state payloads remain compact (< 512 KB); large binary artifacts are stored in S3/R2 and referenced by URI.

---

#### Idempotent Step Checkpoint Executor (TypeScript)
> **Code Blueprint #5** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

#### 3. Temporal.io AI Agent Saga Workflow with Signal Handlers (TypeScript)
Enterprise sagas with multi-day durability and real-time operator overrides:

> **Code Blueprint #2** (`typescript`, 73 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Restate.dev Durable Virtual Object Agent with Awakeable HITL Gate (TypeScript)
Persist per-session agent state and pause on cryptographic human sign-off using Restate `ctx.run` and `ctx.awakeable`:

> **Code Blueprint #3** (`typescript`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. Durable Token Budget & Cost Circuit Breaker (TypeScript)
Halt multi-step durable agent workflows deterministically before exceeding tenant FinOps budgets:

> **Code Blueprint #4** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).


---
---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `durable-agent-execution-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
