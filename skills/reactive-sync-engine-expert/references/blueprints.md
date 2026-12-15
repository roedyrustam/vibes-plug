# reactive-sync-engine-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
// src/sync/zero-schema-mutators.ts
import { createSchema, table, string, number, boolean, defineMutators } from '@rocicorp/zero';
import { z } from 'zod';

const issueTable = table('issues')
  .columns({
    id: string(),
    tenantId: string(),
    title: string(),
    status: string(),
    priority: number(),
    updatedAt: number(),
    archived: boolean(),
  })
  .primaryKey('id');

export const schema = createSchema({
  tables: [issueTable],
});

export type Schema = typeof schema;

export const UpdateIssueStatusArgs = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  status: z.enum(['backlog', 'in_progress', 'in_review', 'done']),
  priority: z.number().int().min(0).max(4),
});

export const mutators = defineMutators(schema, {
  updateIssueStatus: async (tx, rawArgs: z.infer<typeof UpdateIssueStatusArgs>) => {
    const args = UpdateIssueStatusArgs.parse(rawArgs);
    const existing = await tx.query.issues
      .where('id', '=', args.id)
      .where('tenantId', '=', args.tenantId)
      .one();

    if (!existing) {
      throw new Error(`ISSUE_NOT_FOUND: ${args.id}`);
    }

    await tx.mutate.issues.update({
      id: args.id,
      status: args.status,
      priority: args.priority,
      updatedAt: Date.now(),
    });
  },
});
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/sync/electric-shape-proxy.ts
import { ShapeStream, Shape } from '@electric-sql/client';

export interface IssueRow {
  id: string;
  tenant_id: string;
  title: string;
  status: string;
  priority: number;
  updated_at: string;
}

// 1. Server-Side Proxy Route (Hono / Next.js Route Handler) Injecting Tenant Boundary
export async function proxyTenantShapeRequest(
  incomingReq: Request,
  electricInternalOrigin: string,
  verifiedTenantId: string
): Promise<Response> {
  const clientUrl = new URL(incomingReq.url);
  const upstreamUrl = new URL('/v1/shape', electricInternalOrigin);

  // Forward safe Electric protocol cursor parameters only
  for (const key of ['offset', 'handle', 'live', 'cursor']) {
    const val = clientUrl.searchParams.get(key);
    if (val !== null) upstreamUrl.searchParams.set(key, val);
  }

  // Enforce table and tenant row filter on the server
  upstreamUrl.searchParams.set('table', 'issues');
  upstreamUrl.searchParams.set('where', 'tenant_id = $1 AND archived = false');
  upstreamUrl.searchParams.set('params[1]', verifiedTenantId);

  return fetch(upstreamUrl.toString(), {
    headers: { Accept: incomingReq.headers.get('Accept') ?? 'application/json' },
  });
}

