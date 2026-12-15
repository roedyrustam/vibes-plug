---
name: state-management-expert
description: "Modern client state management: Zustand, Jotai, and TanStack Store / Manajemen state modern client-side: Zustand, Jotai, TanStack Store."
author: "Roedy Rustam"
version: "5.2.0"

---

# State Management Expert (Modern React Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `senior-frontend` — Component architecture and avoiding prop drilling in React 19.
- `tanstack-query-expert` — Decoupling server state from client state.
- `design-system-architect` — Global UI state for theme, modals, drawers, and toasts.
- `ui-ux-pro-max` — Ephemeral UI state management and user interaction feedback.
- `visual-ui-auditor` — Multimodal vision auditing of UI state transitions and modal triggers.
- `anti-slop` — Anti-slop state architecture, preventing over-engineered stores and redundant duplicated state.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `solidjs-expert`, `angular-expert`, `svelte-sveltekit-expert`, `vue-frontend-expert`

### Description
Expert guide for selecting and implementing the right state management solution for React and Next.js applications. Covers **Zustand 5**, **Jotai 2**, **Valtio**, **TanStack Store**, and **Redux Toolkit 2**, with clear guidance on when to use each, proper separation of server state (TanStack Query) from client state, and advanced patterns like slices, persistence, and devtools integration.

### Trigger Conditions
- Choosing a state management library for a new React/Next.js project.
- Refactoring prop drilling or complex Context API usage.
- Implementing global UI state (modals, drawers, theme, auth session).
- Managing complex form state across multiple steps.
- Implementing undo/redo, optimistic updates, or derived state.
- Migrating from Redux to a lighter alternative.

---

### State Category Separation (Critical First Step)

Before choosing a library, categorize your state:

| Category | Description | Solution |
|---|---|---|
| **Server State** | Data from APIs, databases | TanStack Query / SWR |
| **URL State** | Route params, search filters | `useSearchParams`, nuqs |
| **Form State** | Input values, validation errors | React Hook Form + Zod |
| **UI/Local State** | Modals, drawers, toggles | `useState` / `useReducer` |
| **Global Client State** | Theme, auth, shopping cart | Zustand / Jotai |
| **Cross-tab State** | Sync across browser tabs | Zustand + BroadcastChannel |

**Rule**: Do NOT store server data in client state. Let TanStack Query own all async data.

---

### Library Selection Guide

| Criteria | Zustand 5 | Jotai 2 | Valtio | Redux Toolkit |
|---|---|---|---|---|
| **Mental Model** | Single store, actions | Atomic, bottom-up | Proxy-based, mutable | Flux, reducers |
| **Bundle Size** | ~1KB | ~3KB | ~3KB | ~15KB+ |
| **DevTools** | Redux DevTools | Jotai DevTools | Redux DevTools | Built-in |
| **Async** | Manual or middleware | `atomWithQuery` | `snapshot` | `createAsyncThunk` |
| **Best For** | General global state | Atomic derived state | Simple mutable state | Large teams, strict patterns |

**Recommendation**: Use **Zustand** as the default. Use **Jotai** for fine-grained reactive atoms. Use **Redux Toolkit** only for large enterprise teams with strict conventions.

---

### Zustand 5 — Best Practices

#### Basic Store with TypeScript
> **Code Blueprint #1** (`typescript`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Slice Pattern for Large Stores
> **Code Blueprint #2** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Selective Subscriptions (Prevent Unnecessary Rerenders)
```typescript
// Only re-render when `theme` changes, not the entire store
const theme = useUiStore((s) => s.theme);
const isModalOpen = useUiStore((s) => s.activeModal === 'confirm-delete');

// Subscribe outside React (side effects, non-component code)
useUiStore.subscribe(
  (s) => s.theme,
  (theme) => document.documentElement.dataset.theme = theme,
  { fireImmediately: true }
);
```

---

### Jotai 2 — Atomic State Patterns

> **Code Blueprint #3** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### Redux Toolkit 2 — Modern Patterns

> **Code Blueprint #4** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### Integration with Next.js App Router

- **Server Components**: No client state. Fetch directly.
- **Client Components**: Use Zustand/Jotai wrapped in providers.
- **Hydration**: Initialize Zustand store from server-fetched data using `useHydrateAtoms` (Jotai) or a `HydrationBoundary` pattern.

```typescript
// providers/store-provider.tsx (App Router pattern)
'use client';
import { createStore, Provider } from 'jotai';
import { useRef } from 'react';

type Props = { children: React.ReactNode; initialUser?: User };

export function StoreProvider({ children, initialUser }: Props) {
  const store = useRef(createStore());
  if (initialUser) store.current.set(userAtom, initialUser);
  return <Provider store={store.current}>{children}</Provider>;
}
```

#### SSR-Safe Per-Request Zustand Store Context Factory (Next.js App Router)
Never mutate a module-scoped Zustand singleton during SSR in Next.js App Router (which leaks state across concurrent user requests on the Node.js server). Instantiate the store per request inside a React Context provider and select slices with `useShallow`:

> **Code Blueprint #5** (`tsx`, 56 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
- **Never Mirror Server Cache in Client Stores**: Do not copy TanStack Query or RSC payloads into Zustand/Redux (`useEffect(() => setStore(data), [data])`); keep server cache in TanStack Query and store only client UI selection/filter IDs in Zustand/Jotai.
- **Always Bind Atomic Selectors (`useStore(s => s.field)` or `useShallow`)**: Never call `useUiStore()` without a selector function, which subscribes the component to every unrelated state mutation and triggers full-tree rerenders.
- **No Module-Scope Mutable Store Singletons in SSR**: In Next.js App Router SSR paths, instantiate Zustand/Jotai stores inside a `useRef` React Context provider so concurrent requests never share state across users.
- **Explicit `partialize` on Persisted Stores**: Whenever `persist()` middleware is enabled, always specify a `partialize` allowlist so ephemeral modal flags or sensitive tokens are never written to `localStorage`.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `state-management-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `state-management-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
