---
name: post-quantum-crypto-migrator
description: "NIST post-quantum cryptography migration (ML-KEM, ML-DSA) / Migrasi kriptografi pasca-kuantum NIST (ML-KEM, ML-DSA)."
author: "Roedy Rustam"
version: "5.2.0"
---

# Post-Quantum Cryptography Migrator (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The Quantum Threat (2026 Shift)
Adversaries are actively executing **"Harvest Now, Decrypt Later" (HNDL)** attacks: intercepting and archiving encrypted financial webhooks, long-lived JWTs, TLS handshakes, and database secrets. When cryptographically relevant quantum computers (CRQCs) arrive, classical asymmetric cryptography (RSA, ECDSA, ECDH, secp256k1) will be broken in polynomial time via Shor's Algorithm.

**The Post-Quantum Cryptography (PQC) Migrator** audits existing cryptographic primitives across codebases and provides automated migration to **NIST-finalized FIPS standards** (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA). It enforces **Hybrid Post-Quantum Schemes** (Classical + PQC combined) to guarantee that security is strictly $\ge$ classical standards even if novel algebraic attacks emerge against lattice problems.

---

#### 3. Hybrid X25519 + ML-KEM-768 Key Encapsulation Combiner / Kombinator Enkapsulasi Kunci Hibrida Pasca-Kuantum

```typescript
import { createHash, hkdfSync } from 'node:crypto';

export function deriveHybridQuantumSharedSecret(
  classicalEcdhSecret: Buffer,
  pqcMlKemSecret: Buffer,
  contextInfo: string
): Buffer {
  const combinedInput = Buffer.concat([classicalEcdhSecret, pqcMlKemSecret]);
  const salt = createHash('sha3-256').update(contextInfo).digest();
  return Buffer.from(hkdfSync('sha3-256', combinedInput, salt, Buffer.from('HYBRID-KEM-2026'), 32));
}
```

## Orchestration & Integration
- **FinTech & SaaS Gateways**: `doku-payment-gateway`, `payment-gateway-expert`, `saas-billing`, `agentic-m2m-settlement`.
- **Security & Red Teaming**: `autonomous-red-teamer`, `zero-trust-secret-vault`, `prompt-injection-firewall`.
- **Identity & Formal Verification**: `authentication-identity-expert`, `formal-spec-z3-verifier`, `compliance-gdpr-privacy-expert`.
- **Database & Architecture**: `database-orm-expert`, `api-design-expert`, `production-ready-hardener`.

---

### NIST Finalized Standards Matrix (FIPS 203, 204, 205)

| Standard | Algorithm | Primitive | Public Key Size | Ciphertext / Signature | Primary Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FIPS 203** | **ML-KEM-768** (Kyber) | Key Encapsulation (KEM) | $1,184\text{ bytes}$ | $1,088\text{ bytes}$ | TLS 1.3, Database Field Encryption, Webhooks |
| **FIPS 204** | **ML-DSA-65** (Dilithium) | Digital Signature | $1,952\text{ bytes}$ | $3,309\text{ bytes}$ | Financial API Request Signing, Payment Receipts |
| **FIPS 205** | **SLH-DSA-128s** (SPHINCS+) | Stateless Hash Signature | $32\text{ bytes}$ | $7,856\text{ bytes}$ | Long-lived Root CAs, Firmware Signing |

---

### Production Implementation Blueprints

#### Blueprint 1: Hybrid X25519 + ML-KEM-768 Key Encapsulation (`crypto/hybrid-pqc-engine.ts`)
> **Code Blueprint #1** (`typescript`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: Automated Quantum Vulnerability Scanner (`scripts/pqc-audit-scanner.ts`)
> **Code Blueprint #2** (`typescript`, 64 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 3: Hybrid Ed25519 + ML-DSA-65 Request Signer & Verifier (`crypto/pqc-signing-middleware.ts`)
> **Code Blueprint #3** (`typescript`, 65 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Hybrid Post-Quantum Key Combiner (NIST SP 800-56C)**:
   - When encrypting long-term sensitive payloads or signing cross-border transactions, NEVER deploy standalone classical algorithms (RSA/ECDSA) without hybrid PQC encapsulation (ML-KEM-768 or ML-DSA-65).
2. **Strict Constant-Time Verification**:
   - All cryptographic comparison routines MUST employ `crypto.timingSafeEqual` preceded by strict byte-length equality checking to defeat timing side-channel attacks.
3. **Mandatory Replay Protection on PQC Webhooks**:
   - Every signed payload MUST include a monotonic or epoch timestamp verified against strict clock drift windows (<= 300s).

### Database & Network Sizing Impact
- **Database Columns**: PQC public keys ($1,184\text{ bytes}$) and signatures ($3,309\text{ bytes}$) exceed standard `VARCHAR(255)`. Use `BYTEA` (PostgreSQL) or `BLOB` (MySQL).
- **HTTP Header Limits**: Base64 signatures reach $\sim 4.4\text{ KB}$. Configure reverse proxies (NGINX/Caddy) to support expanded headers:
  `large_client_header_buffers 4 16k;`
- **mTLS & Certs**: Allocate larger payload budgets for post-quantum X.509 certificate chains.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `post-quantum-crypto-migrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
