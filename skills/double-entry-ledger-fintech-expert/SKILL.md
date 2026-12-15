---
name: double-entry-ledger-fintech-expert
description: "Immutable double-entry ledgers, TigerBeetle, and balance reconciliation / Buku besar double-entry permanen, TigerBeetle, dan rekonsiliasi saldo."
author: "Roedy Rustam"
version: "5.2.0"

---

# Double-Entry Ledger & FinTech Core Accounting Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Payment Gateways & Settlement**: `doku-payment-gateway`, `payment-gateway-expert`, `saas-billing`, `agentic-m2m-settlement`, `agentic-micro-economy-architect`
- **Database & Concurrency Locks**: `database-orm-expert`, `supabase-security-expert`
- **Formal Verification & Security**: `formal-spec-z3-verifier`, `zero-trust-secret-vault`, `anti-slop`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `blockchain-web3-expert`

### Description
Mission-critical financial engineering guide for designing **immutable Double-Entry Accounting Ledgers**. Never track money using a mutable `users.balance = users.balance - 100` column alone. Covers **append-only journal entries**, zero-sum balanced postings ($\sum \text{Debits} = \sum \text{Credits}$), **two-phase pending/posted escrow holds**, **TigerBeetle** high-throughput financial accounting, integer minor-unit arithmetic (`BIGINT`), and daily webhook-to-ledger reconciliation.

### Trigger Conditions
- Building digital wallets, marketplace escrow systems, split payouts, or M2M agent clearing houses.
- Recording payment gateway webhooks (DOKU SNAP BI, Stripe, Xendit) into an auditable internal ledger.
- Implementing two-phase authorization holds (pending balance vs available balance).
- Preventing floating-point rounding bugs (`0.1 + 0.2 !== 0.3`) and race-condition double-spends.

### Hard Guardrails (Declarative Invariants)
- **Zero-Sum Double-Entry Conservation**: Every journal transaction must contain $\ge 2$ postings where $\sum \text{DEBIT} = \sum \text{CREDIT}$ per currency before committing.
- **Strict Append-Only Immutability**: Never execute `UPDATE` or `DELETE` on `ledger_journals` or `ledger_postings`; enforce a PostgreSQL `BEFORE UPDATE OR DELETE` trigger and handle refunds via compensating reversal entries.
- **Integer Minor Units Only (`BIGINT` / `BigInt`)**: Store and compute all monetary amounts in integer minor units (e.g., IDR sen/rupiah, USD cents); `FLOAT`, `DOUBLE PRECISION`, and JS `number` floats for money are forbidden.
- **Canonical Ascending Account Lock Ordering**: Always lock affected `ledger_accounts` rows in deterministic ascending `id` order (`ORDER BY id ASC FOR UPDATE`) to make AB-BA deadlocks impossible.
- **Mandatory Journal Idempotency Key**: Require a unique `idempotency_key` on every `ledger_journals` insert so webhook retries or network replays never double-credit an account.
- **Two-Phase Escrow Holds (`posted_balance_minor - pending_hold_minor`)**: Reserve funds via pending holds before external payout calls and settle via capture or void upon webhook confirmation.

---

### Core Ledger Invariants

| Invariant | Mathematical / Architectural Rule | Enforcement Mechanism |
| :--- | :--- | :--- |
| **I-01: Zero-Sum Conservation** | Every transaction must contain $\ge 2$ postings where $\sum \text{debits} - \sum \text{credits} = 0$. | Database trigger + application transaction check |
| **I-02: Strict Immutability** | `ledger_transactions` and `ledger_entries` are strictly append-only (`INSERT` only). Corrections require a compensating reversal entry. | PostgreSQL `BEFORE UPDATE OR DELETE` trigger raising exception |
| **I-03: Integer Minor Units** | Store all monetary values as `BIGINT` in minor units (e.g., IDR sen/rupiah, USD cents). `FLOAT`/`DOUBLE` are strictly forbidden. | `BIGINT NOT NULL CHECK (amount_minor > 0)` |
| **I-04: Canonical Lock Ordering** | Lock accounts in deterministic ascending UUID order (`ORDER BY id ASC FOR UPDATE`) to eliminate AB-BA database deadlocks. | Sorted `SELECT ... FOR UPDATE` query |

---

### Core Implementation Patterns

#### 1. PostgreSQL Immutable Double-Entry DDL Schema
> **Code Blueprint #1** (`sql`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. Deadlock-Free Atomic Journal Posting Engine (TypeScript)
> **Code Blueprint #2** (`typescript`, 45 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. Two-Phase Authorization Hold & TigerBeetle Transfer Adapter (TypeScript)
Financial workflows (escrow, pre-authorization, agent budget limits) require two-phase settlement (`PENDING` hold $\rightarrow$ `POSTED` capture or `VOID` release):

> **Code Blueprint #3** (`typescript`, 86 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 4. PostgreSQL Append-Only Immutability Trigger & Zero-Sum Constraint (`migrations/002_ledger_immutability_triggers.sql`)
Enforce at the database kernel level that posted journal lines can never be altered or deleted:

> **Code Blueprint #4** (`sql`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 5. Daily Gateway Settlement vs. Internal Ledger Reconciliation Engine (TypeScript)
Detect missing webhooks, amount mismatches, or unposted settlements between DOKU/Stripe settlement reports and internal `ledger_journals`:

> **Code Blueprint #5** (`typescript`, 64 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Verification Checklist
- [ ] Every financial mutation validates $\sum \text{Debits} = \sum \text{Credits}$ before committing.
- [ ] `ledger_journals` and `ledger_postings` disallow `UPDATE` and `DELETE` operations; refunds create compensating reversal journals.
- [ ] Multi-account transfers lock `ledger_accounts` in ascending UUID order to guarantee zero deadlocks.
- [ ] Available balance is computed as `posted_balance_minor - pending_hold_minor` with non-negative check constraints for customer liability accounts.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `double-entry-ledger-fintech-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
