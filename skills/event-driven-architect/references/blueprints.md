# event-driven-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: The Transactional Outbox Pattern (PostgreSQL / TypeScript)

```typescript
// src/services/outbox-publisher.ts
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';
import crypto from 'node:crypto';

export async function createOrderWithOutbox(orderData: { customerId: string; totalCents: number }) {
  return await db.transaction(async (tx) => {
    const orderId = crypto.randomUUID();

    // 1. Mutate business state
    await tx.execute(sql`
      INSERT INTO orders (id, customer_id, total_cents, status)
      VALUES (${orderId}, ${orderData.customerId}, ${orderData.totalCents}, 'PENDING')
    `);

    // 2. Insert event into outbox table in the SAME atomic transaction
    const eventPayload = JSON.stringify({
      orderId,
      customerId: orderData.customerId,
      totalCents: orderData.totalCents,
      timestamp: new Date().toISOString(),
    });

    await tx.execute(sql`
      INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status)
      VALUES (gen_random_uuid(), 'Order', ${orderId}, 'ORDER_CREATED', ${eventPayload}::jsonb, 'PENDING')
    `);

    return { orderId };
  });
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Idempotent Consumer Pattern (BullMQ / Redis)

```typescript
// src/workers/payment-consumer.ts
import { Worker, Job } from 'bullmq';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

export const paymentWorker = new Worker(
  'payment-processing',
  async (job: Job<{ orderId: string; totalCents: number }>) => {
    const { orderId, totalCents } = job.data;
    const idempotencyKey = `job-exec-${job.id}`;

    // Atomically claim the job execution
    const [claimed] = await db.execute(sql`
      INSERT INTO processed_jobs (idempotency_key, processed_at)
      VALUES (${idempotencyKey}, NOW())
      ON CONFLICT (idempotency_key) DO NOTHING
      RETURNING idempotency_key
    `);

    if (!claimed) {
      console.warn(`[PaymentWorker] Duplicate job detected: ${job.id}. Skipping.`);
      return { status: 'already_processed' };
    }

    // Execute real payment processing...
    console.log(`[PaymentWorker] Charging ${totalCents}¢ for order ${orderId}`);
    return { status: 'completed' };
  },
  { connection: { host: process.env.REDIS_HOST || 'localhost', port: 6379 } }
);
```

<a name="blueprint-3"></a>
## Blueprint 3: Concurrent Outbox Relay Worker (`FOR UPDATE SKIP LOCKED` + DLQ Transition)

```typescript
// src/workers/outbox-relay-poller.ts
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

export interface OutboxRow {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  payload: Record<string, unknown>;
  retry_count: number;
}

export async function relayPendingOutboxBatch(
  publishToBroker: (topic: string, key: string, message: Record<string, unknown>) => Promise<void>,
  batchSize = 50,
  maxRetries = 5
): Promise<{ published: number; deadLettered: number }> {
  return await db.transaction(async (tx) => {
    const rows = (await tx.execute(sql`
      SELECT id, aggregate_type, aggregate_id, event_type, payload, retry_count
      FROM outbox_events
      WHERE status = 'PENDING' AND next_attempt_at <= NOW()
      ORDER BY created_at ASC
      LIMIT ${batchSize}
      FOR UPDATE SKIP LOCKED
    `)) as unknown as OutboxRow[];

    let published = 0;
    let deadLettered = 0;

    for (const row of rows) {
      try {
        await publishToBroker(row.event_type, row.aggregate_id, {
          eventId: row.id,
          aggregateType: row.aggregate_type,
          aggregateId: row.aggregate_id,
          payload: row.payload,
        });

        await tx.execute(sql`
          UPDATE outbox_events
          SET status = 'PUBLISHED', published_at = NOW()
          WHERE id = ${row.id}
        `);
        published++;
      } catch (err) {
        const nextRetry = row.retry_count + 1;
        if (nextRetry >= maxRetries) {
          await tx.execute(sql`
            UPDATE outbox_events
            SET status = 'DEAD_LETTER', retry_count = ${nextRetry}, last_error = ${String(err)}
            WHERE id = ${row.id}
          `);
          deadLettered++;
        } else {
          const backoffSeconds = Math.min(300, Math.pow(2, nextRetry) * 5);
          await tx.execute(sql`
            UPDATE outbox_events
            SET retry_count = ${nextRetry},
                last_error = ${String(err)},
                next_attempt_at = NOW() + (${backoffSeconds} || ' seconds')::interval
            WHERE id = ${row.id}
          `);
        }
      }
    }

    return { published, deadLettered };
  });
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/services/saga-orchestrator.ts
export interface SagaStep<TContext> {
  readonly name: string;
  readonly execute: (ctx: TContext) => Promise<void>;
  readonly compensate: (ctx: TContext) => Promise<void>;
}

export async function executeDistributedSaga<TContext>(
  steps: readonly SagaStep<TContext>[],
  context: TContext
): Promise<{ completedSteps: string[] }> {
  const executedSteps: SagaStep<TContext>[] = [];

  try {
    for (const step of steps) {
      await step.execute(context);
      executedSteps.push(step);
    }
    return { completedSteps: executedSteps.map((s) => s.name) };
  } catch (primaryError) {
    for (let i = executedSteps.length - 1; i >= 0; i--) {
      const completedStep = executedSteps[i];
      try {
        await completedStep.compensate(context);
      } catch (compensationError) {
        throw new Error(
          `SAGA_COMPENSATION_FAILED at step "${completedStep.name}": ${String(compensationError)} (Original error: ${String(primaryError)})`
        );
      }
    }
    throw primaryError;
  }
}
```
