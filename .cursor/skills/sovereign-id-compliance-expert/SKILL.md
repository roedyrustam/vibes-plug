---
name: sovereign-id-compliance-expert
description: "Indonesian & SEA digital compliance: UU PDP No. 27/2022, PSE Komdigi, BI SNAP, consent ledgers, and data residency / Kepatuhan digital Indonesia & SEA: UU PDP No. 27/2022, PSE Komdigi, BI SNAP, consent ledger, dan residensi data."
author: "Roedy Rustam"
version: "5.2.0"

---

# Sovereign Indonesia & SEA Digital Compliance Expert (UU PDP / PSE / BI SNAP)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Blue-Ocean technical compliance blueprint engineered for Indonesian and Southeast Asian digital systems. Translates **UU No. 27 Tahun 2022 (UU PDP)**, **PSE Lingkup Privat (Komdigi)**, **POJK / Bank Indonesia SNAP**, and **72-hour breach notification SLAs** directly into enforceable PostgreSQL DDL, immutable consent ledgers, automated right-to-erasure workflows (`/delete-account`), and cross-border transfer guards.

### Trigger Conditions
- Building SaaS, FinTech, HealthTech, or e-commerce applications serving Indonesian users under **UU PDP No. 27/2022**.
- Implementing verifiable consent capture, withdrawal, and 3x24-hour (72-hour) data breach reporting workflows.
- Enforcing local data residency (`ap-southeast-3` / Jakarta region) and cross-border transfer adequacy checks (Pasal 56 UU PDP).
- Implementing the mandatory legal trio (`/privacy`, `/terms`, `/delete-account`) with cryptographic audit trails.

### Blueprint 1: UU PDP Immutable Consent Ledger & Breach SLA Schema (PostgreSQL)

> **Code Blueprint #1** (`sql`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Blueprint 2: UU PDP Pasal 44 Erasure & Data-Residency Guard (TypeScript)

> **Code Blueprint #2** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

## Orchestration & Integration
- **`compliance-gdpr-privacy-expert`**: Bridges UU PDP No. 27/2022 with GDPR Art. 17, Apple App Store 5.1.1(v), and Google Play Data Safety.
- **`doku-payment-gateway`**: Aligns financial transaction retention and BI SNAP security headers with Indonesian banking regulations.
- **`database-orm-expert`**: Enforces Row Level Security (RLS), indexed audit tables, and deterministic migrations.
- **`fga-rebac-authorization-expert`**: Controls granular DPO (*Data Protection Officer*) and admin access to PII records.
- **`zero-trust-secret-vault`**: Manages envelope encryption keys for PII-at-rest and automated key rotation.
- **`anti-slop`**: Ensures legal pages (`/privacy`, `/terms`, `/delete-account`) and erasure endpoints are 100% functional without placeholders.
- **Lifecycle & Swarm Hubs**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`.


---
### Executable Verification Script
Audit Legal Trio routes (`/privacy`, `/terms`, `/delete-account`) and raw PII console leaks:
```bash
node skills/sovereign-id-compliance-expert/scripts/pdp-audit.mjs .
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `sovereign-id-compliance-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
