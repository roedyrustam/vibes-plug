---
name: gemini-agent-booster
description: "Master optimization protocol for Gemini Agent, 2M+ context & tools / Protokol optimasi Gemini Agent, context 2M+, dan pemanggilan tool."
author: "Roedy Rustam"
version: "5.2.0"

---

# Gemini Agent Booster (2026 Edition — Gemini 4 Pro & 4.x Ecosystem)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **Frontier Models & Runtimes**: `frontier-ai-models-expert`, `ai-llm-integration-expert`, `vercel-ai-sdk-expert`
- **Inference & Thinking Budgets**: `test-time-compute-optimizer`, `llm-finops-router`
- **Context Caching & Long-Context**: `kv-cache-prefix-optimizer`, `session-memory-manager`
- **Multimodal & Realtime Audio/Video**: `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `website-design-cloner`
- **Tooling & Swarm Execution**: `parallel-tool-orchestrator`, `mcp-server-architect`, `browser-automation-expert`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `brainstorming`, `anti-slop`


### Description
Master optimization protocol for the Gemini Agent (Antigravity) to leverage native Gemini 4.x frontier capabilities — centered on **Gemini 4 Pro** (flagship deep reasoning), **Gemini 4 Argon** (balanced frontier context engine), **Gemini 3.8 Flash** (ultra-high speed agentic loops), and **Project Astra** (real-time spatial multimodal streaming). Unlocks 2M+ to 10M+ monolithic context ingestion, dynamic System-2 test-time thinking budget control (`thinkingConfig.thinkingBudget`), native context caching (`cachedContent`, 75–90% cost reduction), Multimodal Live API integration, visual UI auditing, and massively parallel tool execution.


### Trigger Conditions
- Deploying or querying Google's flagship reasoning models: **Gemini 4 Pro** and **Gemini 4 Argon**.
- Analyzing massive codebases, full log histories, or monolithic documents requiring 1M–2M+ token context without chunk loss.
- Managing test-time reasoning compute budgets with Gemini 4 Thinking Mode (`thinkingConfig`).
- Implementing cost-saving architectures with native Gemini Context Caching (`cachedContent`).
- Performing real-time bidirectional multimodal audio/video streaming or visual UI audits.
- Running deep research tasks requiring Google Search Grounding with dynamic citation attribution.
- Delegating complex multi-step tasks to parallel agent swarms or browser subagents.


### Gemini 4.x & Frontier Model Capability Matrix (2026)

| Capability | Gemini 4 Pro (Flagship) | Gemini 4 Argon (Balanced Frontier) | Gemini 3.8 Flash / Project Astra | Gemini 3.1 Pro (Fallback) |
|---|---|---|---|---|
| Context Window | 2,097,152+ tokens (up to 10M+ Ring Attention) | 2,097,152 tokens (2M+) | 1,048,576+ tokens (1M+) | 2,000,000 tokens |
| Thinking / Reasoning | System-2 Deep Thinking (Configurable up to 64K Budget) | Balanced Thinking (Configurable up to 16K) | Flash Thinking (Configurable Budget) | Extended Reasoning |
| Native Context Caching | Native (`cachedContent`, 75–90% discount) | Native (`cachedContent`, 75–90% discount) | Native (`cachedContent`, 75% discount) | Native (`cachedContent`) |
| Multimodal | Native Any-to-Any Audio/Video/Text + Screen Grounding | Native Multimodal Context Ingestion | Multimodal Live API (<100ms latency) | Native Multimodal |
| Code Generation & Tool Calling | SOTA Architectural Synthesis, Zero-Loss AST, Parallel MoE Tools | Balanced Repository Engineering & Schema Extraction | Ultra-fast iteration & subagent swarms | Complex reasoning |
| Search Grounding | Google Search Grounding with verified attribution | Google Search Grounding | Google Search Grounding | Google Search Grounding |
| TTFT (Time to First Token) | Ultra-fast via Prefix KV-Cache Pinning | Fast Balanced TTFT (<150ms) | Sub-80ms ultra-low latency | Balanced |
| Primary Role | Master System Architect & High-Risk Auditor | Whole-Repo Ingestion & Balanced Feature Dev | High-Throughput Subagent Workers | Legacy Baseline |


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Explicit Thinking Budget Bound**:
   - Invocations of Gemini reasoning models (`gemini-4-pro`, `gemini-3.8-flash-thinking`) MUST declare an explicit bounded `thinkingConfig: { thinkingBudget: <number> }` (between 2,048 and 65,536 tokens). Unbounded reasoning allocations without explicit budgets are strictly prohibited.
2. **Deterministic Context Cache Eligibility & TTL Invariant**:
   - Prompts or repository contexts exceeding 32,768 tokens MUST utilize Gemini Context Caching (`cachedContent`) with an explicit TTL (`ttl: '3600s'`) to reduce token consumption and leverage prefix caching.
3. **Structured Function Calling Type Contract Enforcement**:
   - Tool calling declarations to Gemini models MUST specify strict JSON schemas with `parameters` and required properties. Ad-hoc string-based tool responses without schema validation are prohibited.
4. **Seamless Availability Fallback Invariant**:
   - System pipelines querying `gemini-4-pro` or `gemini-4-argon` MUST provide graceful automatic fallback to `gemini-3.8-flash` preserving context windows without raising unhandled errors or halting execution.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `gemini-agent-booster` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
