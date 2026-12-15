---
name: email-notification-expert
description: "Transactional email (Resend), React Email, and notification pipelines / Email transaksional (Resend), React Email, dan pipeline notifikasi."
author: "Roedy Rustam"
version: "5.2.0"

---

# Email & Notification Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 4 - Backend, Messaging & Notification Pipelines) to deliver transactional and notification services.
- **Downstream Cooperating Skills**:
  - `saas-billing` — Payment receipt emails, invoice PDFs, and failed payment dunning sequences.
  - `saas-architect` — Workspace team member invitations and tenant alert notifications.
  - `authentication-identity-expert` — Magic links, password resets, verification emails, and MFA codes.
  - `mobile-expo-expert` — Unified multi-channel notifications (email, APNs/FCM push, iOS Live Activities).
  - `async-queue-temporal-expert` — Durable background queue execution via BullMQ and Inngest.
  - `production-ready-hardener` — Pre-launch deliverability verification (SPF, DKIM, DMARC, and DNS records).
  - `session-memory-manager` — Store email template catalogs, notification providers, and delivery settings.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `pdf-document-generation-expert`, `chatbot-messaging-expert`

### Description
Production-grade guide for building reliable email delivery systems and unified notification pipelines. Covers **Resend**, **Postmark**, **AWS SES**, **React Email** / **MJML** template engines, **email deliverability** (SPF, DKIM, DMARC), **in-app notification systems** (bell icon, toast, notification center), **webhook-triggered email flows**, **email queuing** with BullMQ/Inngest, and **CAN-SPAM/GDPR** compliance.

### Trigger Conditions
Activate this skill when:
- Setting up transactional email (welcome, password reset, invoices, team invites).
- Building email templates with React Email or MJML.
- Integrating Resend, Postmark, SendGrid, or AWS SES.
- Implementing in-app notification systems (real-time bell, toast, notification center).
- Configuring email deliverability (SPF, DKIM, DMARC records).
- Building email queue systems for high-volume sends.
- Implementing unsubscribe management and compliance.

---

### Email Provider Selection Guide

| Provider | Best For | Key Strength | Pricing Model |
|---|---|---|---|
| **Resend** | Modern apps, React Email | Developer DX, React components as email | Per email (free tier: 3k/mo) |
| **Postmark** | Transactional-only | Industry-best deliverability, dedicated IP | Per email (free tier: 100/mo) |
| **AWS SES** | High volume, cost-sensitive | Cheapest at scale ($0.10/1000 emails) | Per email |
| **SendGrid** | Marketing + Transactional | Full marketing suite, analytics | Tiered plans |
| **Plunk** | Self-hostable, open-source | Full control, no vendor lock-in | Free (self-hosted) |

**Recommendation**: Use **Resend** for most new projects (best DX with React Email). Use **Postmark** for mission-critical transactional emails. Use **AWS SES** for high-volume (10k+/day) cost optimization.

---

### 1. React Email Templates

> **Code Blueprint #1** (`tsx`, 44 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### 2. Sending Emails with Resend

> **Code Blueprint #2** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 3. Email Queue for High-Volume

> **Code Blueprint #3** (`typescript`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 4. Email Deliverability Setup

#### DNS Records Required
```
# SPF — Authorize sending servers
TXT  @  "v=spf1 include:_spf.resend.com ~all"

# DKIM — Cryptographic signature
CNAME  resend._domainkey  resend._domainkey.yourdomain.com

# DMARC — Policy for failed authentication
TXT  _dmarc  "v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com; pct=100"

# Return-Path (custom bounce domain)
CNAME  bounce  feedback-smtp.us-east-1.amazonses.com
```

#### Deliverability Checklist
- [ ] SPF record configured and verified
- [ ] DKIM signing enabled and verified
- [ ] DMARC policy set to at least `p=quarantine`
- [ ] Custom `From` domain (not `@gmail.com` or `@resend.dev`)
- [ ] List-Unsubscribe header present in all marketing emails
- [ ] Bounce handling configured (remove invalid addresses)
- [ ] Complaint feedback loop registered with major ISPs
- [ ] Email content passes spam filter checks (no ALL CAPS, excessive links)

---

### 5. In-App Notification System

> **Code Blueprint #4** (`typescript`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

> **Code Blueprint #5** (`tsx`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### 6. Unsubscribe & Compliance

> **Code Blueprint #6** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### 7. Mobile Push Notifications & iOS Live Activities

```typescript
import * as Notifications from 'expo-notifications';

// Register for push tokens (Expo Push / FCM / APNs)
export async function registerForPushNotificationsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  return (await Notifications.getExpoPushTokenAsync()).data;
}
```
- **Expo Push & FCM**: Send batched push notifications with deep links, actions, and custom data payloads.
- **iOS Live Activities / Dynamic Island**: Update real-time status (orders, deliveries, live events) using ActivityKit.
- **Push Token Lifecycle**: Save push tokens to database associated with `userId`; handle token rotation and app reinstall events.

---

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Sending email synchronously in API routes | Slow response times, timeout risk | Queue emails with BullMQ/Inngest |
| Using `@gmail.com` as sender | Poor deliverability, spam filters | Use custom domain with SPF/DKIM |
| No plain-text fallback | Emails may display incorrectly | Always include `text` alongside HTML |
| Hardcoded email content | Can't update without deploys | Use templates with dynamic variables |
| No unsubscribe link | CAN-SPAM violation, ISP blocking | Always include List-Unsubscribe header |
| Sending passwords in email | Security vulnerability | Send one-time reset links with expiry |

### Hard Guardrails (Declarative Invariants)
1. **Mandatory HTML Sanitization & Templating Engines**:
   - Dynamic user data interpolated into email templates MUST use strongly typed templating engines (React Email, MJML) or strict HTML entity escaping. Raw string interpolation (`<div>Hello ${name}</div>`) without escaping is strictly prohibited to prevent email injection attacks.
2. **Deterministic Idempotency on Transactional Dispatches**:
   - All transactional email send operations MUST include an explicit idempotency key (`Idempotency-Key` header or `idempotencyKey` parameter) derived from the source business event to prevent duplicate notifications during network retries or queue re-deliveries.
3. **Mandatory One-Click Unsubscribe Headers (RFC 8058)**:
   - All marketing, digest, and non-security transactional messages MUST include `List-Unsubscribe` and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` headers alongside functional one-click unsubscribe endpoints to comply with CAN-SPAM and major mailbox provider rules.
4. **Cryptographic Webhook Signature Verification**:
   - Inbound webhook endpoints receiving bounce, delivery, or complaint notifications MUST verify provider cryptographic signatures (Svix, HMAC-SHA256) before processing suppression or updating recipient delivery statuses.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `email-notification-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `email-notification-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
