---
name: seo
description: "Comprehensive SEO audits: technical, schema, and AI search readiness / Audit SEO menyeluruh: teknis, schema markup, dan pencarian AI."
author: "Roedy Rustam"
version: "5.2.0"

---

# SEO Expert (2026 — AI Mode & Core Web Vitals Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 6 - SEO, Discovery & Launch Optimization) to maximize organic discovery and AI search citations.
- **Downstream Cooperating Skills**:
  - `performance-web-vitals` — Ensure Core Web Vitals (LCP, INP, CLS) comply with search ranking criteria.
  - `senior-frontend` — Implement semantic HTML5 hierarchy, JSON-LD structured data, and metadata APIs.
  - `nextjs-app-router-expert` — Generate dynamic `sitemap.ts`, `robots.ts`, and Open Graph tags.
  - `app-promo-media-expert` — Generate high-converting `og:image` social preview banners.
  - `session-memory-manager` — Store target keyword maps, SEO audit findings, and `/llms.txt` configurations.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `headless-cms-expert`, `astro-framework-expert`

### Description
Comprehensive SEO audit covering technical SEO, on-page optimization, structured data, sitemaps, Core Web Vitals, E-E-A-T signals, and **Generative Engine Optimization (GEO)** for AI-powered search (Google AI Mode, ChatGPT Search, Perplexity).

### Trigger Conditions
- Running a full SEO audit on an existing web application.
- Optimizing technical SEO for a new Next.js / Astro site.
- Adding structured data (JSON-LD) for rich results and AI citation.
- Optimizing Core Web Vitals (LCP, INP, CLS).
- Preparing a site for Google AI Mode and ChatGPT Search indexing.
- Setting up a sitemap and `robots.txt`.

### 2026 SEO Landscape Changes

| 2024 (Old) | 2026 (Current) |
|---|---|
| AI Overviews (SGE) | **Google AI Mode** — integrated AI answers |
| FID metric (deprecated) | **INP** (Interaction to Next Paint) |
| Keyword density focus | **Topical authority + E-E-A-T** |
| Backlinks only | **Citations in AI responses** |
| `robots.txt` only | `robots.txt` + **`/llms.txt`** |

### Technical SEO Checklist

#### Core Web Vitals (2026 Targets)
```
LCP (Largest Contentful Paint) < 2.5s
INP (Interaction to Next Paint) < 200ms   ← replaced FID
CLS (Cumulative Layout Shift)  < 0.1
TTFB (Time to First Byte)      < 600ms
```

**INP Optimization** (the new critical metric):
> **Code Blueprint #2** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Crawlability & Indexing
> **Code Blueprint #3** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

> **Code Blueprint #4** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Structured Data (JSON-LD) for AI Citation
> **Code Blueprint #1** (`html`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### GEO — Google AI Mode Optimization
Google AI Mode (formerly AI Overviews) now powers the top of search results:
- **Be the source**: Write comprehensive, authoritative content on your core topics.
- **Q&A format**: Structure content as questions and answers — AI Mode quotes these directly.
- **AEO Extraction Sentence**: Write one 25–40 word sentence that answers "What is [product]?" immediately after the H1. This is the sentence AI engines extract.
- **Factual and specific**: Include statistics, named entities, and dates.
- **Speed**: AI Mode favors fast-loading pages (TTFB < 600ms).

#### The 2026 AI Search Landscape
| AI Engine | Source | Citable Content | Key Signal |
|---|---|---|---|
| **Google AI Mode** | Google index + Gemini | Yes — with source links | E-E-A-T, structured data |
| **ChatGPT Search** | Bing index + GPT-5.6 Sol | Yes — with citations | Bing ranking, freshness |
| **Perplexity** | Real-time web crawl | Yes — prominent citations | Authority, specificity |

#### `/llms.txt` — AI Indexing Protocol
Add an `/llms.txt` file at your domain root:
```
# /llms.txt
# AI-friendly site map for LLM indexers
## Product
- [Features](/features): Complete feature list with pricing
## Content
- [Blog](/blog): Technical articles
```

#### Landing Page SEO/AEO Narrative Arc
Follow this exact order for landing pages:
1. Hero — H1 + AEO sentence + CTA
2. Problem — Audience pain, no product mention yet
3. Solution — Introduce product as the answer
4. Features as Benefits — Table format
5. Social Proof & FAQ (under 50 words each)

### On-Page SEO Standards
```
H1: One per page — primary keyword, compelling, < 60 chars
H2: Section headers — secondary keywords
H3: Sub-sections — long-tail keywords, FAQ answers
Meta Title: < 60 chars — keyword + brand
Meta Description: < 155 chars — keyword + CTA + benefit
URL: lowercase, hyphens, keyword-in-slug, < 5 segments
Images: Descriptive alt text, WebP format, lazy loading
Internal links: 3-5 per long-form page to related content
```

### Hard Guardrails (Declarative Invariants)
1. **Single Canonical H1 & Metadata Parity Invariant**:
   - Every public web route MUST contain exactly ONE semantic `<h1>` tag with primary keyword focus. Rendering multiple `<h1>` tags or zero `<h1>` tags on an indexable page is strictly prohibited.
2. **Mandatory Canonical URL & Meta Description**:
   - Every public page MUST declare an explicit canonical URL (`rel="canonical"` or `metadata.alternates.canonical`) and meta description ($\le 155$ characters). Missing canonical tags causing duplicate content penalties are strictly prohibited.
3. **Structured JSON-LD Schema Validation**:
   - Rich results and structured entity definitions (`<script type="application/ld+json">`) MUST validate against Schema.org standards (e.g. `SoftwareApplication`, `Article`, `FAQPage`) without syntax or property errors.
4. **Dynamic Sitemap & Robots.txt Invariant**:
   - Applications MUST generate dynamic `sitemap.xml` (`app/sitemap.ts`) including all public indexable routes with updated `lastModified` timestamps, and an explicit `robots.txt` disallowing private administrative/API routes.
5. **Server-Rendered LLM Discovery & Link Localization (Stardust Invariant)**:
   - Key value propositions and core product claims MUST reside in server-rendered HTML for bot crawlers and LLM search agents; trapping core copy inside client-only JavaScript chunks is prohibited. All internal site links MUST localize to the target canonical origin, preventing redirects or bounces to legacy external domains.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `seo` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `seo` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
