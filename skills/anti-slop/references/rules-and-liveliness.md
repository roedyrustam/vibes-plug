# Anti-Slop 40-Rule Catalog, UI Deep-Dive & Liveliness Toolkit

## The 3-Tier Rule Framework (40 Mandatory Rules)

All 40 rules are organized into three distinct tiers with clear enforcement semantics:
1. **Hard Gate** (Tier 1): Absolute bans and mandatory requirements. Zero exceptions.
2. **Purpose-Gate** (Tier 2): Technique allowed ONLY when serving a stated hierarchy/identity purpose with written rationale. Includes strict dose caps.
3. **Quality Locks** (Tier 3): Craftsmanship and resilience standards.

> **Code Blueprint #1** (`text`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Tier 1: Hard Gate Rules (Absolute Zero-Tolerance)

Breaking any rule in this tier causes an automatic **FAIL** at the Delivery Gate.

#### R-02 — Copywriting: Em Dash Ban
- **FORBIDDEN**: The em dash character (`—`) in any AI-generated prose, marketing copy, or UI text.
- **Allowed Alternatives**: Comma (`,`), period (`.`), colon (`:`), semicolon (`;`), or parentheses `()`.
- **Rationale**: The em dash is the single most over-represented syntactic tell of synthetic text generation.
- **Carve-out**: Documentation formatting (e.g. `R-02 — Title`) is exempt; UI content and body prose are strictly subject to this ban.

#### R-03 — Mobile Responsiveness: Continuous Reflow
- **REQUIRED**: Mobile layout must be a dedicated, deliberate layout, never the desktop version shrunk down.
- Zero horizontal overflow (`overflow-x: hidden` used as a band-aid for broken layouts is forbidden).
- No text escaping container boundaries; no colliding cards or off-screen clipping.
- Minimum interactive touch target: **44x44px** (`min-h-[44px] min-w-[44px]`).
- Fluid viewport units: use `100dvh` instead of `100vh` to avoid mobile browser address bar jumps.
- Breakpoints must be placed where content breaks, not matched to arbitrary device marketing specs.

#### R-17 — Data & Numbers Authenticity
- **FORBIDDEN**: Hallucinated statistics, percentages, or metrics (`10,000+ users`, `99.9% uptime`, `500M queries`).
- If real verified data is unavailable, display **no numbers at all** or use an honest placeholder (`[REAL METRIC]`). Empty is infinitely better than deceptive.

#### R-18 — Testimonials & Social Proof
- **FORBIDDEN**: AI avatars, fictional customer names, invented job titles, or generated reviews.
- Do not generate a testimonials section unless provided with verified real customer quotes.

#### R-23 — Clarification & Honest Visual Placeholders
- **REQUIRED**: Never invent final logos, team avatars, or brand mascots on assumption.
- Confirm with user before generating brand assets. If rapid prototyping without feedback, use honest text markers: `[LOGO]`, initials avatar, or geometric placeholders. Disguising assumptions as final deliverables is forbidden.

#### R-24 — Navigation Integrity
- **FORBIDDEN**: Navbar items pointing to non-existent sections, dead anchors (`#`), or unbuilt routes.
- Every nav link must navigate to an existing, accessible route or section. Label unbuilt features explicitly as "Coming Soon".

#### R-25 — Color Contrast (WCAG 2.2 AA)
- **REQUIRED**: All text must meet WCAG AA contrast against its actual background:
  - Normal text (<18px): **minimum 4.5:1 ratio**.
  - Large text (≥18px bold or ≥24px regular): **minimum 3:1 ratio**.
- **FORBIDDEN**: Light grey text on white/light grey, dark grey on black without computation, or white text across variable photo/gradient backgrounds without a protective solid scrim.
- Contrast verification must be computed via `scripts/contrast-check.py` or mathematical formula; eyeball claims of AA compliance are rejected.

#### R-26 — Interactive Elements Completeness
- Every button, dropdown trigger, link, and toggle must possess authentic behavior or be eliminated:
  - Links navigate to real destinations.
  - Modals open, trap focus, and close with `Escape`.
  - Forms validate inputs and display authentic submission feedback.
  - Menus and accordions toggle state.
- **FORBIDDEN**: Dead buttons (`onClick={() => {}}`), empty hrefs, or static div look-alikes.

