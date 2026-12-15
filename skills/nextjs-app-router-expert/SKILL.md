---
name: nextjs-app-router-expert
description: "Next.js 16+ (latest) App Router: Turbopack, Cache Components, proxy.ts, RSC, Server Actions, and React Compiler / Panduan Next.js 16+ (terbaru) App Router: Turbopack, Cache Components, proxy.ts, RSC, Server Actions, dan React Compiler."
author: "Roedy Rustam"
version: "5.2.0"

---

# Next.js 16+ (Latest) App Router Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Ideation & System Design**: `brainstorming`, `zero-to-prod-orchestrator` (Phase 3 & Phase 4).
- **Frontend & Design System**: `senior-frontend`, `design-system-architect`, `tailwind-expert`, `modern-css-native-expert`.
- **State & Data Fetching**: `tanstack-query-expert`, `form-validation-expert`, `database-orm-expert`.
- **Quality & Performance**: `performance-web-vitals`, `e2e-testing-expert`, `anti-slop`, `visual-ui-auditor`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `spa-orchestrator`, `fullstack-expert`, `micro-frontend-architect`, `headless-cms-expert`, `ephemeral-generative-ui-architect`

### Description
Production-grade architectural guide for **Next.js 16+ (`next@latest`) App Router** and **React 19.2+**. Enforces modern standards: always scaffolding with `npx create-next-app@latest` (or `pnpm create next-app@latest` / `bun create next-app@latest`), Turbopack default bundler, `next.config.ts` with `cacheComponents: true` and `reactCompiler: true`, `proxy.ts` network boundary (replacing legacy `middleware.ts`), asynchronous request APIs (`await params`, `await cookies()`), stable function/component-level `'use cache'` with `cacheLife` and `cacheTag`, React Server Actions with `useActionState` and `useOptimistic`, Parallel & Intercepting Routes, and streaming layouts via `<Suspense>`.

### Trigger Conditions
- Scaffolding or architecting new Next.js applications (ALWAYS use latest stable `next@latest` / Next.js 16+ via `create-next-app@latest`) or migrating legacy `pages/` / Next.js 14–15 code.
- Handling asynchronous request parameters (`params`, `searchParams`, `cookies`, `headers`).
- Implementing atomic mutations using React 19 Server Actions without manual REST endpoints.
- Setting up granular caching with the new `'use cache'` directive and cache invalidation tags.
- Building complex modal navigation patterns with Parallel and Intercepting Routes.
- Optimizing Core Web Vitals (LCP, INP, TTFB) with Partial Prerendering and Streaming.

---

### Mandatory Scaffolding & Latest Version Protocol
When creating ANY new Next.js application, NEVER pin outdated Next.js 14/15 versions. Always initialize with the latest stable release:
```bash
# Recommended scaffolding (always installs latest Next.js 16+, React 19.2+, Tailwind CSS v4, Turbopack)
npx create-next-app@latest my-app --typescript --tailwind --eslint --app --src-dir --turbopack
# Or upgrade an existing project to latest:
npm install next@latest react@latest react-dom@latest
```

> **Code Blueprint #6** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

> **Code Blueprint #7** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Core Architectural Patterns

#### 1. Async Request APIs (Mandatory in Next.js 16+)
In Next.js 16+, dynamic APIs (`params`, `searchParams`, `cookies()`, `headers()`) are strictly asynchronous Promises to enable runtime streaming and static preloading:
> **Code Blueprint #1** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Cache Components with `'use cache'`, `cacheLife()`, and `cacheTag()`
Next.js 16+ stabilizes Cache Components (`cacheComponents: true`) with explicit, declarative function and component-level caching:
> **Code Blueprint #8** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

```typescript
// In Server Action (app/actions/products.ts)
'use server';

import { revalidateTag } from 'next/cache';
import { db } from '@/lib/db';

export async function updateProductStock(productId: string, inStock: boolean) {
  await db.products.update({ where: { id: productId }, data: { inStock } });
  revalidateTag('products'); // Purges all cached product queries instantly
  return { success: true };
}
```

#### 3. React 19 Server Actions with `useActionState` & `useOptimistic`
Atomic form mutations with automatic pending states, error validation, and zero-latency optimistic updates:
> **Code Blueprint #2** (`tsx`, 66 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Parallel & Intercepting Routes (URL-Preserving Modals)
Enable modal dialogues with dedicated shareable URLs and seamless backdrop preservation:
```
app/
 ├── @modal/
 │   ├── (.)photos/[id]/page.tsx  <-- Intercepts client navigation to /photos/[id]
 │   └── default.tsx              <-- Returns null when modal is inactive
 ├── photos/
 │   └── [id]/page.tsx            <-- Renders standalone full page on direct refresh
 ├── layout.tsx                   <-- Renders children AND @modal slot
 └── page.tsx
```

```tsx
// app/@modal/(.)photos/[id]/page.tsx
import { Modal } from '@/components/ui/modal';
import { PhotoView } from '@/components/photo-view';

export default async function PhotoModal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Modal>
      <PhotoView photoId={id} />
    </Modal>
  );
}
```

#### 5. Partial Prerendering (PPR) & Streaming Suspense
Combines instantaneous static edge delivery with dynamic personalized punch-outs:
> **Code Blueprint #3** (`tsx`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 6. Zero-Latency Curtain / FLIP Page Transition Provider (`src/engine/next.tsx`)
Next.js App Router lacks an async `before-navigate` hook by default. To run seamless Awwwards curtain/FLIP transitions where the exit animation (`leave()`) overlaps in parallel with `router.prefetch()`, mount a document-level **capture-phase click interceptor** paired with `usePathname()`:

> **Code Blueprint #4** (`tsx`, 64 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 7. Type-Safe `server-only` Data Access Layer (DAL) with React `cache()` Deduplication & `after()` Background Hook (`src/lib/dal/projects.ts`)
> **Code Blueprint #5** (`typescript`, 71 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Latest Next.js Version (`next@latest` / Next.js 16+)**:
   - Always scaffold new projects with `npx create-next-app@latest` (or `pnpm create next-app@latest` / `bun create next-app@latest`) and install `next@latest react@latest react-dom@latest`. NEVER pin outdated Next.js 14/15 versions. Use `next.config.ts` and `proxy.ts` (not `middleware.ts`).
2. **Mandatory Async Dynamic APIs in Next.js 16+**:
   - `params`, `searchParams`, `cookies()`, and `headers()` MUST be awaited as Promises. Never treat `params.id` as synchronous properties.
3. **Zero Leaked Server Secrets (`server-only`)**:
   - All database connections, direct ORM clients, encryption engines, and DAL modules MUST declare `import 'server-only';` at line 1 to block bundling into client bundles.
4. **Explicit Suspense and Error Boundaries**:
   - Dynamic route segments using asynchronous components or streaming MUST have corresponding `loading.tsx` and `error.tsx` boundary handlers.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `nextjs-app-router-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

### Executable Verification Script
Audit Next.js 16+ App Router sources for synchronous `params`/`searchParams`, legacy `middleware.ts`, exposed `NEXT_PUBLIC_*` secrets, and unsized `<img>` tags:
```bash
node skills/nextjs-app-router-expert/scripts/next16-audit.mjs src/
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `nextjs-app-router-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
