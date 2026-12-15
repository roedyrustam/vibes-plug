---
name: synthetic-data-finetuning-expert
description: "Synthetic dataset generation, QLoRA fine-tuning, and local SLM export / Generasi data sintetis, fine-tuning QLoRA, dan ekspor model SLM."
author: "Roedy Rustam"
version: "5.2.0"

---

# Synthetic Data & Fine-Tuning Expert (Custom Domain SLMs)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Local SLM & Quantization**: `local-slm-edge-ai-expert`, `wasm-edge-computing-expert`
- **FinOps & Cost Optimization**: `llm-finops-router`, `ai-llm-integration-expert`
- **Prompting & Evals**: `ai-prompt-engineering-expert`, `ai-safety-governance-expert`
- **Python Pipelines & Tools**: `python-programming-expert`, `data-pipeline-etl-expert`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `deep-research-analyst`, `vector-db-rag-expert`

### Description
Production-grade guide for generating synthetic training datasets, curating high-signal instruction pairs, executing Parameter-Efficient Fine-Tuning (QLoRA / LoRA) with **Unsloth** and Hugging Face TRL, performing Direct Preference Optimization (DPO), and quantizing custom Small Language Models (SLMs) to GGUF for edge or on-premise execution.

### Hard Guardrails (Declarative Invariants)
- **Mandatory Quality Filtering & De-duplication**: Raw generated synthetic instruction pairs must NEVER be passed directly to fine-tuning loops without automated LLM-as-a-judge filtering (rubric score $\ge 4/5$), MinHash deduplication, and heuristic length sanitization.
- **Test Set Contamination Barrier**: Synthetic dataset pipelines must execute n-gram and vector similarity contamination scans against holdout evaluation splits to guarantee zero data leakage or benchmark memorization.
- **Memory-Bounded 4-Bit QLoRA Invariant**: Fine-tuning jobs must employ memory-efficient training configurations (`load_in_4bit=True`, `torch.bfloat16`, gradient checkpointing) preventing GPU out-of-memory crashes on consumer VRAM (<= 24GB).
- **Deterministic Seed & Digest Artifact Verification**: Every synthetic training run must lock random seeds (`random_state=3407`) and verify exported GGUF weights with a content-addressed SHA-256 digest before model registry deployment.

### Non-Functional Requirements (NFR Contract)
- **Curated Dataset Yield**: Filtering pipelines must retain $\ge 35\%$ high-signal samples from raw generated sets while purging 100% of hallucinations.
- **Edge Inference SLA**: Exported GGUF models (q4_k_m) must run at $\ge 40\text{ tokens/sec}$ on standard Apple Silicon or RTX 4090 hardware.

**Swarm Synergy:** Within the **AI Engineering Swarm**, this skill serves as the Model Specialization Lead. When frontier API costs or latency become prohibitive, it trains, aligns, and deploys hyper-efficient domain SLMs (1B–8B parameters) in Phase 4.

### Trigger Conditions
- Generating domain-specific synthetic training data from seed documents, codebases, or APIs.
- Filtering low-quality or hallucinated synthetic data using LLM-as-a-judge curation pipelines.
- Fine-tuning open-weights models (Llama 3.3, Qwen 2.5, Mistral) on custom tasks using 4-bit QLoRA.
- Aligning model outputs using Direct Preference Optimization (DPO) to enforce specific response styles.
- Quantizing fine-tuned models to GGUF (q4_k_m, q8_0) for zero-latency local inference with Ollama or llama.cpp.

### Synthetic Data & Fine-Tuning Lifecycle

```
1. SEED EXTRACTION & SYNTHESIS
   [Raw Docs / Codebase] ──► [Frontier LLM / Distilabel] ──► Raw Instruction Pairs (10k+)

2. QUALITY FILTERING (LLM-AS-A-JUDGE)
   Raw Instruction Pairs ──► [Rubric Scorer / De-duplication] ──► Curated Gold Dataset (2k-5k)

3. 4-BIT QLORA FINE-TUNING (UNSLOTH)
   Base Model (e.g. Qwen 2.5-Coder) + LoRA Adapters ──► SFT / DPO Training Loop

4. QUANTIZATION & LOCAL DEPLOYMENT
   Merged 16-bit Weights ──► [llama.cpp GGUF Export] ──► Local Ollama Service (<50ms latency)
```

### Core Implementation Guidelines

#### 1. Synthetic Instruction Generation & Rejection Sampling
Use frontier models to generate input-output pairs with strict rejection criteria:
> **Code Blueprint #1** (`python`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. High-Speed 4-Bit QLoRA with Unsloth
Fine-tune on consumer GPUs (e.g., RTX 3090/4090 or single A10G) with 5x faster throughput:
> **Code Blueprint #2** (`python`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. GGUF Export for Local Ollama Deployment
Export merged model to 4-bit or 8-bit quantized GGUF format:
```python
# Save to 16bit or GGUF directly
model.save_pretrained_gguf("custom-domain-coder", tokenizer, quantization_method="q4_k_m")

# Generate Modelfile for Ollama:
# FROM ./custom-domain-coder-q4_k_m.gguf
# PARAMETER temperature 0.2
# SYSTEM You are an expert domain coder.
```


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `synthetic-data-finetuning-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