#### R-27 — Mandatory 3 UI States Contract
- **REQUIRED**: Every data-driven view or component must explicitly implement:
  1. **Empty State**: Friendly contextual illustration/icon + 1-sentence explanation + primary action CTA.
  2. **Loading State**: Geometry-matching pulsing skeleton matching the target shape (no full-page jarring spinners).
  3. **Error State**: Actionable recovery message + retry button.

#### R-28 — Product-Specific FAQ
- **FORBIDDEN**: Template FAQ questions (*"Is my data secure?"*, *"Can I cancel anytime?"*) that lack specific domain relevance.
- If domain-specific questions cannot be answered truthfully, omit the FAQ section entirely.

#### R-32 — Keyboard Accessibility & Focus Indicator
- **REQUIRED**: Full keyboard navigability (`Tab` / `Shift+Tab`) following visual order.
- Actionable elements must trigger on `Enter` or `Space`.
- **FORBIDDEN**: Removing focus outline (`outline: none`, `focus:outline-none`) without providing an explicit high-contrast focus ring (`focus-visible:ring-2 focus-visible:ring-offset-2`).

#### R-33 — Prohibition of Script File-Patching
- **FORBIDDEN**: Adding features (e.g. dark mode, theme toggles) via external Python/Node helper scripts that perform regex or string replacement on `.css`/`.tsx` files.
- All styles and logic must be implemented cleanly in the source code files.

#### R-34 — All Shipped Themes Must Be 100% Functional
- If a theme switcher is provided, both Light and Dark modes must be fully styled, tested, and contrast-compliant. Shipping an unstyled or broken secondary mode is a Hard Gate failure.

#### R-35 — Verification & Click-Through Evidence
- **REQUIRED**: Build and execute the code before declaring completion.
- Inspect the terminal and browser console for runtime errors or warnings.
- Perform a manual click-through pass of every interactive element and record evidence in the Delivery Gate report.

#### R-36 — Zero Fabricated Compliance & Performance Claims
- **FORBIDDEN**: Fabricating compliance badges (*SOC 2 Type II Certified*, *ISO 27001*, *HIPAA Compliant*) or unverified performance claims (*300% faster*, *10x acceleration*) without authentic proof.

#### R-37 — Design Direction & Honest Default Dials
- Every UI must be anchored in `DESIGN.md` or explicit brand guidelines.
- If building without direction, you must explicitly declare the output as a *"Draft without direction"* and set the honest dials to **ENERGY 1 / RHYTHM 1 / MOTION 1**. Falling into a sterile default while pretending to have design direction is forbidden.

#### R-38 — Real Content or Honest Placeholder
- Every feature, card, and metric must represent genuine domain facts OR carry an explicit placeholder badge (`[REAL DATA]`). Never write semi-realistic placeholder fiction that deceives the viewer.

---

#### R-39 — Accessible Semantics & Interaction Affordances
- **REQUIRED**: Every enabled interactive element (`button`, `a[href]`, `select`, `summary`, `label[for]`, custom `role="button"` / `tab` / `switch`) must show `cursor: pointer`, declared once in the base CSS layer. Disabled controls must show `cursor: not-allowed`.
- **REQUIRED**: Actions must be semantic `<button type="button">`; navigation must be `<a href="...">` pointing to a genuine route or destination. Never use clickable `<div onClick>` or `<span onClick>` without semantic role, keyboard focusability (`tabIndex={0}`), and keydown handlers.
- **REQUIRED**: Every interactive element must provide an accessible name (icon-only buttons require explicit `aria-label` or visually hidden text; icons require `aria-hidden="true"`). Every form input requires a visible `<label>`. Every image requires an `alt` attribute (empty `alt=""` only if purely decorative).
- **REQUIRED**: Distinct hover, active, and focus-visible states; never rely on color alone to communicate state.
- **REQUIRED**: Non-essential animations must stop under `@media (prefers-reduced-motion: reduce)`. Any animation moving longer than 5 seconds must provide a user pause/stop control.
- **REQUIRED for Full Documents**: Document-level HTML requires `<html lang="...">`, a unique informative `<title>`, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), a single `<h1>`, and sequential heading hierarchies without skipping levels.

