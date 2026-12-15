---
name: passkeys-webauthn-identity-expert
description: "FIDO2 / WebAuthn Passkeys, SimpleWebAuthn, and passwordless auth / Autentikasi tanpa kata sandi Passkeys FIDO2 dan SimpleWebAuthn."
author: "Roedy Rustam"
version: "5.2.0"

---

# Passkeys, WebAuthn Level 3 & Cryptographic Identity Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Identity & Access Control**: `authentication-identity-expert`, `fga-rebac-authorization-expert`, `zero-trust-secret-vault`
- **FinTech & High-Value Step-Up Auth**: `doku-payment-gateway`, `saas-billing`, `double-entry-ledger-fintech-expert`
- **Frontend & Apple/Mobile Ecosystems**: `senior-frontend`, `apple-ecosystem-expert`, `mobile-expo-expert`, `anti-slop`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production security guide for phishing-resistant **FIDO2 / WebAuthn Level 3 Passkeys** (`@simplewebauthn/server` & `@simplewebauthn/browser`), **Conditional UI** browser autofill (`autocomplete="username webauthn"`), **Related Origin Requests (ROR)** for multi-domain SaaS apps, cryptographic **Step-Up Authentication** for high-value financial payouts, and **RFC 9449 DPoP (Demonstrating Proof-of-Possession)** sender-constrained tokens.

### Trigger Conditions
- Implementing passwordless sign-up/sign-in with FaceID, TouchID, Windows Hello, or hardware YubiKeys.
- Requiring biometric cryptographic confirmation before executing high-risk actions (API key reveal, wire transfer, role elevation).
- Sharing Passkeys across web (`app.example.com`), regional domains, and native iOS (`apple-app-site-association`) / Android (`assetlinks.json`) apps.
- Preventing replay attacks on stolen OAuth/session tokens using DPoP.

### Hard Guardrails (Declarative Invariants)
- **Single-Use Server-Generated Challenges**: Generate >=32-byte CSPRNG challenges on the server, bind them to the user session with a <=300s TTL, and atomically delete (`GETDEL` / `DELETE ... RETURNING`) on the first verification call.
- **Strict `expectedOrigin` & `expectedRPID` Enforcement**: Always pass explicit allowlisted `expectedOrigin` and `expectedRPID` values to `verifyRegistrationResponse` and `verifyAuthenticationResponse`—never wildcards (`*`).
- **Mandatory User Verification (`uv`) for Step-Up & Sign-In**: Enforce `requireUserVerification: true` (`userVerification: 'required'`) for authentication, financial transfers, and credential mutations.
- **Clone Detection via Signature Counter**: Persist `counter` per credential and flag authenticator cloning anomalies whenever `newCounter > 0 && newCounter <= storedCounter`.
- **Feature-Detect WebAuthn Extensions (`prf`, `Signal API`)**: Always inspect `getClientExtensionResults().prf` and `'signalUnknownCredential' in PublicKeyCredential` before invoking hardware encryption or credential cleanup APIs.
- **Multi-Credential & Phishing-Resistant Recovery**: Require users to register >=2 passkeys (or store Argon2id-hashed recovery codes) and require step-up passkey verification before deleting an existing credential.

---

### Core Security Invariants

| Invariant | Vulnerability Prevented | Implementation Requirement |
| :--- | :--- | :--- |
| **Single-Use Challenge** | Replay Attacks | Generate 32-byte CSPRNG challenge, store in Redis with 5-minute TTL, and delete atomically on verification. |
| **Strict RP ID & Origin Verification** | Phishing / MITM | Verify `expectedOrigin` and `expectedRPID` strictly against allowlisted production origins. |
| **User Verification (`uv`)** | Unattended Device Abuse | Enforce `userVerification: 'required'` for financial step-up and admin authentication. |
| **Sign Count Anomaly Detection** | Cloned Hardware Authenticators | Compare `authenticationInfo.newCounter` when `> 0` against stored `counter` to detect cloned keys. |

---

### Core Implementation Patterns

#### 1. Passkey Registration & Verification Server (`@simplewebauthn/server`)
> **Code Blueprint #1** (`typescript`, 68 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. WebAuthn Level 3 Client Capability Detection & Conditional UI
> **Code Blueprint #4** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

#### 3. Cryptographic Step-Up Authentication & RFC 9449 DPoP Proof Validator (TypeScript)
Protect financial transfers and admin actions with biometric step-up and sender-constrained DPoP proofs:

> **Code Blueprint #2** (`typescript`, 70 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 4. PostgreSQL Passkey Credentials Schema with RLS & Clone Counter Tracking (`migrations/001_passkey_credentials.sql`)
Store raw credential public keys (`BYTEA`), signature counters, backup eligibility flags (`backed_up`), and authenticator AAGUIDs with strict Row Level Security:

> **Code Blueprint #5** (`sql`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

#### 5. WebAuthn PRF Extension for Client-Side E2EE Key Derivation (WebCrypto HKDF -> AES-GCM)
Derive a deterministic 256-bit `AES-GCM` encryption key directly from the hardware authenticator's HMAC-Secret (`prf` extension) so the server never sees the user's vault encryption key:

> **Code Blueprint #3** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### 6. Multi-Domain Related Origin Requests (`/.well-known/webauthn`) & Signal API Sync
Allow a single RP ID to share passkeys across regional country domains and notify the browser password manager when a stale credential was revoked on the server:

```json
{
  "origins": [
    "https://app.vibes-platform.io",
    "https://id.vibes-platform.io",
    "https://eu.vibes-platform.io"
  ]
}
```

> **Code Blueprint #6** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### Verification Checklist
- [ ] WebAuthn challenges are ≥32 random bytes, bound to the user/session in Redis with a ≤300s TTL, and deleted immediately upon first verification attempt.
- [ ] Login input fields include `autoComplete="username webauthn"` to enable seamless Conditional UI Passkey autofill.
- [ ] Multi-domain deployments publish `/.well-known/webauthn` (Related Origin Requests) and mobile `apple-app-site-association` / `assetlinks.json`.
- [ ] Users can register multiple passkeys and have a verified account recovery flow.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `passkeys-webauthn-identity-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
