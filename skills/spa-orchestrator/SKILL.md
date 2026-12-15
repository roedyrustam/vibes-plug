---
name: spa-orchestrator
description: "Single-Page (SPA) & Multi-Page (MPA) client architecture, TanStack Router, multi-entry asset bundling, and Hono RPC / Arsitektur SPA & MPA, TanStack Router, bundling multi-entri, dan alur state klien."
author: "Roedy Rustam"
version: "5.2.0"

---

# Single-Page Application (SPA) Orchestrator (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `modern-web-guidance`: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- `senior-frontend`: Primary UI craftsmanship, React 19 component trees, and Vite setups.
- `design-system-architect`: Headless primitives and unified design tokens for SPA interfaces.
- `modern-css-native-expert`: Native CSS anchor positioning, View Transitions, and container queries.
- `tailwind-expert`: Tailwind CSS v4 design tokens and responsive utility classes.
- `state-management-expert`: Client-side state separation (Zustand/Jotai) from server state.
- `tanstack-query-expert`: Data caching, optimistic updates, and declarative async state.
- `ui-ux-pro-max`: Dashboard composition, data table layouts, and navigation feedback.
- `visual-ui-auditor`: Multimodal vision auditing of rendered SPA routes and dialogs.
- `anti-slop`: Anti-slop frontend architecture, eliminating broken stubs and excessive loading spinners.
- **MANDATORY**: Execute `senior-frontend` FIRST for all HTML/CSS and client-side JS tasks to ensure modern web standards.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `nextjs-app-router-expert`, `micro-frontend-architect`, `pwa-offline-first-expert`, `performance-web-vitals`

### Description
Structured orchestration guide for building modern Single-Page Applications (SPAs). Coordinates frontend architecture (TanStack Router, React 19, TanStack Query v5) with decoupled API backends (Hono RPC, tRPC). Covers state management strategy, routing patterns, API layer design, build tooling (Vite + TanStack Start), and deployment strategies.

### Trigger Conditions
- Building a highly interactive dashboard, admin panel, or data-heavy web application as a SPA.
- Choosing between SPA vs SSR vs MPA for a new project.
- Setting up client-side routing with **TanStack Router** (type-safe routes, loaders).
- Structuring state management: server state (TanStack Query) vs client state (Zustand/Jotai).
- Building a decoupled frontend that communicates with a separate backend via **Hono RPC** or tRPC.
- Deploying a SPA to Cloudflare Pages, Vercel, or a CDN.

### SPA vs SSR vs MPA — Decision Guide
> **Code Blueprint #2** (`text`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Recommended SPA Stack (2026)

| Layer | Tool | Why |
|---|---|---|
| **Build** | Vite 8+ (Rolldown) / TanStack Start | Instant HMR, ES modules, fast Rust-powered builds |
| **Routing** | TanStack Router | Fully type-safe routes, search params, loaders |
| **Server State** | TanStack Query v5 | Data fetching, caching, mutations |
| **Client State** | Zustand / Jotai | Lightweight, no boilerplate |
| **API Layer** | Hono RPC / tRPC | End-to-end type-safe, no codegen |
| **Forms** | React Hook Form + Zod | Performant, type-safe validation |
| **Styling** | Tailwind CSS v4 | Utility-first, zero-runtime |
| **Components** | shadcn/ui + Base UI | Headless, accessible, customizable |
| **Animations** | GSAP | Complex, timeline-based, scroll-driven |

### TanStack Router — File-Based Type-Safe Routing

```
src/routes/
  __root.tsx          # Root layout (providers, nav)
  index.tsx           # / — landing/home
  _auth.tsx           # Auth guard layout
  _auth/
    dashboard.tsx     # /dashboard (auth required)
    settings/
      index.tsx       # /settings
      profile.tsx     # /settings/profile
  _public.tsx         # Public layout
  _public/
    login.tsx         # /login
```

> **Code Blueprint #3** (`typescript`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

> **Code Blueprint #4** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### State Management Architecture

> **Code Blueprint #5** (`text`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

> **Code Blueprint #1** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Hono RPC — Decoupled Type-Safe API

> **Code Blueprint #6** (`typescript`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

> **Code Blueprint #7** (`typescript`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Build & Deployment

> **Code Blueprint #8** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

**Deployment target**: Cloudflare Pages or Vercel for CDN-served static SPA. Backend API deployed separately to Railway/Fly.io.


---
### Consolidated MPA & Multi-Entry Orchestration
Includes multi-page Vite/Rollup entry orchestration, minimal island hydration, and progressive asset loading — see [references/mpa-orchestrator.md](references/mpa-orchestrator.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `spa-orchestrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
