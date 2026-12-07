---
name: mpa-orchestrator
description: "Multi-Page Application (MPA) architecture and asset orchestration / Arsitektur Multi-Page Application (MPA) dan orkestrasi aset."
author: "Roedy Rustam"
version: "4.8.0"

---

# Multi-Page Application (MPA) Orchestrator (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

#### 3. Speculation Rules API Prerender Manifest Generator / Generator Manifest Prerender Speculation Rules

```typescript
export interface SpeculationRuleConfig {
  prerenderPaths: string[];
  prefetchPaths: string[];
  eagerness: 'immediate' | 'eager' | 'moderate' | 'conservative';
}

export function buildSpeculationRulesJson(config: SpeculationRuleConfig): string {
  return JSON.stringify({
    prerender: [{ source: 'list', urls: config.prerenderPaths, eagerness: config.eagerness }],
    prefetch: [{ source: 'list', urls: config.prefetchPaths, eagerness: config.eagerness }]
  }, null, 2);
}
```

## Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `modern-web-guidance`: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- `htmx-hypermedia-expert`: Hypermedia-Driven Applications (HDA) and HTML-over-the-wire swaps.
- `astro-framework-expert`: Islands Architecture and zero-JS-by-default static rendering.
- `design-system-architect`: Server-rendered HTML templates and consistent component tokens.
- `tailwind-expert`: Tailwind CSS v4 styling across server templates.
- `ui-ux-pro-max`: Multi-page layout hierarchy, editorial typography, and breadcrumb navigation.
- `visual-ui-auditor`: Multimodal vision auditing of server-rendered pages and standard boilerplate pages.
- `anti-slop`: Anti-slop MPA layouts, zero incomplete placeholder views, and strict adherence to mandatory standard pages.
- `seo`: Comprehensive technical and on-page SEO optimization.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `nextjs-app-router-expert`, `spa-orchestrator`, `modern-css-native-expert`

### Description
A structured approach for building and orchestrating Multi-Page Application (MPA) architectures within a single repository. Acts as an orchestrator connecting MPA principles with specialized skills (like `mvc-expert`, `saas-multi-tenant`, `senior-frontend`) to deliver cohesive, server-rendered applications. In 2026, MPAs are increasingly built with **Astro 7+** for content-heavy sites or **traditional server frameworks** (Laravel, Django, Go) augmented with **HTMX 2** or **Alpine.js** for interactivity.

### Core MPA Principles in a Single Repository
1. **Centralized Architecture**: Frontend views, backend logic, and routing in a unified codebase — simplifies deployment and reduces cognitive load.
2. **Server-Side Routing & Rendering**: A Front Controller intercepts requests, fetches data, and renders complete HTML per route. Options in 2026:
   - **Astro 7+**: Best for content-heavy sites — renders to static HTML by default, hydrates islands on demand.
   - **Next.js 16 (Pages Router)**: Traditional MPA feel with React components.
   - **Backend-driven**: Laravel/Django/Gin templates rendered server-side.
3. **Islands Architecture (Astro 7+)**:
   - Render 100% static HTML for non-interactive content.
   - Use `client:load`, `client:idle`, or `client:visible` directives to hydrate interactive islands only when needed.
   - Supports React, Vue, Svelte, Solid, or vanilla JS islands side by side.
4. **HTMX 2 — HTML-First Interactivity**:
   - Enhance any server-rendered page with partial HTML swaps without writing JavaScript.
   - Works with any backend — Django, Laravel, Go, Node.js.
   - `hx-get`, `hx-post`, `hx-target`, `hx-swap` for declarative AJAX.
5. **Shared UI Ecosystem**:
   - Maintain a `layouts/` directory for base HTML structures.
   - Maintain a `components/` directory for reusable UI elements.
6. **Asset Management**: Centralize static assets in `public/`. Implement cache-busting for production.
7. **Session-based State**: Use secure HTTP-only cookies and server sessions for auth, tenant context, and flash messages.

### Bundler & Multi-Entry Configuration
In a modern frontend context (especially for MPAs), define multiple entry points in the bundler configuration. This generates separate, optimized JavaScript and CSS bundles for the public site versus the complex admin dashboard, drastically reducing overall payload sizes for general users.

