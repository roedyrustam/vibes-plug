# cloudflare-workers-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Project Setup (Wrangler + Hono)

```toml
# wrangler.toml
name = "my-app"
compatibility_date = "2026-10-01"
compatibility_flags = ["nodejs_compat_v2"]

# D1 Database
[[d1_databases]]
binding = "DB"
database_name = "my-app-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

# KV Namespace
[[kv_namespaces]]
binding = "CACHE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# R2 Bucket
[[r2_buckets]]
binding = "STORAGE"
bucket_name = "my-app-assets"

# Queue Producer
[[queues.producers]]
queue = "email-queue"
binding = "EMAIL_QUEUE"

# Queue Consumer
[[queues.consumers]]
queue = "email-queue"
max_batch_size = 10
max_batch_timeout = 30

# Durable Object
[[durable_objects.bindings]]
name = "RATE_LIMITER"
class_name = "RateLimiter"

[[migrations]]
tag = "v1"
new_classes = ["RateLimiter"]

# Hyperdrive (PostgreSQL connection pooling)
[[hyperdrive]]
binding = "HYPERDRIVE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Workers AI
[ai]
binding = "AI"
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. Hono Application on Workers

```typescript
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { bearerAuth } from 'hono/bearer-auth';

type Bindings = {
  DB: D1Database;
  CACHE: KVNamespace;
  STORAGE: R2Bucket;
  EMAIL_QUEUE: Queue;
  AI: Ai;
  HYPERDRIVE: Hyperdrive;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

// D1 SQLite query
app.get('/api/products', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, name, price FROM products WHERE active = 1 ORDER BY created_at DESC LIMIT 50'
  ).all();
  return c.json(results);
});

// KV cache-aside pattern
app.get('/api/config/:key', async (c) => {
  const key = c.req.param('key');
  const cached = await c.env.CACHE.get(key, 'json');
  if (cached) return c.json(cached);

  const { results } = await c.env.DB.prepare(
    'SELECT value FROM config WHERE key = ?'
  ).bind(key).all();

  if (results.length > 0) {
    await c.env.CACHE.put(key, JSON.stringify(results[0]), { expirationTtl: 3600 });
    return c.json(results[0]);
  }
  return c.notFound();
});

// R2 file upload
app.post('/api/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  const key = `uploads/${Date.now()}-${file.name}`;

  await c.env.STORAGE.put(key, file.stream(), {
    httpMetadata: { contentType: file.type },
  });

  return c.json({ key, url: `/files/${key}` });
});

// Queue producer — send async job
app.post('/api/send-email', async (c) => {
  const body = await c.req.json();
  await c.env.EMAIL_QUEUE.send({
    to: body.email,
    subject: body.subject,
    template: body.template,
  });
  return c.json({ status: 'queued' });
});

// Workers AI — text generation
app.post('/api/ai/generate', async (c) => {
  const { prompt } = await c.req.json();
  const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
    messages: [{ role: 'user', content: prompt }],
  });
  return c.json(response);
});

interface EmailJob {
  to: string;
  subject: string;
  template: string;
}

async function sendEmail(to: string, subject: string, template: string): Promise<void> {
  console.info(`[EmailWorker] Dispatched template=${template} to=${to} subject=${subject}`);
}

// Unified Hono HTTP fetch + Cloudflare Queue consumer export
export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<EmailJob>, env: Bindings, ctx: ExecutionContext): Promise<void> {
    for (const message of batch.messages) {
      try {
        const { to, subject, template } = message.body;
        await sendEmail(to, subject, template);
        message.ack();
      } catch (err) {
        console.error('[QueueConsumerError]', err);
        message.retry({ delaySeconds: 30 });
      }
    }
  },
};
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Durable Objects (Stateful Edge)

```typescript
export class RateLimiter implements DurableObject {
  private requests: number[] = [];
  private readonly limit = 100;
  private readonly windowMs = 60_000;

  constructor(private state: DurableObjectState, private env: Bindings) {}

  async fetch(request: Request): Promise<Response> {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);

    if (this.requests.length >= this.limit) {
      return new Response('Rate limit exceeded', { status: 429 });
    }

    this.requests.push(now);
    await this.state.storage.put('requests', this.requests);

    return new Response('OK', {
      headers: {
        'X-RateLimit-Remaining': String(this.limit - this.requests.length),
        'X-RateLimit-Limit': String(this.limit),
      },
    });
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
import { DurableObject } from 'cloudflare:workers';

export class TenantQuotaCoordinator extends DurableObject {
  constructor(ctx: DurableObjectState, env: Record<string, unknown>) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS quota_ledger (
          bucket_key TEXT PRIMARY KEY,
          consumed INTEGER NOT NULL DEFAULT 0,
          updated_at INTEGER NOT NULL
        )
      `);
    });
  }

  async consumeTokens(bucketKey: string, delta: number, maxQuota: number): Promise<{ allowed: boolean; remaining: number }> {
    const now = Date.now();
    const rows = this.ctx.storage.sql
      .exec<{ consumed: number }>('SELECT consumed FROM quota_ledger WHERE bucket_key = ?', bucketKey)
      .toArray();

    const current = rows[0]?.consumed ?? 0;
    if (current + delta > maxQuota) {
      return { allowed: false, remaining: Math.max(0, maxQuota - current) };
    }

    const nextConsumed = current + delta;
    this.ctx.storage.sql.exec(
      `INSERT INTO quota_ledger (bucket_key, consumed, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(bucket_key) DO UPDATE SET consumed = excluded.consumed, updated_at = excluded.updated_at`,
      bucketKey,
      nextConsumed,
      now
    );

    return { allowed: true, remaining: maxQuota - nextConsumed };
  }
}
```
