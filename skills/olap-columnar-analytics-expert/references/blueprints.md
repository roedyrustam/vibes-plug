# olap-columnar-analytics-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```sql
-- 1. Raw Wide-Event Ingestion Table
CREATE TABLE telemetry_events (
    tenant_id UUID,
    event_id UUID,
    event_type LowCardinality(String),
    model_tier LowCardinality(String),
    prompt_tokens UInt32,
    completion_tokens UInt32,
    cost_micros UInt64,
    latency_ms UInt32,
    recorded_at DateTime64(3, 'UTC')
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(recorded_at)
ORDER BY (tenant_id, toStartOfHour(recorded_at), event_type, event_id)
TTL toDateTime(recorded_at) + INTERVAL 180 DAY DELETE;

-- 2. Target Rollup Table for Sub-10ms Billing & Usage Dashboards
CREATE TABLE tenant_hourly_usage_rollup (
    tenant_id UUID,
    hour_bucket DateTime('UTC'),
    event_type LowCardinality(String),
    model_tier LowCardinality(String),
    total_events SimpleAggregateFunction(sum, UInt64),
    total_tokens SimpleAggregateFunction(sum, UInt64),
    total_cost_micros SimpleAggregateFunction(sum, UInt64),
    p95_latency_ms AggregateFunction(quantile(0.95), UInt32)
)
ENGINE = AggregatingMergeTree()
PARTITION BY toYYYYMM(hour_bucket)
ORDER BY (tenant_id, hour_bucket, event_type, model_tier);

-- 3. Real-Time Incremental Materialized View Triggered on Insert
CREATE MATERIALIZED VIEW mv_tenant_hourly_usage
TO tenant_hourly_usage_rollup
AS SELECT
    tenant_id,
    toStartOfHour(recorded_at) AS hour_bucket,
    event_type,
    model_tier,
    count() AS total_events,
    sum(prompt_tokens + completion_tokens) AS total_tokens,
    sum(cost_micros) AS total_cost_micros,
    quantileState(0.95)(latency_ms) AS p95_latency_ms
FROM telemetry_events
GROUP BY tenant_id, hour_bucket, event_type, model_tier;
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/analytics/clickhouse-usage-service.ts
import { createClient, ClickHouseClient } from '@clickhouse/client';

export interface HourlyUsagePoint {
  hourBucket: string;
  modelTier: string;
  totalEvents: number;
  totalTokens: number;
  totalCostUsd: number;
  p95LatencyMs: number;
}

export class ClickHouseUsageService {
  private readonly client: ClickHouseClient;

  constructor(url: string, username: string, password: string) {
    this.client = createClient({
      url,
      username,
      password,
      clickhouse_settings: {
        async_insert: 1,
        wait_for_async_insert: 1,
      },
    });
  }

  async getTenantUsage(params: {
    tenantId: string;
    fromIso: string;
    toIso: string;
  }): Promise<HourlyUsagePoint[]> {
    const resultSet = await this.client.query({
      query: `
        SELECT
          hour_bucket AS hourBucket,
          model_tier AS modelTier,
          sum(total_events) AS totalEvents,
          sum(total_tokens) AS totalTokens,
          round(sum(total_cost_micros) / 1000000.0, 6) AS totalCostUsd,
          round(quantileMerge(0.95)(p95_latency_ms), 2) AS p95LatencyMs
        FROM tenant_hourly_usage_rollup
        WHERE tenant_id = {tenantId: UUID}
          AND hour_bucket >= parseDateTimeBestEffort({fromIso: String})
          AND hour_bucket <= parseDateTimeBestEffort({toIso: String})
        GROUP BY hourBucket, modelTier
        ORDER BY hourBucket ASC
      `,
      query_params: {
        tenantId: params.tenantId,
        fromIso: params.fromIso,
        toIso: params.toIso,
      },
      format: 'JSONEachRow',
    });

    return resultSet.json<HourlyUsagePoint>();
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/analytics/duckdb-parquet-pipeline.ts
import { DuckDBInstance } from '@duckdb/node-api';

export interface ParquetMetricsSummary {
  tenantId: string;
  totalRequests: number;
  avgLatencyMs: number;
  totalCostUsd: number;
}

const ALLOWED_PARQUET_PREFIX = /^s3:\/\/[a-z0-9.-]+\/telemetry\/[a-z0-9/_*-]+\.parquet$/;

export class DuckDbParquetPipeline {
  private readonly dbPath: string;

  constructor(dbPath = ':memory:') {
    this.dbPath = dbPath;
  }

  public async queryTenantParquetSummary(params: {
    s3ParquetGlob: string;
    tenantId: string;
    startDateIso: string;
    endDateIso: string;
  }): Promise<ParquetMetricsSummary | null> {
    if (!ALLOWED_PARQUET_PREFIX.test(params.s3ParquetGlob)) {
      throw new Error(`Rejected untrusted Parquet glob path: ${params.s3ParquetGlob}`);
    }

    const instance = await DuckDBInstance.create(this.dbPath);
    const connection = await instance.connect();

    const prepared = await connection.prepare(`
      SELECT
        tenant_id AS tenantId,
        count(*)::BIGINT AS totalRequests,
        round(avg(latency_ms), 2) AS avgLatencyMs,
        round(sum(cost_micros) / 1000000.0, 4) AS totalCostUsd
      FROM read_parquet($1)
      WHERE tenant_id = $2
        AND recorded_at >= $3::TIMESTAMP
        AND recorded_at <= $4::TIMESTAMP
      GROUP BY tenant_id
    `);

    prepared.bindVarchar(1, params.s3ParquetGlob);
    prepared.bindVarchar(2, params.tenantId);
    prepared.bindVarchar(3, params.startDateIso);
    prepared.bindVarchar(4, params.endDateIso);

    const reader = await prepared.runAndReadAll();
    const rows = reader.getRowObjects();
    if (rows.length === 0) return null;

    const row = rows[0] as Record<string, unknown>;
    return {
      tenantId: String(row.tenantId ?? ''),
      totalRequests: Number(row.totalRequests ?? 0),
      avgLatencyMs: Number(row.avgLatencyMs ?? 0),
      totalCostUsd: Number(row.totalCostUsd ?? 0),
    };
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 5. Browser-Side DuckDB-WASM & OPFS Zero-Server Analytics (`@duckdb/duckdb-wasm`)

```typescript
// src/analytics/browser-duckdb-wasm.ts
import * as duckdb from '@duckdb/duckdb-wasm';

export interface ClientSliceRow {
  eventType: string;
  eventCount: number;
  p95Ms: number;
}

export async function runBrowserParquetSlice(params: {
  signedParquetUrl: string;
  tenantId: string;
  limit: number;
}): Promise<ClientSliceRow[]> {
  const bundles = duckdb.getJsDelivrBundles();
  const bundle = await duckdb.selectBundle(bundles);
  if (!bundle.mainWorker || !bundle.mainModule) {
    throw new Error('DuckDB-WASM bundle resolution failed');
  }

  const worker = new Worker(bundle.mainWorker);
  const logger = new duckdb.ConsoleLogger(duckdb.LogLevel.WARNING);
  const db = new duckdb.AsyncDuckDB(logger, worker);

  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  await db.registerFileURL('tenant_slice.parquet', params.signedParquetUrl, duckdb.DuckDBDataProtocol.HTTP, false);

  const conn = await db.connect();
  try {
    const stmt = await conn.prepare(`
      SELECT
        event_type AS eventType,
        count(*)::INTEGER AS eventCount,
        quantile_cont(latency_ms, 0.95)::DOUBLE AS p95Ms
      FROM read_parquet('tenant_slice.parquet')
      WHERE tenant_id = ?
      GROUP BY event_type
      ORDER BY eventCount DESC
      LIMIT ?
    `);
    const table = await stmt.query(params.tenantId, params.limit);
    await stmt.close();

    return table.toArray().map((row: Record<string, unknown>) => ({
      eventType: String(row.eventType),
      eventCount: Number(row.eventCount),
      p95Ms: Number(row.p95Ms),
    }));
  } finally {
    await conn.close();
    await db.terminate();
    worker.terminate();
  }
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```sql
-- 1. Target Versioned State Table (Handles Upserts & Soft Deletes Without Mutations)
CREATE TABLE billing_subscriptions_olap (
    tenant_id UUID,
    subscription_id UUID,
    plan_code LowCardinality(String),
    mrr_cents UInt64,
    status LowCardinality(String),
    updated_at DateTime64(3, 'UTC'),
    lsn_version UInt64,
    is_deleted UInt8
)
ENGINE = ReplacingMergeTree(lsn_version, is_deleted)
PARTITION BY toYYYYMM(updated_at)
ORDER BY (tenant_id, subscription_id);

-- 2. Sub-15ms Deduplicated Active MRR Query Using argMax (Avoids Unscoped FINAL)
SELECT
    plan_code AS planCode,
    count() AS activeSubscriptions,
    sum(latest_mrr) AS totalMrrCents
FROM (
    SELECT
        subscription_id,
        argMax(plan_code, lsn_version) AS plan_code,
        argMax(mrr_cents, lsn_version) AS latest_mrr,
        argMax(status, lsn_version) AS latest_status,
        argMax(is_deleted, lsn_version) AS latest_deleted
    FROM billing_subscriptions_olap
    WHERE tenant_id = {tenantId: UUID}
    GROUP BY subscription_id
)
WHERE latest_deleted = 0 AND latest_status = 'active'
GROUP BY planCode
ORDER BY totalMrrCents DESC
LIMIT 50;
```

<a name="blueprint-6"></a>
## Blueprint 6: Blueprint 6

```sql
-- 1. ClickHouse Row-Level Tenant Policy & Read-Only Query Guardrails
CREATE SETTINGS PROFILE analytics_tenant_guard
SETTINGS
    max_execution_time = 5,
    max_memory_usage = 2147483648,
    max_rows_to_read = 50000000,
    readonly = 1;

CREATE ROW POLICY tenant_isolation_policy
ON telemetry_events, tenant_hourly_usage_rollup, billing_subscriptions_olap
FOR SELECT
USING tenant_id = getSetting('SQL_tenant_id')
TO analytics_reader_role;

-- 2. DuckDB Apache Iceberg Lakehouse Scan with Scoped S3 Secret
CREATE SECRET iceberg_r2_secret (
    TYPE S3,
    KEY_ID getenv('R2_ACCESS_KEY_ID'),
    SECRET getenv('R2_SECRET_ACCESS_KEY'),
    ENDPOINT getenv('R2_ACCOUNT_ENDPOINT'),
    URL_STYLE 'path'
);

SELECT
    tenant_id,
    date_trunc('day', recorded_at) AS day_bucket,
    count(*) AS total_events,
    sum(cost_micros) / 1000000.0 AS cost_usd
FROM iceberg_scan('s3://vibes-lakehouse/iceberg/telemetry_events', allow_moved_paths = true)
WHERE recorded_at >= current_date - INTERVAL '30 days'
GROUP BY tenant_id, day_bucket
ORDER BY day_bucket DESC
LIMIT 1000;
```
