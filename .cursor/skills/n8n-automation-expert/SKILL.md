---
name: n8n-automation-expert
description: "Workflow automation with n8n, custom nodes, and webhook triggers / Otomasi workflow dengan n8n, custom nodes, dan pemicu webhook."
author: "Roedy Rustam"
version: "5.2.0"
---

# Workflow Automation & n8n AI Orchestration Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

#### 3. Cryptographic Webhook Signature & Idempotency Gate / Gerbang Tanda Tangan Webhook & Idempotensi

```typescript
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyN8nWebhookSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  const a = Buffer.from(signatureHeader, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## Orchestration & Integration
- **Upstream Triggers & Schedules**: `async-queue-temporal-expert`, `event-driven-architect`
- **AI Agent & LLM Nodes**: `ai-llm-integration-expert`, `mcp-server-architect`, `chatbot-messaging-expert`, `durable-agent-execution-expert`
- **Communications & Billing**: `email-notification-expert`, `payment-gateway-expert`, `doku-payment-gateway`
- **Security & Secrets**: `zero-trust-secret-vault`, `rate-limit-abuse-prevention`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `api-gateway-proxy-expert`, `js-backend-expert`

### Description
Production engineering guide for self-hosted workflow automation using n8n (v1.70+), Zapier, and Make. Covers fault-tolerant automation pipelines, declarative/programmatic custom TypeScript nodes, webhook triggers with timing-safe HMAC SHA-256 signature verification, AI Agent nodes integrating Model Context Protocol (MCP) tools, dead-letter error workflows, and horizontal scaling via n8n Queue Mode (Redis + BullMQ + Postgres).

### 1. Automation Architecture Decision Matrix

| Workload Pattern | Recommended Engine | Execution Mode | Why? |
| :--- | :--- | :--- | :--- |
| **Multi-SaaS Webhook & CRM Sync (< 50k runs/day)** | **n8n Self-Hosted (Queue Mode)** | Redis BullMQ Workers + Postgres | Visual inspection, 400+ integrations, zero per-step SaaS tax |
| **AI Agent + MCP Tool Chaining with Human Approval** | **n8n AI Agent Node + Wait-for-Webhook** | Persisted execution state in Postgres | Suspends execution for days without holding worker CPU/memory |
| **Core Financial Ledger or Sub-10ms API Path** | **Native TypeScript / Temporal (`async-queue-temporal-expert`)** | Compiled microservice + DB Transaction | Strict compile-time type safety and ACID database isolation |

### 2. Production n8n Webhook HMAC Signature & Idempotency Guard (Code Node)

> **Code Blueprint #1** (`typescript`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### 3. Self-Hosted n8n Queue Mode Topology (Docker Compose Production)

> **Code Blueprint #2** (`yaml`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### 4. Production Verification Checklist
- [ ] `N8N_ENCRYPTION_KEY` is explicitly set and backed up in `zero-trust-secret-vault` across all main and worker instances.
- [ ] `EXECUTIONS_MODE=queue` with Redis + PostgreSQL is enabled (never run SQLite in production).
- [ ] `EXECUTIONS_DATA_PRUNE=true` is configured to prevent `execution_entity` table bloat.
- [ ] Every critical workflow defines a dedicated `Error Workflow` (`Error Trigger` node) that alerts on-call channels and logs the failed execution ID.
- [ ] Webhook endpoints validate HMAC signatures using `crypto.timingSafeEqual` and deduplicate retries by `idempotencyKey`.

### Hard Guardrails (Declarative Invariants)
- **Cryptographic Timing-Safe HMAC Webhook Verification**: Incoming webhook triggers MUST compute `HMAC-SHA256` signatures and verify them using `crypto.timingSafeEqual` before triggering downstream automation nodes.
- **Queue Mode Scalability Invariant**: Production self-hosted n8n deployments MUST run in Queue Mode (`EXECUTIONS_MODE=queue`) with Redis BullMQ and PostgreSQL—never rely on single-process SQLite in production.
- **Idempotent Execution & Deduplication Key**: Webhook handlers MUST extract and store a unique idempotency key (`n8n:webhook:${eventId}`) to permanently prevent duplicate task execution on network retries.
- **Dedicated Error Trigger Workflow Guard**: Every production workflow MUST configure an associated Error Workflow (`Error Trigger` node) with alerts and automated execution ID capture.

### Non-Functional Requirements (NFR)
- **Webhook Verification Overhead**: Signature validation latency $\le 5\text{ms}$.
- **Zero Duplicate Mutation**: 0 duplicate tasks executed during webhook retry storms.
- **Encrypted Credential Protection**: 100% of credentials encrypted at rest via `N8N_ENCRYPTION_KEY`.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `n8n-automation-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `n8n-automation-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