#### R-40 — Performance Mechanisms & Core Web Vitals
- **REQUIRED (Cumulative Layout Shift - CLS)**: Every `<img>`, `<video>`, and `<iframe>` must have explicit `width` and `height` attributes or a defined CSS `aspect-ratio` (`aspect-video`, `aspect-square`). Space for dynamically injected banners, ads, or embeds must be reserved in advance to eliminate layout shift.
- **REQUIRED (Largest Contentful Paint - LCP)**: The above-the-fold hero image must be an explicit `<img>` in the HTML markup (never hidden behind CSS background images or delayed by client JavaScript), must declare `fetchpriority="high"`, and must NEVER declare `loading="lazy"`.
- **REQUIRED (Interaction to Next Paint - INP)**: No render-blocking third-party analytics or tracker scripts in `<head>`. Non-critical scripts must be loaded with `defer`, `async`, or dynamically on user interaction.
- **FORBIDDEN**: Fabricating or guessing Lighthouse scores or Core Web Vitals figures that were not empirically measured via browser DevTools or CrUX field telemetry (enforcing R-36). If unmeasured, state explicitly "not measured".

---

### Tier 2: Purpose-Gate Rules (Technique Allowed, Purpose Required)

Techniques in this tier are permitted **only when they serve a documented hierarchy or identity goal**, backed by written rationale in the code or design document.

- **R-01 — Color & Gradients**: Generic blue-purple, blue-cyan, or rainbow gradients are forbidden as defaults. Gradients are permitted only as functional hierarchy dividers with written rationale. Exactly ONE focal accent color per view.
- **R-04 — Icons**: Sparkle, star, orb, bot, and diamond icons are forbidden as default feature glyphs. Icons must possess authentic semantic connection to the feature.
- **R-06 — Typography**: Monospace terminal aesthetics and shouting wide-tracked uppercase labels (`HOW IT WORKS`) are forbidden as generic tech costumes. Type must enhance legibility and reflect brand character.
- **R-07 — Background**: Dot grids, blueprint grids, and graph paper textures are forbidden as cheap tech shortcuts. Use authentic brand textures or clean solid surfaces.
- **R-08 — Spacing Rhythm**: Uniform spacing across all sections is forbidden. Spacing must express intentional rhythm and visual breathing room.
- **R-09 — Layout**: Formulaic AI landing pages (Hero -> 3 feature cards -> 3 steps -> Bento grid -> Pricing -> FAQ) are forbidden. Layouts must reflect user task flows.
- **R-10 — Glassmorphism Dose Cap**: Frosted glass (`backdrop-blur`) is strictly capped at **maximum 1-2 elements per page**. The premier, authorized implementation is the **Floating Island Glass Capsule Header** and associated **Flyout Mega Menu Card**, utilizing high-grade dark translucency (`bg-neutral-950/80`, `backdrop-blur-xl saturate-180`, 1px `border-white/10`) to eliminate generic, monotonous edge-to-edge template navbars.
- **R-11 — Deliberate Border Radius**: Indiscriminate pill-shape addiction (`rounded-full` on standard cards, text inputs, and rectangular action buttons) is forbidden. Follow the structured 3-tier radius scale (6-8px inputs/buttons, 12-16px cards). *Architectural Exception*: The **Floating Island Navigation Capsule Bar** is the authorized, prestigious exception designed as an elevated hardware-style cockpit.
- **R-12 — Grounded Shadows**: Floating zero-gravity colored drop shadows (`shadow-2xl shadow-indigo-500/50`) are forbidden. Use crisp 1px borders paired with subtle directional elevation (`shadow-xs` / `shadow-sm`).
- **R-13 — Focus Glow Dose Cap**: Neon glow borders and radiating cards are capped at **maximum 1-2 focus elements** on the entire page.
- **R-14 — Purposeful Motion**: Perpetual floating loops and multi-stacked entrance animations on scroll (fade + slide + scale + bounce) are forbidden. Transitions must be snappy (150-250ms), purposeful, and honor `prefers-reduced-motion`.
- **R-15 — Action-Driven CTAs**: Generic CTAs (*Get Started*, *Learn More*, *Try Now*) are replaced with specific, outcome-oriented copy (*Create free account*, *Read API reference*, *Import repository*).
- **R-16 — Buzzword Elimination**: AI buzzwords (*unlock the power*, *seamless*, *robust*, *elevate*, *revolutionary*, *game-changer*, *next-level*, *delve*) are strictly eliminated in favor of concrete facts.
- **R-19 — Contextual Visuals & Isometric Machine Anatomy**: Generic Undraw/Storyset illustrations, 3D clay blob characters, and abstract "AI flowchart slop" (floating slabs or hollow boxes connected by arbitrary dotted arrows) are strictly forbidden when explaining technical architectures, algorithms, or protocols. Mandate the **Physical Isometric Anatomy Standard** ("The Object is the Explanation"): invent a concrete, high-density physical machine (test rig, dial gauge, gantry plotter, or pin-tumbler lock) with 4-tone shading, 40+ parts, lines that resolve, and live numeric readouts.
- **R-20 — Non-Functional Decorations**: Colored vertical accent stripes on card edges, trailing decorative button arrows (`→`), and floating ambient shapes are forbidden.
- **R-21 — Authentic Demos**: Marketing a tool without displaying the actual interface or executable product is forbidden.
- **R-22 — Dark Mode Rationale**: Dark mode is a conscious brand decision, not an automatic default chosen because it looks "developer-focused".
- **R-29 — Capsule Badges**: Pill badges containing "AI Powered", "Beta", or "New" with glowing dots are forbidden unless representing a verified functional runtime status.
- **R-30 — Redundant Eyebrows**: Pill badges parked directly above an H1 heading that merely repeat the category already stated in the headline are forbidden.
- **R-31 — Decorative Code Separators**: Banner comments, box-drawing separators (`// =======================`), and ALL CAPS workflow banners are forbidden in code comments.

