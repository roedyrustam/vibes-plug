---
name: astro-framework-expert
description: "Astro 7+ (latest) framework: Live Content Collections, Islands, Fonts API, and View Transitions / Framework Astro 7+ (terbaru): Live Content Collections, Islands, Fonts API, dan View Transitions."
author: "Roedy Rustam"
version: "5.2.0"

---

# Astro 7+ (Latest) Framework Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- **`modern-css-native-expert`**: Native CSS anchor positioning, View Transitions Level 2, and container queries.
- **`tailwind-expert`**: Tailwind CSS v4 integration with Astro.
- **`ui-ux-pro-max`**: Design intelligence, editorial typography, and multi-framework component layout tokens.
- **`visual-ui-auditor`**: Multimodal vision auditing of rendered Astro content and Islands.
- **`anti-slop`**: Enforces complete, stub-free template code and eliminates generic landing page slop.
- **`seo`**: Astro's built-in SEO capabilities, sitemaps, and structured data.
- **`performance-web-vitals`**: Astro's zero-JS-by-default performance optimization.
- **`headless-cms-expert`**: Content fetching from Sanity/Payload/Strapi in Astro.
- **`ci-cd-devops-architect`**: Deploying Astro to Vercel, Cloudflare Pages, or Netlify.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `svelte-sveltekit-expert`, `vue-frontend-expert`, `solidjs-expert`, `spa-orchestrator`, `documentation-site-expert`

### Description
Expert guide for building high-performance, content-first websites with Astro 7+. Covers Content Collections (type-safe content), Islands Architecture (partial hydration), View Transitions, server-side rendering, hybrid rendering, MDX integration, Astro DB, and multi-framework component support (React, Vue, Svelte in one project).

### Trigger Conditions
- Building content-heavy websites (blogs, docs, marketing pages, portfolios).
- Choosing between Astro and Next.js for a content-first project.
- Implementing partial hydration or Islands Architecture.
- Creating documentation sites or landing pages optimized for performance.
- Using multiple UI frameworks (React + Vue + Svelte) in one project.

---

### Mandatory Scaffolding & Latest Version Protocol
Always initialize new Astro projects with the latest stable release (Astro 7+ / 6+ with Vite Environment API, Live Content Collections, built-in Fonts API, and CSP support):
```bash
npm create astro@latest my-astro-app
# Upgrade existing project to latest:
npx @astrojs/upgrade
```

### Core Concepts

#### Astro vs Next.js Decision Guide

| Criteria | Astro 7+ | Next.js 16 |
|----------|---------|------------|
| Primary Focus | Content sites | Full-stack apps |
| Default JS Shipped | 0 KB | React runtime |
| Rendering | Static-first, opt-in SSR | SSR-first, opt-in static |
| Multi-framework | ✅ React, Vue, Svelte, Solid | React only |
| Content Collections | ✅ Built-in, type-safe | Manual with MDX |
| Server Islands | ✅ Deferred rendering | PPR (similar) |
| **Choose When** | Content, SEO, speed critical | Complex interactivity |

**Recommendation:** Choose **Astro** for content-driven sites where performance and SEO are top priorities. Choose **Next.js** for interactive web applications with complex state.

#### 1. Project Setup

```bash
# Create new Astro project
npm create astro@latest ./my-site -- --template blog --typescript strict

# Add integrations
npx astro add tailwind react mdx sitemap
```

#### 2. Content Collections (Type-Safe Content)

> **Code Blueprint #1** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

> **Code Blueprint #4** (`astro`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 3. Islands Architecture (Partial Hydration)

> **Code Blueprint #5** (`astro`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 4. View Transitions

> **Code Blueprint #6** (`astro`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### 5. Server Islands (Deferred Rendering)

```astro
---
// Renders on the server, deferred from the initial page load
// Great for personalized content in otherwise static pages
---
<UserGreeting server:defer>
  <p slot="fallback">Loading...</p>
</UserGreeting>
```

#### 6. Astro 7+ `ClientRouter` Parallel Curtain Transition Adapter (`src/engine/astro.ts`)
When pairing Astro's `<ClientRouter fallback="swap" />` with a GSAP + Lenis + OGL motion engine, override `event.loader` inside `astro:before-preparation` so the exit animation (`leave()`) and network fetch (`originalLoader()`) execute **in parallel** via `Promise.all`, while persistent chrome (`#gl`, `#curtain`, `#cursor`) uses `transition:persist`:

> **Code Blueprint #2** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 7. Astro 7+ Content Layer API with Custom Data Loader (`src/content.config.ts`)
> **Code Blueprint #3** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Zero Unnecessary Client Hydration (`client:*`) Directives**:
   - Deliver 0 KB JavaScript by default. Interactive client directives (`client:load`, `client:visible`, `client:idle`) MUST only be placed on genuinely dynamic components (e.g. interactive filters, mobile menus). Never hydrate static text or layout wrappers.
2. **Strict Zod Schema Enforcement on All Collections**:
   - Every collection defined in `src/content.config.ts` MUST declare a strict `schema` object validated with Zod. Never allow untyped or loose frontmatter.
3. **Mandatory Tabular Numerals**:
   - Timestamps, reading times, version numbers, and metric counts rendered in Astro templates MUST declare `tabular-nums`.

### Production Checklist
- [ ] Content Collections with strict Zod schemas.
- [ ] Sitemap integration enabled (`@astrojs/sitemap`).
- [ ] Image optimization with `astro:assets`.
- [ ] View Transitions for smooth page navigation.
- [ ] Hybrid rendering (static + SSR where needed).
- [ ] Deploy adapter configured (Vercel, Cloudflare, Node).

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `astro-framework-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `astro-framework-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
