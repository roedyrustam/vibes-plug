---
name: data-telemetry-expert
description: "Observability, OpenTelemetry, metrics, and analytics (PostHog, Mixpanel) / Observabilitas, OpenTelemetry, metrik, dan analitik data."
author: "Roedy Rustam"
version: "5.2.0"

---

# Data & Telemetry Expert (OpenTelemetry 1.x / ClickHouse Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 7 - Monitoring & Production Telemetry) to define system observability architectures.
- **Downstream Cooperating Skills**:
  - `logging-error-tracking-expert` — Correlate OpenTelemetry traces with structured Pino logs and Sentry alerts.
  - `llm-observability-expert` — Extend trace contexts with GenAI token costs, prompt latencies, and evaluations.
  - `error-resilience-expert` — Feed real-time telemetry metrics into circuit breaker thresholds and automated failovers.
  - `feature-flag-analytics-expert` & `geospatial-maps-expert` — Correlate PostHog feature flag experiments, funnel analytics, and geospatial PostGIS/Mapbox user distribution telemetry.
  - `session-memory-manager` — Persist telemetry pipeline configurations and observability checkpoints.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `olap-columnar-analytics-expert`, `self-healing-cloud-orchestrator`

### Description
Expert guide for production observability, product analytics, and data pipelines. Covers **OpenTelemetry 1.x** (stable, vendor-neutral traces/metrics/logs), **PostHog** (open-source product analytics), **ClickHouse** (OLAP analytics database), Grafana stack, and AI agent observability patterns.

### Trigger Conditions
- Adding distributed tracing to a microservice or Next.js application.
- Setting up structured logging and metrics collection.
- Implementing product analytics (funnel analysis, feature flags, session replay).
- Building a high-performance analytics pipeline with ClickHouse.
- Monitoring AI agent runs, LLM token costs, and response quality.

### OpenTelemetry 1.x — Vendor-Neutral Observability

OpenTelemetry (OTel) is the CNCF standard for generating traces, metrics, and logs from any application.

#### Three Pillars of OTel

| Signal | What It Captures | Example |
|---|---|---|
| **Traces** | Request flow across services | `GET /api/users` → DB query → cache |
| **Metrics** | Numeric measurements over time | `http_requests_total`, `db_query_duration` |
| **Logs** | Structured event records | `{"level":"error","msg":"DB timeout"}` |

#### Next.js 16 + OTel Instrumentation
> **Code Blueprint #1** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Custom Spans for Business Logic
> **Code Blueprint #2** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### ClickHouse — High-Performance Analytics Database
ClickHouse is the 2026 standard for analytical workloads — ingests billions of events and queries them in milliseconds:

> **Code Blueprint #4** (`sql`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

> **Code Blueprint #5** (`typescript`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### PostHog — Open-Source Product Analytics
> **Code Blueprint #6** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

### AI Agent Observability
Track LLM costs, latency, and quality for production AI applications:
```typescript
// Custom OTel attributes for LLM calls
span.setAttribute('llm.model', 'claude-4-sonnet');
span.setAttribute('llm.input_tokens', response.usage.input_tokens);
span.setAttribute('llm.output_tokens', response.usage.output_tokens);
span.setAttribute('llm.cost_usd', calculateCost(response.usage));
span.setAttribute('llm.latency_ms', Date.now() - startTime);
span.setAttribute('llm.cached', response.usage.cache_read_input_tokens > 0);
```

Backend tracing tools for LLM: **LangSmith** (LangChain/LangGraph), **OpenAI Tracing** (Agents SDK), **Langfuse** (open-source, any LLM).

### W3C `traceparent` Context Propagation & Metric Cardinality Guard (TypeScript)
Never attach unbounded high-cardinality identifiers (`user_id`, `email`, `request_id`, `session_id`) as Prometheus/OTel **Metric** attributes (which causes time-series memory explosion). Keep high-cardinality IDs on **Trace Spans** and **Logs**, and enforce an explicit allowlist on metric labels:

> **Code Blueprint #3** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
- **Zero High-Cardinality Metric Labels**: Never pass `userId`, `tenantId`, `email`, `orderId`, or raw URL paths with dynamic IDs (`/users/123`) as OpenTelemetry Metric attributes; use parameterized route templates (`/users/:id`) and place entity IDs on Trace Spans instead.
- **Always Close Active Spans in `finally`**: Every manually started span (`tracer.startActiveSpan`) must call `span.end()` inside a `finally` block and record exceptions via `span.recordException(err)` + `SpanStatusCode.ERROR`.
- **Batch OTLP Exports in Production**: Use `BatchSpanProcessor` and batched `JSONEachRow` ClickHouse inserts instead of synchronous per-request telemetry HTTP calls on the hot path.
- **W3C `traceparent` Propagation**: Propagate W3C TraceContext headers (`propagation.inject`) across outbound `fetch()` and async queue payloads so distributed traces remain unbroken.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `data-telemetry-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `data-telemetry-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
