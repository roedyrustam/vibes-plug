---
name: agent-evals-benchmark-expert
description: "Deterministic AI agent evals: trajectory grading, tool-call accuracy, negative routing gates, and CI regression suites / Evaluasi agen AI deterministik: penilaian trajektori, akurasi tool-call, gerbang routing negatif, dan regresi CI."
author: "Roedy Rustam"
version: "5.0.0"
---

# Agent Evals & Trajectory Benchmark Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Trigger Conditions
- Designing automated evaluation suites for coding agents, RAG pipelines, or multi-agent swarms.
- Measuring tool-selection precision/recall, negative routing (false-trigger prevention), and multi-step trajectory correctness.
- Building deterministic CI regression gates before merging prompt, skill, or model-routing changes.
- Calibrating LLM-as-a-Judge rubrics against golden human-labeled datasets.

### Hard Guardrails (Declarative Invariants)
1. **Deterministic Graders Before LLM Judges**: Always grade verifiable properties (JSON schema validity, exit codes, tool arguments, expected file diffs, latency/token ceilings) with deterministic code graders first. Reserve LLM-as-a-Judge strictly for open-ended semantic quality with a fixed 1–5 rubric and explicit failure examples.
2. **Mandatory Negative & Adversarial Test Cases**: Every routing or tool-selection benchmark MUST include negative/out-of-scope prompts to measure false-positive rate (FPR), not just positive recall.
3. **Pass@k & Variance Tracking**: Stochastic agent benchmarks MUST record sample count `k`, mean pass rate, p95 token cost, and p95 latency to prevent flaky regressions from silently passing CI.
4. **Zero Train/Eval Contamination**: Golden eval fixtures MUST live in isolated `tests/evals/` datasets and never be copied into system prompts or few-shot examples.

### Non-Functional Requirements (NFR Contract)
- **Routing Recall**: Top-8 positive recall `>= 95%`, negative false-trigger rate `<= 5%`.
- **CI Determinism**: Code-graded eval suite executes in `< 30 s` offline with zero live API dependency.

### Core Blueprint: Deterministic Trajectory & Negative-Routing Grader
```typescript
export interface EvalCase {
  id: string;
  prompt: string;
  expectedTools: string[];
  forbiddenTools?: string[];
  maxSteps: number;
}

export interface EvalTrace {
  calledTools: string[];
  steps: number;
  finalPassed: boolean;
}

export function gradeTrajectory(testCase: EvalCase, trace: EvalTrace) {
  const called = new Set(trace.calledTools);
  const missing = testCase.expectedTools.filter(t => !called.has(t));
  const forbiddenHit = (testCase.forbiddenTools ?? []).filter(t => called.has(t));
  const withinBudget = trace.steps <= testCase.maxSteps;
  const pass = trace.finalPassed && missing.length === 0 && forbiddenHit.length === 0 && withinBudget;

  return { id: testCase.id, pass, missing, forbiddenHit, withinBudget };
}
```

## Orchestration & Integration
- **`ai-prompt-engineering-expert`**: Pairs prompt versioning with empirical regression suites.
- **`llm-observability-expert`**: Feeds OpenTelemetry GenAI traces into offline eval datasets.
- **`mcp-sampling-critic`**: Uses multi-model consensus for calibrated semantic grading.
- **`adaptive-model-cascade`** & **`llm-finops-router`**: Benchmarks accuracy-per-dollar across model tiers.
- **`autonomous-tdd-debugger`**, **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: CI gating and lifecycle sync.

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap evaluasi agen AI, penilaian trajektori tool-call, pengujian negatif (anti false-trigger), dan integrasi gerbang regresi CI dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
