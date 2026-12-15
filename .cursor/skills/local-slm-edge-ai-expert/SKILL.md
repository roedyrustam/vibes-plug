---
name: local-slm-edge-ai-expert
description: "Local SLMs & edge AI: WebLLM, Transformers.js v3, and WebGPU / SLM lokal & edge AI: WebLLM, Transformers.js v3, dan WebGPU."
author: "Roedy Rustam"
version: "5.2.0"

---

# Local SLM & Edge AI Expert (WebGPU & In-Browser Intelligence)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Model Routing & Cost Optimization**: `llm-finops-router`, `frontier-ai-models-expert`
- **Edge Runtimes & Frontend**: `senior-frontend`, `pwa-offline-first-expert`, `wasm-edge-computing-expert`
- **Local Vectors & RAG**: `vector-db-rag-expert`, `agentic-memory-architect`, `session-memory-manager`
- **Privacy & Safety Guardrails**: `compliance-gdpr-privacy-expert`, `ai-safety-governance-expert`, `zero-trust-secret-vault`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `ai-llm-integration-expert`, `synthetic-data-finetuning-expert`

### Purpose & Overview
Production-grade architectural guide for running **Small Language Models (SLMs)** and embedding models directly inside client browsers and edge runtimes. Eliminates cloud API costs, guarantees 100% data privacy (zero cloud data leakage), and enables instant, offline-capable AI features using **WebGPU**, **Transformers.js v3**, **WebLLM**, and **ONNX Runtime Web**.

### Key Capabilities
1. **Client-Side Model Execution**: Running quantized 1B–4B SLMs (Llama 3.2 1B/3B, Gemma 2 2B, Phi-3.5 Mini, Qwen 2.5 1.5B/3B) entirely inside the user's browser via WebGPU.
2. **In-Browser Embeddings**: Fast client-side vector embeddings with models like `all-MiniLM-L6-v2` or `bge-small-en-v1.5` using Transformers.js v3.
3. **Hybrid Edge-Cloud Fallback**: Gracefully falling back to server-side LLMs when client hardware lacks WebGPU or sufficient VRAM.
4. **Zero-Latency PII Masking**: Anonymizing sensitive user data locally on the client before sending queries to external LLMs.

---

### Production Implementation Recipes

#### Recipe 1: In-Browser Semantic Embedding Generation with Transformers.js v3
> **Code Blueprint #1** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Recipe 2: WebLLM In-Browser Chat Assistant with WebGPU
> **Code Blueprint #2** (`typescript`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Implementation Checklist
- [ ] Implement browser feature detection (`'gpu' in navigator`) before initiating WebGPU model loads.
- [ ] Provide a transparent download progress bar when fetching model weights on initial visit.
- [ ] Cache model shards in IndexedDB or Cache API to ensure instant subsequent launches.
- [ ] Provide automatic fallback to lightweight serverless APIs when client device VRAM is constrained.

### Hard Guardrails (Declarative Invariants)
- **WebGPU Capability Detection Floor**: In-browser model initializations MUST verify `'gpu' in navigator` and query adapter capabilities before allocating buffers; absence of WebGPU MUST trigger immediate automatic fallback to cloud/serverless endpoints.
- **Client-Side Persistent Model Shard Caching**: Quantized model weights and ONNX graphs MUST be stored in persistent Cache API or IndexedDB storage with download progress telemetry—never re-download weights on return visits.
- **Local Client PII Scrubbing Invariant**: Sensitive user information (credentials, credit card numbers, personal identifiers) MUST be scrubbed locally on client devices before any hybrid query dispatch to external cloud models.
- **Main Thread Non-Blocking Worker Invariant**: Heavy model inference, token streaming, and embedding calculations MUST run inside dedicated Web Workers or WebGPU compute pipelines to prevent UI thread freezing (INP $\le 50\text{ms}$).

### Non-Functional Requirements (NFR)
- **Local Embedding Latency**: Fast client-side vector embedding generation $\le 30\text{ms}$.
- **WebGPU TTFT**: In-browser Time-to-First-Token generation $\le 150\text{ms}$.
- **Zero PII Cloud Leakage**: 100% of sensitive client data sanitized before outbound transmission.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `local-slm-edge-ai-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
