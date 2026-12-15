---
name: bun-runtime-expert
description: "Bun 1.2+ runtime: native Bun.sql, Bun.s3, multi-core HTTP, bun:test / Runtime Bun 1.2+: native Bun.sql, Bun.s3, HTTP multi-core, bun:test."
author: "Roedy Rustam"
version: "5.2.0"

---

# Bun 1.2+ Runtime Expert (2026 High-Performance Standard)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Backend & APIs**: `js-backend-expert` (Hono on Bun, Fastify/Express migration), `api-design-expert` (REST & WebSocket contracts), and `sse-websocket-streaming-expert` (native `Bun.serve` WebSockets).
- **Database & Storage**: `database-orm-expert` (Drizzle ORM with native `bun:sql`, PostgreSQL/SQLite) and `file-upload-media-expert` (zero-dependency `Bun.s3` client).
- **Quality & Testing**: `autonomous-tdd-debugger`, `e2e-testing-expert`, and `anti-slop` for executing high-speed `bun test` suites with snapshot matching.
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` (Phase 4: Backend & APIs).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `cloudflare-workers-expert`

### Description
Expert-level guidance for engineering ultra-low-latency backend microservices with **Bun 1.2+**. Covers the native PostgreSQL driver (`import { SQL } from 'bun'`), native S3 object storage (`Bun.s3`), git-friendly text lockfiles (`bun.lock`), multi-core HTTP clustering via `reusePort`, built-in SQLite, and high-speed Jest-compatible unit testing via `bun:test`.

### Trigger Conditions
- Scaffolding new high-performance microservices, REST APIs, or WebSocket hubs using Bun.
- Querying PostgreSQL or SQLite without external drivers using native `Bun.sql`.
- Interacting with Amazon S3, Cloudflare R2, or MinIO using zero-dependency `Bun.s3`.
- Running multi-core HTTP services with automatic load distribution across CPU cores.
- Executing unit and integration tests using `bun test`.
- Migrating legacy Node.js/npm codebases to Bun's native execution layer.

---

### Bun 1.2+ Core Architectural Features

#### 1. Native PostgreSQL Client (`import { SQL } from 'bun'`)
Bun 1.2 includes a built-in, high-speed PostgreSQL driver that communicates directly via binary wire protocol without `pg` or `postgres.js`:
> **Code Blueprint #1** (`typescript`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Native Object Storage (`Bun.s3`)
Interact with AWS S3, Cloudflare R2, or MinIO with zero external SDK dependencies:
> **Code Blueprint #2** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Multi-Core HTTP Clustering with `Bun.serve()`
Scale HTTP throughput across all CPU cores on a single host with `reusePort: true`:
> **Code Blueprint #3** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 4. Human-Readable Text Lockfile (`bun.lock`)
In Bun 1.2+, the default lockfile format is a plain text `bun.lock` file (replacing binary `bun.lockb`):
- **Git-Friendly**: Clean line-by-line diffs in Pull Requests.
- **Merge-Conflict Resilient**: Standard git conflict resolution tools work seamlessly.
- **Auditable**: Dependencies and integrity hashes can be inspected with standard CLI tools (`cat`, `grep`).

#### 5. Fast Testing with `bun:test`
Jest/Vitest compatible test suite running natively on JavaScriptCore:
> **Code Blueprint #4** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 6. Native Argon2id Password Hashing (`Bun.password`) & Safe Subprocess Spawning (`Bun.spawn`)
Use Bun's built-in C-accelerated `Bun.password` (Argon2id by default) and array-argument `Bun.spawn` (never shell-interpolated strings) for zero-dependency security:

```typescript
export async function hashUserPassword(plainPassword: string): Promise<string> {
  return await Bun.password.hash(plainPassword, {
    algorithm: 'argon2id',
    memoryCost: 65536, // 64 MiB
    timeCost: 3,
  });
}

export async function verifyUserPassword(plainPassword: string, storedHash: string): Promise<boolean> {
  return await Bun.password.verify(plainPassword, storedHash);
}
```

### Hard Guardrails (Declarative Invariants)
- **Tagged Template Parameterization in `Bun.sql`**: MUST execute all `Bun.sql` queries via tagged template literals (`` sql`SELECT ... WHERE id = ${id}` ``) and never concatenate raw strings (`sql.unsafe(...)`) with user input.
- **Native `Bun.password` Argon2id Hashing**: MUST use `Bun.password.hash(pw, { algorithm: 'argon2id' })` instead of external native C++ `bcrypt` addons or fast SHA hashes.
- **Opaque Error Responses in `Bun.serve`**: MUST log unexpected exceptions internally inside `error(err)` and return an RFC 9457 Problem Details payload without leaking `err.message` or `err.stack` to clients.
- **Array-Argument `Bun.spawn` Execution**: MUST pass command arguments as an explicit string array (`Bun.spawn(['git', 'status'])`) rather than interpolating user strings into `Bun.$` shell templates.
- **Text Lockfile (`bun.lock`) Pinning**: MUST commit the text-based `bun.lock` and run `bun install --frozen-lockfile` in CI pipelines.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `bun-runtime-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `bun-runtime-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
