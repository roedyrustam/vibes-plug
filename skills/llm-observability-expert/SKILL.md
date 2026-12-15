---
name: llm-observability-expert
description: "Production LLM observability, token cost tracking, and GenAI tracing / Observabilitas LLM produksi, pelacakan biaya, dan tracing GenAI."
author: "Roedy Rustam"
version: "5.2.0"

---

# llm-observability-expert — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` (AI & LLM Integration matrix row) and `zero-to-prod-orchestrator` (Phase 7 - Monitoring & Production Telemetry) to provide observability for AI applications.
- **Downstream Cooperating Skills**:
  - `data-telemetry-expert` — Extend OpenTelemetry instrumentation with LLM-specific spans and metrics.
  - `llm-finops-router` — Feed real-time cost data to the FinOps router for dynamic model selection.
  - `kv-cache-prefix-optimizer` — Monitor cache hit rates to detect prefix cache invalidation.
  - `logging-error-tracking-expert` — Integrate LLM traces with Sentry error tracking and Pino structured logs.
  - `ai-safety-governance-expert` — Log and audit AI outputs for compliance with safety policies.
  - `llm-finops-router` — Feed model latency and error statistics to dynamic model cascading routers.
  - `session-memory-manager` — Store AI session traces and token usage checkpoints.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `ai-llm-integration-expert`

### Description
Production observability framework for LLM-powered applications. Addresses the biggest blind spot in 2026 AI applications: teams deploy AI features to production with zero visibility into token costs, hallucination rates, latency distributions, cache hit ratios, or user satisfaction scores. This skill provides the instrumentation patterns, tool integrations, and dashboard architectures to make LLM behavior fully observable.

### Trigger Conditions
Activate this skill when:
- Deploying any LLM-powered feature to production (chatbots, AI assistants, code generators, content tools).
- Investigating unexplained cost spikes in AI API billing.
- Debugging hallucination reports or quality degradation in AI outputs.
- Building dashboards to monitor AI feature health and cost efficiency.
- Comparing model performance (latency, quality, cost) across providers.

---

### Core Concepts & Patterns

#### 1. LLM Observability Stack (2026)

| Layer | Tool | Purpose |
| :--- | :--- | :--- |
| **Tracing** | Langfuse / Helicone / Lunary | End-to-end trace of LLM calls, including prompt, completion, tokens, latency, and metadata |
| **Cost Tracking** | Helicone / LiteLLM Proxy / Custom | Real-time token cost aggregation by model, feature, user, and tenant |
| **Quality Metrics** | Langfuse Scores / Custom Evals | Hallucination rate, factuality score, user satisfaction (thumbs up/down) |
| **Alerting** | Grafana / PagerDuty / Custom | Cost anomaly alerts, latency SLA breaches, error rate spikes |
| **Logs** | OpenTelemetry + Axiom/Datadog | Structured logs with prompt/completion pairs for debugging |

#### 2. Core Metrics to Track

> **Code Blueprint #1** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Langfuse Integration (TypeScript)

> **Code Blueprint #2** (`typescript`, 58 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Cost Anomaly Detection

> **Code Blueprint #3** (`typescript`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. PII-Scrubbing GenAI OpenTelemetry Span Processor (`gen_ai.*` Semantic Conventions)
Scrub sensitive PII (emails, bearer tokens, credit cards, NIK/SSN patterns) from `gen_ai.prompt` and `gen_ai.completion` span attributes before exporting telemetry to Langfuse, Datadog, or OTLP collectors:

> **Code Blueprint #4** (`typescript`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 6. Per-Tenant Token Budget Circuit-Breaker & KV-Cache Efficiency Gate
Enforce hard daily USD spend ceilings per tenant and automatically downgrade expensive frontier models to high-efficiency fallback tiers when soft thresholds are reached:

> **Code Blueprint #5** (`typescript`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 7. Dashboard Architecture

> **Code Blueprint #6** (`text`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### Best Practices

1. **Instrument Every LLM Call**: No LLM call should go untraced. Wrap all provider SDK calls in an observability layer.
2. **Track Cost Per Feature, Not Just Total**: Aggregate costs by feature name to identify the most expensive AI functions.
3. **Set Budget Alerts Early**: Configure daily/weekly cost alerts before going to production, not after the first billing shock.
4. **Collect User Feedback Signals**: Implement thumbs up/down buttons on AI outputs and log them as quality scores in Langfuse.
5. **Monitor Cache Hit Rates**: A drop in cache hit rate directly increases costs — alert on deviations from baseline.
6. **Track Model Availability Fallbacks**: When Gemini 4 falls back to Gemini 3.8 Flash or Claude Opus 5.5 falls back to Claude Opus 4.6, tag trace metadata with `fallbackTriggered: true` to observe provider availability and SLA compliance.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Consequence | Remedy |
| :--- | :--- | :--- |
| No observability in production AI features | Zero visibility into costs, quality, or failures | Instrument every LLM call with Langfuse/Helicone |
| Logging full prompts without PII filtering | GDPR/PDPA violation from stored user data | Apply PII scrubbing before logging |
| No cost alerting | Surprise $10k+ monthly bills | Set daily budget alerts with automatic circuit breakers |
| Tracking only latency, ignoring quality | Low-latency but high-hallucination responses | Track factuality scores alongside latency |

### Hard Guardrails (Declarative Invariants)
- **Mandatory GenAI Span Instrumentation**: MUST record `gen_ai.request.model`, `gen_ai.response.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, and `gen_ai.usage.cached_tokens` on every LLM call.
- **Pre-Export PII Redaction**: MUST scrub emails, bearer tokens, and payment card numbers from prompt/completion strings before transmitting traces to external observability sinks.
- **Zero-Division Safe Aggregations**: MUST guard metric array reductions (`metrics.length === 0`) before computing average cache hit rates or latency percentiles.
- **Per-Tenant Spend Circuit-Breakers**: MUST enforce soft-cap model downgrades and hard-cap circuit-breakers per `tenantId` to prevent runaway token billing.
- **Fallback Telemetry Tagging**: MUST tag spans with `fallbackTriggered: true` whenever a primary model degrades to a fallback model (`Gemini 4` -> `Gemini 3.8 Flash`, `Claude Opus 5.5` -> `Claude Opus 4.6`).


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `llm-observability-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