---

### Tier 3: Quality Locks & Craftsmanship (C-1 to C-5)

- **C-1 — Intentionality**: Every visual, architectural, and copy decision has a reason that can be articulated. Defaulting because "the LLM suggested it" is rejected.
- **C-2 — Functional Completeness**: Every control works completely. No partial stubs or non-responsive interactions.
- **C-3 — Content-Driven Composition**: Every section exists because the product content requires it, not to satisfy a page template.
- **C-4 — Resilience**: The UI holds up in all 3 states (empty, loading, error), all themes, all responsive breakpoints (320px to 4K), and under keyboard-only navigation.
- **C-5 — Evidence Over Claims**: Anything presented as fact (numbers, testimonials, security) is verified or removed.

---

---

## UI & Visual Slop Deep-Dive (Antislop UI Canonical Reference)

The following diagnostic guide provides the exact **Tell**, **Why**, and **Fix** across all 7 UI/UX disciplines, directly incorporating the field-tested standards from `antislop-ui`:

### 1. Visual & Color Architecture
- **Generic Blue-Purple Gradient**:
  - *Tell*: Blue-to-purple, blue-to-cyan, or purple-to-pink gradients used as the primary hero background, button color, or full-page radial glow.
  - *Why*: The most over-represented color clich\u00e9 in AI training data. Signals "no brand identity" and marks an interface as synthetic at a glance.
  - *Fix*: Pull the color palette strictly from `DESIGN.md` or the product's identity. Gradients are permitted ONLY as a functional hierarchy separator with written rationale (R-01). Exactly ONE accent hue per view.
- **Excessive Glassmorphism**:
  - *Tell*: `backdrop-blur` stacked on navbars, hero cards, sidebars, modals, and badges simultaneously.
  - *Why*: Visual mud. Stacking translucent blurred layers ruins contrast and creates illegible muddy text on mobile GPUs.
  - *Fix*: Enforce the dose cap: maximum 1-2 glass surfaces per page (e.g. sticky header only). Use crisp solid surfaces (`bg-card` / `bg-background`) with 1px borders elsewhere (R-10).
- **Excessive Border Radius (Pill Addiction)**:
  - *Tell*: `rounded-full` or `rounded-3xl` applied to cards, search inputs, modal sheets, and rectangular action buttons.
  - *Why*: Pill-shaped rectangular containers waste corner padding and scream generic template.
  - *Fix*: Follow the structured 3-tier radius scale: **6-8px** for inputs, dropdowns, and buttons (`rounded-md` / `rounded-lg`); **12-16px** for cards and dialogs (`rounded-xl`); reserve `rounded-full` strictly for avatars and compact status chips (R-11).
