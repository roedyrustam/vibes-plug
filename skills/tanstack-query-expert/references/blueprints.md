# tanstack-query-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 8. Cursor-Paginated `useInfiniteQuery` with `maxPages` Memory Cap (v5)

```typescript
// src/queries/activity-feed.ts
import { infiniteQueryOptions } from '@tanstack/react-query';

export interface ActivityPage {
  readonly items: ReadonlyArray<{ id: string; summary: string; createdAtIso: string }>;
  readonly nextCursor: string | null;
}

export const activityFeedInfiniteOptions = (tenantId: string) =>
  infiniteQueryOptions({
    queryKey: ['activity-feed', tenantId] as const,
    queryFn: async ({ pageParam, signal }): Promise<ActivityPage> => {
      const url = new URL('/api/v1/activity', window.location.origin);
      url.searchParams.set('tenantId', tenantId);
      if (pageParam) url.searchParams.set('cursor', pageParam);

      const response = await fetch(url.toString(), { signal });
      if (!response.ok) {
        throw new Error(`ACTIVITY_FETCH_FAILED: HTTP ${response.status}`);
      }
      return response.json() as Promise<ActivityPage>;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    maxPages: 10,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });
```

<a name="blueprint-2"></a>
## Blueprint 2: 1. `queryOptions()` Helper — The 2026 Best Practice

```typescript
import { queryOptions } from '@tanstack/react-query';

export const userQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ['users', userId],
    queryFn: () => fetchUser(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

// In component:
const { data } = useQuery(userQueryOptions(userId));

// In TanStack Router loader:
export const Route = createFileRoute('/users/$userId')({
  loader: ({ context: { queryClient }, params }) =>
    queryClient.ensureQueryData(userQueryOptions(params.userId)),
  component: UserPage,
});
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Optimistic Updates (v5 Best Practice)

```typescript
const mutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    await queryClient.cancelQueries({ queryKey: todoKeys.lists() });
    const previous = queryClient.getQueryData(todoKeys.lists());
    queryClient.setQueryData(todoKeys.lists(), (old) =>
      old?.map(t => t.id === newTodo.id ? newTodo : t)
    );
    return { previous };
  },
  onError: (err, _, context) => {
    queryClient.setQueryData(todoKeys.lists(), context?.previous);
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: todoKeys.lists() }),
});
```
