---
name: rate-limit-abuse-prevention
description: "API rate limiting, bot protection, DDoS mitigation, and abuse defense / Rate limiting API, perlindungan bot, dan mitigasi serangan DDoS."
author: "Roedy Rustam"
version: "5.2.0"

---

# Rate Limit & Abuse Prevention (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Threat Defense & Red Teaming**: `autonomous-red-teamer`, `prompt-injection-firewall`, `zero-trust-secret-vault`
- **Identity & Authentication**: `authentication-identity-expert`, `compliance-gdpr-privacy-expert`
- **API Architecture & Backend**: `api-design-expert`, `js-backend-expert`, `api-gateway-proxy-expert`
- **Edge Infrastructure & DDoS**: `cloud-hosting-expert`, `cloudflare-workers-expert`
- **SaaS Billing & Quotas**: `saas-billing`, `doku-payment-gateway`, `payment-gateway-expert`
- **Lifecycle & Hardening**: `production-ready-hardener`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production-grade guide for protecting APIs and web applications from abuse, overuse, and attacks. Covers **rate limiting algorithms** (Token Bucket, Sliding Window), **Upstash Ratelimit**, **bot protection** (Cloudflare Turnstile, hCaptcha), **DDoS mitigation** at edge, **brute-force login prevention**, **API key management & usage quotas**, and **response headers** (X-RateLimit, Retry-After).

### Trigger Conditions
Activate this skill when:
- Implementing API rate limiting for public or authenticated endpoints.
- Adding bot protection (CAPTCHA) to forms (login, signup, contact).
- Setting up DDoS protection at the edge (Cloudflare, Vercel).
- Preventing brute-force attacks on authentication endpoints.
- Implementing API key issuance and usage quotas for SaaS.
- Building tiered rate limits based on subscription plans.

---

### Rate Limiting Algorithm Comparison

| Algorithm | Behavior | Best For | Burst Handling |
|---|---|---|---|
| **Fixed Window** | Resets counter at interval boundary | Simple endpoints | Allows double burst at window edge |
| **Sliding Window** | Rolling window, smooth distribution | API endpoints | Smooth, no edge burst |
| **Token Bucket** | Tokens refill at fixed rate | High-throughput APIs | Allows controlled bursts |
| **Leaky Bucket** | Processes at fixed rate, queues excess | Stream processing | No bursts, constant rate |

**Recommendation**: Use **Sliding Window** for most API endpoints. Use **Token Bucket** for endpoints that should allow burst traffic.

---

### 1. Upstash Ratelimit (Edge-Compatible)

> **Code Blueprint #1** (`typescript`, 46 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

> **Code Blueprint #2** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 2. Tiered Rate Limits for SaaS

> **Code Blueprint #3** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 3. Bot Protection (Cloudflare Turnstile)

> **Code Blueprint #7** (`tsx`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

> **Code Blueprint #8** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

---

### 4. Brute-Force Login Prevention

> **Code Blueprint #4** (`typescript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 5. API Key Management

> **Code Blueprint #5** (`typescript`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### 6. Atomic Redis Lua Token-Bucket & Cost-Weighted LLM Quota Limiter (TypeScript)
For AI/LLM endpoints or multi-query GraphQL/batch operations where a single request consumes variable compute units (`costTokens`), enforce an atomic Redis Lua token bucket so check-and-decrement never suffers from race conditions:

> **Code Blueprint #6** (`typescript`, 61 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

### Hard Guardrails (Declarative Invariants)
- **Never Use In-Memory `Map` for Multi-Instance Rate Limiting**: Process-local `new Map()` counters reset on deploy and fail across horizontal replicas; always back rate limiters with atomic Redis/Upstash Lua scripts or Cloudflare Durable Objects.
- **Composite Identity Keys Over Raw IP Alone**: Rate limit authenticated endpoints by `tenantId:userId` or `apiKeyPrefix` rather than IP alone so corporate NATs and mobile carrier CGNATs are not falsely throttled.
- **Mandatory `Retry-After` & `X-RateLimit-*` Headers on HTTP 429**: Every `429 Too Many Requests` response must include `Retry-After` (seconds) and `X-RateLimit-Reset` so compliant SDKs back off automatically.
- **Hash API Keys with Argon2id / SHA-256 at Rest**: Never store plaintext API keys in the database; store only a short display prefix (`sk_live_ab12...`) and a cryptographic hash verified in constant time.

### Response Headers Specification

| Header | Purpose | Example |
|---|---|---|
| `X-RateLimit-Limit` | Max requests allowed | `100` |
| `X-RateLimit-Remaining` | Remaining requests in window | `87` |
| `X-RateLimit-Reset` | Unix timestamp when window resets | `1723382400` |
| `Retry-After` | Seconds until retry is allowed (on 429) | `60` |

---

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Rate limiting by IP only | Shared IPs affect multiple users | Combine IP + user ID + API key |
| No rate limit on auth endpoints | Brute-force attacks | Strict limits: 5 attempts / 15 min |
| Fixed window rate limiting | 2x burst at window boundary | Use sliding window algorithm |
| No 429 response headers | Clients can't implement backoff | Always include Retry-After header |
| CAPTCHA on every request | Terrible UX, accessibility issues | Only trigger after suspicious behavior |
| Rate limit in application only | Still hits your server | Add edge-level protection (Cloudflare WAF) |

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `rate-limit-abuse-prevention` with `autonomous-tdd-debugger`, `autonomous-red-teamer`, `wasm-edge-computing-expert`, `prompt-injection-firewall`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Elevate routine tests into continuous self-healing: validate candidate patches in `vibes sandbox --verify`, fuzz OWASP/injection vectors, and gate commits via `vibes skill auto-diff`.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `rate-limit-abuse-prevention` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
