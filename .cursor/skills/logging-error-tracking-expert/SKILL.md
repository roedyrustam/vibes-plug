---
name: logging-error-tracking-expert
description: "Structured logging (Pino) and error tracking (Sentry, Axiom) / Logging terstruktur (Pino) dan pelacakan error (Sentry, Axiom)."
author: "Roedy Rustam"
version: "5.2.0"

---

# Logging & Error Tracking Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 7 - Monitoring & Production Telemetry) to provide unified logging and alert handling.
- **Downstream Cooperating Skills**:
  - `data-telemetry-expert` — OpenTelemetry spans + log correlation.
  - `error-resilience-expert` — Error tracking, circuit breakers, and monitoring setup.
  - `js-backend-expert` — Server-side logging middleware (Fastify/Hono/Express).
  - `ci-cd-devops-architect` — Source map upload in CI/CD pipelines.
  - `production-ready-hardener` — Pre-launch logging and monitoring audit checklist.
  - `zero-trust-secret-vault` — Secure redaction and logging of secret access patterns.
  - `session-memory-manager` — Store error logs and operational telemetry states.

### Description
Production-grade guide for implementing structured logging, error tracking, and application monitoring. Covers **Pino** (high-performance JSON logging), **Sentry** SDK integration (React, Node.js, Next.js), **source map upload** for production errors, **request ID correlation** across microservices, **log aggregation** (Axiom, Datadog, Logflare), **alert rules**, **GDPR-compliant log redaction** (PII masking), and **OpenTelemetry integration**.

### Trigger Conditions
Activate this skill when:
- Setting up structured logging for Node.js/Bun backend services.
- Integrating Sentry for error tracking in React/Next.js apps.
- Implementing request ID correlation across microservices.
- Setting up log aggregation and search (Axiom, Datadog, Grafana Loki).
- Configuring alerting rules for production errors.
- Implementing GDPR-compliant log management (PII redaction).
- Setting up source map uploads for production debugging.

---

### Logging Library Selection Guide

| Library | Best For | Performance | Output Format |
|---|---|---|---|
| **Pino** | High-throughput Node.js services | ⭐⭐⭐⭐⭐ (fastest) | JSON (structured) |
| **Winston** | Enterprise, multiple transports | ⭐⭐⭐ | Configurable |
| **Bunyan** | Legacy projects | ⭐⭐⭐⭐ | JSON |
| **console.log** | Never in production | ❌ | Unstructured |

**Recommendation**: Use **Pino** for all production services (10x faster than Winston, native JSON).

---

### 1. Structured Logging with Pino

> **Code Blueprint #1** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Log Level Strategy
```typescript
// When to use each level:
logger.fatal('Application cannot start — exiting');       // Process crash
logger.error({ err }, 'Payment processing failed');        // Failed operations (needs attention)
logger.warn('Rate limit threshold at 80%');                // Degraded state, approaching limits
logger.info({ userId, action: 'login' }, 'User logged in'); // Business events, audit trail
logger.debug({ query, params }, 'Database query executed'); // Development troubleshooting
logger.trace({ request }, 'Incoming request');              // Extreme detail (rarely enabled)
```

---

### 2. Request ID Correlation

> **Code Blueprint #2** (`typescript`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 3. Sentry Integration (Next.js)

> **Code Blueprint #3** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

```typescript
// sentry.server.config.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1,

  // Capture unhandled promise rejections
  integrations: [
    Sentry.prismaIntegration(), // Auto-track Prisma queries
  ],
});
```

#### Source Map Upload (CI/CD)
```yaml
# .github/workflows/deploy.yml
- name: Upload Source Maps to Sentry
  env:
    SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}
    SENTRY_ORG: your-org
    SENTRY_PROJECT: your-project
  run: |
    npx @sentry/cli sourcemaps upload \
      --release=${{ github.sha }} \
      .next/static
```

---

### 4. Log Aggregation Setup (Axiom)

> **Code Blueprint #6** (`typescript`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### 5. Alert Rules Configuration

> **Code Blueprint #7** (`typescript`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

---

### 6. GDPR-Compliant Log Management

> **Code Blueprint #4** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 7. OpenTelemetry Trace-Correlated Pino Mixin & Error Cause Serializer (TypeScript)
Automatically inject `trace_id` and `span_id` from the active OpenTelemetry context into every structured Pino JSON log line so logs in Axiom/Datadog link directly to distributed traces:

> **Code Blueprint #5** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
- **Mandatory Sensitive Field Redaction**: Every production Pino logger must configure `redact.paths` covering `authorization`, `cookie`, `*.password`, `*.token`, `*.secret`, and `*.apiKey`.
- **Preserve Error Stack & `cause` Chain**: Always pass the error object under the `err` key (`logger.error({ err, orderId }, 'Payment failed')`) using `pino.stdSerializers.errWithCause`—never `logger.error(err.message)` which discards the stack trace.
- **Trace & Request Correlation on Every Log**: Inject `requestId`, `trace_id`, and `span_id` via `AsyncLocalStorage` or Pino `mixin()` so multi-service logs can be correlated deterministically.
- **Scrub PII in Sentry `beforeSend`**: Configure a `beforeSend` hook in Sentry client/server configs that strips `user.ip_address`, `user.email`, and raw request cookies before transmission.

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| `console.log` in production | Unstructured, no levels, no rotation | Use Pino with JSON output |
| Logging PII (emails, passwords) | GDPR violation, security risk | Use Pino `redact` option |
| No request correlation ID | Can't trace requests across services | Propagate `x-request-id` header |
| Logging everything at `info` level | Log noise, storage waste | Use appropriate levels (debug/info/warn/error) |
| No source maps in production errors | "Minified React error #xxx" | Upload source maps to Sentry |
| No log rotation/retention policy | Disk fills up, storage costs grow | Set TTL per level, archive old logs |
| Alerting on every error | Alert fatigue | Set meaningful thresholds and severity levels |

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `logging-error-tracking-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `logging-error-tracking-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