**Implementation Checklist:**
- [ ] Create separate HTML entry points in the root/public directory (e.g., `index.html`, `admin.html`).
- [ ] Configure the frontend bundler (Vite/Webpack) to output multiple bundles.
- [ ] Set up server-side routing (Nginx or Node.js) to serve the correct entry HTML based on the URL path.
- [ ] Ensure shared components and utilities are properly tree-shaken and split into common chunks.

**Example: Vite Config for Multiple Entries**
```javascript
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
        app: resolve(__dirname, 'app.html')
      }
    }
  }
});
```

### Framework Selection Guide

| Need | Recommended Stack |
|---|---|
| Content site / Blog / Docs | **Astro 7+** + MDX + Tailwind v4 |
| Full server-rendered app (PHP) | **Laravel 11** + Livewire 3 / Alpine.js |
| Full server-rendered app (Python) | **Django 5** + HTMX 2 + Alpine.js |
| Full server-rendered app (Go) | **Templ** + HTMX 2 + Tailwind v4 |
| React MPA with SSR | **Next.js 16** Pages Router or App Router |

### Orchestration Guidelines
- **With `htmx-hypermedia-expert`**: MUST execute FIRST before any HTML/CSS task to ensure modern frontend standards.
- **With `mvc-expert`**: Enforce MVC pattern — Controllers handle logic, Views handle rendering.
- **With `saas-multi-tenant`**: Integrate tenant identification in core routing middleware — every page load initializes `tenant_id` context securely.
- **With `senior-frontend` / `ui-ux-pro-max`**: Enhance with Alpine.js for reactive UI or HTMX 2 for HTML-driven partial updates — no heavy client-side bundles.
- **With `seo`**: Maximize MPA's inherent SEO advantages — every page returns fully populated HTML, correct meta tags, and Schema.org JSON-LD on initial load.
- **vs `spa-orchestrator`**: Choose MPA when SEO is critical, data is mostly read-heavy, and complex client-side state is not required. Choose SPA when the app is highly interactive and session-based (like dashboards).

### Trigger Conditions
- Building a web application using the Multi-Page Application (MPA) approach in a single repository.
- Refactoring or migrating an existing app to a centralized MPA architecture.
- Building content sites, marketing pages, or SEO-critical applications.
- Using Astro 7+ for static or content-heavy sites with optional interactive islands.
- Adding interactivity to server-rendered pages with HTMX 2 without a full SPA rewrite.

---

#### Progressive Enhancement View-Transition Header Helper (TypeScript)
```typescript
export function buildMpaDocumentHeaders(cacheMaxAgeSeconds = 60): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': `public, max-age=${cacheMaxAgeSeconds}, stale-while-revalidate=300`,
    'Vary': 'HX-Request, Accept-Encoding',
    'X-Content-Type-Options': 'nosniff'
  };
}
```

### Hard Guardrails (Declarative Invariants)
- **Islands Architecture Selective Hydration**: Content-heavy server pages MUST render 100% static HTML by default; client JS hydration MUST be strictly isolated to interactive islands using selective directives (`client:visible`, `client:idle`).
- **Single Repository Multi-Entry Bundler Split**: Multi-page applications MUST configure distinct frontend entry points (`index.html`, `admin.html`) to prevent admin/authenticated script payloads from bloating public client bundles.
- **Mandatory Public Legal & Standard Pages**: Every MPA deployment MUST automatically include complete implementations of `/about`, `/contact`, `/privacy`, `/terms`, and `/delete-account`.
- **Declarative HTML-Over-the-Wire Interactivity**: Dynamic in-page updates MUST use declarative hypermedia attributes (HTMX `hx-get`, `hx-post`, `hx-swap`) or Speculation Rules prerendering rather than monolithic client SPA routers.

### Non-Functional Requirements (NFR)
- **First Contentful Paint (FCP)**: Server-rendered HTML first paint $\le 300\text{ms}$.
- **Public JS Bundle Footprint**: Initial non-interactive public bundle payload $\le 20\text{KB}$.
- **SEO Indexability**: 100% of core metadata and structured JSON-LD rendered in initial server payload.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec mpa-orchestrator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 API Gateway Latency < 85ms, OpenAPI 3.1 / TypeSpec strict schema parity, RFC 9457 Problem Details error contracts, Idempotency-Key enforcement; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `mpa-orchestrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
