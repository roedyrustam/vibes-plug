---
name: error-resilience-expert
description: "Error resilience, circuit breakers, retries, and graceful degradation / Ketahanan error, circuit breaker, retry, dan degradasi anggun."
author: "Roedy Rustam"
version: "5.2.0"

---

# Error & Resilience Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 6 - Production Hardening & Resilience) to ensure fault-tolerant application architectures.
- **Downstream Cooperating Skills**:
  - `logging-error-tracking-expert` — Sentry/BugSnag integration and structured error logging.
  - `data-telemetry-expert` — Feed error rates and latency anomalies into circuit breakers.
  - `js-backend-expert` — API middleware error handling and RFC 9457 Problem Details formatting.
  - `senior-frontend` — React 19 Error Boundaries, suspense fallbacks, and resilient UI states.
  - `database-orm-expert` — Transaction retry strategies, deadlocks, and rollback policies.
  - `async-queue-temporal-expert` — Dead letter queues, retry backoffs, and durable saga recovery.
  - `production-ready-hardener` — Pre-launch failure mode verification and chaos testing.
  - `session-memory-manager` — Persist failure recovery logs and resilient state checkpoints.

### Description
Production-grade guide for building resilient applications that fail gracefully, recover automatically, and provide actionable error feedback to users and developers. Covers **React Error Boundaries**, **Next.js error handling** (`error.tsx`, `global-error.tsx`, `not-found.tsx`), **API error response standards** (RFC 9457 Problem Details), **retry patterns** with exponential backoff, **circuit breaker patterns**, **dead letter queues**, and **Sentry/BugSnag** integration.

### Trigger Conditions
Activate this skill when:
- Setting up error handling for React/Next.js applications.
- Implementing retry logic for unreliable API calls or third-party services.
- Designing circuit breaker patterns for microservice-to-microservice calls.
- Building fallback UI for degraded service states.
- Integrating error tracking tools (Sentry, BugSnag, LogRocket).
- Handling transaction failures in database operations.
- Designing dead letter queues for failed async jobs.

---

### Core Concepts

#### Error Handling Philosophy

| Principle | Description |
|---|---|
| **Fail Fast** | Detect and report errors early; don't let invalid state propagate |
| **Fail Gracefully** | Show useful fallback UI, not blank screens or raw stack traces |
| **Retry Intelligently** | Use exponential backoff + jitter; never retry non-idempotent operations blindly |
| **Isolate Failures** | A failing component shouldn't crash the entire page |
| **Track Everything** | Every unhandled error must reach your monitoring system |

---

### 1. React & Next.js Error Handling

#### Error Boundaries (React 19)
> **Code Blueprint #1** (`tsx`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Next.js App Router Error Files
> **Code Blueprint #2** (`tsx`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 2. API Error Response Standards (RFC 9457)

> **Code Blueprint #3** (`typescript`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 3. Retry Patterns with Exponential Backoff

> **Code Blueprint #4** (`typescript`, 59 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 4. Circuit Breaker Pattern

> **Code Blueprint #5** (`typescript`, 68 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### 5. Graceful Degradation & Fallback UI

> **Code Blueprint #8** (`tsx`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

---

### 6. Dead Letter Queue for Failed Jobs

> **Code Blueprint #6** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### 7. Chaos Engineering & Automated Failure Injection Protocol

1. **Chaos Injection**: Actively test system resilience by simulating network disruptions, killing database connections, and injecting artificial latency (500ms–5000ms) or dropped packets using Toxiproxy or mock network middleware.
2. **Failure Observation**: Monitor application behavior under duress. Check whether the UI hangs, returns blank screens, or if connections leak.
3. **Automated Resilience Hardening**:
   - Implement Circuit Breakers around fragile external API dependencies.
   - Add exponential backoff with full jitter to avoid thundering herds.
   - Implement graceful degradation: render cached data or contextual fallback states rather than throwing unhandled exceptions.
4. **Resilience Verification**: Re-run the disruption loop until all failure modes are safely caught, logged to Sentry, and recovered from automatically.

---

### 8. Bounded Concurrency Bulkhead Isolator & Hedged Request Timeout (TypeScript)
Prevent a slow downstream dependency from exhausting the entire Node.js/Bun event-loop connection pool by isolating calls inside a bounded semaphore Bulkhead with an explicit `AbortSignal.timeout`:

> **Code Blueprint #7** (`typescript`, 38 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Hard Guardrails (Declarative Invariants)
- **Zero Silent Catch Blocks**: Never swallow exceptions with empty `catch {}` blocks; every caught error must be enriched with domain context, logged via structured logger, or converted into an RFC 9457 Problem Details response.
- **Mandatory `AbortSignal.timeout()` on Outbound I/O**: Every outbound `fetch()` or RPC call must bind an explicit `AbortSignal.timeout(ms)` (`<= 10_000ms`) so hung upstream sockets never exhaust worker pools.
- **Idempotency Prerequisite for Retries**: Never retry non-idempotent `POST` mutations unless an `Idempotency-Key` header is attached and enforced by the receiver.
- **Full-Jitter Exponential Backoff**: All retry loops must apply randomized jitter (`Math.random() * baseDelayMs`) to prevent synchronized thundering-herd retry storms after an outage.

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Catching errors silently (`catch (e) {}`) | Errors disappear, bugs hide | Always log or re-throw with context |
| Retrying non-idempotent operations | Duplicate charges, double inserts | Only retry reads and idempotent writes |
| No timeout on external calls | Thread/connection pool exhaustion | Set `AbortSignal.timeout()` on all fetch calls |
| Generic "Something went wrong" for all errors | Users can't self-resolve | Show actionable messages (retry, contact support, check input) |
| Using `try/catch` around every single line | Code becomes unreadable | Use error boundaries and middleware for batch handling |

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `error-resilience-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `error-resilience-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
