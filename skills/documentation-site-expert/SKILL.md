---
name: documentation-site-expert
description: "Technical documentation sites: Mintlify, Docusaurus, and Storybook / Situs dokumentasi teknis: Mintlify, Docusaurus, dan Storybook."
author: "Roedy Rustam"
version: "5.2.0"

---

# Documentation Site Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- **`design-system-architect`**: Component documentation, design token references, and Storybook integration.
- **`ui-ux-pro-max`**: Documentation typography hierarchy, syntax themes, and search UX.
- **`visual-ui-auditor`**: Multimodal vision auditing of component documentation previews and Storybook.
- **`anti-slop`**: Anti-slop technical documentation, zero marketing buzzwords, concrete code samples.
- **`spec-driven-development-expert`**: Auto-generate API reference pages from OpenAPI 3.1 specs.
- **`astro-framework-expert`**: Astro Starlight as a full-featured docs site platform.
- **`seo`**: Documentation SEO — canonical URLs, sitemap.xml, structured data, and GEO.
- **`ci-cd-devops-architect`**: Automated deployment pipelines to Vercel, Cloudflare Pages, GitHub Pages.
- **`senior-frontend`**: Custom MDX components, interactive playgrounds, and React-based doc UIs.
- **`search-engine-expert`**: Algolia DocSearch, Pagefind, and Typesense integration for doc search.
- **`global-a11y-i18n-expert`**: i18n multi-language documentation and WCAG-compliant doc sites.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `nextjs-app-router-expert`, `prd-architect`, `headless-cms-expert`


### Description
Expert guide for building production-grade technical documentation sites and component libraries. Covers **Mintlify** (AI-native SaaS docs), **Docusaurus 3** (React/OSS), **Storybook 8** (component playground), **VitePress 2** (Vue-powered), and **Astro Starlight** (content-heavy i18n). Includes API reference generation, versioning strategies, search integration, Chromatic visual testing, and CI/CD deployment workflows.


### Trigger Conditions
- Creating documentation sites for APIs, libraries, or SaaS products.
- Setting up Storybook for component documentation and visual regression.
- Choosing a documentation framework for an open-source project.
- Generating API reference docs from OpenAPI specs.
- Migrating from legacy docs (GitBook, Confluence, readme.io) to modern static sites.
- Adding versioning, search, or i18n to an existing documentation site.

---


### Framework Selection Matrix

| Framework      | Stack        | AI Search    | Versioning | i18n | Best For                         |
|----------------|--------------|--------------|------------|------|----------------------------------|
| Mintlify       | React / MDX  | ✅ AI Native  | ✅          | ✅   | SaaS API docs, commercial products |
| Docusaurus 3   | React / MDX  | ✅ Algolia    | ✅          | ✅   | Open-source projects             |
| Storybook 8    | Any framework| ❌            | ❌          | ❌   | UI component library playground  |
| VitePress 2    | Vue / MD     | ✅ Built-in   | ❌          | ✅   | Vue ecosystem / library docs     |
| Astro Starlight| Astro / MDX  | ✅ Pagefind   | ✅          | ✅   | Content-heavy multi-lang docs    |

**Decision Rule:**
- SaaS product → **Mintlify** (zero-config, AI search, API playground)
- OSS library → **Docusaurus** (versioning + Algolia + community plugins)
- Component library → **Storybook** (visual testing + interactions + Chromatic)
- Vue project → **VitePress** (native Vue integration, blazing fast)
- Content-heavy / i18n-first → **Astro Starlight** (Pagefind, i18n routing)

---


## 1. Mintlify


### `mint.json` — Complete Configuration

> **Code Blueprint #1** (`json`, 56 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).


## Orchestration & Integration
- `modern-web-guidance` — HTML5/CSS standards, accessibility, and modern web platform APIs
- `design-system-architect` — design token docs, Storybook integration
- `ui-ux-pro-max` — documentation typography hierarchy, syntax themes, and search UX
- `visual-ui-auditor` — vision auditing of component documentation previews and Storybook
- `anti-slop` — technical documentation anti-slop, zero marketing buzzwords, concrete code samples
- `spec-driven-development-expert` — API reference auto-generation
- `astro-framework-expert` — Starlight configuration
- `seo` — sitemap, canonical, structured data
- `ci-cd-devops-architect` — automated deployment pipelines
- `global-a11y-i18n-expert` — multi-language documentation
- `search-engine-expert` — Algolia, Pagefind, Typesense


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
- **Broken Link Zero-Tolerance Gate**: Documentation builds MUST fail in CI if any internal cross-reference, anchor tag, or relative link resolves to a 404 or dead target.
- **Code Snippet Typecheck & Lint Invariant**: All executable code blocks in MDX/Markdown documentation MUST pass automated typechecking/linting via CI tools or doc testing utilities, prohibiting placeholder stubs.
- **Strict Semantic Heading Hierarchy**: Every documentation page MUST contain exactly one canonical `<h1>` tag with logically nested `<h2>` and `<h3>` tags without skipping levels (e.g., jumping from `<h1>` to `<h3>`).
- **Client-Side Search Index Bundle Ceiling**: Static client search indexes (Pagefind, local search) MUST be pre-built at compile time and maintain a client runtime JS footprint $\le 30\text{KB}$ on initial page load.


### Non-Functional Requirements (NFR)
- **Documentation Page TTFB**: Static document delivery $\le 50\text{ms}$ on CDN edge nodes.
- **Instant Search Response**: Client-side full-text query latency $\le 20\text{ms}$.
- **Accessibility & Contrast**: 100% WCAG 2.2 AA compliance across light and dark syntax themes.


### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `documentation-site-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `documentation-site-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
