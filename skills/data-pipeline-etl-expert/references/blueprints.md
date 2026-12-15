# data-pipeline-etl-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. DuckDB Parameterized Parquet Lakehouse Processor (TypeScript)

```typescript
// src/etl/duckdb-parquet-pipeline.ts
import duckdb from 'duckdb';

export interface DailyTenantMetrics {
  tenant_id: string;
  metric_day: string;
  total_events: number;
  unique_actors: number;
}

export class DuckDbEtlRunner {
  private readonly db: duckdb.Database;

  constructor() {
    this.db = new duckdb.Database(':memory:');
  }

  public async aggregateParquetPartition(
    parquetGlobPath: string,
    minDateIso: string
  ): Promise<DailyTenantMetrics[]> {
    const connection = this.db.connect();
    const escapedPath = parquetGlobPath.replace(/'/g, "''");
    const escapedDate = minDateIso.replace(/'/g, "''");

    return new Promise((resolve, reject) => {
      connection.all(
        `
        SELECT
          tenant_id,
           strftime(date_trunc('day', recorded_at), '%Y-%m-%d') AS metric_day,
          CAST(count(*) AS INTEGER) AS total_events,
          CAST(count(DISTINCT actor_id) AS INTEGER) AS unique_actors
        FROM read_parquet('${escapedPath}', hive_partitioning = true)
        WHERE recorded_at >= CAST('${escapedDate}' AS TIMESTAMP)
        GROUP BY tenant_id, metric_day
        ORDER BY metric_day DESC, total_events DESC
        `,
        (err, rows) => {
          if (err) {
            return reject(new Error(`DUCKDB_ETL_FAILED: ${err.message}`));
          }
          resolve(rows as DailyTenantMetrics[]);
        }
      );
    });
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```sql
{{
  config(
    materialized = 'incremental',
    unique_key = ['tenant_id', 'metric_date'],
    incremental_strategy = 'merge',
    on_schema_change = 'sync_all_columns'
  )
}}

SELECT
  tenant_id,
  CAST(date_trunc('day', event_timestamp) AS DATE) AS metric_date,
  count(DISTINCT event_id) AS total_api_calls,
  sum(tokens_consumed) AS total_tokens,
  current_timestamp AS updated_at
FROM {{ ref('stg_telemetry_events') }}

{% if is_incremental() %}
  -- 3-day lookback window heals late-arriving events idempotently via unique_key merge
  WHERE event_timestamp >= (
    SELECT dateadd(day, -3, max(metric_date)) FROM {{ this }}
  )
{% endif %}

GROUP BY 1, 2
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Dagster Software-Defined Asset with Partitioned Backfill & Freshness SLA (`pipeline/assets.py`)

```python
# pipeline/assets.py
from datetime import datetime, timezone
import duckdb
from dagster import (
    AssetExecutionContext,
    DailyPartitionsDefinition,
    FreshnessPolicy,
    MetadataValue,
    Output,
    asset,
)

daily_partitions = DailyPartitionsDefinition(start_date="2026-01-01")

@asset(
    partitions_def=daily_partitions,
    freshness_policy=FreshnessPolicy(maximum_lag_minutes=30),
    group_name="silver_lakehouse",
    compute_kind="duckdb",
)
def silver_tenant_events(context: AssetExecutionContext) -> Output[str]:
    partition_date = context.partition_key
    source_glob = f"s3://lakehouse/bronze/events/dt={partition_date}/*.parquet"
    target_uri = f"s3://lakehouse/silver/tenant_events/dt={partition_date}/part-000.parquet"

    con = duckdb.connect(database=":memory:")
    con.execute("INSTALL httpfs; LOAD httpfs;")

    row_count_res = con.execute(
        """
        COPY (
            SELECT
                event_id,
                tenant_id,
                actor_id,
                event_name,
                CAST(recorded_at AS TIMESTAMPTZ) AS recorded_at
            FROM read_parquet(?, hive_partitioning = true)
            WHERE tenant_id IS NOT NULL AND event_id IS NOT NULL
            QUALIFY row_number() OVER (PARTITION BY tenant_id, event_id ORDER BY recorded_at DESC) = 1
        ) TO ? (FORMAT PARQUET, CODEC 'ZSTD', ROW_GROUP_SIZE 122880)
        """,
        [source_glob, target_uri],
    ).fetchone()

    written_rows = int(row_count_res[0]) if row_count_res else 0
    if written_rows == 0:
        context.log.warning(f"Zero rows compacted for partition {partition_date}")

    return Output(
        value=target_uri,
        metadata={
            "partition_date": MetadataValue.text(partition_date),
            "rows_compacted": MetadataValue.int(written_rows),
            "compacted_at": MetadataValue.text(datetime.now(timezone.utc).isoformat()),
        },
    )
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/etl/cdc-watermark-quarantine.ts
import { z } from 'zod';

export const RawCdcEventSchema = z.object({
  lsn: z.string().min(3),
  eventId: z.string().uuid(),
  tenantId: z.string().uuid(),
  payload: z.record(z.string(), z.unknown()),
  emittedAtIso: z.string().datetime(),
});

export type RawCdcEvent = z.infer<typeof RawCdcEventSchema>;

export interface QuarantineRecord {
  readonly rawEventJson: string;
  readonly validationErrors: string;
  readonly sourceStream: string;
  readonly quarantinedAtIso: string;
}

export function partitionValidAndQuarantineBatch(
  streamName: string,
  rawRecords: readonly unknown[]
): {
  validEvents: RawCdcEvent[];
  quarantined: QuarantineRecord[];
  highestLsn: string | null;
} {
  const validEvents: RawCdcEvent[] = [];
  const quarantined: QuarantineRecord[] = [];
  let highestLsn: string | null = null;

  for (const record of rawRecords) {
    const parsed = RawCdcEventSchema.safeParse(record);
    if (!parsed.success) {
      quarantined.push({
        rawEventJson: JSON.stringify(record),
        validationErrors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        sourceStream: streamName,
        quarantinedAtIso: new Date().toISOString(),
      });
      continue;
    }
    validEvents.push(parsed.data);
    if (highestLsn === null || parsed.data.lsn > highestLsn) {
      highestLsn = parsed.data.lsn;
    }
  }

  return { validEvents, quarantined, highestLsn };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 3. Incremental Parquet Compaction & Lineage Gate / Gerbang Kompaksi Parquet & Silsilah Data

```typescript
export interface CompactionBatch {
  table: string;
  partitionKey: string;
  sourceFiles: string[];
  rowCount: number;
  checksumSha256: string;
}

export function verifyEtlLineageGate(batch: CompactionBatch, minRows = 1): { valid: boolean; targetUri: string } {
  if (!batch.table || batch.sourceFiles.length === 0 || batch.rowCount < minRows) {
    throw new Error(`Invalid ETL compaction batch for table: ${batch.table}`);
  }
  const targetUri = `s3://lakehouse/warehouse/${batch.table}/partition=${batch.partitionKey}/compacted-${batch.checksumSha256.slice(0, 12)}.parquet`;
  return { valid: true, targetUri };
}
```
