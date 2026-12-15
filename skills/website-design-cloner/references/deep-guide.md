# website-design-cloner — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### 5-Step Enterprise Reverse Engineering & Modernization Methodology

```mermaid
graph TD
    A["Target URL / Multi-Page Seed"] --> B["Phase 1: Multi-Page Extraction & Brand Surface (extract)"]
    B --> C{"Migration Topology Decision"}
    C -->|"Keep Design (Replica)"| D["Phase 2A: Replica Spec & Inconsistency Register"]
    C -->|"Redesign / Modernize"| E["Phase 2B: Direct Target Spec & Brand Direction"]
    D --> F["Phase 3: Clean Archetype Re-Authoring (prototype/replica)"]
    E --> F
    F --> G["Phase 4: Dual-Probe Measured Gate (diff: pixel + structural)"]
    G --> H["Phase 5: Dynamic Surface Triage & Site Rollout (migrate/rollout)"]
```

#### Phase 1: Multi-Page Extraction & Brand Surface Capture (`extract`)
1. **Capped Multi-Page Crawling**: Rather than analyzing an isolated single page, crawl a representative sample (`--cap 5` to `8` pages) covering the Home page plus core Information Architecture (IA) pillars (e.g. catalog, detail page, about, contact, blog template) using Playwright or Firecrawl.
2. **Brand Surface Consolidation**: Aggregate across sampled pages into standard specifications under `cloner/current/`:
   - `PRODUCT.md`: Business value proposition, target audiences, key user flows, and content structure.
   - `DESIGN.md`: Visual voice, typography hierarchy, elevation/shadow scale, border radii, and spatial rhythm.
   - `DESIGN.json`: Machine-readable tokens (OKLCH color palette, font stacks, spacing multipliers, breakpoint steps).
   - `inventory.json`: Discovered pages, slugs, archetype mappings, and content metrics.
3. **Pre-Flight Cookie & Consent Dismissal**: Automatically clear modal overlays, consent dialogs, and sticky floating banners before viewport captures.

#### Phase 2: Topology Selection & The Inconsistency Register
Choose one of two non-overlapping migration flows:

| Dimension | Flow A: Same-Design Migration (Replica) | Flow B: Redesign / Modernization (Direct) |
|---|---|---|
| **Core Intent** | Re-platform website keeping existing visual design near pixel-perfect. | Refresh aesthetic, modernize UX, and eliminate design debt. |
| **Design Source** | Mechanical promotion of the captured Brand Surface spec. | Target spec resolved from user intent in `cloner/direction.md`. |
| **Taste Decisions** | Strictly forbidden. All decisions are measurement-policy calls. | Applied through modern design systems and 60-30-10 OKLCH tokens. |
| **Deviation Control** | Every permitted delta must exist in `cloner/inconsistency-register.json`. | Measured against target redesign acceptance criteria. |
| **Prototyping Step** | Recreates key archetypes as clean semantic code with lifted CSS values. | Renders interactive redesigned prototypes with before/after diffs. |

##### The Inconsistency Register Contract (`cloner/inconsistency-register.json`)
When executing a Replica migration, never "fix" or "improve" design inconsistencies silently. Log all intentional deviations:
> **Code Blueprint #3** (`json`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Phase 3: Clean Archetype Re-Authoring (No DOM Copying!)
- **Strict Anti-DOM-Copy Rule**: Never dump raw scraped DOM trees or port 10,000-line vendor CSS files into React components. Raw DOM contains bloated CMS wrappers, stale tracking tags, and brittle class hierarchies.
- **Semantic Re-Authoring**: Re-author clean, modern semantic HTML5 and React 19 / Tailwind v4 components using:
  1. The verbatim extracted text copy from Phase 1.
  2. Tokens lifted directly into Tailwind v4 `@theme`.
  3. Semantic landmark components (`HeaderNav`, `HeroSection`, `FeatureBento`, `PricingSection`, `FooterNav`).

