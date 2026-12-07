---
name: senior-frontend
description: "Senior frontend: React 19, Next.js 16+ (latest), TypeScript, and Tailwind v4 / Frontend tingkat lanjut: React 19, Next.js 16+ (latest), dan Tailwind v4."
author: "Roedy Rustam"
version: "4.8.0"

---

# Senior Frontend Specialist (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Production-grade frontend development patterns, performance optimization, and modern ecosystem integrations for React 19 / Next.js 16+ (latest) applications with Tailwind CSS v4 and TypeScript. Covers React 19 Compiler, Partial Prerendering (PPR), View Transitions API, and SPA/MPA hybrid strategies with automated self-healing testing loops.

### Orchestration & Integration
- `modern-web-guidance`: For HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- `design-system-architect`: For building robust UI components (Radix, Base UI, shadcn) and design tokens.
- `modern-css-native-expert`: For native CSS anchor positioning, View Transitions, container queries, and `@starting-style`.
- `tailwind-expert`: For styling and custom @theme configurations.
- `ui-ux-pro-max`: For UI/UX design intelligence, color harmonies, and 11-stack layout patterns.
- `visual-ui-auditor`: For multimodal vision inspection of rendered interfaces and layout fidelity.
- `svg-animation-motion-expert`: For advanced animations, GSAP timelines, and motion physics.
- `nextjs-app-router-expert`: For RSC, caching, and Next.js routing patterns.
- `state-management-expert`: For client-side state (Zustand, Jotai).
- `tanstack-query-expert`: For advanced data fetching and server state caching.
- `spa-orchestrator`: For Single-Page Application architectures.
- `mpa-orchestrator`: For Multi-Page Application architectures.
- `angular-expert` & `solidjs-expert`: For cross-framework enterprise Signals and fine-grained reactivity architectures.
- `autonomous-tdd-debugger`: For automated unit/component test execution and stack-trace self-healing.
- `anti-slop`: For enforcing complete, stub-free component implementations and zero syntax narration comments.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `vue-frontend-expert`, `svelte-sveltekit-expert`, `astro-framework-expert`, `htmx-hypermedia-expert`, `micro-frontend-architect`, `fullstack-expert`, `rich-text-editor-expert`, `ephemeral-generative-ui-architect`

### Trigger Conditions
- Scaffold a new React or Next.js 16+ (latest) project with TypeScript and Tailwind CSS v4.
- Generate new components, custom hooks, or Server Actions.
- Analyze and optimize bundle sizes and Core Web Vitals.
- Implement advanced React 19 patterns (`useActionState`, `useOptimistic`, `use()`).
- Build SPAs — coordinate with `spa-orchestrator`.
- Ensure accessibility compliance (WCAG 2.2) and testing.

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
- **MPA (`mpa-orchestrator`)**: Use **Alpine.js** or **HTMX** for micro-interactions. Apply Progressive Enhancement.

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
```css
@import "tailwindcss";

@theme {
  --color-canvas: #080a0f;              /* Deep Cosmic Obsidian */
  --color-surface-l1: #11141e;          /* Layer 1 Surface */
  --color-surface-l2: #181b29;          /* Layer 2 Elevated Surface */
  --color-border-hairline: #272b3c;     /* Crisp 1px Boundary */
  --color-text-primary: #f5f4fa;        /* Crisp Off-White */
  --color-text-secondary: #979aaf;      /* Muted Slate-Violet */
  --color-accent-brand: #b7a0ff;        /* Electric Lavender */
  --color-accent-evidence: #7ce4b0;     /* Emerald Jade (Signals & Verified) */
  --color-focus-glow: #76508d;          /* Deep Violet Glow */
  --font-sans: "Inter", "Noto Sans SC", system-ui, sans-serif;
}
```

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

### Hard Guardrails (Declarative Invariants)
1. **Mandatory 5-State Interactive Styling & Focus Accessibility**:
   - Every interactive element (`<button>`, `<a>`, `<input>`) MUST declare 5 explicit visual states: `default`, `hover`, `focus-visible` (with high-contrast `ring-2 ring-offset-2`), `active`, and `disabled`.
   - Never suppress keyboard outline with bare `outline-none` unless accompanied by an explicit `focus-visible:ring-2` replacement.
2. **Tabular Numerals on Numerical Displays (`tabular-nums`)**:
   - All financial amounts, metric counters, timestamps, latency gauges, and live statistics MUST declare `tabular-nums` (or CSS `font-variant-numeric: tabular-nums`) to prevent layout shifts during reactive state updates.
3. **Zero Synchronous Layout Thrashing & Unbounded Hydration**:
   - Avoid reading layout geometry (`offsetHeight`, `getBoundingClientRect`) immediately followed by direct DOM style mutations inside synchronous React render paths; use `useLayoutEffect` only when measuring for initial paint or defer to CSS transforms.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `senior-frontend` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `multimodal-spatial-video-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec senior-frontend <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | LCP < 1.8s, INP < 100ms, CLS < 0.05, 1px crisp borders, 3-tier radius (6px/8px/12px), `tabular-nums`, 5-state interactive contract; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `senior-frontend` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
