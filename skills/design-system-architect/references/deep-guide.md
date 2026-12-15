# design-system-architect — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Design Token Foundation (Tailwind v4 + OKLCH)

> **Code Blueprint #1** (`css`, 69 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).


### Material Design 3 (M3) Complete Architecture (https://m3.material.io/)
When implementing or adhering to **Google Material Design 3 (Material You)**, strictly apply the 8 foundational pillars and token system:

#### 1. 3-Tier Token Architecture
M3 organizes design tokens into three strict tiers:
- **Reference Tokens (`md.ref.*`)**: Primitive building blocks storing raw values (e.g. `md.ref.palette.primary40: #6750A4`).
- **System Tokens (`md.sys.*`)**: Context-aware decisions that dynamically adapt between light and dark modes (e.g. `md.sys.color.primary`, `md.sys.elevation.level2`, `md.sys.shape.corner-large`).
- **Component Tokens (`md.comp.*`)**: Element-specific styling attributes (e.g. `md.comp.filled-button.container.color: var(--md-sys-color-primary)`).

#### 2. Dynamic Color & Algorithmic HCT (Hue, Chroma, Tone)
M3 replaces RGB/HSL color matching with the perceptually uniform **HCT space**. Tone (0 to 100) dictates absolute luminance, mathematically guaranteeing WCAG contrast across all hues:
- Difference of $\Delta \text{Tone} \ge 40$ guarantees $\ge 3:1$ contrast (large text/graphics).
- Difference of $\Delta \text{Tone} \ge 50$ guarantees $\ge 4.5:1$ contrast (standard body text).

Dynamic color extraction pipeline from seed color via `@material/material-color-utilities`:
```typescript
import { argbFromHex, themeFromSourceColor } from '@material/material-color-utilities';

// Generate 5 core tonal palettes from a single brand seed
const theme = themeFromSourceColor(argbFromHex('#6750A4'));
// Schemes contain full light/dark role maps:
// theme.schemes.light.primary, theme.schemes.dark.primary
```

#### 3. Complete 25+ Color Roles & Surface Container Tier
Never use static hex colors. Map all elements to semantic M3 color roles:
- **Accent Keys & Containers**:
  - `primary` / `on-primary` (High-emphasis CTA)
  - `primary-container` / `on-primary-container` (Medium-high emphasis fill)
  - `secondary` / `on-secondary` (Filter chips, secondary elements)
  - `secondary-container` / `on-secondary-container` (Active nav pill, subtle highlight)
  - `tertiary` / `on-tertiary` (Balanced contrasting accent, creative accents)
  - `tertiary-container` / `on-tertiary-container` (Callouts, tags, contextual banners)
  - `error` / `on-error` & `error-container` / `on-error-container` (Alerts, validation errors)
- **Modern Surface Container Hierarchy (Zero-Shadow Elevation)**:
  Modern M3 deprecates heavy drop shadows in favor of **Surface Container Tonal Tiers**:
  - `surface-dim` (Tone 87 L / Tone 6 D): Background grounding
  - `surface` (Tone 98 L / Tone 6 D): Baseline surface
  - `surface-bright` (Tone 98 L / Tone 24 D): High-contrast surface
  - `surface-container-lowest` (Tone 100 L / Tone 4 D): Contained elements on dark canvas
  - `surface-container-low` (Tone 96 L / Tone 10 D): Contained cards, grouped lists
  - `surface-container` (Tone 94 L / Tone 12 D): Default cards, dialogs, bottom sheets
  - `surface-container-high` (Tone 92 L / Tone 17 D): Floating search bars, action popups
  - `surface-container-highest` (Tone 90 L / Tone 22 D): Top-level modal overlays
- **Borders & Outlines**:
  - `outline`: High-contrast borders (text field boundaries, unselected buttons).
  - `outline-variant`: Subtle dividers, table row borders, card outlines.

#### 4. Elevation & Surface Tinting (Levels 0–5)
Elevation conveys z-axis separation using **surface tinting** (primary color blended onto surface) and ambient diffuse shadow:
- **Level 0 (0dp)**: Flat surface, 0% tint overlay, no shadow.
- **Level 1 (1dp)**: Resting cards, search bar, 5% tint overlay, `box-shadow: 0 1px 3px rgba(0,0,0,0.12)`.
- **Level 2 (3dp)**: Hovered cards, small menus, 8% tint overlay, `box-shadow: 0 2px 6px rgba(0,0,0,0.15)`.
- **Level 3 (6dp)**: Floating Action Button (FAB), 11% tint overlay, `box-shadow: 0 4px 12px rgba(0,0,0,0.18)`.
- **Level 4 (8dp)**: Active/pressed FAB, 12% tint overlay, `box-shadow: 0 6px 16px rgba(0,0,0,0.20)`.
- **Level 5 (12dp)**: Modal dialogs, time pickers, 14% tint overlay, `box-shadow: 0 8px 24px rgba(0,0,0,0.24)`.

#### 5. Typography Scale (15 Baseline + 15 Emphasized)
M3 defines 5 type roles in Large, Medium, Small with strict optical sizing and tracking:
- `display-large` (57px/64px -0.25 tracking) | `display-medium` (45px/52px) | `display-small` (36px/44px)
- `headline-large` (32px/40px) | `headline-medium` (28px/36px) | `headline-small` (24px/32px)
- `title-large` (22px/28px) | `title-medium` (16px/24px 0.15 tracking) | `title-small` (14px/20px 0.1 tracking)
- `body-large` (16px/24px 0.5 tracking) | `body-medium` (14px/20px 0.25 tracking) | `body-small` (12px/16px 0.4 tracking)
- `label-large` (14px/20px 0.1 tracking, weight 500) | `label-medium` (12px/16px 0.5 tracking) | `label-small` (11px/16px 0.5 tracking)

