---
name: cloudflare-workers-expert
description: "Cloudflare Workers ecosystem: D1, KV, R2, Queues, Durable Objects / Ekosistem Cloudflare Workers: D1, KV, R2, Queues, Durable Objects."
author: "Roedy Rustam"
version: "5.2.0"
---

# Cloudflare Workers Ecosystem Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Edge Backend & APIs**: `js-backend-expert` (Hono v4 on Workers, V8 isolates), `api-design-expert` (edge REST & RPC endpoints), and `sse-websocket-streaming-expert` (Durable Objects WebSockets).
- **Edge Storage & DBs**: `database-orm-expert` (Drizzle with D1, Hyperdrive pooling), `file-upload-media-expert` (R2 presigned URLs), and `vector-db-rag-expert` (Vectorize & Workers AI).
- **Frontend & Cloud**: `cloud-hosting-expert` (custom domains, CDN rules), `senior-frontend` (Workers Static Assets), and `anti-slop` (clean edge architecture without node:fs polyfill traps).
- **Lifecycle & DevOps**: `ci-cd-devops-architect` (GitHub Actions Wrangler deployments), `brainstorming`, and `zero-to-prod-orchestrator` (Phase 4: Backend & APIs).

### Description
Expert guide for building full-stack edge applications using the **Cloudflare Workers** ecosystem. Covers Workers runtime, D1 (SQLite at edge), KV (key-value store), R2 (S3-compatible object storage), Queues (message queues), Durable Objects (stateful edge), Hyperdrive (database connection pooling), Workers AI (inference at edge), and Wrangler CLI for development and deployment.

### Trigger Conditions
- Building serverless edge applications on Cloudflare Workers.
- Using **D1** as an edge SQLite database.
- Storing files with **R2** (S3-compatible, zero egress fees).
- Implementing **KV** for distributed key-value caching.
- Building stateful applications with **Durable Objects**.
- Setting up **Queues** for async job processing at the edge.
- Connecting to external databases via **Hyperdrive** connection pooling.
- Running AI inference at the edge with **Workers AI**.
- Deploying with **Wrangler CLI** and `wrangler.toml` configuration.
- Using **Hono v4** as the web framework on Workers.

### What's New in 2026

#### Cloudflare Workers — Platform Updates
- **D1 GA**: SQLite at the edge — fully production-ready with point-in-time recovery, read replicas, and up to 10GB databases.
- **Queues GA**: Reliable message queues for async processing, dead letter queues, and batch consumption.
- **Hyperdrive GA**: Connection pooling for PostgreSQL, MySQL — eliminates cold connection latency from Workers.
- **Workers AI Stable**: Run LLM inference (Llama 3, Mistral, embedding models) at the edge with zero cold starts.
- **Durable Objects Hibernation**: Cost-effective stateful edge — objects hibernate when idle, wake instantly on request.
- **Workers Static Assets**: Serve static files directly from Workers without separate Pages deployment.
- **Node.js Compatibility Mode**: Import Node.js built-in modules (`node:crypto`, `node:buffer`, `node:streams`) directly in Workers.

### Core Architecture Patterns

#### 1. Project Setup (Wrangler + Hono)
```bash
# Create new Workers project with Hono
npm create cloudflare@latest my-app -- --framework=hono
cd my-app

# wrangler.toml configuration
```

> **Code Blueprint #1** (`toml`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Hono Application on Workers
> **Code Blueprint #2** (`typescript`, 101 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. D1 Migrations
```bash
# Create migration
wrangler d1 migrations create my-app-db create_products

# Write SQL migration
# migrations/0001_create_products.sql
```
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name TEXT NOT NULL,
  price REAL NOT NULL CHECK(price >= 0),
  description TEXT DEFAULT '',
  active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_products_active ON products(active);
CREATE INDEX idx_products_created ON products(created_at DESC);
```
```bash
# Apply migration
wrangler d1 migrations apply my-app-db
```

#### 4. Durable Objects (Stateful Edge)
> **Code Blueprint #3** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. Hyperdrive (External Database Connection)
```typescript
import { Client } from 'pg';

app.get('/api/users', async (c) => {
  const client = new Client({ connectionString: c.env.HYPERDRIVE.connectionString });
  await client.connect();

  const { rows } = await client.query('SELECT id, email, name FROM users LIMIT 100');
  await client.end();

  return c.json(rows);
});
```

#### 6. Durable Objects SQLite Storage (`ctx.storage.sql`) & WebSocket Hibernation API
Use `this.ctx.storage.sql.exec(...)` for zero-latency ACID SQLite inside Durable Objects and `this.ctx.acceptWebSocket(server)` so idle WebSocket connections hibernate at zero compute cost:

> **Code Blueprint #4** (`typescript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Prepared & Bound D1 Statements Only**: MUST execute D1 queries exclusively with `env.DB.prepare('... WHERE id = ?').bind(id)` and never interpolate raw strings into `prepare()` or `exec()`.
- **Non-Blocking Background Tasks via `ctx.waitUntil`**: MUST wrap post-response telemetry, cache population, and audit logging inside `c.executionCtx.waitUntil(promise)` so the isolate is not terminated before completion.
- **Explicit Queue `ack()` / `retry({ delaySeconds })`**: MUST acknowledge each processed message with `message.ack()` and catch transient failures with `message.retry({ delaySeconds })` backed by a configured Dead Letter Queue.
- **Zero Mutable Isolate Globals for Request State**: MUST never store user/tenant session state in module-level variables across requests, as a single V8 isolate serves multiple concurrent requests.
- **Hyperdrive Pooling for External TCP Databases**: MUST connect to external PostgreSQL/MySQL databases through `env.HYPERDRIVE.connectionString` instead of opening raw cold TCP/TLS connections per request.

### Performance Best Practices
1. **Use D1 for read-heavy workloads** — SQLite at edge with automatic read replicas.
2. **KV for hot cache** — Sub-millisecond reads for configuration, feature flags, and session data.
3. **R2 for assets** — Zero egress fees, S3-compatible API.
4. **Queues for async work** — Decouple request handling from background processing.
5. **Hyperdrive for external DBs** — Connection pooling eliminates cold connection latency.
6. **Workers AI for inference** — Run models at edge without managing GPU infrastructure.
7. **Use `waitUntil()`** — For fire-and-forget operations (logging, analytics) after response is sent.

### Anti-Patterns to Avoid
1. **Storing large blobs in KV** — Use R2 for files >25MB. KV is for small values (<25MB).
2. **Opening new DB connections per request without Hyperdrive** — Cold connections add 50-200ms latency.
3. **Not using prepared statements with D1** — Always use `.prepare().bind()` to prevent SQL injection.
4. **Synchronous heavy computation** — Workers have a CPU time limit (10-30ms for free, 30s for paid). Offload to Queues.
5. **Ignoring `wrangler dev --remote`** — Use remote mode to test D1, R2, and KV with real data.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `cloudflare-workers-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `cloudflare-workers-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
