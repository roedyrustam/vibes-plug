# Tailwind CSS v4 Advanced Utilities, Migration & Blueprints

#### 2. Advanced Utilities
Utilize v4-native features instead of custom CSS where possible:
- **3D Transforms**: Use `perspective-1000`, `rotate-x-12`, `transform-3d`, `backface-hidden`.
- **Color Mix**: Use inline mixing: `text-[color-mix(in_oklch,blue_70%,white)]`.
- **Container Queries**: Use `@container` on the parent, `@sm:grid-cols-2` on children.
- **Auto-sizing**: Use `field-sizing-content` for dynamically sizing textareas.

#### 3. Migration (v3 to v4)
When upgrading older codebases:
1. Run `npx @tailwindcss/upgrade` automatically.
2. Manually verify `tailwind.config.js` logic is perfectly translated to `@theme` CSS variables.
3. Replace deprecated `addVariant` plugin code with `@variant` CSS directives:
   ```css
   @variant hocus (&:hover, &:focus);
   @variant dark (&:where(.dark, .dark *));
   ```

#### 4. Performance Directives
- **Zero Configuration**: Rely on v4's automatic content detection. Do not manually specify content paths.
- **Specificity**: Use `@layer utilities` strictly when custom CSS requires Tailwind's specificity tier.
- **No `@apply` Abuse**: Avoid `@apply` in loops or highly repeated components; use HTML utility classes to leverage Lightning CSS tree-shaking.

#### 5. Bootstrap to Tailwind Migration Guide
1. **Analyze the Legacy Structure**:
   - Identify the version of Bootstrap being used.
   - Locate custom CSS files that override Bootstrap defaults.
   - Identify interactive components (modals, dropdowns, tooltips, tabs, carousels) that rely on Bootstrap's JavaScript or jQuery.
2. **Setup Modern Tools**:
   - Ensure **Tailwind CSS v4** is properly set up in the project (e.g., via CDN for simple projects, or PostCSS/Vite for build steps).
   - Inject **Alpine.js** via CDN or module bundler to handle interactivity.
3. **Migration Strategy**:
   - **Grid & Layout**: Convert Bootstrap grids (`container`, `row`, `col-*`) to Tailwind flexbox (`flex`, `flex-col`, `gap-*`) or CSS Grid (`grid`, `grid-cols-*`).
   - **Spacing & Typography**: Map Bootstrap spacing (`m-3`, `p-4`) to Tailwind spacing (`m-4`, `p-6`—noting scale differences). Map typography utilities (`text-center`, `font-weight-bold`) to Tailwind equivalents (`text-center`, `font-bold`).
   - **Colors**: Update Bootstrap semantic colors (`primary`, `success`, `danger`) to Tailwind color palettes (e.g., `blue-600`, `green-500`, `red-500`) or define custom themes in CSS variables for Tailwind v4.
   - **Components**: Rebuild Bootstrap components (cards, buttons, alerts, navbars) using Tailwind utility classes to match or improve the original design.
4. **Interactivity with Alpine.js**:
   - Remove jQuery and Bootstrap JS dependencies.
   - Replace interactive Bootstrap components with Alpine.js data and directives.
   - **Dropdowns**: Use `x-data="{ open: false }"` and `@click="open = !open"`.
   - **Modals**: Use Alpine.js to manage the open state and handle background overlays and click-away events (`@click.outside`).
   - **Tabs**: Manage active tab state with `x-data="{ tab: 'home' }"`.
5. **UI/UX Modernization & Skill Integration**:
   - Do NOT just do a 1:1 translation of Bootstrap classes. The goal is to elevate the design.
   - You MUST orchestrate and apply guidelines from other UI/UX skills (`design-system-architect`, `ui-ux-pro-max`, and `hig`).
   - Implement Human Interface Guidelines (HIG) principles: Hierarchy, Harmony, and Consistency.
   - Use vibrant colors, smooth micro-animations, glassmorphism (if appropriate), and modern typography to "WOW" the user.
6. **Quality Assurance**:
   - Verify that responsive design behaves correctly across breakpoints (`sm:`, `md:`, `lg:`).
   - Ensure interactive components (modals, dropdowns) feel premium with Alpine.js transitions (`x-transition`).

