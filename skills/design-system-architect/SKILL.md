---
name: design-system-architect
description: "UI design systems, design tokens, headless primitives, and WCAG 2.2 / Sistem desain UI, token desain, headless primitives, dan WCAG 2.2."
author: "Roedy Rustam"
version: "4.8.0"
---

# Design System Architect (2026 Edition — shadcn/ui Registry)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- **`modern-web-guidance`**: Search and enforce 2026 web platform best practices before building UI primitives.
- **`modern-css-native-expert`**: Pure CSS anchor positioning, `@starting-style`, and top-layer transitions.
- **`tailwind-expert`**: Translates design tokens into CSS-first `@theme` variables.
- **`ui-ux-pro-max`**: Design intelligence, F/Z scan patterns, 60-30-10 color layering, and typography scales.
- **`visual-ui-auditor`**: Automated multimodal vision auditing and 20-point rubric verification.
- **`anti-slop`**: Eliminates AI visual clichés (Pillar 7), pill-button addiction, and fake states.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Continuous lifecycle orchestration.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `screenshot-to-code-expert`, `website-design-cloner`, `documentation-site-expert`, `rich-text-editor-expert`

### Description
Expert guide for building and maintaining scalable UI design systems. Covers design tokens with OKLCH and Tailwind v4 `@theme`, **Material Design 3 (M3)** integration, headless component primitives (Radix UI, **Base UI 1.x**), **shadcn/ui registry** for distributable component libraries, CVA for type-safe variants, and WCAG 2.2 accessibility compliance.

### Trigger Conditions
- Building a shared UI component library from scratch.
- Setting up design tokens (colors, typography, spacing) with Tailwind v4.
- Applying Material Design 3 (M3) principles (https://m3.material.io/).
- Using headless primitives (Radix UI, Base UI 1.x) with custom styling.
- Distributing components via the **shadcn/ui registry** format.
- Auditing a component library for WCAG 2.2 accessibility compliance.
- Enforcing `anti-slop` quality standards on component primitives and tokens.

### Anti-Slop Component Design Contract
- **Zero Div-Soup Primitives**: Build exclusively on accessible headless primitives (Radix UI, Base UI 1.x) using semantic HTML (`<button>`, `<dialog>`, `<nav>`, `<input>`).
- **Visual Hierarchy & Surface Layering Contract**: Enforce explicit surface container tiers (Canvas L0, Card L1, Raised L2, Overlay L3) with crisp 1px solid borders (`border-border`) and directional micro-shadows (`shadow-xs`). Ban muddy 30px black shadows and ungrounded neon glow orbs.
- **Single Focal Primary Action**: Component presets must enforce a single primary CTA variant per view; secondary and tertiary actions must map to outline, tonal, or ghost variants.
- **Floating Island Capsule Header & Flyout Card Standard**: When designing website navigation, eliminate generic full-width edge-to-edge navbar templates. Mandate a detached Floating Island Capsule (`rounded-full`, elevated with `top-4 md:top-6`, translucent dark glassmorphism `backdrop-blur-xl`, crisp 1px perimeter border) and rich multi-column Flyout Cards (icon + bold title + 1-sentence value description) for submenus.
- **Mandatory 5 States**: Every component primitive must explicitly define: default, hover/active, visible keyboard `focus-visible:ring-2`, loading/skeleton state, and disabled/error styling.
- **Optical Typography & Tabular Figures**: Headings must default to tight letter-spacing (`tracking-tight`), uppercase eyebrows to wide letter-spacing (`tracking-wider`), and all numeric/counter/price components must enforce `tabular-nums`.
- **Contracted Contrast Tokens**: All semantic tokens must pass WCAG 2.2 AA contrast ratios (>= 4.5:1 text, >= 3:1 graphical elements) in both light and dark themes.
- **Strict Scale Compliance**: Ban arbitrary pixel values (`p-[13px]`); enforce unified `@theme` tokens.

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

```json
// registry.json — defines your component library
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "my-ui",
  "homepage": "https://ui.myapp.com",
  "items": [
    {
      "name": "button",
      "type": "registry:ui",
      "title": "Button",
      "description": "Multi-variant button component with CVA",
      "files": [
        { "path": "registry/ui/button.tsx", "type": "registry:ui" }
      ],
      "tailwind": {
        "config": {
          "theme": {
            "extend": {
              "colors": { "primary": "hsl(var(--primary))" }
            }
          }
        }
      }
    }
  ]
}
```

```bash
# Users install your components directly
npx shadcn add https://ui.myapp.com/registry.json button
npx shadcn add https://ui.myapp.com/registry.json card dialog
```

### Base UI 1.x — Unstyled Accessibility Primitives
Base UI (from MUI team) is the 2026 alternative to Radix UI with React 19 native support:
```typescript
import { Dialog, Button, Select } from '@base-ui-components/react';

// Fully unstyled — apply any className/Tailwind styles
<Dialog.Root>
  <Dialog.Trigger render={<Button />}>Open Dialog</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Backdrop className="fixed inset-0 bg-black/50 animate-fade-in" />
    <Dialog.Popup className="fixed inset-0 m-auto h-fit max-w-md rounded-xl bg-surface p-6 shadow-xl animate-slide-up">
      <Dialog.Title className="text-lg font-semibold">Title</Dialog.Title>
      <Dialog.Close className="absolute right-4 top-4">✕</Dialog.Close>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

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

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Semantic Headless Primitives (Zero Div-Soup)**:
   - Interactive components MUST build on accessible headless primitives (Base UI, Radix UI) using semantic HTML5 elements (`<button>`, `<dialog>`, `<nav>`, `<input>`); never use generic `<div>` with `onClick` for buttons or modals.
2. **5-State Visual Contract on All Interactive Elements**:
   - Every input control and button MUST expose 5 explicit visual states: `default`, `hover`, `active`, `focus-visible` (with `ring-2 ring-offset-2`), and `disabled`.
3. **Container Queries (`@container`) for Component-Internal Layouts**:
   - Components MUST NOT use viewport `@media` queries (`md:`, `lg:`) for internal card or modal styling; use Container Queries (`@md:`, `@lg:`) so components adapt dynamically to their container width.
4. **Deterministic Token Scale (No Arbitrary Magic Numbers)**:
   - All spacing, border-radius, and font sizes MUST reference unified `@theme` tokens or strict 3-tier scales (4px/8px/12px radius, 44px minimum touch targets). Arbitrary pixel hacks (`p-[13px]`, `w-[347px]`) are strictly prohibited.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `design-system-architect` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `multimodal-spatial-video-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec design-system-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | LCP < 1.8s, INP < 100ms, CLS < 0.05, 1px crisp borders, 3-tier radius (6px/8px/12px), `tabular-nums`, 5-state interactive contract; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `design-system-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).

## Orchestration & Integration
- Integrates with `anti-slop` (ensures zero stubbed components, complete token sets, and 5-state resilience), frontend orchestrators, Tailwind v4, Base UI, and shadcn/ui.

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `design-system-architect` bersama `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `multimodal-spatial-video-cloner`, `anti-slop` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Tolak UI generik: wajibkan kontrak interaktif 5-state, `tabular-nums`, border tegas 1px, serta verifikasi multimodal `vibes visual-audit` sebelum menulis ke disk.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec design-system-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | LCP < 1.8s, INP < 100ms, CLS < 0.05, border tegas 1px, radius 3-tier (6px/8px/12px), `tabular-nums`, kontrak interaktif 5-state; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |
