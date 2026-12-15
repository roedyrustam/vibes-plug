# senior-frontend — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Technical Guidelines & Best Practices

#### 1. Next.js 16+ (latest): Server vs Client Components
Use **Server Components** by default for performance and SEO. Use `'use client'` strictly for:
- State (`useState`, `useEffect`), event handlers (`onClick`), browser APIs.
- Interactive UI needing client hydration.

*Next.js 16+ (latest) Requirements:*
- Always scaffold new Next.js apps with `npx create-next-app@latest` (`next@latest`, `react@latest`, `react-dom@latest`) — never pin Next.js 14/15.
- Use Turbopack (default), `next.config.ts` (`cacheComponents: true`, `reactCompiler: true`), and `proxy.ts` (replacing `middleware.ts`).
- Await `Promise`-based `params` and `searchParams` before accessing properties.
- Use **Partial Prerendering (PPR)** natively. Wrap dynamic sections in `<Suspense>`.

#### 2. React 19 Compiler & Hooks
Do not use `useMemo`, `useCallback`, or `React.memo` unless explicitly required; rely on the React 19 compiler.

**Mandatory Hooks:**
- **`useActionState`**: Manage form state, pending indicators, and action results with Server Actions.
- **`useOptimistic`**: Update UI instantly before server confirmation.
- **`useFormStatus`**: Read form submission state in child components.
- **`use(promise)`**: Unwrap promises or context inside render with Suspense.

#### 3. View Transitions API
Implement native View Transitions API for smooth page transitions. Use Next.js 16+ (latest) `<Link viewTransition>` natively.

#### 4. Tailwind CSS v4
Use CSS-first configuration. Define custom tokens with `@theme` and register plugins with `@plugin` in the main CSS file. Never create `tailwind.config.js`.

#### 5. Accessibility (WCAG 2.2) & Self-Healing Testing
- Enforce semantic HTML (`<button>`, `<nav>`, `<main>`, `<article>`).
- Enforce full keyboard navigability and valid `aria-*` labels.
- Run typecheck (`tsc --noEmit`) to verify zero compiler diagnostics.
- Write unit tests using **Vitest** and **React Testing Library**.
- When tests fail, activate `autonomous-tdd-debugger` to self-heal until 100% passing.

#### 6. Architecture Integration
- **SPA (`spa-orchestrator`)**: Use **TanStack Router** for type-safe client routing and **TanStack Query v5** for server state. Never use bare `useEffect` for data fetching.
- **MPA (`spa-orchestrator`)**: Use **Alpine.js** or **HTMX** for micro-interactions. Apply Progressive Enhancement.

#### 7. Animations & Motion
For web animations, scroll-driven timelines, GSAP choreographies, and Framer Motion spring physics, delegate directly to `svg-animation-motion-expert`.


#### 8. Material Design 3 (M3) Web Integration (https://m3.material.io/)
In modern React 19 / Next.js 16+ (latest) apps, incorporate Google's official Material Web Components (`@material/web`) or token-mapped headless primitives:
- **Material Web Components**: Use Lit-based web components (`@material/web/button/filled-button.js`, `@material/web/textfield/outlined-text-field.js`) with React 19 native custom element support.
- **Dynamic CSS Variable Theming**: Map tokens dynamically at the root.

#### 9. Sovereign Visual Hierarchy & Scanability Engineering
Every React 19 / Next.js 16+ (latest) view must demonstrate Linear/Apple-caliber visual hierarchy:
- **Typographic Cadence**: Eyebrows (`text-[11px] font-semibold tracking-wider uppercase text-neutral-500`) -> Hero Titles (`text-3xl md:text-5xl font-bold tracking-tight text-neutral-900 leading-[1.1]`) -> Section Headings (`text-xl md:text-2xl font-semibold tracking-tight`) -> Body (`text-sm md:text-base text-neutral-600 leading-relaxed`).
- **Tabular Figures**: Always wrap metrics, currency, and counters in `tabular-nums`.
- **Single Focal CTA**: Exactly one high-contrast primary button per screen view; secondary actions use subtle/outline treatments.
- **Gestalt Proximity**: Related controls sit within `gap-1.5` (6px); distinct groups sit at `space-y-4` (16px); section boundaries use generous whitespace (`py-16 md:py-24`).
- **Crisp 1px Surface Layering**: Pair `border border-neutral-200/80 dark:border-neutral-800` with subtle directional `shadow-xs` instead of blurry 30px drop-shadows.

> **Code Blueprint #1** (`tsx`, 68 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 10. Non-Generic Website Navigation: Floating Island Capsule Header & Mega Menu Flyouts
Modern production websites must avoid generic edge-to-edge glued navbar templates. Implement the **Floating Island Capsule Header** with rich **Flyout Card Mega Menus**:

> **Code Blueprint #2** (`tsx`, 147 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### React 19 Optimistic Mutation & Server Action Form Hook (TypeScript)
> **Code Blueprint #3** (`tsx`, 54 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### React 19 `use()` Promise Streaming & View Transition Switcher (TSX)
> **Code Blueprint #4** (`tsx`, 56 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### Sovereign Enterprise Data Table with Tabular Numerals & Keyboard Navigation (TSX)
> **Code Blueprint #5** (`tsx`, 55 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).


#### 11. NiubiGEO Mode: Cosmic Evidence & Interactive Utility Web Architecture (Anti-Monotony Blueprint)
Whenever building AI SaaS, developer tools, diagnostic platforms, or conversion landing pages where standard templates feel repetitive and monotonous, deploy the **NiubiGEO Cosmic Evidence Architecture**:

##### 1. Tailwind v4 Theme Tokens (`theme.css`)
> **Code Blueprint #11** (`css`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-11).

##### 2. Reusable Component: Conversion Hero with Embedded Interactive Setup
> **Code Blueprint #6** (`tsx`, 116 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

##### 3. Reusable Component: Actionable Evidence Bento Grid
> **Code Blueprint #7** (`tsx`, 108 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).


#### 12. Dribbble-Grade Hero Section Blueprints: React 19 + Tailwind CSS v4 (Anti-Monotony Recipes)
Deploy these 3 canonical Dribbble Hero Section recipes when building web apps to eliminate hero section monotony:

##### Blueprint A: Split-Screen 50/50 with 3D Perspective Tilt & Floating Live Chips (`SplitScreenPerspectiveHero.tsx`)
> **Code Blueprint #8** (`tsx`, 157 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

##### Blueprint B: Above-the-Fold Modular Bento Grid Hero (`ModularBentoHero.tsx`)
> **Code Blueprint #9** (`tsx`, 81 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-9).

##### Blueprint C: Centered Kinetic Typography with Overlapping Fold Peek (`OverlappingFoldPeekHero.tsx`)
> **Code Blueprint #10** (`tsx`, 61 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-10).

