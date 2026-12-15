# async-queue-temporal-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Tier 1: BullMQ v5 — Redis Task Queues (TypeScript)

```typescript
import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';

const redisConnection = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null, // Required by BullMQ
});

export interface NotificationPayload {
  tenantId: string;
  userId: string;
  type: 'email' | 'webhook';
  payload: Record<string, unknown>;
  idempotencyKey: string;
}

// Main Queue
export const notificationQueue = new Queue<NotificationPayload>('notifications', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 1500 },
    removeOnComplete: { age: 86400, count: 5000 },
    removeOnFail: false, // Preserved for DLQ audit
  },
});

// Dead Letter Queue
export const notificationDLQ = new Queue('notifications-dlq', {
  connection: redisConnection,
});

// Enqueue with deduplication & priority
export async function enqueueNotification(data: NotificationPayload, isVip = false) {
  return await notificationQueue.add('send_notification', data, {
    jobId: `notif_${data.idempotencyKey}`, // Deterministic dedup key
    priority: isVip ? 1 : 10,
  });
}

// Worker with concurrency & rate limiting
export const notificationWorker = new Worker<NotificationPayload>(
  'notifications',
  async (job: Job<NotificationPayload>) => {
    if (job.data.type === 'email') await deliverEmail(job.data);
  },
  {
    connection: redisConnection,
    concurrency: 20,
    limiter: { max: 100, duration: 1000 },
  }
);

// DLQ forwarding on retry exhaustion
notificationWorker.on('failed', async (job, error) => {
  if (job && job.attemptsMade >= (job.opts.attempts || 5)) {
    await notificationDLQ.add('failed_notification', {
      originalJobId: job.id, failedReason: error.message,
      data: job.data, exhaustedAt: new Date().toISOString(),
    });
  }
});
```

<a name="blueprint-2"></a>
## Blueprint 2: Tier 3: Temporal.io — Distributed Saga with Compensations

```typescript
import { proxyActivities, ApplicationFailure } from '@temporalio/workflow';
import type * as activities from './activities';

const { chargeCustomer, provisionLicense, sendWelcomeEmail, refundCustomer, revokeLicense } =
  proxyActivities<typeof activities>({
    startToCloseTimeout: '1 minute',
    retry: {
      initialInterval: '1s', backoffCoefficient: 2, maximumAttempts: 5,
      nonRetryableErrorTypes: ['InvalidCardError', 'AccountSuspendedError'],
    },
  });

export async function subscriptionSagaWorkflow(input: {
  customerId: string; planId: string; amountCents: number;
}) {
  const compensations: Array<() => Promise<void>> = [];
  try {
    const charge = await chargeCustomer(input.customerId, input.amountCents);
    compensations.unshift(() => refundCustomer(charge.chargeId));

    const license = await provisionLicense(input.customerId, input.planId);
    compensations.unshift(() => revokeLicense(license.licenseId));

    await sendWelcomeEmail(input.customerId, license.licenseKey);
    return { status: 'COMPLETED' };
  } catch (error) {
    for (const compensate of compensations) {
      try { await compensate(); } catch (e) { console.error('Compensation failed:', e); }
    }
    throw ApplicationFailure.create({
      message: `Saga rolled back: ${(error as Error).message}`, nonRetryable: true,
    });
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/queues/invoice-batch-flow.ts
import { FlowProducer } from 'bullmq';
import Redis from 'ioredis';

const flowRedis = new Redis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });
export const invoiceFlowProducer = new FlowProducer({ connection: flowRedis });

export async function dispatchMonthlyInvoiceFlow(
  batchId: string,
  tenantIds: readonly string[]
): Promise<{ parentJobId: string | undefined; childCount: number }> {
  const flowTree = await invoiceFlowProducer.add({
    name: 'finalize-invoice-batch',
    queueName: 'invoice-batch-aggregator',
    data: { batchId, totalTenants: tenantIds.length },
    opts: {
      jobId: `batch_parent_${batchId}`,
      failParentOnFailure: true,
    },
    children: tenantIds.map((tenantId) => ({
      name: 'generate-tenant-invoice',
      queueName: 'invoice-tenant-worker',
      data: { batchId, tenantId },
      opts: {
        jobId: `invoice_${batchId}_${tenantId}`,
        attempts: 4,
        backoff: { type: 'exponential', delay: 2_000 },
      },
    })),
  });

  return {
    parentJobId: flowTree.job.id,
    childCount: tenantIds.length,
  };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/temporal/activities/export-dataset.ts
import { Context } from '@temporalio/activity';

export interface ExportCheckpoint {
  readonly lastProcessedCursor: string | null;
  readonly rowsExported: number;
}

export async function exportTenantDatasetActivity(
  tenantId: string,
  fetchPage: (cursor: string | null) => Promise<{ rows: unknown[]; nextCursor: string | null }>
): Promise<{ totalRows: number }> {
  const ctx = Context.current();
  const priorCheckpoint = ctx.info.heartbeatDetails as ExportCheckpoint | undefined;

  let cursor: string | null = priorCheckpoint?.lastProcessedCursor ?? null;
  let rowsExported = priorCheckpoint?.rowsExported ?? 0;

  while (true) {
    if (ctx.cancellationSignal.aborted) {
      throw new Error(`ACTIVITY_CANCELLED: Export for tenant ${tenantId} aborted cleanly at row ${rowsExported}.`);
    }

    const page = await fetchPage(cursor);
    rowsExported += page.rows.length;
    cursor = page.nextCursor;

    ctx.heartbeat({
      lastProcessedCursor: cursor,
      rowsExported,
    } satisfies ExportCheckpoint);

    if (!cursor) break;
  }

  return { totalRows: rowsExported };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Tier 2: Trigger.dev v3 — Serverless Durable Tasks

```typescript
import { task } from '@trigger.dev/sdk/v3';

export const generateReport = task({
  id: 'generate-enterprise-report',
  retry: { maxAttempts: 4, minTimeoutInMs: 2000, factor: 2, randomize: true },
  run: async (payload: { tenantId: string; month: string }, { ctx }) => {
    // Each step is a durable checkpoint — survives crashes
    const data = await ctx.run('fetch-telemetry', async () => {
      return await fetchTelemetryFromWarehouse(payload.tenantId, payload.month);
    });
    const pdfUrl = await ctx.run('render-pdf', async () => {
      return await generateReportPdf(data);
    });
    await ctx.run('dispatch-webhook', async () => {
      return await sendWebhookNotification(payload.tenantId, pdfUrl);
    });
    return { success: true, pdfUrl };
  },
});
```
