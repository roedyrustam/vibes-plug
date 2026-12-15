---
name: svelte-sveltekit-expert
description: "Svelte 5 Runes and SvelteKit 3+ (latest) server-first application architecture / Arsitektur aplikasi Svelte 5 Runes dan SvelteKit 3+ (terbaru) server-first."
author: "Roedy Rustam"
version: "5.2.0"

---

# Svelte 5 & SvelteKit 3+ (Latest) Expert (Runes Standard 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream System Design**: `brainstorming`, `zero-to-prod-orchestrator` (Phase 3 & Phase 4).
- **Styling & Web Standards**: `modern-web-guidance`, `tailwind-expert`, `modern-css-native-expert`, `design-system-architect`.
- **Quality & Performance**: `performance-web-vitals`, `e2e-testing-expert`, `anti-slop`, `visual-ui-auditor`.
- **Backend & APIs**: `js-backend-expert`, `database-orm-expert`, `typescript-expert`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `state-management-expert`, `tanstack-query-expert`, `pwa-offline-first-expert`

### Description
Production-grade guide for building high-performance web applications using **Svelte 5** and **SvelteKit 3+**. Covers the complete Runes reactivity paradigm (`$state`, `$derived`, `$derived.by`, `$effect`, `$props`, `$bindable`), snippet composition replacing legacy slots, progressive enhancement form actions (`use:enhance`), streaming server promises in `+page.server.ts`, and shallow routing (`pushState`) for modal overlays.

### Trigger Conditions
- Scaffolding new applications with Svelte 5 and SvelteKit 3+.
- Refactoring legacy Svelte 3/4 reactive declarations (`let x = 0; $: doubled = x * 2;`) to Svelte 5 Runes.
- Composing modular UI components using Svelte 5 Snippets instead of legacy `<slot>`.
- Implementing form submissions with atomic server actions and zero-JS progressive enhancement.
- Streaming large asynchronous datasets to the client without blocking the initial SSR HTML payload.

---

### Mandatory Scaffolding & Latest Version Protocol
Always scaffold new Svelte 5 / SvelteKit 3+ projects using the official `sv` CLI (always installs latest Svelte 5 + SvelteKit 3+ + Vite 8+):
```bash
npx sv create my-svelte-app
# Upgrade existing project to latest:
npm install svelte@latest @sveltejs/kit@latest
```

### Scope Boundary & SvelteKit-Native Primitives
- **Use this skill** exclusively for Svelte 5 compiler runes (`.svelte.ts` universal reactivity modules, `$state`, `$state.raw`, `$state.snapshot`, `$derived`, `$effect`, `$props`, `$bindable`, `$host`), `{#snippet}` / `{@render}` composition, SvelteKit file-based routing (`+page.svelte`, `+page.server.ts`, `+layout.server.ts`, `+server.ts`, `+error.svelte`), `hooks.server.ts` `sequence()`/`handleFetch`/`handleError`, `use:enhance` progressive form actions, `$app/state`, `$env/static/private`, `$env/dynamic/private`, and SvelteKit adapters (`adapter-auto`, `adapter-node`, `adapter-cloudflare`, `adapter-vercel`).
- **Delegate to `nextjs-app-router-expert`** for React Server Components / Next.js App Router, and **`vue-frontend-expert`** for Vue 3.5 / Nuxt 4 / Pinia.
- **Compiler Hygiene**: Prefer `.svelte.ts` class stores with private `$state` fields over legacy `svelte/store` `writable`/`readable`, avoid mutating `$derived` unexpectedly, and type `locals` strictly via `App.Locals` in `src/app.d.ts`.

### Core Architectural Patterns

#### 1. Complete Svelte 5 Runes Reference

| Rune | Purpose | Svelte 4 Legacy Syntax |
|---|---|---|
| `$state(val)` | Deeply reactive state proxy | `let val = ...` |
| `$state.raw(val)` | Shallow reactive state (ideal for immutable/large payloads) | N/A |
| `$derived(expr)` | Cached reactive derivation | `$: val = expr` |
| `$derived.by(() => {})` | Complex multi-line derived computation | `$: { ... }` |
| `$effect(() => {})` | Post-DOM mount & update side-effect with cleanup | `onMount`, `afterUpdate`, `$: { ... }` |
| `$effect.pre(() => {})` | Pre-DOM update effect (e.g. scroll position capture) | `beforeUpdate` |
| `$props()` | Type-safe destructured component props | `export let prop` |
| `$bindable()` | Explicit two-way prop binding allowance | Direct two-way binding |
| `$inspect(val)` | Automatic dev-mode deep state inspector | `console.log(val)` in `$:` |

#### 2. Component Composition with Svelte 5 Snippets (No Slots)
In Svelte 5, `<slot>` is deprecated. Components accept Snippets as typed functions:
> **Code Blueprint #1** (`svelte`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

> **Code Blueprint #2** (`svelte`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Two-Way Binding with `$bindable()`
> **Code Blueprint #6** (`svelte`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### 4. SvelteKit 3+ Server Actions with Progressive Enhancement
Atomic server mutation with optimistic state and zero-JS fallback:
> **Code Blueprint #3** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

> **Code Blueprint #4** (`svelte`, 79 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### Pattern 5: Universal Reactive State Class (`.svelte.ts`) with Svelte 5 Runes
> **Code Blueprint #5** (`typescript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
1. **Zero `$effect` for Deriving or Synchronizing Prop State**:
   - Never use `$effect` to copy `$props` into `$state`. Derive computed views using `$derived` or track pending mutations in an isolated state array.
2. **Strict Svelte 5 Runes Compliance**:
   - Modern components MUST use `$state`, `$derived`, `$props`, and `$bindable`. Ban legacy Svelte 4 `export let`, `let x = 0`, and `$: double = x * 2` reactive declarations.
3. **Mandatory Tabular Numerals on Metrics**:
   - All numerical cards, uptime stats, and metrics MUST declare `tabular-nums` for stable visual layout.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `svelte-sveltekit-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `svelte-sveltekit-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