- **Overly Soft Zero-Gravity Shadows**:
  - *Tell*: `shadow-2xl shadow-indigo-500/40` with 30px+ blur and colored glow, floating in zero gravity.
  - *Why*: Makes cards look detached from physical reality.
  - *Fix*: Replace diffuse colored shadows with a crisp 1px border (`border border-border/80`) paired with subtle directional elevation (`shadow-xs` or `shadow-sm`) (R-12).
- **Sterile Default**:
  - *Tell*: Plain gray text on stark white canvas with zero personality, no typographic contrast, and no intentional focal moment.
  - *Why*: The opposite extreme of slop: when an agent removes gradients, it collapses into boring wireframe defaults.
  - *Fix*: Declare positive **ENERGY**, **RHYTHM**, and **MOTION** dials. Add purposeful contrast, an authentic brand accent, and high typographic contrast.

### 2. Layout, Cadence & Components
- **Monotonous Centered Hero Section (The Hero Cliché)**:
  - *Tell*: Centered title + centered subtitle + 2 generic buttons side-by-side + static centered gray rectangle mockup below. Repeated mechanically across every generated website.
  - *Why*: The ultimate AI slop reflex. It causes instant visual fatigue and feels like a low-effort template.
  - *Fix*: Mandate selecting one of the **7 Dribbble-Grade Hero Archetypes** (Split-Screen 50/50 with 3D perspective tilt & floating live chips, Centered kinetic typography with 40% fold peek, Above-the-fold modular bento, Conversion inversion interactive utility hero, Editorial magazine split, Cinematic spatial 3D canvas, or Command-bar terminal).
- **Monotonous AI Landing Page Template**:
  - *Tell*: Hero -> 3 feature cards -> 3-step "How It Works" -> Bento Grid -> 3-tier Pricing -> FAQ -> 4-Column Footer. Every single time.
  - *Why*: Reflects training data defaults, not the product's real user journey.
  - *Fix*: Structure the page around actual user task flows (C-3). If there are no verified testimonials, omit the testimonials section entirely (R-18).
- **Copy-Paste Feature Cards**:
  - *Tell*: A 3-column row of cards, each containing: icon in rounded square + 1-sentence title + 2-sentence description.
  - *Why*: Visual wallpaper that users scroll right past.
  - *Fix*: Give different features varied visual weights based on importance: hero feature gets an interactive preview or deep screenshot; secondary features get compact list rows or data metrics.
- **Bento Grid Overuse**:
  - *Tell*: Cramming all content into an asymmetrical bento box layout for no functional reason.
  - *Why*: Bento layouts require asymmetric content (e.g., one huge chart, two small stats). Forcing uniform content into mismatched boxes looks ridiculous.
  - *Fix*: Use bento grids ONLY when content naturally possesses diverse spatial requirements.

### 3. Decorative Clichés & Iconography
- **Generic AI Icons**:
  - *Tell*: Sparkles (\u2728), stars, magic wands, robots, lightning bolts, and generic Lucide icon clones on every feature.
  - *Why*: Generic glyphs that communicate zero domain meaning.
  - *Fix*: Use domain-authentic icons directly tied to the action. If no specific icon fits, use no icon at all\u2014clean typography works best.
- **Trailing Button Arrows**:
  - *Tell*: Putting `\u2192` on every single button (`Get Started \u2192`, `Submit \u2192`, `Save \u2192`).
  - *Why*: Visual clutter.
  - *Fix*: Reserve directional arrows strictly for pagination, multi-step wizards, or external links.
- **Eyebrow Pill Badges**:
  - *Tell*: A rounded capsule badge directly above the `<h1>` stating "PRODUCTIVITY REVOLUTION" with a glowing neon dot.
  - *Why*: Pointless AI label shouting categories that the headline already explains.
  - *Fix*: Eliminate redundant eyebrows. Let the hero headline make the claim cleanly (R-30).
- **Decorative Status Dots**:
  - *Tell*: Pulsing green dot (`animate-ping`) next to "System Operational" when there is no real-time telemetry or WebSocket connection.
  - *Why*: Fake status dots violate honesty standards.
  - *Fix*: Only display status dots when backed by live health-check telemetry. Use solid, non-pulsing dots for static indicators.

### 4. App & Dashboard Architecture
- **Default Dashboard Shell**:
  - *Tell*: Left sidebar + top search bar + 4 stat cards with "+12% from last month" + area chart + generic table.
  - *Why*: Chosen before asking what the user actually needs to accomplish on the screen.
  - *Fix*: Design the dashboard around the primary user job-to-be-done. A billing dashboard needs invoice reconciliations; a server monitor needs latency p99 graphs.