#### Phase 4: Dual-Probe Measured Source-Fidelity Gate (`diff`)
Every generated page archetype must be reconciled against the live reference URL using **two complementary probes**. Running only one gives a false "looks fine":

| Probe | Execution Method | Detects | Blind To |
|---|---|---|---|
| **1. Pixel / Layout Probe** | Render reference & clone at 1440px and 375px via Playwright; compute image diff | Stretched media, dropped max-width wraps, blank renders, background flips, height deltas | "Right text, wrong slot"; missing CTA buttons that blend with background |
| **2. Structural Content & Typography Probe** | Extract ordered semantic inventory classified by **computed style + tag** | Role swaps (`eyebrow` vs `heading`), dropped body text, font-face forks, dropped `aria-label`/`title` | Sub-pixel geometry and layout drift |

- **Target Acceptance Gate**: Pixel diff $\le 1.5\%$ achieved within maximum 3 calibration loops; structural content diff reports **0 missing nodes** across all classified roles (`heading`, `eyebrow`, `cta`, `body`).

#### Phase 5: Dynamic Surface Triage & Site Rollout (`migrate`)
1. **Dynamic Surface Triage**: Detect and classify all interactive components on the site across 4 axes before generation:
   - **Class**: `api` (data fetch), `search` (client or server queries), `form` (lead gen/contact), `modal` (dialogs), `media` (video/audio players), `tag` (analytics).
   - **Disposition**: `re-implement` (native modern component), `embed` (iframe/micro-frontend), `proxy` (backend route), `retire` (obsolete feature).
   - **Reproducibility**: `deterministic` (static mockable) or `dynamic-stateful`.
   - **Status**: `triaged`, `implemented`, `verified`.
2. **Resumable State Machine (`cloner/state.json`)**:
   - Track per-page status (`queued`, `extracted`, `re-authored`, `gated`, `deployed`).
   - Append execution logs to `cloner/status.jsonl` to allow pausing and resuming multi-page overhauls without re-tokenizing completed pages.

#### Phase 2: Design Tokens & CSS Harvester
Harvest computed styles and synthesize them into Tailwind CSS v4 `@theme` tokens:

| Token Category | Extracted Properties | Tailwind CSS v4 Mapping |
|---|---|---|
| **Color System** | Primary, Secondary, Background, Neutral slate, Surface, Borders | `--color-primary`, `--color-background`, `--color-surface` |
| **Typography** | Font Family (Google Fonts link), Headings (`h1`-`h6`), Body, Font Weights | `--font-sans`, `--font-mono`, `--text-4xl`, `--font-bold` |
| **Spacing Scale** | Section Padding (`py-16`/`py-24`), Container Max-Width (`1280px`), Gap scale | `--spacing-16`, `--max-width-7xl`, `gap-6` |
| **Borders & Radii** | Card Border Radius (`16px`), Pill Radius (`9999px`), Border Colors | `--radius-xl`, `--color-border` |
| **Effects** | Backdrop Blur (`backdrop-blur-md`), Glassmorphism, Drop Shadows | `shadow-xl shadow-brand/10`, `backdrop-blur-lg` |

#### Phase 3: Component Hierarchy Breakdown
Deconstruct the target web page into modular, reusable UI components:
- **`HeaderNav`**: Brand logo, navigation menu links, dynamic CTA button, mobile drawer toggle.
- **`HeroSection`**: Eye-catching headline, subheading, action buttons, hero image/video/mockup.
- **`FeatureBento`**: Bento grid containers, icon badges, feature titles, micro-copy.
- **`TestimonialGrid`**: Avatar image, quote text, author metadata, star ratings.
- **`PricingSection`**: Tier cards, billing toggle (Monthly/Annual), highlighted popular badge, feature checklists.
- **`FooterNav`**: Category columns, newsletter subscription form, copyright & social icons.

