---
name: ai-llm-integration-expert
description: "LLM integration, MCP v1.x protocols, hybrid reasoning, and RAG / Integrasi LLM, protokol MCP v1.x, hybrid reasoning, dan RAG."
author: "Roedy Rustam"
version: "5.2.0"

---

# AI & LLM Integration Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **Frontier Models & Providers**: `frontier-ai-models-expert`, `gemini-agent-booster`, `vercel-ai-sdk-expert`, `pydantic-ai-expert`
- **MCP Ecosystem**: `mcp-server-architect`, `mcp-sampling-critic`, `doku-payment-gateway`
- **Multi-Agent & Tooling**: `multi-agent-orchestration`, `parallel-tool-orchestrator`, `speculative-multi-draft-synthesizer`, `synthetic-data-finetuning-expert` (QLoRA/DPO domain fine-tuning & distillation)
- **Memory & Retrieval**: `agentic-memory-architect`, `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `local-slm-edge-ai-expert`
- **Optimization & FinOps**: `kv-cache-prefix-optimizer`, `test-time-compute-optimizer`, `llm-finops-router`
- **Safety, Governance & Quality**: `ai-safety-governance-expert`, `prompt-injection-firewall`, `ai-prompt-engineering-expert`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `a2a-agent-protocol-expert`, `agentic-coding-workflow-expert`, `durable-agent-execution-expert`, `ai-media-generation-expert`, `llm-observability-expert`


### Description
Production-grade guidelines for integrating AI, Model Context Protocol (MCP), hybrid reasoning models, and Large Language Models (LLMs) into modern software architectures. Covers hybrid reasoning token streaming, Streamable HTTP MCP transports, agentic memory architectures, native context caching, RAG pipelines, and multi-model orchestration.


### Trigger Conditions
- Integrating frontier reasoning models: xAI Grok 4.7 High Fast / Grok 4.6, Cursor Composer 2.5 Fast, Anthropic Claude Opus 5.5 Medium / Claude Sonnet 5.5 High / Claude Fable 5.1, Google Gemini 4 Argon Medium / Gemini 4 Pro / Project Astra, OpenAI GPT-5.6 Sol Medium / GPT-5 / o3, Muse Wonder High, or DeepSeek-R1 / Pro / V3.
- Implementing Model Context Protocol (MCP) server or client integrations with Streamable HTTP transport or MCP Sampling.
- Building AI chatbots, copilots, or autonomous AI agent workflows (LangGraph, OpenAI Agents SDK, Google ADK, Mastra.ai, Vercel AI SDK 5.x/6.x).
- Managing streaming reasoning tokens (`<think>` chunks) separately from final output in user interfaces.
- Implementing hybrid RAG with vector databases (Supabase pgvector HNSW, Qdrant, Pinecone) and cross-encoder rerankers.
- Building agentic memory systems (short-term, long-term semantic, episodic) using Mem0 or vector stores.
- Implementing cost optimization with provider-native Context Caching (Gemini `cachedContent`, Anthropic ephemeral prompt cache, OpenAI prefix cache).


### Model Capability Matrix (Late-2026 Frontier Edition)

| Provider | Model | Tier | Context | Reasoning Type | Primary Strength |
|---|---|---|---|---|---|
| xAI | Grok 4.7 High Fast | High Fast | 256K | Sub-second Real-Time Compute | Lightning TTFT, live web search, rapid test-debug loops |
| xAI | Grok 4.6 High Fast | High Fast | 128K | High-Throughput Reasoning | Fast unit testing, code linting, micro-benchmark verification |
| Cursor | Composer 2.5 Fast | Fast | 200K | Native AST Diff Engine | Multi-file synchronized refactoring, zero-breakage diff generation |
| Google | Gemini 4 Argon | Medium | 2M+ | Monolithic Balanced Reasoning | 2M+ whole-repo context, native caching, fullstack feature synthesis |
| Google | Gemini 3.8 Flash (Fallback) | Fast/Medium | 1M+ | Flash Thinking (Dynamic Budget) | Fallback for Gemini 4; ultra-low latency (<100ms TTFT), subagent swarms |
| OpenAI | GPT-5.6 Sol | Medium | 500K | Strict Schema & Contract Enforcement | Flawless tool-calling, OpenAPI validation, PRM verification |
| Anthropic | Claude Opus 5.5 | Medium | 500K | Balanced Deep Comprehension | High-level architectural analysis, complex domain modeling |
| Anthropic | Claude Opus 4.6 (Fallback) | Medium | 200K | Hybrid Deep Reasoning | Fallback for Claude Opus 5.5; deep architectural comprehension |
| Anthropic | Claude Sonnet 5.5 | High | 500K | Extended Thinking (64K) | Flagship fullstack craftsmanship, zero-slop code, formal verification |
| Anthropic | Claude Fable 5.1 | High | 500K | Terminal-Bench SOTA & Cache-Pinning | Agentic terminal execution, 45% cheaper cache reads, VPC safety |
| Muse | Muse Wonder | High | 300K | Exploratory & Generative Design | Creative architecture synthesis, innovative generative UI layouts |
| Google | Gemini 4 Pro | High | 2M–10M | Monolithic Multimodal Live | Long-context deep research, spatial audio/video, massive repo audits |
| DeepSeek | DeepSeek-R1 / Pro | High | 128K | Open Weights Reasoning | High-power mathematical algorithms, complex AST transformation |


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
1. **Separation of Reasoning Stream from User-Visible Output**:
   - Streaming reasoning tokens (`<think>` or provider-specific `reasoning` events) MUST be isolated from public assistant markdown and routed to a dedicated collapsible thought panel.
   - Never expose raw un-parsed `<think>` tokens into conversation transcripts or user markdown text.
2. **Deterministic Token-Level Grammar Masks for Structured Data**:
   - Every structured JSON response extraction MUST use provider-native grammar constraints (`response_format: { type: "json_schema", json_schema: ... }`) or strict Zod schema validation; never rely on raw prompt-level markdown JSON extraction without schema validation.
3. **Mandatory Availability Fallback Cascade**:
   - Every provider integration MUST define an unhandled quota/availability fallback (e.g. Gemini 4 Argon/Pro -> Gemini 3.8 Flash; Claude Opus 5.5 -> Claude Opus 4.6); throw typed `ModelAvailabilityError` instead of raw 429/503 runtime panics.
4. **Zero Unsanitized Prompt Interpolation**:
   - User inputs MUST be passed as discrete message items with `{ role: 'user', content: ... }` or sanitized through input schema boundaries; never directly concatenate untrusted raw request strings into system instructions.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ai-llm-integration-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