- **Charts Without a Question**:
  - *Tell*: Wavy purple area chart with no units, no axis labels, and no business query it answers.
  - *Why*: Decorative filler masquerading as analytics.
  - *Fix*: Every chart must answer a concrete question (e.g., "Hourly API Error Rate (p99)"). Include explicit axes, timestamps, and units.

### 5. Motion & Animation Standards
- **Endless Pulses & Floating Loops**:
  - *Tell*: Cards or badges that pulse, bounce, or float continuously with no user trigger (`animate-pulse`, `animate-bounce`).
  - *Why*: Perpetual motion is visual noise that fatigues the user's eyes.
  - *Fix*: Motion must be triggered by user action (hover, press, scroll into view) and settle promptly (150-250ms). Never loop indefinitely unless showing a temporary loading spinner.
- **Prefe-Reduced-Motion**:
  - *REQUIRED*: Always wrap transitions in `@media (prefers-reduced-motion: reduce)` or use Tailwind `motion-reduce:transition-none`.

### 6. Web Baseline & Production Checklist
- [x] Valid semantic HTML5: `<header>`, `<nav>`, `<main>`, `<footer>`, `<button>` for actions, `<a>` for links.
- [x] Explicit `width` and `height` on all media elements (CLS = 0).
- [x] Hero image loaded with `fetchpriority="high"`, never `loading="lazy"` (LCP < 2.5s).
- [x] Accessible form labels: Every `<input>` has a matching `<label for="...">`.
- [x] Touch targets measure at least 44x44px.

---

## The Liveliness Toolkit: Dials, Levers & Design Read

A filter can remove slop, but it cannot add energy. Removing slop leaves a void, and language models fill that void with their most generic output (the sterile default). Liveliness must be **added** deliberately through positive requirements, not bans.

### Three Dials (Discrete Enforceable 1 to 3 Scale)

Every design must declare three dials explicitly, derived from `DESIGN.md` or the Design Read, and hold them from the first section to the last:

| Dial | 1 (Calm) | 2 (Balanced) | 3 (Bold) | What it answers |
| :--- | :--- | :--- | :--- | :--- |
| **ENERGY** | Linear, GOV.UK (Monochrome, quiet surfaces, restrained single accent, high whitespace) | Stripe, Vercel (Controlled dual-tone, crisp contrast, focused focal moments) | Awwwards, agency portfolio (High-chroma accents, rich tonal depth, dramatic typographic scale) | How hard does this design say hello? |
| **RHYTHM** | Uniform grid, predictable reading flow | Consistent grid with intentional composition breaks | Asymmetric, mixed editorial layouts, syncopated modular grids | How much do sections change from each other? |
| **MOTION** | Hover states only, instant utilitarian transitions (100ms) | Scroll-reveal, tactile press scales (`scale-[0.98]`, 150-250ms) | Parallax, sticky pin choreography, fluid spring physics | How much motion is present, and why? |

*Why 3 levels and not 10? A human reviewer and an AI agent can reliably verify binary checkable conditions: "is this section uniform or varied?" They cannot reliably judge "is this a 6 or a 7?". Three discrete levels make liveliness strictly enforceable.*

### The 5 Visual Levers (Transforming Dials into Decisions)
1. **One Focal Point per Screen**: Exactly one element is clearly the most important on every screen; all other elements defer to it.
2. **Hierarchical Contrast**: Size, weight, and color are differentiated on purpose to guide reading gravity, never randomized.
3. **Whitespace as Structure**: Empty space is used actively to separate and establish section cadence, not left over as accidental voids.
4. **One Deliberate Accent**: Exactly one accent color or gesture used sparingly at key moments. Zero accents is sterile; an accent everywhere is slop.
5. **Identity Motif**: One specific, repeated pattern, gesture, or typographic voice that makes the interface unmistakably belong to the product.

### Design Read Protocol (Mandatory Before Generation)
Before generating any UI component or page layout, declare the one-line Design Read:

> `Reading this as: <page kind> for <audience>, in a <visual language> style, dial <ENERGY/RHYTHM/MOTION>.`