#### Phase 4: 1:1 Code Synthesis (Tailwind v4 + React 19)
Synthesize clean, accessible, modern code matching the extracted structure.

##### Example: Extracted Tailwind CSS v4 Theme (`tokens.css`)
> **Code Blueprint #2** (`css`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

##### Example: Recreated Hero Component (`HeroSection.tsx`)
> **Code Blueprint #1** (`tsx`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

##### Material Design 3 (M3) Pattern Recognition (https://m3.material.io/)
When cloning target sites utilizing Material Design 3 (Google products, Flutter web apps, Android dashboards):
- **Detect M3 Surface Containers**: Identify background layering using tonal container levels (`surface-container-low` to `highest`) rather than drop shadows.
- **Identify M3 Primitives**: Map Floating Action Buttons (FAB), Navigation Rails (tablet/desktop), Navigation Bars (mobile), and Tonal/Filled/Outlined buttons directly to canonical M3 component tokens.
- **Extract Dynamic Colors**: Group related primary/container and secondary/container pairs into semantic M3 color roles.


##### NiubiGEO Cosmic Evidence & Conversion Inversion Pattern (https://niubigeo.ai/)
When cloning or extracting design systems from high-converting AI SaaS, developer tools, or diagnostic engines modeled after NiubiGEO:
- **Cosmic Obsidian Theme Tokens**:
  > **Code Blueprint #4** (`css`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).
- **Conversion Inversion Hero**: Swap passive text+button heroes for an embedded interactive setup widget (`#product-setup`) directly inside the hero. The user enters their product URL/GitHub/app immediately, experiencing zero-friction immediate engagement.
- **Actionable Evidence Bento Grid**: Render 4 empirical proof cards instead of vanity scores:
  1. *Brand Visibility*: Status pulse dot + real percentage across ChatGPT, Claude, Gemini, Perplexity.
  2. *Description Accuracy*: Tag cloud comparing factual entity attributes vs hallucinations.
  3. *Multi-Platform Citations*: Real platform icons (Substack, Telegram, ChatGPT, Claude, Gemini).
  4. *Prioritized Action Checklist*: Actionable triage items with interactive pills.
- **Interactive Step Flow & Proof Velocity**: Horizontal step switcher illustrating the human+AI flywheel, accompanied by authentic GitHub Trending & Tech Daily ranking proof cards.


##### Dribbble-Grade Hero Pattern Recognition & Extraction Rules
When reverse-engineering modern landing pages inspired by Dribbble hero section trends:
1. **Detect Hero Structural Type**:
   - *Split 50/50 with 3D Perspective*: Look for CSS `transform: perspective(...) rotateX(...) rotateY(...)`. Replicate the exact angles and recreate floating chips with directional micro-shadows (`shadow-xl`) and CSS bounce/pulse animations.
   - *Modular Above-the-Fold Bento*: Inspect if the hero viewport is broken into a CSS Grid (`grid-cols-3` or `grid-cols-4`). Extract each card's distinct visual function (Headline cell, interactive sandbox cell, live metric cell).
   - *Centered Kinetic with Fold Peek*: Detect if the primary product mockup cuts through the bottom viewport boundary using negative bottom margins (`-mb-24` to `-mb-40`) with deep directional shadows (`shadow-[0_25px_65px_-15px_rgba(0,0,0,0.8)]`).
   - *Interactive Utility*: Detect if an input form with real validation and tag filters is placed inside the hero fold.
2. **Extract Floating Micro-Affordances**: Never synthesize static dead images when cloning modern heroes. Extract or generate floating chips: live sync status dots (`animate-ping`), transaction settlements, avatar clusters (`flex -space-x-2`), and announcement pills.

#### Phase 5: Visual Verification & Polish
- Ensure color contrast passes WCAG 2.2 AAA standard (4.5:1 ratio).
- Validate full responsiveness on mobile viewports.
- Replace broken image assets with synthesized visual placeholders using `generate_image`.

---


---

