---
name: llm-finops-router
description: "AI FinOps, adaptive complexity-scored model cascading (Grok, Gemini, Claude), LiteLLM routing, and token cost control / FinOps AI, routing kaskade model adaptif (Grok, Gemini, Claude), LiteLLM, dan kontrol biaya token."
author: "Roedy Rustam"
version: "5.2.0"

---

# LLM FinOps & Dynamic Model Router

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Orchestration**: `zero-to-prod-orchestrator` (Phase 4 AI integration), `brainstorming`, `session-memory-manager`.
- **Model Routing & Cascading**:  (complexity-scored model selection), `test-time-compute-optimizer` (reasoning token envelopes) (compute cost scaling).
- **Prompt Caching & Context**: `kv-cache-prefix-optimizer` (KV-cache hit maximization) (per-zone token cost accounting).
- **Observability & Infrastructure**: `llm-observability-expert` (Langfuse traces + cost dashboards), `cloud-hosting-expert` (gateway deployment on Vercel, Cloudflare, AWS), `vercel-ai-sdk-expert` (edge streaming & tool-call routing), `multi-agent-orchestration` (per-agent budget envelopes).

---

### Purpose

Optimize operational costs, reliability, and latency of multi-model LLM architectures using dynamic routing, provider fallback chains, semantic caching, and real-time FinOps analytics. Target: **40–70% reduction in monthly LLM spend** without degrading output quality.

---

### Core Routing & FinOps Budget Architecture (Progressive Disclosure)
- **3-Tier Cascade**: Route trivial/classification traffic to High Fast models (Gemini 4 Carbon / 3.8 Flash), balanced coding/RAG to Medium tiers (Gemini 4 Neon / GPT-5.6 Sol), and deep architecture/security to High tiers (Gemini 4 Pro / Claude Sonnet 5.5) with automatic fallback on 429/5xx.
- **Hard Daily Spend Caps**: Enforce atomic Redis per-tenant daily USD ceilings and per-request `max_tokens` bounds before dispatching upstream LLM requests; emit OpenTelemetry token cost spans to Langfuse/PostHog.
- **Deep Blueprints**: Complete `litellm_config.yaml`, Portkey gateway/canary TS configs, Stanford RouteLLM Python classifier, late-2026 pricing calculator, Redis daily cap middleware, and complexity scorer pipeline live in [references/finops-routing-blueprints.md](references/finops-routing-blueprints.md).

```typescript
export type ModelTier = 'fast' | 'balanced' | 'deep';

export function routeModelTier(complexityScore: number, remainingDailyUsd: number): ModelTier {
  if (remainingDailyUsd <= 0) throw new Error('DAILY_TOKEN_BUDGET_EXCEEDED');
  if (complexityScore >= 0.75 && remainingDailyUsd >= 1.0) return 'deep';
  if (complexityScore >= 0.35) return 'balanced';
  return 'fast';
}
```

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Graceful Degradation Over Hard Service Failure**:
   - When daily budget caps are approached, the router MUST automatically degrade to ultra-efficient models (e.g. Gemini 3.8 Flash or Grok 4.6) rather than abruptly terminating user requests with unhandled 429/500 errors.
2. **Immutable Per-Tenant & Agent Cost Allocation**:
   - Every outbound LLM inference MUST record `tenantId`, `userId`, `model`, `inputTokens`, `outputTokens`, `cachedTokens`, and computed `costUSD` into a persistent telemetry store.
3. **Semantic Cache Pre-Check on Deterministic Queries**:
   - Repeatable or factual queries MUST check an in-memory/Redis vector semantic cache before routing to expensive frontier reasoning models, targeting >= 30% cache offload.
4. **Automated Budget Alerting Thresholds (80% and 100%)**:
   - Spend monitors MUST trigger immediate webhook alerts at 80% daily budget consumption, and enforce automatic model downgrade throttling at 100%.


---
### Consolidated Adaptive Model Cascade
Includes 4-tier complexity-scored model cascading (`Fast` / `High Fast` / `Medium` / `High`), automatic quality-gate escalation, and 429 fallback chains — see [references/adaptive-model-cascade.md](references/adaptive-model-cascade.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `llm-finops-router` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
