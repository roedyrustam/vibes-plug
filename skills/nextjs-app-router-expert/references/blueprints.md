# nextjs-app-router-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Async Request APIs (Mandatory in Next.js 16+)

```typescript
// app/blog/[slug]/page.tsx
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export default async function BlogPostPage({ params, searchParams }: PageProps) {
  // Await params and searchParams concurrently
  const [{ slug }, { preview }] = await Promise.all([params, searchParams]);
  const cookieStore = await cookies();
  const headerStore = await headers();

  const isPreview = preview === 'true' && cookieStore.get('preview_token')?.value === process.env.PREVIEW_SECRET;
  const post = await db.posts.findUnique({ where: { slug } });

  if (!post || (!post.published && !isPreview)) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-extrabold tracking-tight">{post.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">User-Agent: {headerStore.get('user-agent')}</p>
      <div className="mt-6 prose dark:prose-invert">{post.content}</div>
    </article>
  );
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 3. React 19 Server Actions with `useActionState` & `useOptimistic`

```tsx
// app/tasks/task-form.tsx
'use client';

import { useActionState, useOptimistic, startTransition } from 'react';
import { createTaskAction, type TaskState } from '@/app/actions/task';

interface Task {
  id: string;
  title: string;
  pending?: boolean;
}

const initialState: TaskState = { success: false, error: null };

