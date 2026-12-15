---
name: micro-frontend-architect
description: "Micro-frontends with Webpack & Vite Module Federation / Arsitektur micro-frontend dengan Webpack & Vite Module Federation."
author: "Roedy Rustam"
version: "5.2.0"

---

# Micro-Frontend Architect (Module Federation 2.0 & Islands Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `design-system-architect` — Shared versioned design systems, design tokens, and UI component libraries across host and remotes.
- `composable-mach-architect` — Composable enterprise frontend shell orchestration and Backend-for-Frontend (BFF) routing.
- `ui-ux-pro-max` — Seamless navigation consistency, layout coherence, and style harmonization across micro-apps.
- `visual-ui-auditor` — Multimodal vision auditing of cross-MFE visual integration and CSS encapsulation leaks.
- `anti-slop` — Anti-slop MFE architecture, strict singleton dependency contracts, and zero styling bleed.
- `senior-frontend` & `vue-frontend-expert` — React 19 and Vue 3 host/remote implementations.
- `monorepo-architect` — Managing multiple MFEs within a unified Turborepo/pnpm workspace.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `nextjs-app-router-expert`, `spa-orchestrator`

### Description
Production-grade guidance for decomposing large enterprise frontend monoliths into independently deployable **Micro-Frontends (MFE)**. Covers **Module Federation 2.0 (`@module-federation/enhanced` & Vite plugin)** with dynamic TypeScript remote types, isolated **Error & Suspense Boundaries** per remote, typed cross-MFE communication via the browser `CustomEvent` bus, and CSS Cascade Layers (`@layer`) isolation.

### Trigger Conditions
- Splitting a large frontend codebase into independent domain verticals (Host Shell + Checkout/Analytics/Admin Remotes).
- Configuring Module Federation 2.0 in Vite, Rspack, or Webpack.
- Enforcing singleton framework sharing (`react`, `react-dom`, `vue`, `pinia`, `@tanstack/react-query`).
- Preventing a crashed remote micro-app from taking down the entire host application shell.

### Hard Guardrails (Declarative Invariants)
- **Strict Singleton Sharing for Stateful Runtimes**: Always declare `singleton: true` on `react`, `react-dom`, `react-router`, `vue`, `pinia`, and `@tanstack/react-query` in Module Federation configs to prevent dual-instance hook crashes.
- **Fault-Isolated Error & Suspense Boundary per Remote**: Wrap every remote micro-frontend mount point in its own `ErrorBoundary` and `<Suspense>` fallback so a broken remote never crashes the host shell.
- **Zero Coupled Global Store Across Remotes**: Never import or mutate a host Redux/Zustand store directly from a remote MFE; communicate exclusively via URL parameters or a typed `CustomEvent` contract.
- **CSS Cascade Layer (`@layer`) Encapsulation**: Scope every remote's styles inside a dedicated `@layer mfe-<name>` or CSS Module namespace so remote stylesheets never override host shell layout tokens.
- **Dynamic Runtime Manifest Versioning**: Load remotes via `mf-manifest.json` with health-checked fallback URLs rather than hardcoding static bundle hashes.
- **Sub-App Cleanup on Unmount**: Ensure every remote unregisters `window` event listeners, WebSocket subscriptions, and timers when unmounted by the host router.

---

### Micro-Frontend Composition Matrix

| Composition Pattern | Integration Layer | Framework Agnostic | Best For |
| :--- | :--- | :---: | :--- |
| **Module Federation 2.0** | Client/SSR Runtime (`mf-manifest.json`) | ✅ | Dynamic runtime composition with shared singleton libraries |
| **Astro Server Islands** | HTML Edge / Server Assembly | ✅ | Mixing React, Vue, and Svelte islands with zero client baseline JS |
| **Multi-Zone Routing** | Reverse Proxy / Edge Path Rewrite | ✅ | Hard isolation between `/app/*`, `/docs/*`, and `/checkout/*` |
| **Web Components (Shadow DOM)** | Custom Elements (`customElements.define`) | ✅ | Strict CSS & DOM encapsulation for embedded widgets |

---

### Core Implementation Patterns

#### 1. Vite / Module Federation 2.0 Config with Strict Singletons
Always configure `singleton: true` on stateful libraries (`react`, `react-dom`, `react-router`, `@tanstack/react-query`) so two runtime copies never collide:

> **Code Blueprint #1** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. Resilient Remote Loader with Fault-Isolated Error Boundary
A remote micro-frontend deployment or CDN outage must never crash the Host Shell. Wrap every remote import in a dedicated Error Boundary + Suspense fallback:

> **Code Blueprint #2** (`tsx`, 59 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. Typed Cross-MFE Event Bus (Zero Coupled State)
Avoid sharing global Redux/Zustand stores across team boundaries. Use a typed contract over native DOM `CustomEvent`:

> **Code Blueprint #5** (`typescript`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

#### 4. Dynamic Runtime Remote Registry & Health-Checked Loader (`@module-federation/enhanced/runtime`)
Register and load remote micro-frontends dynamically at runtime based on tenant feature flags with automatic fallback if a remote CDN is unreachable:

> **Code Blueprint #3** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### 5. CSS Cascade Layer (`@layer`) Isolation Contract Between Host & Remotes
Prevent remote micro-frontend utility classes from clobbering host shell navigation or modal z-index stacking contexts by enforcing explicit `@layer` priority order:

> **Code Blueprint #6** (`css`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

#### 6. Web Component Shadow DOM Bridge for Framework-Agnostic Remotes
Mount a Vue 3 or SolidJS remote micro-app inside a React 19 Host Shell with strict Shadow DOM style encapsulation and lifecycle cleanup:

> **Code Blueprint #4** (`typescript`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### Verification Checklist
- [ ] Core framework packages (`react`, `react-dom`, `vue`) are configured with `singleton: true` in Module Federation.
- [ ] Every remote MFE mount point is wrapped in a fault-isolated `ErrorBoundary` and `<Suspense>` skeleton.
- [ ] Cross-MFE communication uses URL search params or a typed `CustomEvent` contract rather than coupled global state.
- [ ] CSS rules are scoped via CSS Modules, Tailwind prefix/layers (`@layer mfe-billing`), or Shadow DOM to prevent style bleed.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `micro-frontend-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
