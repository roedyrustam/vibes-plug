# frontier-ai-models-expert — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Core Concepts & Tier Taxonomy

#### 1. The 4-Tier Frontier Execution Matrix

| Tier | Model Identifier | Primary Provider | Context Window | Thinking Support | Optimal Workload |
|---|---|---|---|---|---|
| **High Fast** | `Gemini 4 Carbon` | Google DeepMind | 1,048,576 | Ultra-Fast (`thinkingConfig`) | Sub-50ms TTFT AST scans, rapid multi-file diffs, linting auto-fixes, routine triage |
| **High Fast** | `Grok 4.7 High Fast` | xAI | 131,072 | Fast System-2 | Rapid test iterations, real-time web search grounding, sub-second code reviews |
| **High Fast** | `Grok 4.6 High Fast` | xAI | 131,072 | Lightweight | High-throughput batch AST scanning, linting auto-fixes, and syntax transforms |
| **Fast** | `Composer 2.5 Fast` | Cursor / Native | 128,000 | Diff Specialized | Multi-file unified diff generation, cross-file renames, and atomic patch application |
| **Medium** | `Gemini 4 Neon Medium` | Google DeepMind | 2,097,152 | Balanced (`thinkingConfig`) | Agentic MCP tool calling, multimodal UI synthesis, balanced multi-domain execution |
| **Medium** | `Gemini 4 Hydrogen Medium` | Google DeepMind | 2,097,152 | Balanced (`thinkingConfig`) | Efficiency-optimized fullstack reasoning, structured tool calling, multi-step agent loops |
| **Medium** | `Gemini 4 Argon Medium` | Google DeepMind | 2,097,152 | Balanced (`thinkingConfig`) | Monolithic repository ingestion, persistent context caching, balanced feature work |
| **Medium** | `GPT-5.6 Sol Medium` | OpenAI | 262,144 | Balanced (`reasoning_effort`) | Strict JSON schema extraction, OpenAPI tool calling, and spec-driven development |
| **Medium** | `Claude Opus 5.5 Medium` | Anthropic | 200,000 | Balanced (up to 16K) | Architectural system refactoring, cross-domain logic validation, clean code audit |
| **High** | `Claude Sonnet 5.5 High` | Anthropic | 200,000 | Extended (up to 64K) | Flagship fullstack coding, complex type system engineering, formal verification |
| **High** | `Claude Fable 5.1 High` | Anthropic | 200,000 | Extended (up to 32K) | Cost-optimized agentic workflows, long multi-turn swarms with heavy cache reuse |
| **High** | `Muse Wonder High` | Muse / Frontier | 131,072 | Exploratory Reasoning | Generative UI composition, visual layout brainstorming, dynamic motion physics |
| **High** | `Gemini 4 Pro` | Google DeepMind | 2,097,152+ | Exhaustive (up to 64K) | Monolithic codebase analysis, formal SMT invariant proving, spatial video cloner |

#### 2. Availability Fallback Matrix (Graceful Degradation Protocol)

When a late-2026 frontier model is pending regional provisioning, temporarily quota-throttled, or unavailable in the environment, the swarm enforces automatic, non-disruptive fallback:

| Target Frontier Model | Fallback Target | Fallback Rationale & Preserved Guarantees |
|---|---|---|
| **`Gemini 4 Carbon`** | **`Gemini 3.8 Flash`** | Preserves sub-100ms TTFT, 1M+ context window, and rapid AST/diff throughput. |
| **`Gemini 4 Neon Medium`** | **`Gemini 3.8 Flash`** | Preserves 1M+ context window, multimodal tool calling, and balanced agentic throughput. |
| **`Gemini 4 Hydrogen Medium`** | **`Gemini 3.8 Flash`** | Preserves 1M+ context window, structured tool calling, and balanced efficiency. |
| **`Gemini 4 Argon Medium`** | **`Gemini 3.8 Flash`** | Preserves 1M+ context window, native context caching (`cachedContent`), and sub-100ms TTFT. |
| **`Gemini 4 Pro High`** | **`Gemini 3.8 Flash`** | Preserves monolithic context ingestion and dynamic thinking budget control. |
| **`Claude Opus 5.5 Medium`** | **`Claude Opus 4.6`** | Preserves deep architectural comprehension, cross-domain logic validation, and formal refactoring rigor. |
| **`Grok 4.7 High Fast`** | **`Grok 4.6 High Fast`** | Preserves sub-second TTFT and low-latency AST scanning loops. |
| **`Composer 2.5 Fast`** | **`Grok 4.6 High Fast`** | Fallback for non-Cursor environments to generate unified diff patches. |

---

#### 4. Test-Time Compute Monte Carlo Tree Search (MCTS) & Value Pruner
> **Code Blueprint #1** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---


### Best Practices

1. **Use `High Fast` for Outer Tight Loops**: Deploy Grok 4.7 or Grok 4.6 for quick AST scans, test assertions, and validation gates before initiating heavier tasks.
2. **Use `Composer 2.5 Fast` for Atomic File Mutations**: Let Composer 2.5 handle surgical multi-file unified diff generation and patch applications to avoid AST disruption.
3. **Use `Gemini 4 Argon` for Repositories >100K Tokens**: Ingest the entire codebase into Gemini 4 Argon's 2M+ context window with `cachedContent` to preserve full dependency topology without lossy RAG chunking.
4. **Use `Claude Sonnet 5.5 High` for Core Production Code**: Direct all primary production feature development, complex type construction, and security-critical algorithms to Sonnet 5.5 with calibrated thinking budgets (8K–32K).
5. **Use `GPT-5.6 Sol` for External API Schemas**: Leverage GPT-5.6 Sol when converting unstructured specifications into strict OpenAPI schemas or Zod contracts.
6. **Use `Muse Wonder High` for Design Explorations**: Leverage Muse Wonder when brainstorming novel UX interactions, generative UI components, and dynamic micro-animations.