export function TaskManager({ initialTasks }: { initialTasks: Task[] }) {
  const [state, formAction, isPending] = useActionState(createTaskAction, initialState);

  const [optimisticTasks, addOptimisticTask] = useOptimistic(
    initialTasks,
    (currentTasks, newTitle: string) => [
      ...currentTasks,
      { id: `temp-${Date.now()}`, title: newTitle, pending: true },
    ]
  );

  const handleClientSubmit = (formData: FormData) => {
    const title = formData.get('title') as string;
    if (!title?.trim()) return;

    startTransition(async () => {
      addOptimisticTask(title);
      await formAction(formData);
    });
  };

  return (
    <div className="space-y-4 max-w-md">
      <form action={handleClientSubmit} className="flex gap-2">
        <input
          name="title"
          placeholder="New task..."
          required
          className="flex-1 px-3 py-2 border rounded-md bg-background"
        />
        <button
          type="submit"
          disabled={isPending}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md disabled:opacity-50"
        >
          {isPending ? 'Adding...' : 'Add'}
        </button>
      </form>

      {state.error && <p className="text-sm font-medium text-destructive">{state.error}</p>}

      <ul className="divide-y divide-border border rounded-md">
        {optimisticTasks.map((task) => (
          <li key={task.id} className={`p-3 text-sm flex justify-between ${task.pending ? 'opacity-60' : ''}`}>
            <span>{task.title}</span>
            {task.pending && <span className="text-xs text-muted-foreground">Saving...</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 5. Partial Prerendering (PPR) & Streaming Suspense

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  return (
    <main className="p-8 space-y-6">
      {/* Static Shell: Prerendered at build time and served immediately from CDN */}
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className="text-muted-foreground text-sm">Real-time telemetry and revenue tracking</p>
      </header>

      {/* Dynamic Punch-out: Streamed dynamically from the server */}
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
        <AsyncMetricsStream />
      </Suspense>
    </main>
  );
}

async function AsyncMetricsStream() {
  const metrics = await fetchLiveMetrics();
  return (
    <div className="grid grid-cols-3 gap-4">
      {metrics.map((m) => (
        <div key={m.name} className="p-4 border rounded-xl bg-card">
          <div className="text-xs text-muted-foreground">{m.name}</div>
          <div className="text-2xl font-bold tabular-nums mt-1">{m.value}</div>
        </div>
      ))}
    </div>
  );
}

async function fetchLiveMetrics() {
  return [
    { name: 'Active Sessions', value: '4,281' },
    { name: 'Average Latency', value: '18ms' },
    { name: 'Success Rate', value: '99.98%' },
  ];
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```tsx
// src/engine/next.tsx — App Router Single-Clock Motion & Parallel Transition Provider
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { boot, leave, cleanup, enter } from './index';

export function EngineProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const booted = useRef(false);
  const transitioning = useRef(false);

  // 1. Boot engine once on initial mount
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    void boot();
  }, []);

  // 2. Re-enter whenever pathname changes after navigation
  useEffect(() => {
    if (!booted.current || !transitioning.current) return;
    transitioning.current = false;
    cleanup();
    requestAnimationFrame(() => {
      enter({ transition: true, scrollTop: true });
    });
  }, [pathname]);

  // 3. Intercept internal link clicks in capture phase: prefetch + leave() in parallel
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      const url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      e.preventDefault();
      if (transitioning.current) return;
      transitioning.current = true;

      router.prefetch(url.pathname + url.search);
      await leave();
      router.push(url.pathname + url.search);
    };

    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [router]);

  return (
    <>
      <div id="curtain" aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none scale-y-0 bg-neutral-950" />
      <canvas id="gl" aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />
      {children}
    </>
  );
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 7. Type-Safe `server-only` Data Access Layer (DAL) with React `cache()` Deduplication & `after()` Background Hook (`src/lib/dal/projects.ts`)

```typescript
import 'server-only';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { after } from 'next/server';

export interface ProjectDto {
  id: string;
  name: string;
  tenantId: string;
  updatedAt: string;
}

export interface DalDatabaseClient {
  project: {
    findFirst: (args: { where: { id: string; tenantId: string }; select: Record<string, boolean> }) => Promise<{
      id: string;
      name: string;
      tenantId: string;
      updatedAt: Date;
    } | null>;
  };
  auditLog: {
    create: (args: { data: Record<string, unknown> }) => Promise<void>;
  };
}

export interface ViewerSession {
  userId: string;
  tenantId: string;
}

/**
 * Per-request memoized DAL function (React cache deduplication)
 */
export function createProjectDal(db: DalDatabaseClient, verifySession: () => Promise<ViewerSession | null>) {
  return cache(async (projectId: string): Promise<ProjectDto> => {
    const session = await verifySession();
    if (!session?.tenantId) {
      notFound();
    }

    const project = await db.project.findFirst({
      where: { id: projectId, tenantId: session.tenantId },
      select: { id: true, name: true, tenantId: true, updatedAt: true },
    });

    if (!project) {
      notFound();
    }

    // Next.js 16+ stable after() executes non-blocking post-response telemetry
    after(async () => {
      await db.auditLog.create({
        data: {
          eventType: 'PROJECT_READ',
          tenantId: session.tenantId,
          actorId: session.userId,
          resourceId: projectId,
          timestamp: new Date(),
        },
      });
    });

    return {
      id: project.id,
      name: project.name,
      tenantId: project.tenantId,
      updatedAt: project.updatedAt.toISOString(),
    };
  });
}
```

<a name="blueprint-6"></a>
## Blueprint 6: Blueprint 6

```typescript
// next.config.ts (Next.js 16+ Standard)
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
```

<a name="blueprint-7"></a>
## Blueprint 7: Blueprint 7

```typescript
// proxy.ts (Next.js 16+ Network Boundary — replaces middleware.ts)
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get('session_token');
  if (request.nextUrl.pathname.startsWith('/dashboard') && !sessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

<a name="blueprint-8"></a>
## Blueprint 8: 2. Cache Components with `'use cache'`, `cacheLife()`, and `cacheTag()`

```typescript
// lib/cached-data.ts
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/lib/db';

export async function getProductCatalog(category: string) {
  'use cache';
  cacheLife('hours'); // Predefined profile: 'seconds', 'minutes', 'hours', 'days', 'weeks', 'max'
  cacheTag('products', `category-${category}`);

  return await db.products.findMany({
    where: { category, inStock: true },
    select: { id: true, name: true, price: true, category: true },
    orderBy: { createdAt: 'desc' },
  });
}
```
