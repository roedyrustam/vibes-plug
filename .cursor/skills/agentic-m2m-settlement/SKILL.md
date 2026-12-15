---
name: agentic-m2m-settlement
description: "Autonomous M2M agent settlement, SNAP BI, and stablecoin clearing / Settlement agen M2M otonom, SNAP BI, dan kliring stablecoin."
author: "Roedy Rustam"
version: "5.2.0"
---

# Agentic M2M Settlement & Clearing Protocol (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The M2M Clearing Imperative (2026 Shift)
In enterprise multi-agent swarms, specialized subagents frequently hire peer agents for niche subtasks (e.g., automated red teaming, formal verification, dataset crawling). Without an autonomous, cryptographic clearing rail, inter-agent collaboration either halts waiting for human invoicing or risks untraceable capital depletion.

**Agentic M2M Settlement** is a production-grade financial protocol for autonomous Agent-to-Agent (A2A) and Agent-to-Infrastructure (A2I) transactions. It establishes **Dual-Rail Clearing**:
1. **Fiat Rail (Bank Indonesia SNAP BI & DOKU Payment Gateway)**: Standardized corporate clearing supporting dynamic QRIS and Virtual Accounts (BCA, Mandiri, BRI, BNI) with asymmetric RSA-SHA256 B2B tokens and symmetric HMAC-SHA512 service signatures.
2. **Stablecoin Micro-Rail (USDC via Base/Arbitrum ERC-4337)**: Instant, sub-cent streaming payments leveraging Smart Accounts with time-scoped session keys, velocity caps, and recipient allowlists.

All settlements enforce strict **FinOps Killswitches**, **Cryptographic Invoicing (AP2AP)**, and **Critic-Validated Milestone Escrow**.

---

### Orchestration & Integration
- **Agent Micro-Economies & Treasury**: `agentic-micro-economy-architect`, `blockchain-web3-expert`, `formal-spec-z3-verifier`.
- **Payment Gateways & Clearing Rails**: `doku-payment-gateway`, `payment-gateway-expert`, `saas-billing`.
- **Swarm Governance & Critic Gate**: `multi-agent-orchestration`, `quality-guardian`, `mcp-sampling-critic`.
- **Database & Cryptographic Secrets**: `database-orm-expert`, `zero-trust-secret-vault`, `post-quantum-crypto-migrator`.
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`.

---
- **Cross-Domain Synergy & Subagent Swarm Integration**: `double-entry-ledger-fintech-expert`, `a2a-agent-protocol-expert`

### Core Architectural Topologies

> **Code Blueprint #5** (`text`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 1. Dual-Rail Clearing Engine
- **Fiat Clearing (DOKU SNAP BI Standard)**:
  - Phase 1: Request Asymmetric B2B Token (`/v1.0/access-token/b2b`) signed via RSA-SHA256 with the agent's private key.
  - Phase 2: Execute Service Request (QRIS/VA) signed via symmetric HMAC-SHA512 with `MinifiedBody`, `HTTPMethod`, `EndpointUrl`, and `X-TIMESTAMP`.
  - Phase 3: Idempotent callback processing with atomic deduplication.
- **Micro-Token Clearing (Base / Arbitrum USDC)**:
  - Agent smart accounts utilize ERC-4337 user operations.
  - Session keys permit maximum $0.25 transactions within a 2-hour window, restricted strictly to approved worker contract addresses.

#### 2. The 4 Hard FinOps Gates (Pagar FinOps)
1. **Hard Spend Envelopes**: Invoices exceeding allocated ceilings trigger immediate rejection before entering escrow.
2. **Cryptographic AP2AP Invoicing**: Every invoice is immutably signed by the worker agent with a unique UUIDv7 nonce.
3. **Critic Milestone Escrow**: Funds remain locked until an independent auditor subagent confirms task acceptance.
4. **PostgreSQL Idempotency Locks**: All settlements record `external_id` with `ON CONFLICT DO NOTHING` locks.

---

### Production Implementation Blueprints

#### Blueprint 1: DOKU SNAP BI Asymmetric & Symmetric Signer (`engine/doku-snap-bi-signer.ts`)
> **Code Blueprint #1** (`typescript`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: Dual-Rail M2M Settlement & Escrow Vault (`engine/m2m-settlement-vault.ts`)
> **Code Blueprint #2** (`typescript`, 111 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).


---
#### Blueprint 4: Autonomous HTTP 402 & x402 Protocol Client (`engine/http-402-x402-client.ts`)
> **Code Blueprint #3** (`typescript`, 76 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Blueprint 3: PostgreSQL M2M Ledger & Idempotency DDL (`database/m2m-ledger-schema.sql`)
> **Code Blueprint #4** (`sql`, 76 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
1. **Strict Session Key Velocity & Spend Limits**:
   - Every autonomous M2M transaction MUST operate under an ephemeral session key bounded by `maxVelocityMinorPerTx`, `dailyCapMinor`, and an absolute expiration epoch (`expiresAt`).
   - Any transaction exceeding single-tx velocity or daily cap MUST trigger an automatic hard rejection without calling payment gateways or signers.
2. **Quality Critic Milestone Gating for Escrow Finalization**:
   - No escrow funds may transition to `RELEASED` status without cryptographically attested proof of delivery and a verified Critic Quality Score (`criticQualityScore >= 0.85`).
3. **Atomic Double-Spend Prevention via Row Locks**:
   - All ledger updates and escrow finalizations MUST be executed inside an explicit database transaction with row-level locks (`SELECT ... FOR UPDATE` or atomic compare-and-swap) and recorded in an immutable idempotency log.
4. **Zero Float Currency Arithmetic**:
   - All balance calculations, fee deductions, and clearing amounts MUST use integer minor units (`bigint` or `NUMERIC(20, 0)`) to eliminate binary floating point rounding vulnerabilities.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `agentic-m2m-settlement` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
