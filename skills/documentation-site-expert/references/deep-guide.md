# documentation-site-expert — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### MDX Authoring with Custom Components

> **Code Blueprint #8** (`mdx`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).bash cURL
curl https://api.acme.com/v1/users \
  -H "Authorization: Bearer $ACME_API_KEY"
```

```typescript TypeScript
import AcmeClient from '@acme/sdk';

const client = new AcmeClient({ apiKey: process.env.ACME_API_KEY });
const users = await client.users.list();
```
</CodeGroup>
```


### API Playground Auto-Generation from OpenAPI

```bash
# Mintlify CLI — scrape OpenAPI and generate MDX stubs
npm install -g mintlify
mintlify dev             # local preview at http://localhost:3000
mintlify scrape          # auto-generate pages from openapi field in mint.json
```

Mintlify reads the `"openapi"` field in `mint.json` and auto-generates interactive API reference pages with a live request playground, response schema viewer, and try-it UI — zero additional MDX authoring required.

---


## 2. Docusaurus 3


### `docusaurus.config.ts` — Production-Ready Example

> **Code Blueprint #2** (`typescript`, 92 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).


### Versioning Strategy

```bash
# Create a new versioned snapshot (freezes current /docs)
npm run docusaurus docs:version 2.0.0

# Resulting structure:
# versioned_docs/version-2.0.0/   ← frozen snapshot
# versioned_sidebars/version-2.0.0-sidebars.json
# versions.json                   ← ["2.0.0"]
# docs/                           ← "next" (unreleased)
```


### Algolia DocSearch Integration

```bash
# Request free DocSearch tier at: https://docsearch.algolia.com/apply
# Then install crawler config:
npm install @algolia/client-search
```

> **Code Blueprint #3** (`javascript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).


### MDX Plugins

```bash
npm install remark-math rehype-katex remark-gfm rehype-mermaid
```

```typescript
// docusaurus.config.ts — add to docs preset options:
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// inside docs preset:
remarkPlugins: [remarkMath],
rehypePlugins: [rehypeKatex],
```

---


## 3. Storybook 8


### Installation & Autodocs

```bash
# Initialize Storybook in an existing project
npx storybook@latest init

# Start dev server
npm run storybook

# Build static site
npm run build-storybook
```


### Story with Interaction Testing

> **Code Blueprint #4** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).


### `.storybook/main.ts` — Addon Ecosystem

> **Code Blueprint #9** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-9).


### Chromatic Visual Testing

```bash
npm install --save-dev chromatic

# Run visual regression against baseline
npx chromatic --project-token=<your-token>

# CI flag — accept changes automatically on main branch
npx chromatic --project-token=<your-token> --auto-accept-changes main
```

> **Code Blueprint #10** (`yaml`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-10).

---


## 4. VitePress 2


### `docs/.vitepress/config.mts`

> **Code Blueprint #5** (`typescript`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).


### Vue 3 Custom Theme Component

> **Code Blueprint #11** (`vue`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-11).

> **Code Blueprint #13** (`typescript`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-13).

---


## 5. Astro Starlight


### Installation & Sidebar Config

```bash
npm create astro@latest -- --template starlight
```

> **Code Blueprint #6** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).


### Pagefind Search Configuration

Starlight ships with **Pagefind** out of the box — zero config needed. Pagefind runs at build time and creates a client-side search index from your HTML output.

```bash
# Build triggers Pagefind indexing automatically
npm run build

# Pagefind index output: dist/pagefind/
# Bundle size: ~8 KB JS + compressed index shards
```


### i18n MDX Page Structure

> **Code Blueprint #14** (`text`, 10 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-14).

> **Code Blueprint #15** (`mdx`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-15).

---


## 6. Content Architecture Best Practices


### Versioning Strategy

| Strategy | When to Use | Tool |
|----------|-------------|------|
| Path-based (`/v1/`, `/v2/`) | REST API with major breaking changes | Mintlify tabs, Docusaurus versions |
| Branch-based | Older maintained releases | `docusaurus docs:version` |
| Monorepo package versioning | Multi-package libs | Changesets + VitePress |
| Date-based | SDKs with frequent patch releases | Changelog + semver badges |


### Changelog Automation with Changesets

```bash
npm install --save-dev @changesets/cli @changesets/changelog-github
npx changeset init

# Add a changeset (run after each PR)
npx changeset add

# Release: bump versions + update CHANGELOG.md
npx changeset version
npx changeset publish
```

> **Code Blueprint #16** (`json`, 12 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-16).


### API Reference via `openapi-typescript`

```bash
npm install --save-dev openapi-typescript typescript

# Generate types from live spec or local file
npx openapi-typescript https://api.acme.com/openapi.json -o src/types/api.d.ts
npx openapi-typescript ./openapi/acme.yaml -o src/types/api.d.ts
```

> **Code Blueprint #17** (`typescript`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-17).

---


## 7. Deployment


### Vercel (Recommended for Mintlify + Docusaurus + VitePress)

> **Code Blueprint #12** (`json`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-12).


### Cloudflare Pages

```yaml
# Build settings (Cloudflare Dashboard → Pages → Build & deployments)
# Build command:  npm run build
# Output dir:     build        (Docusaurus) | dist (VitePress/Starlight)
# Node.js:        22.x
```

```toml
# wrangler.toml — for Workers + Pages hybrid
name = "acme-docs"
compatibility_date = "2026-01-01"

[site]
bucket = "./build"
```


### GitHub Pages Workflow

> **Code Blueprint #7** (`yaml`, 38 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

---