// 2. Browser Client Subscribing to the Authorized Proxy Endpoint
export function subscribeToAuthorizedIssueShape(params: {
  proxyEndpointUrl: string;
  authToken: string;
  signal?: AbortSignal;
}): Shape<IssueRow> {
  const stream = new ShapeStream<IssueRow>({
    url: params.proxyEndpointUrl,
    headers: {
      Authorization: `Bearer ${params.authToken}`,
    },
    signal: params.signal,
  });

  return new Shape(stream);
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Linear-Style Optimistic Mutation Queue with Server Reconciliation & Rollback (TypeScript)

```typescript
// src/sync/optimistic-mutation-queue.ts
export interface OptimisticMutation<TRecord> {
  mutationId: string;
  entityId: string;
  timestamp: number;
  optimisticState: Partial<TRecord>;
  previousState: Partial<TRecord>;
  status: 'PENDING' | 'IN_FLIGHT' | 'COMMITTED' | 'ROLLED_BACK';
}

export class OptimisticSyncEngine<TRecord extends { id: string }> {
  private readonly store: Map<string, TRecord> = new Map();
  private readonly queue: OptimisticMutation<TRecord>[] = [];
  private readonly subscribers: Set<() => void> = new Set();

  public subscribe(listener: () => void): () => void {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }

  private notify(): void {
    for (const sub of this.subscribers) {
      sub();
    }
  }

  public get(id: string): TRecord | undefined {
    return this.store.get(id);
  }

  public setInitialRecords(records: readonly TRecord[]): void {
    for (const record of records) {
      this.store.set(record.id, record);
    }
    this.notify();
  }

  public applyOptimisticMutation(
    entityId: string,
    updates: Partial<TRecord>
  ): string {
    const current = this.store.get(entityId);
    if (!current) {
      throw new Error(`[SyncEngine] Target entity ${entityId} not found in local store`);
    }

    const mutationId = `mut_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const previousState: Partial<TRecord> = {};
    for (const key of Object.keys(updates) as (keyof TRecord)[]) {
      previousState[key] = current[key];
    }

    const mutation: OptimisticMutation<TRecord> = {
      mutationId,
      entityId,
      timestamp: Date.now(),
      optimisticState: updates,
      previousState,
      status: 'PENDING',
    };

    this.queue.push(mutation);
    this.store.set(entityId, { ...current, ...updates });
    this.notify();
    return mutationId;
  }

  public async commitServerMutation(
    mutationId: string,
    serverWorker: () => Promise<TRecord>
  ): Promise<TRecord> {
    const mutation = this.queue.find((m) => m.mutationId === mutationId);
    if (!mutation) {
      throw new Error(`[SyncEngine] Mutation ${mutationId} not found in active queue`);
    }

    mutation.status = 'IN_FLIGHT';

    try {
      const serverResult = await serverWorker();
      mutation.status = 'COMMITTED';
      this.store.set(serverResult.id, serverResult);
      // Prune resolved mutations
      const idx = this.queue.indexOf(mutation);
      if (idx !== -1) {
        this.queue.splice(idx, 1);
      }
      this.notify();
      return serverResult;
    } catch (error) {
      // Automatic rollback on server rejection
      mutation.status = 'ROLLED_BACK';
      const existing = this.store.get(mutation.entityId);
      if (existing) {
        this.store.set(mutation.entityId, { ...existing, ...mutation.previousState });
      }
      const idx = this.queue.indexOf(mutation);
      if (idx !== -1) {
        this.queue.splice(idx, 1);
      }
      this.notify();
      throw error;
    }
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/sync/server-txid-mutator.ts
export interface SqlExecutor {
  query<T>(sql: string, values: unknown[]): Promise<{ rows: T[] }>;
}

export interface MutationCommitResponse {
  txid: string;
  deduplicated: boolean;
}

export async function applyAuthoritativeIssueMutation(
  db: SqlExecutor,
  params: {
    idempotencyKey: string;
    tenantId: string;
    issueId: string;
    status: 'backlog' | 'in_progress' | 'in_review' | 'done';
    priority: number;
  }
): Promise<MutationCommitResponse> {
  const existing = await db.query<{ txid: string }>(
    `SELECT txid::text AS txid FROM public.client_mutation_dedup WHERE idempotency_key = $1 AND tenant_id = $2`,
    [params.idempotencyKey, params.tenantId]
  );

  if (existing.rows.length > 0) {
    return { txid: existing.rows[0].txid, deduplicated: true };
  }

  const inserted = await db.query<{ txid: string }>(
    `INSERT INTO public.client_mutation_dedup (idempotency_key, tenant_id)
     VALUES ($1, $2)
     RETURNING pg_current_xact_id()::text AS txid`,
    [params.idempotencyKey, params.tenantId]
  );

  await db.query(
    `UPDATE public.issues
     SET status = $1, priority = $2, updated_at = NOW()
     WHERE id = $3 AND tenant_id = $4`,
    [params.status, params.priority, params.issueId, params.tenantId]
  );

  return { txid: inserted.rows[0].txid, deduplicated: false };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```typescript
// src/sync/pglite-opfs-replica.ts
import { PGlite } from '@electric-sql/pglite';

export interface LocalIssueRecord {
  id: string;
  title: string;
  status: string;
  priority: number;
}

export class LocalOpfsReplica {
  private db: PGlite | null = null;

  public async initialize(schemaVersion = 1): Promise<void> {
    this.db = await PGlite.create(`opfs-ahp://vibes-replica-v${schemaVersion}`);
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_issues (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        title TEXT NOT NULL,
        status TEXT NOT NULL,
        priority INTEGER NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_local_issues_status ON local_issues (tenant_id, status);
    `);
  }

  public async upsertBatch(rows: readonly {
    id: string;
    tenant_id: string;
    title: string;
    status: string;
    priority: number;
    updated_at: string;
  }[]): Promise<void> {
    if (!this.db || rows.length === 0) return;
    for (const row of rows) {
      await this.db.query(
        `INSERT INTO local_issues (id, tenant_id, title, status, priority, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           status = EXCLUDED.status,
           priority = EXCLUDED.priority,
           updated_at = EXCLUDED.updated_at`,
        [row.id, row.tenant_id, row.title, row.status, row.priority, row.updated_at]
      );
    }
  }

  public async queryByStatus(tenantId: string, status: string): Promise<LocalIssueRecord[]> {
    if (!this.db) throw new Error('LocalOpfsReplica not initialized');
    const res = await this.db.query<LocalIssueRecord>(
      `SELECT id, title, status, priority
       FROM local_issues
       WHERE tenant_id = $1 AND status = $2
       ORDER BY priority DESC`,
      [tenantId, status]
    );
    return res.rows;
  }
}
```

<a name="blueprint-6"></a>
## Blueprint 6: Blueprint 6

```sql
-- migrations/001_enable_logical_sync.sql
ALTER TABLE public.issues REPLICA IDENTITY FULL;

CREATE TABLE IF NOT EXISTS public.client_mutation_dedup (
    idempotency_key UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    txid BIGINT NOT NULL DEFAULT pg_current_xact_id()::text::bigint,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.client_mutation_dedup ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_mutation_dedup ON public.client_mutation_dedup
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE INDEX idx_mutation_dedup_tenant_created
    ON public.client_mutation_dedup (tenant_id, created_at);

CREATE PUBLICATION vibes_reactive_sync_pub FOR TABLE public.issues;
```