#### 6. Shape Scale & Corner Radii
Corner radius communicates component structure:
- `corner-none`: 0px (Full-bleed images, dividers)
- `corner-extra-small`: 4px (Text fields, snackbars, autocomplete)
- `corner-small`: 8px (Chips, tooltips)
- `corner-medium`: 12px (Cards, compact dialogs)
- `corner-large`: 16px (Navigation drawers, modal bottom sheets, standard FABs)
- `corner-extra-large`: 28px (Large modal dialogs, date/time pickers)
- `corner-full`: 9999px (Pill buttons, badges, active search bar, navigation indicators)

#### 7. Adaptive Window Size Classes
M3 adapts navigation and layout structures according to window size classes:
- **Compact (< 600dp)**: Mobile portrait. Navigation Bar (bottom 80dp), 16dp screen margins, 4-column layout.
- **Medium (600–839dp)**: Tablets & foldables. Navigation Rail (side 80dp), 24dp margins, 8-column layout.
- **Expanded (≥ 840dp)**: Desktops & landscape tablets. Persistent Navigation Drawer (280–360dp), 24dp margins, 12-column layout, multi-pane list-detail views.

#### 8. M3 Tailwind v4 `@theme` Mapping Architecture
> **Code Blueprint #2** (`css`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).


### Component Architecture

#### Headless + Styled Pattern (Base UI 1.x / Radix UI)
Use headless primitives for accessibility, apply styles via Tailwind + CVA:

> **Code Blueprint #3** (`typescript`, 46 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).


### Component Layout (Container Queries over Media Queries)
Avoid `@media` queries for internal component styling. Use **CSS Container Queries (`@container`)** so components respond to their wrapper, not the viewport. This makes components truly reusable anywhere.
```tsx
// Example of a container-aware component using Tailwind v4
<div className="@container">
  <div className="flex flex-col @md:flex-row gap-4">
    <div className="p-4 bg-surface rounded-xl">Fluid Card</div>
  </div>
</div>
```


### shadcn/ui Registry — Distributable Components (2026)

shadcn/ui v2 introduces a **registry** system — distribute your components as a shareable library that others can `npx shadcn add` into their projects:

> **Code Blueprint #4** (`json`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

```bash
# Users install your components directly
npx shadcn add https://ui.myapp.com/registry.json button
npx shadcn add https://ui.myapp.com/registry.json card dialog
```


### Base UI 1.x — Unstyled Accessibility Primitives
Base UI (from MUI team) is the 2026 alternative to Radix UI with React 19 native support:
> **Code Blueprint #5** (`typescript`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).


### The 4 Pillars of UI Components Catalog

#### 1. Input Controls (Buttons, Inputs, Selects)
- **Visual States**: Explicitly define `default`, `hover`, `active`, `focus`, `disabled`, and `error`.
- **Validation**: Display inline validation on blur using `aria-invalid` and `aria-describedby` (React Hook Form + Zod).
- **Touch Targets**: Minimum 44×44px (WCAG 2.5.8), M3 recommends 48×48px.
- **M3 Integration**: Use M3 button tiers (Filled, Tonal, Elevated, Outlined, Text) and FABs for primary actions.

#### 2. Navigation (Navbars, Tabs, Command Palettes)
- **Command Palette**: Add `⌘K` command menu via `cmdk`.
- **Responsive Layout**: Bottom nav (<768px), collapsible rail (tablet), full sidebar (desktop).
- **Smooth Page Transitions**: In Next.js 16, leverage `<Link viewTransition>` for layout morphing.
- **Active State**: Clear high-contrast indicator with `role="navigation"` and `aria-current="page"`.

#### 3. Information & Feedback (Toasts, Skeletons, Empty States)
- **Toasts**: Use **Sonner**; cap at max 3 concurrent visible toasts. Auto-dismiss success, keep errors persistent.
- **Loading UX**: Use layout-matching Skeletons over spinners to eliminate Cumulative Layout Shift (CLS).
- **Empty States**: Clear illustration, contextual message, and primary CTA.

#### 4. Containers & Layout (Cards, Modals, Sheets)
- **Modals & Dialogs**: Radix UI / Base UI Dialog with automatic focus trapping and background scroll lock.
- **Sheets / Drawers**: Bottom sheet for mobile secondary actions; side sheet on desktop.
- **Cards**: Flat border or subtle shadow (`shadow-sm`); avoid heavy drop shadows in light mode.


### WCAG 2.2 Accessibility Checklist
- [ ] All interactive elements have visible focus indicators (`ring-2`).
- [ ] Color contrast ≥ 4.5:1 (text), ≥ 3:1 (large text / UI components).
- [ ] All images have `alt` text; decorative images have `alt=""`.
- [ ] All form inputs have associated `<label>` elements.
- [ ] Keyboard navigation works for all interactions (Tab, Enter, Space, Escape, Arrow keys).
- [ ] `aria-label` or `aria-labelledby` on icon buttons.
- [ ] Modals trap focus and restore it on close.
- [ ] No content relies on color alone to convey information.
- [ ] Touch targets ≥ 24×24px (WCAG 2.2 new requirement).

