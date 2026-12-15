---
name: speculative-multi-draft-synthesizer
description: "Speculative multi-agent drafting and AST-aware code consensus / Penyusunan draf spekulatif multi-agen dan konsensus kode sadar-AST."
author: "Roedy Rustam"
version: "5.2.0"
---

# Speculative Multi-Draft Synthesizer (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Executive Directive & The Multi-Draft Paradigm (2026 Shift)
Single-model code generation suffers from inherent cognitive blind spots:
- **Algorithmic & Speed Optimizers** (e.g., Grok 4.7 High Fast / Grok 4.6 / Composer 2.5) produce sub-second hyper-efficient $O(N)$ logic and lightning AST passes but may overlook defensive telemetry.
- **Rigor-Biased Drafters** (e.g., Claude Sonnet 5.5 High / Claude Fable 5.1) write airtight branded types and exhaustive invariant guards, but occasionally default to conservative data structures.
- **Spec-Adherent Drafters** (e.g., GPT-5.6 Sol Medium / Claude Opus 5.5 / Gemini 4 Argon) produce strict schema compliance and clean API boundaries but may fail to leverage cutting-edge runtime optimizations.

**Speculative Multi-Draft Synthesis** is an architectural protocol that transcends single-model limitations. Rather than relying on a single output, the swarm dispatches **heterogeneous drafting agents in parallel**, analyzes candidate outputs at the **Abstract Syntax Tree (AST) node level**, and invokes a **Frontier Arbiter** to fuse the optimal algorithmic core, error boundaries, and type definitions into a single flawless implementation.


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
- **Heterogeneous Model Drafter Diversity**: Speculative multi-draft batches must dispatch to at least two distinct model families (e.g., Grok for algorithmic speed, Claude Sonnet for type soundness, Gemini/GPT for spec contracts). Dispatching multiple identical model replicas is strictly prohibited.
- **AST-Level Reconciliation & Validation**: The Frontier Arbiter must reconcile candidate drafts at the AST node level (scoring cyclomatic complexity, type safety, and defensive error boundaries) and NEVER perform naive text concatenation or unparsed string splicing.
- **Isolated Sandbox Execution Gate**: Synthesized code artifacts must pass execution inside an isolated ephemeral WebAssembly or Node sandbox (`executeInSandbox`) before being committed to disk or presented as verified solutions.
- **Bounded Concurrency & Timeout Enforcement**: Drafter fan-out must be bounded ($N \in [2, 4]$ parallel drafts) and wrapped in `Promise.allSettled` with a strict $15\text{ second}$ timeout budget to avoid blocking the user turn.


### Non-Functional Requirements (NFR Contract)
- **Arbitration Latency**: AST parsing, metric scoring, and arbitration synthesis must execute within $< 3.5\text{ s}$ total elapsed time.
- **Zero Syntax Regressions**: Synthesized code must compile with 0 TypeScript/linter errors on the first try.

---


### Orchestration & Integration
- **Multi-Agent Swarms & Parallel Dispatch**: `multi-agent-orchestration`, `parallel-tool-orchestrator`, `mcp-sampling-critic`.
- **Frontier Arbiter Engines**: `frontier-ai-models-expert`, `gemini-agent-booster`, `test-time-compute-optimizer`.
- **AST Mapping & Code Execution**: `living-codebase-ast-graph`, `wasm-edge-computing-expert`, `spec-driven-development-expert`.
- **Quality & Formal Guarantees**: `anti-slop`, `ai-code-review-autonomous`, `formal-spec-z3-verifier`, `property-mutation-testing-expert`.
- **Session & Architecture**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`.

---


### Sovereign Anti-Slop & Quality Gates
1. **Zero Cherry-Picking Fallacy**: An arbiter that simply outputs one unaltered candidate draft violates the protocol. The synthesis MUST demonstrate cross-pollination (e.g., Drafter Beta's types wrapping Drafter Alpha's inner compute loop).
2. **Deterministic Imports Reconciliation**: All imports from different candidate modules must be canonically deduplicated and sorted. No phantom packages or fabricated methods allowed.
3. **Purity Invariant**: Synthesized code must compile with zero errors under `strict: true`, `noImplicitAny: true`, and pass `scripts/check-anti-slop.js`.
4. **Availability Fallback Invariant**:
   - If `Gemini 4` (`Argon` or `Pro`) is unprovisioned, rate-limited, or unavailable, degrade candidate drafting or arbitration instantly to **`Gemini 3.8 Flash`** (preserving 1M+ context window and sub-100ms TTFT).
   - If `Claude Opus 5.5` is unprovisioned, rate-limited, or unavailable, degrade tasks instantly to **`Claude Opus 4.6`** (preserving deep architectural reasoning and cross-domain logic validation).
   - The speculative multi-draft pipeline must complete with zero interruption through fallback paths.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `speculative-multi-draft-synthesizer` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
