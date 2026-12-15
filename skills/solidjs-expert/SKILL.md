---
name: solidjs-expert
description: "SolidJS 2+ and SolidStart (latest) fine-grained reactivity and server rendering / SolidJS 2+ dan SolidStart (terbaru) dengan reaktivitas fine-grained."
author: "Roedy Rustam"
version: "5.2.0"

---

# SolidJS & SolidStart Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Expert guide for SolidJS 2 and SolidStart, the reactive framework with zero Virtual DOM overhead. Covers fine-grained reactivity primitives (`createSignal`, `createMemo`, `createEffect`), reactive state trees (`createStore`), avoiding reactivity destruction (proper usage of `mergeProps` and `splitProps`), SolidStart server functions (`"use server"`), streaming SSR, and micro-benchmarked UI rendering patterns.

### Trigger Conditions
- Developing high-performance, real-time web applications where Virtual DOM diffing is a bottleneck.
- Choosing SolidJS or SolidStart for low-latency dashboards, streaming financial terminals, or edge-rendered apps.
- Migrating from React to SolidJS while maintaining clean reactive state boundaries.
- Building reactive components with Tailwind CSS v4.

### Mandatory Scaffolding & Latest Version Protocol
Always initialize new SolidJS 2+ / SolidStart apps using the official `@latest` CLI:
```bash
npm init solid@latest my-solid-app
# Or install latest packages directly:
npm install solid-js@latest @solidjs/start@latest
```

### Core Architectural Rules: SolidJS vs React
1. **Components Run Exactly Once**: A SolidJS component function is a setup function, not a render function. Do NOT write side-effects directly in the function body; place them in `createEffect` or `onMount`.
2. **Never Destructure Props**: Destructuring `const { name } = props` strips reactive getters. Always use `props.name`, `mergeProps(defaultProps, props)`, or `splitProps(props, ['keys'])`.
3. **Control Flow Primitives**: Always use `<Show>`, `<For>`, `<Index>`, and `<Switch>` instead of JavaScript ternary operators or `array.map()` to maximize DOM node reuse.

### Hard Guardrails (Declarative Invariants)
1. **No Props Destructuring Invariant**: NEVER destructure props in component signatures or function bodies (`const { count } = props` is forbidden). Always access `props.count` or use `mergeProps(defaultProps, props)` / `splitProps(props, [...])` to preserve fine-grained signal proxies and avoid reactivity loss.
2. **Dedicated Control Flow Over Native Map/Ternary**: Always use Solid's optimized `<For>`, `<Index>`, `<Show>`, and `<Switch>` primitives for DOM rendering. Banned: `items.map(...)` or nested ternaries that destroy DOM reconciliation.
3. **One-Time Component Execution Safety**: Components run once at instantiation. NEVER put reactive state mutation side-effects directly in the root function body. All mutations, subscriptions, or timer setups MUST live inside `createEffect`, `onMount`, or event handlers.
4. **SolidStart Server Boundary Invariant**: Functions accessing server secrets, databases, or private environment variables must carry explicit `'use server'` directives or execute inside server-only route files (`*.server.ts`), preventing secret leakage to the client bundle.

#### Domain-Specific Non-Functional Requirements (NFRs)
- **Zero VDOM Reconciliation Overhead**: Direct DOM update latency $< 2\text{ ms}$ upon signal modification.
- **Micro-Bundle Footprint**: Client bundle size overhead $< 15\text{ KB}$ gzipped for core reactivity runtime.
- **Rendering Frame Rate**: $60\text{ fps}$ locked performance during high-frequency real-time signal streaming.

### Production SolidStart Server Action & Store Pattern

> **Code Blueprint #1** (`tsx`, 69 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### 3. Fine-Grained Reactive Signal Store with Optimistic Rollback / Store Sinyal Reaktif dengan Rollback Optimistis

```typescript
export interface OptimisticMutation<T> {
  previousState: T;
  nextState: T;
  timestamp: number;
}

export function createOptimisticSnapshot<T>(current: T, updater: (prev: T) => T): OptimisticMutation<T> {
  return {
    previousState: structuredClone(current),
    nextState: updater(structuredClone(current)),
    timestamp: Date.now()
  };
}
```

## Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- **`modern-css-native-expert`**: Native CSS anchor positioning, View Transitions, container queries, and `@starting-style`.
- **`tailwind-expert`**: Styles Solid components with Tailwind CSS v4 `@theme` design tokens.
- **`ui-ux-pro-max`**: Design intelligence, layout patterns, and fine-grained reactive component aesthetics.
- **`visual-ui-auditor`**: Multimodal vision auditing of rendered SolidJS views.
- **`anti-slop`**: Enforces complete, stub-free SolidJS components with preserved reactive getters.
- **`performance-web-vitals`**: Leverages Solid's direct DOM manipulation for near-zero INP and top-tier Lighthouse scores.
- **`state-management-expert`**: Explains fine-grained signal patterns compared to React hooks and Zustand.
- **`typescript-expert`**: Provides type-safe store and props interfaces.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `design-system-architect`, `tanstack-query-expert`, `pwa-offline-first-expert`

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `solidjs-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `solidjs-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
