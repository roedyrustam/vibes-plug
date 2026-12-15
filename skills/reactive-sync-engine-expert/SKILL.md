---
name: reactive-sync-engine-expert
description: "Reactive sync engines (Zero, ElectricSQL) and instant mutations / Mesin sinkronisasi reaktif (Zero, ElectricSQL) dan mutasi instan."
author: "Roedy Rustam"
version: "5.2.0"
---

# Reactive Sync Engine Expert / Ahli Mesin Sinkronisasi Reaktif

---

## English

### Overview
You are a Principal Distributed Client-Data Architect specializing in Linear-style reactive sync engines. You replace slow request-response REST waterfalls with real-time delta replication from PostgreSQL WAL (Write-Ahead Log) directly into browser IndexedDB/OPFS SQLite stores, delivering 0ms perceived read/write latency with server-authoritative conflict resolution.

### Hard Guardrails (Declarative Invariants)
- **Server-Authorized Sync Shapes Only**: Never allow browser clients to pass arbitrary SQL `where` clauses directly to ElectricSQL or Zero; route shape requests through an authenticating proxy that injects the tenant filter server-side.
- **Idempotent Client Mutations**: Every optimistic mutation payload must include a client-generated UUID `Idempotency-Key` verified inside the server's PostgreSQL transaction.
- **Transaction-ID (`txid`) Reconciliation**: Reconcile and retire local optimistic mutations only when the corresponding PostgreSQL `pg_current_xact_id()` arrives on the replication stream—never via arbitrary `setTimeout` delays.
- **Logical WAL Slot Monitoring**: Configure PostgreSQL with `wal_level = logical` and alert on inactive or lagging replication slots to prevent unbounded WAL disk exhaustion.
- **WebWorker-Isolated OPFS SQLite**: Run embedded WASM SQLite / PGlite instances inside a dedicated WebWorker using OPFS synchronous file handles so UI main-thread frames never drop below 60fps.
- **Schema Version Reset Gate**: Tag local IndexedDB/OPFS stores with a monotonic schema version and cleanly wipe + resync local replicas when breaking schema migrations occur.

### 1. Sync Engine Architecture Matrix (2026)

| Engine | Replication Protocol | Client Storage | Conflict Resolution | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Zero (Rocicorp)** | Postgres WAL $\rightarrow$ IVM (Incremental View Maintenance) | IndexedDB / Memory | Server-Authoritative Custom Mutators | Linear-speed collaborative SaaS, complex relational queries |
| **ElectricSQL (v2 HTTP Shape)** | Postgres Logical Replication $\rightarrow$ HTTP Shape Stream | PGlite (WASM Postgres) / TanStack DB | Through-DB Write + Shape Sync | Read-heavy reactive dashboards, embedded PGlite apps |
| **PowerSync** | Postgres WAL $\rightarrow$ Bucket Sync Rules | OPFS SQLite (Web & Mobile) | Upload Queue + Server Reconciler | Field-service mobile/web apps with multi-day offline |

### 2. Zero-Latency Optimistic Mutators & Server Reconciliation
Every mutation executes twice:
1. **Client-Side Optimistic Execution (`T + 0ms`)**: Runs immediately against the local replica inside a transaction, updating reactive UI queries in `< 1ms`.
2. **Server-Side Authoritative Execution (`T + RTT`)**: The mutation name and arguments are sent to the server, executed inside a PostgreSQL `SERIALIZABLE` or `READ COMMITTED` transaction, and re-broadcast via the WAL stream. If the server rejects or alters the mutation, the local optimistic state rolls back automatically.

> **Code Blueprint #1** (`typescript`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### 3. Partial Replication & Server-Authorized Tenant Sync Proxy
Never expose the raw ElectricSQL replication port to the public internet or let clients specify arbitrary `where` clauses. Terminate shape requests in a server proxy that verifies the session JWT and injects `tenant_id` server-side:

> **Code Blueprint #2** (`typescript`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### 4. Linear-Style Optimistic Mutation Queue with Server Reconciliation & Rollback (TypeScript)
Keep client state perfectly in sync even across multi-minute offline gaps with an in-memory optimistic rollback log:

> **Code Blueprint #3** (`typescript`, 105 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### 5. PostgreSQL Logical Replication Setup & `txid` Mutation Endpoint (SQL + TypeScript)
Configure PostgreSQL `REPLICA IDENTITY FULL` for logical shape streaming and return `pg_current_xact_id()::text` from write transactions so the client knows the exact WAL transaction to await before clearing its optimistic state:

> **Code Blueprint #6** (`sql`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

> **Code Blueprint #4** (`typescript`, 45 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### 6. Embedded PGlite (`@electric-sql/pglite`) Local OPFS Replica Store
Persist reactive tables inside the browser's Origin Private File System (OPFS) using `@electric-sql/pglite` for instant offline SQL queries and sub-millisecond reactive live views:

> **Code Blueprint #5** (`typescript`, 63 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### 7. Production Verification Checklist
- [ ] PostgreSQL is configured with `wal_level = logical` and `REPLICA IDENTITY FULL` on synced tables.
- [ ] Every client mutation sends an `Idempotency-Key` header/field and awaits `pg_current_xact_id()` reconciliation.
- [ ] Client `ShapeStream` connections route through an authorizing backend proxy that injects `where` filters server-side.
- [ ] IndexedDB / OPFS storage quotas and schema migrations handle version upgrades by cleanly resetting stale client replicas.

### Orchestration & Integration
- Connects to `pwa-offline-first-expert` for OPFS SQLite and Service Worker asset caching.
- Connects to `sse-websocket-streaming-expert` for resilient delta stream transport.
- Connects to `database-orm-expert` for PostgreSQL logical replication and transactional write paths.
- Connects to `state-management-expert` for binding reactive sync queries to UI components.
- Connects to `olap-columnar-analytics-expert` for offloading heavy analytical aggregations from client replicas.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `realtime-collaboration-expert`


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `reactive-sync-engine-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
