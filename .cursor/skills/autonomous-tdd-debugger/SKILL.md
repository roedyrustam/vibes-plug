---
name: autonomous-tdd-debugger
description: "Autonomous TDD test runner, stack trace analysis, and code self-heal / Runner tes TDD otonom, analisis stack trace, dan self-healing kode."
author: "Roedy Rustam"
version: "5.2.0"

---

# Autonomous TDD Debugger & Self-Healing Agent

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Test Frameworks & E2E**: `e2e-testing-expert`, `property-mutation-testing-expert`, `global-a11y-i18n-expert`
- **Quality Gates & Anti-Slop**: `anti-slop`, `ai-code-review-autonomous`, `zero-tech-debt-auditor`
- **Formal Verification & Contracts**: `formal-spec-z3-verifier`, `spec-driven-development-expert`
- **Error Resilience & Healing**: `error-resilience-expert`, `self-healing-cloud-orchestrator`, `living-codebase-ast-graph`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Evolutionary Algorithm & Kernel Discovery**: Connects to `neurosymbolic-genetic-synthesizer` for Quality-Diversity MAP-Elites synthesis and formal sandbox fitness verification.

### Description
Transforms the AI agent from a passive code generator into an active, autonomous Test-Driven Development (TDD) engineer. When invoked, the agent is mandated to execute tests, parse terminal stack traces, analyze failing assertions, and autonomously modify code in an iterative self-healing loop until all tests pass (exit code 0)—without prompting the user to manually run commands or debug errors.

### Trigger Conditions
- User asks to fix failing tests or debug runtime errors without providing full error logs.
- Directives such as *"Write the feature and ensure all tests pass"*, *"Fix this bug autonomously"*, or *"Refactor and verify"*.
- Phase 6 (Automated Testing & Quality Gate) execution in `zero-to-prod-orchestrator`.
- Post-migration regression validation in `legacy-code-translator`.

### Autonomous Self-Healing Loop (5-Step Protocol)

> **Code Blueprint #1** (`text`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Self-Healing Script Example (TypeScript / Vitest)

> **Code Blueprint #2** (`typescript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Non-Negotiable Agent Constraints
1. **Zero-Human Intervention**: NEVER ask the user *"Please run this and tell me the error"*. You possess `run_command`—execute it directly in the terminal, read stdout/stderr, and iterate until green.
2. **Respect Test Integrity (Anti-Slop Pillar 2)**:
   - Do NOT comment out or skip failing tests (`test.skip`) to fake a passing suite.
   - Do NOT replace failing assertions with trivial tautologies (`expect(true).toBe(true)`).
   - Fix the production source code first. Only modify test files if the test specification itself is demonstrably obsolete or contradictory.
3. **Circuit Breaker**: Capped at 5 self-healing iterations. If an issue remains unresolved after 5 cycles, pause to re-verify fundamental architectural assumptions.

---

#### Stack Trace Frame Parser & Fault Localizer (TypeScript)
> **Code Blueprint #3** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Strict Prohibition of Test Skipping or Tautological Assertions**:
   - The debugging agent MUST NOT comment out failing tests, apply `test.skip`, or alter test assertions into trivial truths (`expect(true).toBe(true)`) to fake exit code 0. Production implementation code must be fixed.
2. **Bounded Iteration Ceiling with Circuit Breaker (<= 5 Attempts)**:
   - The self-healing loop MUST enforce a hard maximum of 5 iterations before tripping a circuit breaker and pausing for architectural re-evaluation.
3. **Zero Request for Manual User Execution**:
   - The agent MUST execute test runners autonomously via terminal execution tools and parse stdout/stderr directly. Delegating test running back to the user is strictly prohibited.
4. **Strict Production Patching Without Fake Mocks**:
   - Fixes must patch genuine production code logic. Replacing production databases or services with hardcoded fake mocks in production code paths is forbidden.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `autonomous-tdd-debugger` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