*Example*: `"Reading this as: B2B SaaS analytics dashboard for engineering leads, in a Linear-style high-density language, dial ENERGY 2 / RHYTHM 2 / MOTION 1."*
- **Direction Exists (`DESIGN.md` or user brief)**: Infer the dials from it and proceed.
- **Direction Is Ambiguous**: Ask exactly ONE decisive question with concrete options (e.g., *"Should this feel closer to Linear-clean (Calm) or Stripe-vibrant (Balanced)?"*).
- **Direction Is Absent & Cannot Ask**: Label output as *"draft without direction"* and set the honest default dials: **ENERGY 1 / RHYTHM 1 / MOTION 1** (R-37).

---

### The 6 Proven Design Archetypes (Zero Monotony Standard)

Every interface must anchor itself in one coherent archetype to maintain stylistic unity:

#### 1. Archetype A: High-Precision Developer Tooling (Linear, Raycast, Vercel)
- **Palette**: Deep matte charcoal/zinc (`bg-neutral-950` / `bg-neutral-900`), crisp 1px borders (`border-neutral-800`), high contrast text.
- **Geometry**: Compact 6-8px radii (`rounded-md` / `rounded-lg`), tight padding, monospace metadata chips (`font-mono text-xs`).
- **Tactile Feel**: Keyboard shortcut pills (`<kbd>⌘K</kbd>`), instant hover highlights, subtle active press feedback (`active:scale-[0.99]`).
- **Dials Baseline**: ENERGY 2 | RHYTHM 3 | MOTION 2.

#### 2. Archetype B: Refined SaaS & FinTech (Stripe, Ramp, Mercury)
- **Palette**: Pure white or deep obsidian canvas, single deliberate conversion hue (emerald, indigo, or cobalt), 10% opacity badge fills.
- **Geometry**: 8-12px radii, tabular numerals on all amounts (`tabular-nums`), strict 4px/8px baseline rhythm.
- **Tactile Feel**: Pristine typography contrast (bold geometric display headers with neutral body), authentic ledger models.
- **Dials Baseline**: ENERGY 3 | RHYTHM 3 | MOTION 2.

#### 3. Archetype C: Human Interface & Modern Editorial (Apple HIG, Notion, Arc)
- **Palette**: Warm neutrals (stone, warm zinc, slate), natural breathing room, soft borders.
- **Geometry**: Generous padding, relaxed line-height (`leading-relaxed`), clean SVG iconography with consistent 1.5px/2px stroke weight.
- **Tactile Feel**: Physical tactile button feedback (`active:scale-[0.98] transition-transform duration-75`).
- **Dials Baseline**: ENERGY 3 | RHYTHM 4 | MOTION 3.

#### 4. Archetype D: High-Density Analytics & Operations (Datadog, Cloudflare)
- **Palette**: Neutral dark canvas, high-contrast semantic indicators (green/amber/red), color-blind safe palettes.
- **Geometry**: Ultra-compact padding (`px-3 py-1.5`), split panes, explicit filter toolbars, zero decorative fluff.
- **Tactile Feel**: High-contrast sparklines, multi-level breadcrumbs, tabular data grid alignment.
- **Dials Baseline**: ENERGY 2 | RHYTHM 2 | MOTION 1.

#### 5. Archetype E: Cosmic Evidence & Interactive Utility (NiubiGEO, Perplexity, Cursor)
- **Palette**: Deep Cosmic Obsidian (`#080a0f`), layered dark slate navy panels (`#11141e` & `#181b29`), razor 1px borders (`#272b3c`), dual cyber accents: Electric Lavender (`#b7a0ff` for brand & active actions) + Emerald Jade (`#7ce4b0` for verified evidence & live signals), crisp off-white text (`#f5f4fa`).
- **Geometry**: Layered elevation with 1px hairline borders, `rounded-xl` (12px) container shells, compact status badges.
- **Tactile Feel**: **Conversion Inversion Hero** (functional interactive setup/diagnostic input widget embedded directly on the hero fold `#product-setup`), **Actionable Evidence Bento Grid** (brand visibility signal dot, description accuracy tag cloud, multi-LLM citations [ChatGPT, Claude, Gemini, Perplexity], priority action checklist), arrow hover nudges (`lucide-arrow-right` shifts +4px), radar pulse rings.
- **Anti-Monotony Invariant**: Never render an empty static hero with boilerplate "Sign Up". Provide immediate interactive value on the fold.
- **Dials Baseline**: ENERGY 3 | RHYTHM 3 | MOTION 2.

