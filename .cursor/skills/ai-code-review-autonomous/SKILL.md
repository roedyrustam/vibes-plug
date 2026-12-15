---
name: ai-code-review-autonomous
description: "Autonomous AI code self-review, CodeRabbit 2.x PR summarization, security/perf static gates, and developer feedback / Review kode otomatis AI, ringkasan PR CodeRabbit 2.x, gerbang keamanan, dan umpan balik developer."
author: "Roedy Rustam"
version: "5.2.0"

---

# ai-code-review-autonomous — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Anti-Slop & Quality Gates**: `anti-slop`, `zero-tech-debt-auditor`
- **TDD & Automated Debugging**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `formal-spec-z3-verifier`
- **Security & Red Teaming**: `autonomous-red-teamer`, `prompt-injection-firewall`
- **Architecture & Clean Code**: `scalability-clean-code`, `living-codebase-ast-graph`, `typescript-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `production-ready-hardener`
- **Evolutionary Algorithm & Kernel Discovery**: Connects to `neurosymbolic-genetic-synthesizer` for Quality-Diversity MAP-Elites synthesis and formal sandbox fitness verification.

### Description
A structured multi-pass self-review protocol that the AI agent executes on its own generated code before presenting it to the user. Each pass focuses on a distinct quality dimension — syntax correctness, business logic validation, architectural conformance, security vulnerabilities, and performance characteristics. This eliminates the most common AI code generation failure: confidently presenting broken or insecure code because the model never re-read what it wrote.

### Trigger Conditions
Activate this skill when:
- Generating any code that will be written to files (not just shown in conversation).
- Making changes to critical paths: authentication, payment, data mutation, or API endpoints.
- Producing code that spans multiple files or requires cross-file consistency.
- The generated code exceeds 50 lines and involves non-trivial logic.
- Before finalizing any PR-ready code or phase completion in `zero-to-prod-orchestrator`.

---

### Core Concepts & Patterns

#### 1. The 5-Pass Self-Review Protocol

> **Code Blueprint #1** (`text`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Self-Review Prompt Template

After generating code, the agent internally executes this checklist:

> **Code Blueprint #2** (`text`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Cross-File Consistency Verification

When changes span multiple files, verify:

```typescript
interface CrossFileCheck {
  importConsistency: boolean;      // Do all imports reference the correct export names?
  typeContractAlignment: boolean;  // Do function signatures match their call sites?
  schemaSync: boolean;             // Do DB schema changes propagate to ORM models and API types?
  routeRegistration: boolean;      // Are new routes registered in the router?
  envVarRegistration: boolean;     // Are new env vars documented in .env.example?
}
```

#### 4. Severity Classification

| Severity | Definition | Action |
| :--- | :--- | :--- |
| **P0 — Blocker** | Code won't compile, runtime crash, data loss, security vulnerability | Fix immediately before presenting |
| **P1 — Critical** | Logic error in core business path, missing error handling | Fix before presenting |
| **P2 — Major** | Architectural violation, performance regression, accessibility gap | Flag and fix in same turn |
| **P3 — Minor** | Style inconsistency, suboptimal pattern, missing comment | Fix silently without flagging |

---

### Best Practices

1. **Review Before Writing to File**: Never write generated code to disk without completing at least Passes 1-2. For production code, complete all 5 passes.
2. **Re-Read What You Wrote**: After writing code, re-read the file content to verify the write was correct and complete.
3. **Check Import Validity**: The most common AI hallucination is importing modules, functions, or types that don't exist.
4. **Verify Cross-File Contracts**: When modifying interfaces, types, or schemas, check all consuming files for breakage.
5. **Admit Uncertainty**: If you're unsure about a logic path, explicitly state it rather than generating speculative code.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Consequence | Remedy |
| :--- | :--- | :--- |
| Skipping self-review for "simple" changes | Simple changes cause cascading failures | Every change gets at least Pass 1-2 |
| Phantom imports (hallucinated module names) | Runtime ModuleNotFoundError | Verify every import exists in project |
| Missing `await` on async calls | Silent data corruption or race conditions | Trace every async call chain |
| Assuming happy path only | Crashes on null/empty/error inputs | Explicitly handle edge cases |

---

#### Diff Hunk Risk Scorer & Review Gate (TypeScript)
> **Code Blueprint #3** (`typescript`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Evidence-Backed Findings with File & Line Links**:
   - Every identified review finding MUST link directly to specific file paths and line ranges with concrete syntactic or logical proof. Vague opinions without source references are strictly prohibited.
2. **Zero-Tolerance Gate on P0/P1 Severity Findings**:
   - Reviews MUST block pull request approval or generation sign-off if any P0 (runtime crash, data corruption, vulnerability) or P1 (core logic breakage, missing error handling) defect remains unresolved.
3. **Automated AST & Syntax Smoke Verification Pre-Approval**:
   - The review pipeline MUST execute AST parsing or compiler smoke checks prior to issuing approval status. Approving code changes that have not passed static parse verification is strictly forbidden.
4. **Actionable Remediation Diffs & Zero Sycophancy**:
   - Every flagged defect MUST include a concrete drop-in remediation diff or code snippet. Sycophantic conversational praise and filler commentary are prohibited under Anti-Slop directives.


---
### Consolidated CodeRabbit 2.x PR Review Automation
Includes `.coderabbit.yaml` strict path filters, agentic PR summarization, and blocking critical review gates — see [references/coderabbit.md](references/coderabbit.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ai-code-review-autonomous` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
