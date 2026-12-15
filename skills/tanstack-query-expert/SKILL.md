---
name: tanstack-query-expert
description: "TanStack Query v5, useSuspenseQuery, SSR hydration, and cache invalidation / Manajemen state server TanStack Query v5 dan hidrasi SSR."
author: "Roedy Rustam"
version: "5.2.0"

---

# TanStack Query Expert (v5 + TanStack Router/Start Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `senior-frontend` — React 19 integration, Server Actions, and Suspense boundary UX.
- `state-management-expert` — Clean separation of async server data from global client stores (Zustand/Jotai).
- `nextjs-app-router-expert` — Prefetching in React Server Components and `HydrationBoundary` hydration.
- `ui-ux-pro-max` — Optimistic mutation UX, infinite scroll indicators, and skeleton streaming states.
- `visual-ui-auditor` — Multimodal vision auditing of loading, error, and optimistic UI transitions.
- `anti-slop` — Anti-slop query implementations, eliminating fake mocks and broken retry loops.

### Description
Production-grade TanStack Query (v5) mastery for modern React (v18/19) and Next.js (App Router) applications. Covers declarative data fetching, advanced cache invalidation, optimistic UI updates, Suspense boundaries, SSR hydration, and the new **TanStack Router** + **TanStack Start** ecosystem for full-stack type-safe applications.

### Trigger Conditions
- Refactoring data fetching logic (replacing `useEffect` + `useState` patterns).
- Designing query key factories (Array-based, strictly typed).
- Writing `useMutation` hooks with immediate Optimistic Updates.
- Implementing Infinite Scrolling (`useInfiniteQuery`).
- Using React Suspense with `useSuspenseQuery`.
- Integrating TanStack Query with Next.js App Router (Server Components prefetching + Client Boundary hydration).
- Building type-safe SPAs with **TanStack Router** (typed routes, route-level loaders).
- Building full-stack apps with **TanStack Start** (server functions, RSC-like patterns).

### Core Concepts & Rules of Thumb
- **Never** use `useEffect` to fetch data if TanStack Query is available.
- **Never** sync query data into local React state (e.g., `useEffect(() => setLocalState(data), [data])`). Derive state during render instead.
- **Stale != Garbage Collected**: `staleTime` dictates when background refetch triggers. `gcTime` dictates how long inactive data stays in memory.
- **Always** use `queryOptions()` helper to co-locate query definition and reuse it across components and loaders.

### Advanced Query Patterns

#### 1. `queryOptions()` Helper — The 2026 Best Practice
Co-locate your query definition using `queryOptions()` to share it between components and route loaders:
> **Code Blueprint #2** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 2. Custom Hook & Suspense Pattern
Abstract `useQuery` into custom hooks. Use `useSuspenseQuery` for modern React architectures:
```typescript
export function useUser(userId: string) {
  return useSuspenseQuery(userQueryOptions(userId));
}
```

#### 3. Query Key Factories (Mandatory for Scale)
Use factories to prevent typos and ensure invalidation targets the correct subsets:
```typescript
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: string) => [...userKeys.lists(), { filters }] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};
```

#### 4. Optimistic Updates (v5 Best Practice)
Give users instant feedback by updating the cache before the server responds:
> **Code Blueprint #3** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. TanStack Router — Type-Safe Client-Side Routing
TanStack Router is the recommended router for SPAs in 2026 — fully type-safe routes, search params, and loaders:
```typescript
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';

const rootRoute = createRootRoute({ component: RootLayout });

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users',
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(usersQueryOptions()),
  component: UsersPage,
});
```

#### 6. TanStack Start — Full-Stack Framework
TanStack Start brings server functions and SSR to TanStack Router apps — a Vite-powered alternative to Next.js for SPAs that need SSR:
```typescript
import { createServerFn } from '@tanstack/start';

// Type-safe server function (runs on server)
const getUser = createServerFn({ method: 'GET' })
  .validator(z.object({ userId: z.string() }))
  .handler(async ({ data }) => {
    return db.user.findUnique({ where: { id: data.userId } });
  });
```

#### 7. Next.js App Router SSR Hydration
Prefetch on the server and hydrate on the client seamlessly:
```typescript
// Server Component (app/users/page.tsx)
export default async function UsersPage() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery(usersQueryOptions());
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <UsersList />
    </HydrationBoundary>
  );
}
```

#### 8. Cursor-Paginated `useInfiniteQuery` with `maxPages` Memory Cap (v5)
Bound memory consumption on infinite-scroll feeds by setting `maxPages` and forwarding TanStack Query's `signal` (`AbortSignal`) to `fetch`:

> **Code Blueprint #1** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Hard Guardrails (Declarative Invariants)
- **Zero `useEffect` Data Fetching**: Never fetch API data inside `useEffect(() => { fetch(...) }, [])` when TanStack Query is present; use `useQuery`, `useSuspenseQuery`, or `useInfiniteQuery`.
- **Never Copy Query Data Into `useState`**: Prohibit `useEffect(() => setState(data), [data])`; derive transformed views inline with `useMemo` or the `select` option inside `queryOptions()`.
- **Invariant `gcTime >= staleTime`**: Never configure `gcTime` lower than `staleTime`, which evicts cached entries before their freshness window completes.
- **Forward `signal` & Cancel Queries on Optimistic Mutations**: Pass the `queryFn` context `{ signal }` into `fetch()` for automatic request cancellation, and always `await queryClient.cancelQueries()` inside `onMutate` before writing optimistic state.

### Troubleshooting
- **Infinite Fetching Loops**: Check your `queryFn`. Unhandled exceptions trigger 3 auto-retries. Ensure stable query keys (no object literals in render).
- **`staleTime` vs `gcTime`**: If `gcTime` < `staleTime`, data is deleted from memory before it becomes stale — this defeats the cache. Always set `gcTime >= staleTime`.
- **Hydration Mismatch**: Ensure server and client produce identical initial query data — check for timezone or locale differences.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `tanstack-query-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `tanstack-query-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
