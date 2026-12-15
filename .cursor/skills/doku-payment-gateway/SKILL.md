---
name: doku-payment-gateway
description: "DOKU payment gateway & MCP server: Checkout, SNAP BI (VA, QRIS), webhooks, and AI agentic commerce tools / Gateway pembayaran & MCP server DOKU: Checkout, SNAP BI (VA, QRIS), webhook, dan commerce agen AI."
author: "Roedy Rustam"
version: "5.2.0"

---

# DOKU Payment Gateway Integration / Integrasi Payment Gateway DOKU

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **Payments & Multi-Gateway Routing**: `payment-gateway-expert`, `saas-billing`, `agentic-m2m-settlement`, `agentic-micro-economy-architect`
- **AI Agentic Commerce & MCP**: `mcp-server-architect`, `ai-llm-integration-expert`
- **Database & Atomic Idempotency**: `database-orm-expert`, `saas-multi-tenant`
- **Security & Post-Quantum Crypto**: `post-quantum-crypto-migrator`, `zero-trust-secret-vault`, `autonomous-red-teamer`
- **Async Processing & Observability**: `async-queue-temporal-expert`, `data-telemetry-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `double-entry-ledger-fintech-expert`, `ecommerce-expert`


### Description
Expert guide for implementing DOKU Payment Gateway based on the official [DOKU Developers Documentation](https://developers.doku.com/).
DOKU offers two primary integration models:
1. **DOKU Checkout** (`/checkout/v1/payment`): Hosted payment page or modal overlay (`jokul-checkout-1.0.0.js`). The fastest, single-integration solution supporting all payment channels (Virtual Accounts, Credit Cards, QRIS, E-Wallets, Convenience Stores, Paylater, Direct Debit) with built-in retry handling and cart recovery. Uses **Non-SNAP HMAC-SHA256** signatures with request digest.
2. **Direct API**:
   - **SNAP BI Standard (Host-to-Host)**: Standardized open banking API mandated by Bank Indonesia. Employs OAuth 2.0 B2B token with Asymmetric RSA-SHA256, and **HMAC-SHA512** for transactional endpoints (Direct VA, Direct QRIS, Direct Debit).
   - **Non-SNAP Direct API**: Dedicated APIs for Credit Card Payment Page (`/credit-card/v1/payment-page`), OVO Push Payment (`/ovo-emoney/v1/payment`), and Direct Paylater.

---


### Integration Architecture Decision Matrix

| Dimension | DOKU Checkout (Hosted / Modal) | Direct API (SNAP BI Standard) | Direct API (Non-SNAP) |
|---|---|---|---|
| **Primary Use Case** | E-commerce, SaaS billing, mobile apps wanting instant multi-channel coverage | Bespoke in-app banking UI, automated dynamic VA generation, native QRIS display | Non-PCI DSS Card custom page, instant OVO push payment to phone |
| **Supported Channels** | All channels in 1 API (VA, CC, QRIS, E-Wallet, Alfa/Indomaret, Paylater, Direct Debit) | Specific endpoints: Bank Virtual Accounts, QRIS, Direct Debit | Credit Card 3DS, OVO Push, LinkAja, Paylater (Kredivo/Akulaku) |
| **Frontend Effort** | Minimal: Redirect to URL or trigger modal via `loadJokulCheckout()` | High: Merchant builds custom payment UI for each channel | Medium: Merchant embeds card iframe/redirect or prompts phone |
| **Signature Algorithm** | `HMACSHA256` with body `Digest` | `HMAC-SHA512` (Transactional) + RSA-SHA256 (B2B Token) | `HMACSHA256` with `Digest` (Card) or SHA256 checksum (OVO) |
| **Endpoint Base** | `/checkout/v1/payment` | `/virtual-accounts/bi-snap-va/v1.1/...`, `/snap-adapter/b2b/v1.0/qr/...` | `/credit-card/v1/payment-page`, `/ovo-emoney/v1/payment` |
| **Check Status** | `GET /orders/v1/status/{invoice_number}` (with order-level status) | Channel status endpoint (e.g. `/transfer-va/status`, `/qr-mpm-query`) | `GET /orders/v1/status/{invoice_number}` |

---


### Core Architecture & Credentials

#### Environment Gateways
| Environment | Base URL | Dashboard Portal | Simulator |
|---|---|---|---|
| **Sandbox** | `https://api-sandbox.doku.com` | `https://sandbox.doku.com` | `https://sandbox.doku.com/gtw-config-v2/simulator` |
| **Production** | `https://api.doku.com` | `https://dashboard.doku.com` | N/A |

#### Frontend JS SDK (for Modal Popup Mode)
- **Sandbox**: `https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js`
- **Production**: `https://jokul.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js`

---


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
- **Strict Protocol Signature Separation**: MUST use `HMAC-SHA256` with Base64 SHA-256 `Digest` for Non-SNAP DOKU Checkout (`Signature: HMACSHA256=...`) and `RSA-SHA256` (B2B token) + `HMAC-SHA512` with lowercase hex SHA-256 body hash for SNAP BI Direct APIs.
- **Byte-Length Guarded Constant-Time Verification**: MUST check `receivedBuf.byteLength === expectedBuf.byteLength` before invoking `crypto.timingSafeEqual` on webhook signatures to avoid `RangeError` exceptions.
- **ISO-8601 UTC Timestamp & Replay Window (`<= 300s`)**: MUST format `Request-Timestamp` / `X-TIMESTAMP` in strict UTC (`YYYY-MM-DDTHH:mm:ssZ`) without milliseconds and reject incoming webhooks older than `300` seconds.
- **Unique `X-EXTERNAL-ID` & Atomic Settlement**: MUST generate a unique `X-EXTERNAL-ID` / `Request-Id` per request and guard order fulfillment with an atomic `WHERE status = 'PENDING' AND amount_idr = $2` database transition.
- **Mandatory `CHANNEL-ID: H2H` on SNAP BI**: MUST include the `CHANNEL-ID: H2H` header on all SNAP BI Direct Virtual Account and QRIS transactional calls.


---
---


### Executable Verification Script
Verify DOKU Checkout HMAC-SHA256 digests and webhook signatures locally:
```bash
node skills/doku-payment-gateway/scripts/snap-signature-verify.mjs --self-test
```


### Consolidated DOKU MCP Server & Agentic Commerce
Includes DOKU MCP server tool contracts, Checkout/SNAP BI tool invocations, and signature verification — see [references/doku-mcp-server.md](references/doku-mcp-server.md).
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `doku-payment-gateway` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
