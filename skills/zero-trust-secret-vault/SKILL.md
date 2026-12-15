---
name: zero-trust-secret-vault
description: "Zero-trust secret management (Infisical, Vault) and key rotation / Manajemen rahasia zero-trust (Infisical, Vault) dan rotasi API key."
author: "Roedy Rustam"
version: "5.2.0"

---

# Zero-Trust Secret Vault & Credential Security Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Threat Defense & Red Teaming**: `autonomous-red-teamer`, `prompt-injection-firewall`, `post-quantum-crypto-migrator`
- **Identity & Access Management**: `authentication-identity-expert`, `passkeys-webauthn-identity-expert`, `fga-rebac-authorization-expert`, `rate-limit-abuse-prevention`, `compliance-gdpr-privacy-expert`
- **Cloud Infrastructure & CI/CD**: `ci-cd-devops-architect`, `sbom-supply-chain-security-expert`, `cloud-hosting-expert`, `docker-container-expert`
- **Database & FinTech Security**: `database-orm-expert`, `supabase-security-expert`, `doku-payment-gateway`, `saas-billing`
- **Lifecycle & Hardening**: `production-ready-hardener`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production security engineering guide for **Zero-Trust Secret Management**, envelope encryption, and runtime environment validation across microservices, edge workers, and CI/CD pipelines. Eliminates plain-text `.env` files in git repositories and container images using **Infisical**, **HashiCorp Vault**, and **Doppler**. Covers strict startup schema validation (`Zod`), dual-key zero-downtime webhook secret rotation, envelope encryption (`AES-256-GCM` with KMS Data Encryption Keys), and Gitleaks pre-commit gates.

### Trigger Conditions
- Storing high-privilege credentials (database URLs, DOKU/Stripe signing keys, private JWT keys, LLM API keys).
- Validating environment variables at application boot time to fail fast on misconfiguration.
- Implementing zero-downtime secret rotation (dual active key verification window).
- Encrypting tenant-specific API keys or PII columns in PostgreSQL using Envelope Encryption.

---

### Secret Management Architecture Matrix

| Layer | Mechanism | Tool / Standard | Rotation Policy |
| :--- | :--- | :--- | :--- |
| **Build / CI Pipeline** | Federated OIDC Short-Lived Token | GitHub Actions OIDC $\rightarrow$ AWS/GCP/Vault | Per-job ephemeral (15 min TTL) |
| **Runtime Config Injection** | Machine Identity Universal Auth | Infisical SDK / Doppler / Vault Agent | Dynamic lease (1–24 hr TTL) |
| **Boot-Time Contract** | Strict Runtime Schema Validation | Zod + `@t3-oss/env-core` | Verified on process startup |
| **Tenant BYOK Secrets** | Envelope Encryption (KEK + DEK) | Node `crypto` `aes-256-gcm` + Cloud KMS | Annual KEK / Per-record DEK |

---

### Core Implementation Patterns

#### 1. Fail-Fast Boot-Time Environment Contract (TypeScript + Zod)
Never access raw `process.env.SOME_KEY` scattered across business files, and never leak server secrets into client bundles:

> **Code Blueprint #1** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. Envelope Encryption (`AES-256-GCM`) for Tenant API Keys in Database
When storing third-party API keys or OAuth tokens on behalf of tenants (BYOK), never store plain text or use unauthenticated `AES-CBC`. Generate a unique 12-byte IV and verify the 16-byte authentication tag:

> **Code Blueprint #2** (`typescript`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. Zero-Downtime Dual-Key Webhook Rotation Verifier
During secret rotation, accept signatures signed by either `CURRENT` or `PREVIOUS` secret key within the rotation grace window using constant-time comparison (`crypto.timingSafeEqual`):

> **Code Blueprint #3** (`typescript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### 4. Dynamic Lease Secret Refresher with In-Memory Buffer Zeroization (TypeScript)
Fetch short-lived credentials from Vault/Infisical with automatic background lease renewal before expiry and explicit `Buffer.fill(0)` memory zeroization on process shutdown:

> **Code Blueprint #4** (`typescript`, 54 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

#### 5. Strict `.gitleaks.toml` Pre-Commit Secret & Private-Key Firewall (`toml`)
Block accidental commits of `.env` files, private PEM keys, DOKU/Stripe live keys, and high-entropy tokens before they enter Git history:

> **Code Blueprint #5** (`toml`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Verification Checklist
- [ ] `.env*` files (except `.env.example`) are blocked in `.gitignore`, `.dockerignore`, and `.gitleaks.toml`.
- [ ] Application startup validates all required environment variables via a strict Zod schema and throws immediately if invalid.
- [ ] Tenant-stored credentials use `aes-256-gcm` with unique 12-byte IVs and tenant-bound AAD (`cipher.setAAD`).
- [ ] Webhook and API key rotations support a dual-key (`CURRENT` + `PREVIOUS`) verification grace window with `crypto.timingSafeEqual`.
- [ ] Structured loggers redact `authorization`, `cookie`, `secret`, `password`, and `apiKey` fields.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `zero-trust-secret-vault` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
