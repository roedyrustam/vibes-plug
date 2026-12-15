---
name: website-design-cloner
description: "Reverse-engineer live websites, UI screenshots/Figma mockups, and spatial motion videos into clean production code & design tokens / Rekayasa balik desain website, screenshot/Figma, dan video animasi UI menjadi kode produksi."
author: "Roedy Rustam"
version: "5.2.0"
---

# Website Design Cloner & Reverse Engineering Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- **`modern-web-guidance`**: Evaluates modern CSS and HTML standards to replace deprecated target patterns during cloning.
- **`design-system-architect`**: Maps reverse-engineered palettes into semantic OKLCH tokens and surface container tiers.
- **`tailwind-expert`**: Translates target layout dimensions into modern Tailwind v4 utilities.
- **`visual-ui-auditor`**: Runs automated 20-point visual audits and screenshot diffing against the target URL.
- **`ui-ux-pro-max`**: Standardizes typography scales, optical tracking, and 60-30-10 color balance.
- **`anti-slop`**: Cleanses cloned components of div-soup wrappers and missing interactive states.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Continuous lifecycle orchestration.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `browser-automation-expert`


### Description
`website-design-cloner` is an advanced enterprise-grade website reverse engineering, modernization, and migration skill. Incorporating the **Adobe Stardust** multi-page pipeline architecture, it enables AI agents to crawl target website URLs, extract the complete consolidated **Brand Surface** (`PRODUCT.md`, `DESIGN.md`, `DESIGN.json`), deconstruct dynamic surfaces, manage an explicit **Inconsistency Register**, and synthesize clean, modular, semantic code (Tailwind CSS v4, React 19, Next.js 16, HTML5/Vanilla CSS) across two distinct execution flows: **Replica (Same-Design Replatform)** and **Redesign / Uplift**.


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
- **Fluid Responsive Container Invariant**: Hardcoding static desktop pixel widths (e.g. `style={{ width: '1280px' }}`, `style={{ width: '1440px' }}`, or fixed desktop dimensions without responsive breakpoints) is strictly prohibited; layouts must use modern Tailwind `max-w-*`, fluid clamp, or container query units.
- **Semantic HTML5 Landmark Invariant**: Cloned page layouts must employ semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`); outputting monolithic nested `<div>` soup without landmark semantics is prohibited.
- **Re-Authoring Invariant (Ban Raw DOM Dumping)**: Recreated components must be re-authored as semantic, clean modern code from lifted tokens; direct copy-pasting of raw minified source DOM trees or dumping unmaintained vendor CSS classes (e.g. `<div class="cms-block-wrap-v2-xyz123"...>`) is strictly prohibited.
- **Explicit Inconsistency Register Invariant**: In same-design replica migrations, zero unsolicited subjective design deviations are permitted; any layout, token, or structural delta against the live source must be formally declared in `cloner/inconsistency-register.json`.
- **Dual-Probe Fidelity Gate Invariant**: Recreated pages must pass both a pixel/layout probe and a structural content/typography role probe (checking `eyebrow`, `heading`, `cta`, `body`) before being marked as migrated; visual-only diffs that ignore content roles are banned.
- **Verbatim Content Accounting Invariant**: Source text copy, alt text, and SEO metadata must be preserved verbatim and counted per page; dropping, silently inventing, or hallucinating marketing copy without a documented migration reason is strictly prohibited.
- **Resumable State Tracking Invariant**: Multi-page operations must maintain progress and per-page disposition in `cloner/state.json` and `cloner/status.jsonl` to ensure idempotent, resumable execution across sessions.
- **60-30-10 OKLCH Design Token Contract**: Cloned color palettes must map into semantic Tailwind CSS v4 `@theme` tokens using perceptual OKLCH color values; uncoordinated raw inline hex codes scattered across cloned components are banned.
- **Interactive 5-State Element Contract**: All cloned interactive elements (buttons, nav links, inputs) must implement all 5 states (`default`, `hover`, `focus-visible`, `active`, `disabled`) with compliant WCAG 2.2 contrast ($\ge 4.5:1$).


### Non-Functional Requirements (NFR Contract)
- **Visual Layout Fidelity**: Structural similarity index (SSIM) $\ge 0.95$ against reference layout across 375px, 768px, and 1440px viewports, with pixel diff $\le 1.5\%$ achieved within max 3 calibration passes.
- **Content Parity Ledger**: 100% verbatim copy preservation (0 dropped headings, 0 broken link targets).
- **Anti-Slop Cleanliness**: Zero placeholder lorem-ipsum or broken dummy links in synthesized production components.


### Trigger Conditions
- Replicating or cloning a website layout, landing page, or web application directly from a target URL.
- Extracting design systems (color palettes, typography scales, container grids, component patterns) from a reference link.
- Re-creating complex UI components (Hero banners, Bento grids, navbar drawers, pricing tables, footers) based on live URLs.
- Auditing and reverse-engineering third-party website layouts for component scaffolding.

---


### Consolidated Screenshot-to-Code & Motion Video Cloning
Includes UI screenshot/Figma frame decomposition and video spring-curve/keyframe extraction with `prefers-reduced-motion` guards — see [references/screenshot-to-code-expert.md](references/screenshot-to-code-expert.md) and [references/multimodal-spatial-video-cloner.md](references/multimodal-spatial-video-cloner.md).
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `website-design-cloner` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
