---
name: property-mutation-testing-expert
description: "Property-based testing (fast-check) and mutation testing (Stryker) / Pengujian berbasis properti (fast-check) dan mutasi (Stryker)."
author: "Roedy Rustam"
version: "5.2.0"

---

# property-mutation-testing-expert — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **TDD & Test Runners**: `autonomous-tdd-debugger`, `e2e-testing-expert`
- **Formal Verification & Invariants**: `formal-spec-z3-verifier`, `spec-driven-development-expert`
- **Quality Gates & Anti-Slop**: `anti-slop`, `ai-code-review-autonomous`, `production-ready-hardener`, `zero-tech-debt-auditor`
- **Language Type Systems**: `typescript-expert`, `python-programming-expert`, `rust-programming-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production guide for two advanced testing techniques that frontier AI models unlock at unprecedented scale: (1) Property-Based Testing — generating thousands of randomized test inputs guided by algebraic properties and invariants, catching edge cases that example-based tests miss; and (2) Mutation Testing — systematically introducing bugs into the codebase and verifying that the test suite catches every one of them, measuring the actual "kill rate" of your tests. Together, these techniques expose false confidence in code coverage percentages.

### Trigger Conditions
Activate this skill when:
- Code coverage is high (>80%) but bugs still escape to production (false confidence in tests).
- Building financial, medical, or safety-critical logic where correctness is non-negotiable.
- The AI agent is generating test suites and needs to verify they actually catch real bugs.
- Implementing data transformations, serialization/deserialization, or mathematical computations.
- Auditing test quality during `production-ready-hardener` or `zero-tech-debt-auditor` phases.

---

### Core Concepts & Patterns

#### 1. Property-Based Testing with fast-check (TypeScript)

Instead of writing example-based tests (`expect(add(2, 3)).toBe(5)`), define universal properties that must hold for ALL inputs:

> **Code Blueprint #1** (`typescript`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Common Property Patterns

| Pattern | Property | Example |
| :--- | :--- | :--- |
| **Roundtrip** | `decode(encode(x)) === x` | JSON serialize/deserialize, URL encode/decode |
| **Idempotency** | `f(f(x)) === f(x)` | Sorting, normalization, deduplication |
| **Commutativity** | `f(a, b) === f(b, a)` | Set union, addition, merging configs |
| **Invariant** | `property(f(x))` always holds | Sorted array is ordered, hash length is constant |
| **Equivalence** | `f_optimized(x) === f_reference(x)` | Optimized vs. naive implementation |

#### 3. Mutation Testing with Stryker (TypeScript/JavaScript)

> **Code Blueprint #3** (`json`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

**What mutation testing does:**

```
ORIGINAL CODE                    MUTANT (auto-generated)
─────────────                    ───────────────────────
if (age >= 18) {          →      if (age > 18) {           // boundary mutation
  return 'adult';                  return 'adult';
}                                }

price * quantity          →      price / quantity           // arithmetic mutation
price * quantity          →      price + quantity           // arithmetic mutation

items.length > 0          →      items.length >= 0          // relational mutation
items.length > 0          →      items.length < 0           // relational mutation
items.length > 0          →      false                      // boolean mutation
```

If your test suite **still passes** after a mutation, that mutant "survived" — meaning your tests have a gap.

#### 4. Stateful Model-Based Property Testing (`fc.commands` Ledger Invariant)

Verify stateful systems (financial ledgers, shopping carts, rate limiters) against a simplified reference model across arbitrary sequences of operations:

> **Code Blueprint #2** (`typescript`, 73 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 5. Mutation Score Targets

| Context | Minimum Kill Rate | Rationale |
| :--- | :--- | :--- |
| **Financial calculations** | ≥95% | Any surviving mutant = potential money loss |
| **Authentication/Authorization** | ≥95% | Security-critical logic |
| **Core business domain** | ≥85% | High-impact business logic |
| **Utility functions** | ≥80% | Moderate risk |
| **UI rendering logic** | ≥70% | Lower risk, visual regression tests supplement |

---

### Best Practices

1. **Properties Over Examples**: For any pure function, write property-based tests first. Example tests are supplementary, not primary.
2. **Target Mutation Score, Not Coverage**: 100% line coverage with 50% mutation score means half your tests are worthless.
3. **Use AI to Discover Properties**: Ask frontier models to identify algebraic properties of your functions that you may not have considered.
4. **Run Stryker on Critical Paths Only**: Mutation testing is computationally expensive. Target `src/domain/`, `src/auth/`, `src/billing/` — not the entire codebase.
5. **Shrink Failed Cases**: fast-check automatically shrinks failing inputs to the minimal reproducing case. Always include the shrunk value in bug reports.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Consequence | Remedy |
| :--- | :--- | :--- |
| Relying solely on line coverage metrics | Tests pass with mutants alive (false confidence) | Run mutation testing to measure real test quality |
| Writing only example-based tests | Edge cases missed (empty arrays, negative numbers, Unicode) | Use property-based tests with random generation |
| Running mutation testing on entire codebase | Hours of CI time, developer frustration | Scope to critical domain and business logic paths |
| Ignoring surviving mutants | Known gaps in test quality left unaddressed | Treat surviving mutants as P1 bugs to fix |

### Hard Guardrails (Declarative Invariants)
- **Universal Algebraic Invariants Over Single Examples**: MUST verify pure domain and financial functions with `fc.assert(fc.property(...))` (roundtrip, idempotency, monotonicity, conservation) across at least `200` generated runs.
- **Explicit IEEE-754 `noNaN` Constraints**: MUST set `{ noNaN: true, noDefaultInfinity: true }` on `fc.double()` / `fc.float()` arbitraries so numeric property tests are deterministic.
- **Strict Mutation Break Thresholds**: MUST configure Stryker (`thresholds.break >= 75` overall and `>= 95` on billing/auth paths) so surviving critical-path mutants break CI.
- **Stateful Command-Sequence Verification**: MUST test stateful domain aggregates using `fc.commands` and `fc.modelRun` against a reference model to catch multi-step race or state-corruption bugs.
- **Minimal Counterexample Shrinking**: MUST preserve and log the minimal shrunk counterexample emitted by `fast-check` or Hypothesis as a permanent regression test.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `property-mutation-testing-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
