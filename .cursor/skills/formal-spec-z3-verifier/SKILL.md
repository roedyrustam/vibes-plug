---
name: formal-spec-z3-verifier
description: "Formal verification with Z3 SMT, Lean 4 theorem proving, TLA+, and Dafny mathematical invariant gating / Verifikasi formal dengan Z3 SMT, pembuktian teorema Lean 4, TLA+, dan gerbang invarian matematika Dafny."
author: "Roedy Rustam"
version: "5.2.0"
---

# Formal Spec & Z3 Verifier (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The Formal Verification Imperative
Unit tests sample points along an execution curve: $N$ tests cover $N$ scenarios. However, in financial ledgers, subscription state machines, multi-tenant boundaries, and cryptographic custody, edge-case race conditions exist in the infinitely large space of untested inputs ($O(\infty)$).

**Formal Specification & SMT Verification** shifts quality assurance from empirical sampling to **mathematical theorem proving**. By encoding software constraints into formal first-order logic and Satisfiability Modulo Theories (SMT), we use automated theorem provers (Microsoft Z3, TLA+, Dafny) to **exhaustively prove** that:
1. Double-entry financial ledgers can never create or destroy fractional currency.
2. Subscription billing state machines contain zero illegal transition paths.
3. Multi-tenant RBAC trees permit mathematically zero privilege escalations across tenant boundaries.

---

### Orchestration & Integration
- **FinTech & SaaS Subscriptions**: `saas-billing`, `doku-payment-gateway`, `payment-gateway-expert`, `agentic-m2m-settlement`.
- **Identity & Boundary Verification**: `authentication-identity-expert`, `saas-multi-tenant`, `zero-trust-secret-vault`.
- **Database & Constraint Enforcement**: `database-orm-expert`, `spec-driven-development-expert`.
- **Autonomous Testing & Red Teaming**: `property-mutation-testing-expert`, `autonomous-tdd-debugger`, `autonomous-red-teamer`, `anti-slop`.
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`.

---

### Core Verification Methodologies (The 4 Pillars)

> **Code Blueprint #5** (`text`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 1. Real Z3 SMT Solver (WebAssembly & Python)
Instead of manual assertion loops, use the real Microsoft Z3 theorem prover. Define symbolic integer/boolean variables, assert preconditions and transition rules, and invert the invariant:
- Asking the solver to find a solution where the invariant is violated (`solver.add(Not(Invariant))`).
- If the solver returns `unsat` (unsatisfiable), the property is **mathematically proven for all possible inputs**.
- If the solver returns `sat`, Z3 generates the exact **counter-example model** exposing the bug.

#### 2. TLA+ Specification for Distributed Concurrency
Models concurrent states, temporal properties, and step transitions without implementation noise. Proves absence of deadlocks and state corruption across distributed payment microservices.

#### 3. Dafny Contract-First Verification
Compiles mathematically proven algorithms directly to C#, Java, or JavaScript with built-in preconditions (`requires`), postconditions (`ensures`), and loop invariants.

#### 4. PostgreSQL DDL Constraint Compilation
Every proven invariant must be compiled directly into database-enforced schemas: PostgreSQL domain types, `CHECK` constraints, foreign keys, and exclusion constraints (`EXCLUDE USING`).

---

### Production Implementation Blueprints

#### Blueprint 1: Real Z3 SMT Ledger Invariant Prover in TypeScript (`engine/z3-ledger-prover.ts`)
Uses the official WebAssembly build of Microsoft Z3 (`z3-solver`):
> **Code Blueprint #1** (`typescript`, 79 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: SaaS Subscription State Machine Prover in Python Z3 (`verifier/billing_state_prover.py`)
> **Code Blueprint #2** (`python`, 82 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 3: TLA+ Atomic Ledger Specification (`spec/Ledger.tla`)
> **Code Blueprint #3** (`tla`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### Blueprint 4: Dafny Contract-Verified Balance Transfer (`spec/Transfer.dfy`)
> **Code Blueprint #6** (`dafny`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### Database Schema Constraint Translation
Once verified by SMT solvers, the invariants are translated directly into PostgreSQL schemas:

> **Code Blueprint #4** (`sql`, 44 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
1. **Strict Counter-Example Verification Gate**:
   - Automated formal verification routines MUST invert property checks (`solver.add(Not(invariant))`) and assert `unsat` to guarantee universal validity. If `sat` is encountered, counter-examples MUST be extracted and treated as blocking invariant failures.
2. **Deterministic SMT Solver Timeout Enforcement**:
   - Every Z3 / SMT solver invocation MUST specify a bounded execution timeout (`solver.set("timeout", 10000)` or `rlimit`) to prevent unbounded combinatorial explosion and solver process hangs.
3. **Prohibition of Unconstrained Axioms & Vacuous Proofs**:
   - Specifications MUST NOT declare unconstrained axioms (`assume true` or vacuous pre-conditions) that trivialise proofs. Solvers MUST be queried with non-trivial model consistency checks prior to asserting universal theorems.
4. **Direct DDL Constraint Compilation Gate**:
   - Formal invariants verified by SMT solvers (conservation of balance, non-negative limits, valid status transitions) MUST be directly compiled into database DDL schemas (`CHECK (balance >= 0)`, deferred trigger invariants) rather than remaining purely advisory comments.


---
### Consolidated Lean 4 Theorem Proving
Includes Lean 4 / Mathlib machine-checked proofs, zero `sorry`/`admit` CI gating, and fixed-point financial invariants — see [references/formal-theorem-verifier-lean4.md](references/formal-theorem-verifier-lean4.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `formal-spec-z3-verifier` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
