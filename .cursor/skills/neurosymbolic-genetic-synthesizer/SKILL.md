---
name: neurosymbolic-genetic-synthesizer
description: "Neurosymbolic genetic code synthesis, Quality-Diversity MAP-Elites, and FunSearch optimization / Sintesis kode genetik neurosimbolik, Quality-Diversity MAP-Elites, dan optimasi FunSearch."
author: "Roedy Rustam"
version: "5.2.0"
---

# Neurosymbolic Genetic Synthesizer (Quality-Diversity & FunSearch Engine)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The Super-AI Synthesis Paradigm
Generic frontier models synthesize code via single-pass stochastic completion or sequential chain-of-thought. While effective for standard boilerplate, this approach frequently plateaus on NP-hard algorithmic optimization, mathematical conjectures, or complex scheduling problems.

The **Neurosymbolic Genetic Synthesizer** bridges generative LLM creativity with deterministic evolutionary search:
1. **Quality-Diversity (MAP-Elites)**: Maintains an archive of elite program variants indexed across behavioral feature descriptors (e.g., algorithmic complexity vs memory footprint) rather than selecting for a single scalar fitness.
2. **FunSearch Evolution Loop**: The LLM functions strictly as a genetic mutation operator generating AST variations, while an isolated micro-sandbox serves as an uncompromised evaluation oracle.
3. **AST Recombination & Invariant Filtering**: Crossover merges optimal AST subtrees from parent candidates, while SAT/SMT solvers prune mathematically invalid mutations before runtime execution.

### Hard Guardrails (Declarative Invariants)
1. **Isolated Ephemeral Sandbox Execution Invariant**: All candidate program mutations MUST execute strictly within an isolated WebAssembly or subprocess sandbox with hard resource boundaries (timeout $\le 2000\text{ ms}$, memory $\le 256\text{ MB}$, banned system primitives `eval`, `process.exit`, `child_process`). Never evaluate candidate code directly on the host agent runtime.
2. **Quality-Diversity Orthogonal Niches (MAP-Elites)**: Grid cells MUST be indexed by multi-dimensional orthogonal behavioral descriptors (e.g., cyclomatic complexity vs peak memory vs latency) clamped strictly to $[0, 1]$. A candidate only displaces an incumbent if its fitness strictly exceeds $f_{\text{incumbent}}$ in that identical niche key.
3. **AST Invariant & Formal SMT Pre-Filter Gate**: Before executing mutated code, an AST parser and formal invariant gate (Z3 / constraint validator) must verify structural syntax and mathematical preconditions, pruning hallucinated syntax before wasting execution tokens.
4. **Genetic Diversity Floor & Elite Pareto Preservation**: The archive MUST retain at least $k \ge 5$ distinct niche elites across generations. Elite sampling must employ tournament selection or epsilon-greedy sampling ($\epsilon = 0.15$) to prevent premature convergence into local minima.

#### Domain-Specific Non-Functional Requirements (NFRs)
- **Evolution Evaluation Latency**: Evaluation oracle latency $\le 500\text{ ms}$ per candidate in isolated sandbox.
- **Containment & Escape Safety**: $0$ sandbox escapes (100% of infinite loops, memory leaks, and forbidden calls trapped).
- **Optimization Convergence**: Minimum $15\%$ fitness score improvement over baseline seed programs across 20 generations.

---

#### 3. Quality-Diversity MAP-Elites Archive Controller / Kontroler Arsip MAP-Elites Quality-Diversity

> **Code Blueprint #1** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

## Orchestration & Integration
- **Upstream Multi-Agent & Drafting**: `multi-agent-orchestration`, `speculative-multi-draft-synthesizer`, `frontier-ai-models-expert`.
- **Sandbox Execution & Verification**: `wasm-edge-computing-expert`, `autonomous-tdd-debugger`, `formal-spec-z3-verifier`.
- **AST Graphs & Refactoring**: `living-codebase-ast-graph`, `anti-slop`, `scalability-clean-code`.
- **Token Efficiency & Memory**: `kv-cache-prefix-optimizer`, `session-memory-manager`, `test-time-compute-optimizer`.
- **Master Orchestrators**: `brainstorming`, `zero-to-prod-orchestrator`.

---

### Production Implementation Blueprints

#### Blueprint 1: Quality-Diversity MAP-Elites Archive (`engine/map-elites-archive.ts`)
> **Code Blueprint #2** (`typescript`, 52 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 2: FunSearch Genetic Loop Evaluator (`engine/funsearch-loop.ts`)
> **Code Blueprint #3** (`typescript`, 63 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### Verification Checklist & Anti-Slop Safeguards
- [x] **Zero Pseudo-Code**: All archive insertions and sampling algorithms strictly typed and executable.
- [x] **Bounded Exploration**: Feature descriptors clamped strictly into `[0, 1]` ranges preventing out-of-bounds matrix indexing.
- [x] **Deterministic Sandbox Replay**: Candidate mutations evaluated exclusively inside sandboxes with timeouts.

---

### Sovereign Invariants & Model Routing
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Model Cascade** | High / Extended (`Claude Sonnet 5.5 High`, `Gemini 4 Pro`, `DeepSeek-R1`) for mutations; High Fast (`Grok 4.7 High Fast`) for AST parsing |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache Protocol** | Cache static problem specifications; inject only parent elite AST slices |
| **Anti-Slop Invariant** | Zero placeholder stubs; 100% complete working implementation |


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `neurosymbolic-genetic-synthesizer` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
