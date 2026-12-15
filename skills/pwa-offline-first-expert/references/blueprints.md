# pwa-offline-first-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. Production Recipe: Service Worker Caching (Workbox v7 / Native SW)

```typescript
// sw.ts - Production Service Worker with Stale-While-Revalidate
/// <reference lib="webworker" />
declare const self: ServiceWorkerGlobalScope;

const CACHE_NAME = 'app-v2.11.0-cache';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/styles/global.css',
  '/icons/icon-512x512.png',
];

// 1. Install & Pre-cache critical application shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// 2. Activate & Clean stale caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// 3. Stale-While-Revalidate Strategy for Navigation & API GETs
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Ignore POST/PUT/DELETE mutations (handled by offline sync queues)
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(request);

      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse.status === 200) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(() => cachedResponse || Response.error());

      return cachedResponse || fetchPromise;
    })
  );
});

// 4. Background Sync for offline mutations
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-mutations') {
    event.waitUntil(flushOfflineMutationQueue());
  }
});

interface QueuedOfflineMutation {
  readonly idempotencyKey: string;
  readonly endpoint: string;
  readonly method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly bodyJson: string;
}

async function flushOfflineMutationQueue(): Promise<void> {
  const cache = await caches.open('offline-mutation-outbox-v1');
  const requests = await cache.keys();

  for (const req of requests) {
    const stored = await cache.match(req);
    if (!stored) continue;
    const item = (await stored.json()) as QueuedOfflineMutation;

    const response = await fetch(item.endpoint, {
      method: item.method,
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': item.idempotencyKey,
      },
      body: item.bodyJson,
    });

    if (response.ok || (response.status >= 400 && response.status < 500 && response.status !== 429)) {
      await cache.delete(req);
    }
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/lib/pwa/storage-persistence-guard.ts
export interface StorageHealthReport {
  readonly persisted: boolean;
  readonly usageBytes: number;
  readonly quotaBytes: number;
  readonly usageRatio: number;
  readonly nearQuotaLimit: boolean;
}

export async function ensurePersistentLocalStorage(
  warnThresholdRatio = 0.85
): Promise<StorageHealthReport> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return {
      persisted: false,
      usageBytes: 0,
      quotaBytes: 0,
      usageRatio: 0,
      nearQuotaLimit: false,
    };
  }

  let persisted = await navigator.storage.persisted();
  if (!persisted && typeof navigator.storage.persist === 'function') {
    persisted = await navigator.storage.persist();
  }

  const estimate = await navigator.storage.estimate();
  const usageBytes = estimate.usage ?? 0;
  const quotaBytes = estimate.quota ?? 1;
  const usageRatio = quotaBytes > 0 ? usageBytes / quotaBytes : 0;

  return {
    persisted,
    usageBytes,
    quotaBytes,
    usageRatio,
    nearQuotaLimit: usageRatio >= warnThresholdRatio,
  };
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. Production Recipe: Local-First Database Sync with RxDB (TypeScript)

```typescript
// local-db.ts - Reactive Offline-First Database with Background Replication
import { createRxDatabase, addRxPlugin } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { replicateGraphQL } from 'rxdb/plugins/replication-graphql';

export interface TaskDocType {
  id: string;
  title: string;
  isCompleted: boolean;
  updatedAt: string;
}

const taskSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    title: { type: 'string' },
    isCompleted: { type: 'boolean' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
  required: ['id', 'title', 'isCompleted', 'updatedAt'],
};

export async function initLocalDB() {
  const db = await createRxDatabase({
    name: 'app_local_db',
    storage: getRxStorageDexie(),
  });

  await db.addCollections({
    tasks: { schema: taskSchema },
  });

  // Background Replication with Server (Parameterized GraphQL Sync)
  replicateGraphQL({
    collection: db.tasks,
    url: 'https://api.myapp.com/graphql',
    pull: {
      queryBuilder: (doc) => ({
        query: `query SyncTasks($since: String!) { syncTasks(since: $since) { id title isCompleted updatedAt } }`,
        variables: { since: doc ? doc.updatedAt : '1970-01-01T00:00:00.000Z' },
      }),
      modifier: (doc) => doc,
    },
    push: {
      queryBuilder: (doc) => ({
        query: `mutation PushTask($task: TaskInput!) { pushTask(task: $task) { id } }`,
        variables: { task: doc },
      }),
      batchSize: 10,
    },
    live: true,
    retryTime: 1000 * 5, // Auto-retry on network reconnection
  });

  return db;
}
```
