---
name: test-time-compute-optimizer
description: "Dynamic test-time compute allocation, thinking budget orchestration, and reasoning token optimization across Gemini 4, Claude 5.5, Grok 4.7 & o3 / Alokasi komputasi test-time dinamis, orkestrasi thinking budget, dan optimasi token penalaran."
author: "Roedy Rustam"
version: "5.2.0"

---

# test-time-compute-optimizer — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Orchestration**: `zero-to-prod-orchestrator` (Phase 4 AI agent integration), `brainstorming`, `session-memory-manager`.
- **Reasoning Budget & Cascading**:  (dynamic token budget allocation), `llm-finops-router` (complexity threshold escalation) (token expenditure tracking).
- **Frontier LLMs & Sandboxes**: `frontier-ai-models-expert` (Gemini 4 Argon/Pro, Claude Sonnet 5.5, GPT-5.6 Sol, Grok 4.7 reasoning parameters), `wasm-edge-computing-expert` (deterministic code candidate execution).
- **Consensus & Multi-Drafting**: `speculative-multi-draft-synthesizer` (multi-candidate arbiter), `formal-spec-z3-verifier` (mathematical invariant proving).

### Description
Production guide for scaling test-time compute (inference-time reasoning) across frontier AI models including Google Gemini 4 Argon / Pro, Anthropic Claude 5.5 (Sonnet/Opus), OpenAI GPT-5.6 Sol, and xAI Grok 4.7. Provides concrete architectures for dynamic thinking budget allocation, tree-search exploration (MCTS, beam search), step-level Process Reward Model (PRM) verification, and self-consistency consensus loops.

### Hard Guardrails (Declarative Invariants)
- **Bounded Search Tree & Sampling Ceiling**: Inference-time search exploration routines (Monte Carlo Tree Search, Best-of-N, Beam Search) must enforce a hard upper bound of $N \le 16$ candidate rollouts and a maximum turn timeout of $T \le 30\text{ seconds}$ to eliminate runaway compute loops.
- **Process Reward Model (PRM) Step Verification**: Multi-step reasoning rollouts must evaluate and prune intermediate step transitions using Process Reward Model scoring rather than relying solely on terminal outcome verification.
- **Complexity-Calibrated Thinking Allocation**: Trivial tasks (regex adjustments, string parsing, basic DTO mapping) must never exceed $1,024$ reasoning tokens; mission-critical cryptographic or formal invariant solving must allocate $\ge 16,384$ tokens.
- **Fallback Circuit Breaker on Search Timeout**: If tree search or best-of-N consensus fails to converge within the allotted time or token budget, the system must immediately fall back to the highest PRM-scoring draft with a verified audit trail.

### Non-Functional Requirements (NFR Contract)
- **Token Efficiency SLA**: Dynamic allocation must reduce overall token spend by $\ge 40\%$ compared to static uniform extended thinking limits.
- **Verification Accuracy**: PRM step gating must catch faulty reasoning premises before branch expansion reaches depth $d > 3$.

### Trigger Conditions
Activate this skill when:
- Designing systems that tackle hard algorithmic, formal verification, or multi-step architectural problems.
- Configuring model reasoning parameters (`thinkingBudget`, `budget_tokens`, `reasoning_effort`).
- Implementing inference-time search algorithms (Monte Carlo Tree Search, Best-of-N with verification).
- Optimizing cost-vs-accuracy trade-offs to prevent over-spending on trivial tasks while maximizing reasoning on critical bottlenecks.

---

### Core Concepts & Patterns

#### 1. Dynamic Reasoning Budget Matrix

Inference-time compute scaling operates across three distinct operational tiers based on prompt entropy and execution risk:

| Complexity Tier | Target Problem Types | Gemini 4 Argon / Pro (`thinkingBudget`) | Claude Sonnet / Opus 5.5 (`budget_tokens`) | GPT-5.6 Sol (`reasoning_effort`) | Grok 4.7 (`thinking_mode`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Deterministic / CRUD** | Simple UI components, DTO mappings, regex conversions | `0` (Disabled) or `1024` | `1024` | `low` | `fast` |
| **Tier 2: Business Logic & APIs** | Multi-table DB transactions, authentication flows, REST schemas | `4096` - `8192` | `4096` - `8192` | `medium` | `fast` |
| **Tier 3: Mission-Critical Hard** | Financial state machines, distributed consensus, cryptographic proofs, complex refactoring | `16384` - `32768` | `16384` - `32768` | `high` | `system2` |

#### 2. Entropy-Based Compute Dispatcher (TypeScript Implementation)

> **Code Blueprint #1** (`typescript`, 103 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Best-of-N with External Verifier (Step-Level Scrutiny)

For non-deterministic algorithmic problems, test-time compute achieves superior results by sampling $N$ parallel candidate trajectories and scoring them against automated test suites or AST verifiers:

```
User Prompt ──┬──► Candidate 1 (Thinking = 8k) ──► Ephemeral Sandbox ──► Passed (Score 1.0)
              ├──► Candidate 2 (Thinking = 8k) ──► Ephemeral Sandbox ──► Failed Test 3
              └──► Candidate 3 (Thinking = 8k) ──► Ephemeral Sandbox ──► Syntax Error
                                                           │
                                                           ▼
                                               Synthesized Winning Node
```

---

### Best Practices

1. **Never Hardcode Fixed Thinking Budgets**: Calibrate reasoning tokens dynamically based on code AST complexity, cyclomatic complexity, or security criticality.
2. **Decouple Thinking from Output Stream**: Ensure thinking tokens are captured in structured audit logs rather than directly streamed to end-user UI channels.
3. **Combine Extended Thinking with Verifiable Tests**: Allocate maximum compute to generate both code and exhaustive property-based tests within the same execution loop.
4. **Enforce Hard Timeout Bounds**: Set execution deadlines on reasoning calls to prevent tail latency explosions when models enter recursive chain-of-thought exploration.
5. **Availability Fallback Invariant**:
   - If `Gemini 4` (`Argon` or `Pro`) is unprovisioned, rate-limited, or unavailable, degrade reasoning tasks instantly to **`Gemini 3.8 Flash`** with calibrated thinking budget (capped at 8,192 tokens).
   - If `Claude Opus 5.5` is unprovisioned, rate-limited, or unavailable, degrade reasoning tasks instantly to **`Claude Opus 4.6`** (capping thinking budget at 16,384 tokens) while preserving deep reasoning and invariant safety.
   - Pacing and reasoning loops must execute continuously without failing on missing model tiers.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Operational Consequence | Engineering Remedy |
| :--- | :--- | :--- |
| Max thinking tokens on simple string manipulation | 10x latency and 15x cost inflation | Route through lightweight classifier to set `budget_tokens: 0` |
| Zero thinking tokens on concurrent state machines | Race conditions and hallucinated thread safety | Enforce minimum Tier 3 compute budget (`16384` tokens) |
| Discarding thinking logs | Lost insight into mathematical edge cases | Store thinking blocks in persistent telemetry for model evaluation |

---

#### Process Reward Model (PRM) Best-of-N Candidate Selector (TypeScript)
> **Code Blueprint #2** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Consolidated Thinking Budget Orchestration
Unified dynamic reasoning-token allocation (`thinking_budget`, effort tiers, and cost-capped System-2 escalation) — full blueprint in [references/thinking-budget-orchestrator.md](references/thinking-budget-orchestrator.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `test-time-compute-optimizer` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