#### 6. Archetype F: Spacious Collaborative Enterprise (Monday.com, Asana)
- **Palette**: Vibrant Primary Blue (`#0073ea`), clean snow white canvas (`#ffffff`), soft fog card surfaces (`#f9f9f9`/`#f5f6f8`), deep obsidian footer (`#111111`).
- **Geometry**: Expansive 12px-16px card radiuses, generous 80-120px vertical section spacing, Figtree/Inter typography.
- **Tactile Feel**: Tactile color-coded workflow chips, playful progress pills, friendly rounded avatars.
- **Dials Baseline**: ENERGY 3 | RHYTHM 2 | MOTION 2.

---

## Specialized Domain Sub-Disciplines

### Sub-Discipline 1: Code Comments Hygiene
- **Scope Guardrail**: This filter modifies only comments; never touch executable code, identifiers, formatting, or logic.
- **Eliminate AI Comment Slop**:
  - ❌ Decorative box banners (`// =====================`, `/* ----- ROUTES ----- */`).
  - ❌ Restating the obvious (`// Increment count` above `count++`, `// User class` above `class User`).
  - ❌ Workflow step narration (`// Step 1: Validate`, `// Step 2: Query DB`, `// Finally return`).
  - ❌ Empty labels (`// Business logic`, `// Helper function`, `// Important note`).
  - ❌ Vague placeholders (`// TODO: Improve this later`, `// Add more validations`).
  - ❌ Signature echoing in JSDoc/docstrings (`@param price The price`, `@returns The total`).
  - ❌ Decorative emojis in comments (`// ✅ Validated`, `// 🚀 Performance boost`).
  - ❌ End-of-block markers (`} // end if`, `# end function`).
- **Preserve Real Engineering Value**:
  - ✅ Comments explaining **WHY** (domain invariants, security boundaries, race condition workarounds, upstream vendor bug workarounds).
  - ✅ Actionable TODOs with clear scope and context: `// TODO(auth): migrate to session tokens when v2 endpoint ships`.

---

### Sub-Discipline 2: Copywriting & Prose Sanitation
- **Eliminate AI Vocabulary & Hype Bingo**:
  - Replace inflated verbs (*unlock, elevate, empower, delve, showcase, revolutionize*) with concrete human actions (*use, build, see, manage*).
  - Eliminate significance inflation (*"marking a pivotal moment", "ushering in a new era"*).
  - Eliminate unsourced social proof (*"Trusted by thousands of developers"* without named logos).
  - Eliminate weasel attributions (*"Experts say", "Industry observers note"*).
  - Strict ban on em dashes (`—`) in all copy (R-02).
- **Before / After Matrix**:
  - 🔴 *Before*: "Unlock the power of next-generation AI to seamlessly elevate your workflow — revolutionizing team productivity."
  - 🟢 *After*: "Automate ticket triage and sync status updates across your engineering team in real time."

---

### Sub-Discipline 3: Human & Accessibility Engineering
- **WCAG 2.2 AA Contrast Enforcement**:
  - Minimum 4.5:1 for body text; minimum 3:1 for large text (≥18px).
  - Interactive element borders and focus rings must meet minimum 3:1 contrast against adjacent background.
- **Automated Contrast Check**: Run `python scripts/contrast-check.py "#HEX1" "#HEX2"`.
- **Keyboard Navigation & Trap Prevention**:
  - All interactive elements must be accessible via keyboard (`Tab`, `Enter`, `Space`, `Escape`).
  - Never trap focus in dialogs without an `Escape` key handler and clear close button.
  - Interactive elements must declare clear `focus-visible` ring indicators.

---

### Sub-Discipline 4: Mobile & Responsive Layout Ergonomics
- **Continuous Viewport Reflow**: Layouts must look intentional from 320px to 2560px.
- **Fluid Typography**: Use CSS `clamp()` (`clamp(1.5rem, 4vw + 1rem, 3rem)`) instead of static pixel jumps.
- **Touch Target Law**: All interactive elements must measure at least **44x44px** in physical touch area.
- **Dynamic Viewport Height**: Always use `100dvh` (or `min-h-dvh`) instead of `100vh` to prevent mobile address bar overlap.

---
