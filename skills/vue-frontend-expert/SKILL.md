---
name: vue-frontend-expert
description: "Vue 3.5+ Composition API, Nuxt 4+ (latest), Pinia, and reactive architecture / Pengembangan Vue 3.5+ Composition API, Nuxt 4+ (terbaru), Pinia, dan arsitektur SPA/SSR."
author: "Roedy Rustam"
version: "5.2.0"

---

# Vue Frontend Expert (Vue 3.5+ / Nuxt 4+ Latest)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `modern-web-guidance` — HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- `design-system-architect` — Building headless UI components using Radix Vue or VueUse components.
- `modern-css-native-expert` — Native CSS anchor positioning, View Transitions, container queries, and `@starting-style`.
- `tailwind-expert` — Styling Vue/Nuxt components with Tailwind CSS v4.
- `ui-ux-pro-max` — Design intelligence, layout hierarchies, and Vue component tokens.
- `visual-ui-auditor` — Multimodal vision auditing of rendered Vue/Nuxt views.
- `anti-slop` — Anti-slop component craft, zero placeholder stubs, complete reactivity implementations.
- `performance-web-vitals` — Optimizing Nuxt 4+ SSR metrics (LCP, INP, CLS).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `state-management-expert`, `tanstack-query-expert`, `pwa-offline-first-expert`

### Description
Production-grade guidance for building highly reactive and scalable frontend applications using **Vue 3 (Composition API)** and **Nuxt 4+**. Covers the latest ecosystem tools including **Pinia** for state management, **VueUse** for composables, and **Tailwind CSS v4** integration.

### Trigger Conditions
Activate this skill when the user is:
- Scaffolding a new Vue 3 or Nuxt 4+ project.
- Writing or refactoring Vue components using `<script setup>` and Composition API.
- Managing global state with Pinia.
- Handling client-side routing with Vue Router or Nuxt's file-based routing.
- Implementing SSR (Server-Side Rendering) or SSG (Static Site Generation) using Nuxt 4+.

---

### Mandatory Scaffolding & Latest Version Protocol
Always initialize new Vue / Nuxt apps using the latest stable release (Nuxt 3 is EOL — always use Nuxt 4+ with the `app/` directory structure):
```bash
# Nuxt 4+ (latest)
npx nuxi@latest init my-nuxt-app
# Vue 3.5+ + Vite 8+ (latest)
npm create vue@latest my-vue-app
```

### Core Concepts

#### 1. Vue 3.5+ Composition API & `<script setup>`
Use the `<script setup>` syntax by default. It provides better type inference, less boilerplate, and superior performance compared to the Options API.

> **Code Blueprint #5** (`vue`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 2. Global State Management (Pinia)
Pinia is the official state management library for Vue. Avoid Vuex in modern applications.

```typescript
// stores/counter.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const doubleCount = computed(() => count.value * 2)
  function increment() {
    count.value++
  }

  return { count, doubleCount, increment }
})
```

#### 3. Nuxt 4+ Architecture
For SSR, SEO optimization, and file-based routing, use Nuxt 4+.
- Data fetching: Use `useAsyncData` or `useFetch` to prevent hydration mismatches.
- Server API: Utilize the `server/api/` directory for Nitro API routes.

#### 4. The VueUse Collection
Always leverage [VueUse](https://vueuse.org/) for common composables (e.g., `useWindowSize`, `onClickOutside`, `useStorage`) instead of writing custom composables from scratch.

---

### Production Blueprints (Vue 3.5+ & Nuxt 4+.15+)

#### Blueprint 1: Vue 3.5+ Typed Component with Reactive Props Destructure & `defineModel<T>()` (`AdaptiveMetricCard.vue`)
> **Code Blueprint #1** (`vue`, 52 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Blueprint 2: Nuxt 4+ SSR Hydration-Safe `useAsyncData` & Nitro Server Route
> **Code Blueprint #2** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

> **Code Blueprint #3** (`vue`, 70 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Blueprint 3: Vue 3.5+ Composable with `onWatcherCleanup()` Resource Teardown
> **Code Blueprint #4** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
1. **Zero Direct Props Mutation**:
   - Props in Vue 3 `<script setup>` are strictly read-only. Never assign to props (`props.foo = bar`). Use `defineModel()` or emit events via `defineEmits()`.
2. **Deterministic SSR Hydration Keying in Nuxt 4+**:
   - Every `useAsyncData` invocation MUST provide a deterministic, unique cache key string as its first argument to prevent hydration mismatch errors between server and client.
3. **Mandatory Tabular Numerals on Numerical Indicators**:
   - All counters, timestamps, latency metrics, and prices in Vue templates MUST declare `tabular-nums`.

### Best Practices
1. **Ref vs Reactive:** Prefer `ref` for primitive values and `reactive` for deeply nested objects. When in doubt, default to `ref`.
2. **Define Macros:** Use `defineProps` and `defineEmits` in `<script setup>` for typed props and events.
3. **Avoid Watchers when possible:** Rely on `computed` properties instead of `watch` to derive state. Use `watch` only for side-effects (e.g., API calls, DOM manipulation).
4. **V-Model:** Use the updated `v-model` binding in Vue 3.4+ with `defineModel()` for cleaner two-way data binding between components.

---

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `vue-frontend-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `vue-frontend-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