#### 6. Sovereign Anti-Slop Directives for Tailwind v4
Enforces zero-tolerance code standards for utility-first styling:
- **No Arbitrary Value Hacks**: Ban arbitrary values (e.g., `p-[13px]`, `w-[372px]`, `text-[15px]`) when canonical spacing or typography scales exist. If a custom dimension is truly needed, declare it once in `@theme` as a semantic CSS variable token.
- **Accessible Focus Indicator Law**: Never use `focus:outline-none` alone. You MUST pair it with `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-500` (or `ring-indigo-500`) or an explicit high-contrast focus indicator.
- **Zero Div-Soup Wrapper Bloat**: Do not nest redundant layout wrappers (`<div className="w-full"><div className="flex">...</div></div>`). Leverage modern CSS grid and subgrid directly on semantic containers (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`).
- **Ban AI Gradient Slop**: Never apply generic cliché AI gradients (`bg-gradient-to-r from-purple-600 to-indigo-600` or `from-violet-500 to-fuchsia-500`) as default backgrounds. Use deliberate, brand-specific color palettes using OKLCH color spaces.
- **Mandatory 5 Interactive States**: Interactive elements (buttons, inputs, links) must declare utility variants for all 5 lifecycle states: default, hover (`hover:`), active/press (`active:`), keyboard focus (`focus-visible:`), and disabled (`disabled:pointer-events-none disabled:opacity-50`).
- **No Responsive Layout Clipping**: Avoid fixed hardcoded widths (`w-[600px]`); use fluid responsive primitives (`max-w-2xl w-full mx-auto`) and container queries (`@container`) to ensure zero horizontal scroll on mobile viewports.


#### 7. Sovereign Visual Hierarchy Utilities & Recipes
Implement production-grade visual hierarchy using concise, reusable Tailwind v4 utility clusters:

- **Modular Typographic Scale with Optical Tracking**:
  - *Eyebrow Label*: `text-[11px] font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400`
  - *Hero / Display 1*: `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 leading-[1.08]`
  - *Section Title (H2)*: `text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-snug`
  - *Card Title (H3)*: `text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100`
  - *Body Paragraph*: `text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed`
  - *Tabular Metric*: `text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-neutral-900 dark:text-neutral-50`

- **60-30-10 Color Layering Recipes**:
  - *60% Canvas*: `bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100`
  - *30% Surface Cards*: `bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs`
  - *10% Primary CTA (Single Focal Accent)*: `bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-100 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-offset-2`
  - *Secondary Action (Ghost/Outline)*: `border border-neutral-200 dark:border-neutral-700 bg-transparent text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800`

- **Gestalt Proximity Spacing Clusters**:
  - *Label to Input*: `flex flex-col gap-1.5`
  - *Form Fieldsets*: `space-y-4` or `space-y-6`
  - *Card Padding vs Child Gap*: `p-6 space-y-4` (container padding > child separation)
  - *Page Sections*: `py-16 sm:py-24 space-y-12`

#### 7. Material Design 3 (M3) System Mapping in Tailwind v4
Tailwind CSS v4 seamlessly implements Google Material Design 3 (M3) tokens inside `@theme` without external UI dependencies:

> **Code Blueprint #1** (`css`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

**M3 Component Patterns with Tailwind v4 Utilities:**
```html
<!-- M3 Filled Button (High Emphasis Primary CTA) -->
<button class="bg-md-primary text-md-on-primary rounded-md-full px-6 h-10 font-medium inline-flex items-center gap-2 transition hover:brightness-110 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2 disabled:opacity-38 disabled:pointer-events-none">
  Primary Action
</button>

<!-- M3 Tonal Button (Medium-High Emphasis Secondary) -->
<button class="bg-md-secondary-container text-md-on-secondary-container rounded-md-full px-6 h-10 font-medium inline-flex items-center gap-2 transition hover:brightness-95 active:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-md-primary focus-visible:ring-offset-2">
  Tonal Action
</button>

<!-- M3 Elevated Card with Surface Container Hierarchy -->
<div class="bg-md-surface-container rounded-md-lg p-6 shadow-md-elevation-1 hover:shadow-md-elevation-2 transition-shadow">
  <h3 class="text-lg font-medium text-slate-900 dark:text-slate-100">Elevated Card</h3>
  <p class="text-sm text-slate-600 dark:text-slate-400 mt-2">Layered with M3 tonal surface container and ambient elevation.</p>
</div>
```


#### NiubiGEO Cosmic Evidence Architecture Token Preset (Tailwind CSS v4)
Deploy this preset to eliminate visual monotony on dark mode developer tools and AI landing pages:

```css
@import "tailwindcss";

@theme {
  /* NiubiGEO Cosmic Obsidian Palette */
  --color-canvas-obsidian: #080a0f;
  --color-panel-navy: #11141e;
  --color-panel-navy-elevated: #181b29;
  --color-border-hairline: #272b3c;
  --color-text-crisp: #f5f4fa;
  --color-text-dim: #979aaf;
  
  /* Dual Dynamic Cyber Accents */
  --color-accent-lavender: #b7a0ff;    /* Primary brand actions & active states */
  --color-accent-jade: #7ce4b0;        /* Evidence verification & live pulses */
  --color-glow-violet: #76508d;        /* Focused micro-interactions */
}
```

**Component Patterns with Tailwind v4 Utilities:**
```html
<!-- NiubiGEO Embedded Diagnostic Input Card -->
<div class="rounded-2xl border border-[#272b3c] bg-[#11141e] p-6 shadow-2xl">
  <div class="flex items-center justify-between border-b border-[#272b3c] pb-4">
    <span class="text-sm font-semibold text-[#f5f4fa]">AI Visibility Diagnostic</span>
    <span class="inline-flex items-center gap-1.5 rounded-full border border-[#7ce4b0]/20 bg-[#7ce4b0]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#7ce4b0]">
      <span class="h-1.5 w-1.5 rounded-full bg-[#7ce4b0] animate-pulse"></span>
      Ready
    </span>
  </div>
  <div class="mt-4 flex gap-2">
    <input type="text" placeholder="https://yourproduct.com" class="flex-1 rounded-lg border border-[#272b3c] bg-[#181b29] px-3.5 py-2.5 text-xs text-[#f5f4fa] placeholder-[#979aaf] focus:border-[#b7a0ff] focus:outline-none" />
    <button class="cursor-pointer rounded-lg bg-[#b7a0ff] px-4 py-2.5 text-xs font-semibold text-[#080a0f] hover:bg-[#c9b7ff] active:scale-[0.98] transition">Analyze</button>
  </div>
</div>
```

#### Adaptive Container Query (`@container`) & `@starting-style` Entry Animation Recipe
```html
<!-- Container Query Root with Zero-JS CSS @starting-style Entry -->
<div class="@container w-full max-w-xl mx-auto p-4">
  <div class="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 shadow-xl transition-all duration-300 starting:opacity-0 starting:scale-95 flex flex-col @sm:flex-row @sm:items-center @sm:justify-between gap-4">
    <div class="space-y-1">
      <span class="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">Cluster Status</span>
      <h4 class="text-base font-bold text-white">Compute Node US-Central</h4>
      <p class="text-xs text-neutral-400">Adaptive layout responding to container width, not viewport.</p>
    </div>
    <div class="flex items-center gap-3">
      <span class="text-2xl font-extrabold tabular-nums text-white">99.98%</span>
      <button type="button" class="cursor-pointer rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.97] transition">Inspect</button>
    </div>
  </div>
</div>
```

### Hard Guardrails (Declarative Invariants)
1. **Zero Legacy `tailwind.config.js` in Tailwind CSS v4**:
   - In Tailwind CSS v4, all theme tokens MUST be configured CSS-first via `@theme` directives in CSS files (`@import "tailwindcss";`). Never generate or accept `tailwind.config.js` or `tailwind.config.ts` files.
2. **Explicit Interactive Focus Rings**:
   - Every interactive utility chain suppressing default outline (`focus:outline-none` or `outline-none`) MUST include an explicit `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-<token>` pair.
3. **Mandatory Tabular Numerals**:
   - All numerical cards, metrics, timestamps, and currency amounts rendered with Tailwind utilities MUST include `tabular-nums`.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `tailwind-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `multimodal-spatial-video-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.
