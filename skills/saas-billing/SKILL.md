---
name: saas-billing
description: "SaaS billing state machines, subscription lifecycle, and webhooks / State machine billing SaaS, siklus langganan, dan webhook sinkron."
author: "Roedy Rustam"
version: "5.2.0"

---

# SaaS Billing Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Payment Gateways & Providers**: `payment-gateway-expert`, `doku-payment-gateway`, `agentic-m2m-settlement`, `agentic-micro-economy-architect`
- **Database & Subscription State**: `database-orm-expert`, `saas-multi-tenant`, `saas-architect`
- **Security & Post-Quantum Crypto**: `post-quantum-crypto-migrator`, `zero-trust-secret-vault`, `autonomous-red-teamer`
- **Background Queues & Notifications**: `async-queue-temporal-expert`, `email-notification-expert`, `sse-websocket-streaming-expert`, `pdf-document-generation-expert` (automated tax invoice & receipt PDF generation)
- **Lifecycle & Governance**: `production-ready-hardener`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `double-entry-ledger-fintech-expert`, `ecommerce-expert`, `feature-flag-analytics-expert`

### Description
Expert guide for implementing and auditing SaaS billing systems. Covers subscription state machines, secure webhook handling, atomic database synchronization, and the 2026 billing landscape including Stripe, **Polar.sh** (open-source, developer-first), **LemonSqueezy**, Paddle, DOKU (Checkout & SNAP BI), and Midtrans (for Southeast Asia).

### Trigger Conditions
- Integrating any payment gateway (Stripe, Polar.sh, LemonSqueezy, DOKU Checkout / SNAP BI, Midtrans, PayPal) into a SaaS application.
- Using a Static-to-Dynamic QRIS alternative (with unique nominals and mutation webhooks) for local developers without PG accounts.
- Implementing subscription state machines (active → past_due → canceled → reactivated).
- Building secure webhook handlers with signature verification and atomic idempotency.
- Syncing external subscription status to a local database.
- Implementing usage-based billing or metered API pricing.
- Building the customer billing portal (manage subscription, download invoices).
- Auditing an existing billing system for security gaps.

### 2026 Billing Provider Landscape

| Provider | Best For | Open Source | Merchant of Record |
|---|---|---|---|
| **Stripe** | Enterprise, global, complex billing | ❌ | ❌ |
| **Polar.sh** | Developer-first, open-source products | ✅ | ✅ (optional) |
| **LemonSqueezy** | Indie hackers, simple pricing, global | ❌ | ✅ |
| **Paddle** | B2B SaaS, EU VAT compliance | ❌ | ✅ |
| **DOKU (Checkout & SNAP BI)** | Indonesia & SE Asia enterprise, QRIS, VA, Multi-channel | ❌ | ❌ |
| **Midtrans** | Southeast Asia / Indonesia | ❌ | ❌ |
| **PayPal** | Global, consumer trust | ❌ | ❌ |

> **Merchant of Record (MoR)**: The provider handles tax compliance (VAT, GST), chargebacks, and legal liability — ideal for small teams without a finance department.

### Polar.sh — Developer-First Billing (2026 Rising Star)
Polar.sh is the modern, open-source alternative to Gumroad/LemonSqueezy, purpose-built for developers and open-source projects:
> **Code Blueprint #5** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

> **Code Blueprint #1** (`typescript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Stripe — Production Patterns

#### Subscription State Machine
```
FREE ──subscribe──> TRIALING ──trial_ends──> ACTIVE
                                              │
                              ┌───────────────┤
                              │               │
                         payment fails    cancel
                              │               │
                          PAST_DUE        CANCELED
                              │
                         3 failed retries
                              │
                          CANCELED
```

#### Idempotent Webhook Handler (Race Condition Prevention)
> **Code Blueprint #2** (`typescript`, 52 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Usage-Based Billing (Metered)
```typescript
// Report usage at end of billing period
await stripe.subscriptionItems.createUsageRecord(subscriptionItemId, {
  quantity: apiCallsThisMonth,
  timestamp: Math.floor(Date.now() / 1000),
  action: 'set', // 'set' or 'increment'
});
```

### PayPal — Checkout Integration

PayPal remains a trusted global standard for one-off payments and subscriptions.

#### Create Order (Server-Side)
> **Code Blueprint #6** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### Capture Payment (Server-Side)
> **Code Blueprint #7** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### QRIS Static-to-Dynamic (Indonesia Alternative)

For Indonesian developers without an official Payment Gateway account, you can create a "Dynamic" QRIS experience using a single Static QRIS combined with unique payment amounts and a bank mutation checking service (e.g., Moota, Cekmutasi) via webhook.

#### 1. Generate Unique Amount (Server-Side)
> **Code Blueprint #8** (`typescript`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

#### 2. Mutation Webhook Handler & Real-Time Notification
> **Code Blueprint #3** (`typescript`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Database Schema for Multi-Provider Billing
> **Code Blueprint #9** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-9).

### Proration-Aware Subscription Upgrade/Downgrade & Grace-Period Entitlement Guard
Calculate exact integer-minor-unit proration credits when switching plans mid-cycle and enforce a deterministic grace period (`past_due`) before revoking workspace access:

> **Code Blueprint #4** (`typescript`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Raw Body Cryptographic Webhook Verification**: MUST read the unparsed raw request body (`await req.text()`) and verify provider signatures (`stripe.webhooks.constructEvent`, Polar `validateEvent`, or `crypto.timingSafeEqual`) before parsing JSON.
- **Database-Backed Event Idempotency**: MUST insert `event.id` into a unique `processed_webhooks` table (`ON CONFLICT DO NOTHING`) inside the transaction before mutating subscription state.
- **CSPRNG Unique Payment Codes**: MUST use `crypto.randomInt(1, 1000)` instead of `Math.random()` when generating unique static-to-dynamic QRIS payment suffixes.
- **Grace-Period Dunning State Machine**: MUST transition failed renewals to `past_due` with a bounded grace window rather than immediately deleting user workspaces.
- **Integer Minor-Unit Proration**: MUST compute plan upgrades, downgrades, and usage billing in integer minor units (cents/sen) with `Math.round` to eliminate IEEE-754 floating-point drift.

### Billing Security Checklist
- [ ] Webhook signature verified on every request — reject without valid signature.
- [ ] Webhook idempotency implemented with Atomic Lock — never process the same event twice.
- [ ] Session Management Optimization: Secure the billing portal route with strict session validation and CSRF protection. Do not cache session-dependent billing states.
- [ ] Use Stripe CLI / Polar.sh test webhooks for local development.
- [ ] All billing API calls use server-side code only — never expose secret keys to frontend.
- [ ] Plan limits enforced on every protected route (not just at checkout).
- [ ] Failed payment dunning flow configured (email sequence, grace period).
- [ ] Customer portal link available from within the app.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `saas-billing` with `autonomous-tdd-debugger`, `autonomous-red-teamer`, `wasm-edge-computing-expert`, `prompt-injection-firewall`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Elevate routine tests into continuous self-healing: validate candidate patches in `vibes sandbox --verify`, fuzz OWASP/injection vectors, and gate commits via `vibes skill auto-diff`.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `saas-billing` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
