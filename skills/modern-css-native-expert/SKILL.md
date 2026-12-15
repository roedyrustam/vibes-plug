---
name: modern-css-native-expert
description: "Native CSS 2026: Anchor Positioning, View Transitions 2, @starting-style / Fitur CSS native: Anchor Positioning, View Transitions 2."
author: "Roedy Rustam"
version: "5.2.0"
---

# Modern Native CSS Expert (2026 Standard & Primitives)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Integrates tightly with the following domain skills:
- **`modern-web-guidance`**: Primary companion tool to look up standardized native CSS best practices (`npx -y modern-web-guidance@latest search "<query>"`).
- **`design-system-architect`**: Supplies headless token definitions and surface container hierarchies.
- **`tailwind-expert`**: Bridges native CSS primitives with Tailwind v4 `@theme` and dynamic utility classes.
- **`visual-ui-auditor`**: Validates smooth top-layer transitions, focus rings, and layout stability.
- **`anti-slop`**: Eliminates unnecessary JS polyfills and div-soup wrappers.
- **`senior-frontend`**: Integrates native CSS features into React 19 / Next.js 16 architectures.

### Purpose & Overview
Production-grade engineering guide for modern **Native CSS features (2026 Edition)** that replace cumbersome JavaScript libraries with pure browser-native primitives. Covers the **CSS Anchor Positioning API** for tooltips/popovers, **`@starting-style`** for smooth entry/exit animations on top-layer elements (`<dialog>`, `popover`), **View Transitions API Level 2**, **Container Queries (`@container`)**, and the **`:has()`** relational selector.

### Key Capabilities
1. **CSS Anchor Positioning**: Eliminating Floating UI / Popper.js dependencies. Tether tooltips, menus, and popovers to trigger elements natively with auto-flip fallbacks (`position-try-fallbacks`).
2. **Smooth Top-Layer Transitions**: Animating `<dialog>` and `[popover]` elements from `display: none` to visible with `@starting-style` and `transition-behavior: allow-discrete`.
3. **Container Queries (`@container`)**: Component-level responsive design based on parent container dimensions rather than viewport width.
4. **Relational `:has()` Selector**: Styling parent containers or sibling trees based on nested child states without React/JS state overhead.
5. **Native CSS Nesting & `@layer`**: Structuring clean, zero-build styles with cascade priority layers.

---

### Production Implementation Recipes

#### Recipe 1: Pure Native Anchor Positioning for Tooltips & Dropdowns (No JS)
> **Code Blueprint #3** (`css`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Recipe 2: Smooth `<dialog>` Entry/Exit Animation with `@starting-style`
> **Code Blueprint #1** (`css`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Recipe 5: Material Design 3 (M3) Top-Layer Overlays with Emphasized Decelerate Easing
Implement M3 dialogs and modal bottom sheets natively using `<dialog>` and `@starting-style` with M3 Emphasized Decelerate Easing (`cubic-bezier(0.05, 0.7, 0.1, 1.0)`):

> **Code Blueprint #2** (`css`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Implementation Checklist
- [ ] Replace JS positioning libraries (Popper, Floating UI) with native `anchor-name` and `position-anchor`.
- [ ] Use `@starting-style` and `transition-behavior: allow-discrete` for animating modals and popovers without JavaScript timers.
- [ ] Use `@container` on modular components to allow seamless reuse across sidebars, grids, and modals.
- [ ] Organize design tokens and reset styles into `@layer` (e.g. `@layer base, components, utilities;`).

## Orchestration & Integration
- Integrates with: `design-system-architect`, `design-system-architect, senior-frontend`, `tailwind-expert`, `senior-frontend`.

### Hard Guardrails (Declarative Invariants)
- **Native Anchor Positioning Invariant**: Floating tooltips, menus, and popovers MUST utilize CSS Anchor Positioning (`anchor-name`, `position-anchor`, `position-try-fallbacks`) instead of third-party JS positioning libraries (Popper, Floating UI).
- **Top-Layer Discrete Transition Invariant**: Dialog and popover show/hide transitions MUST utilize `@starting-style` and `transition-behavior: allow-discrete` to animate from `display: none` without JS `setTimeout` hacks.
- **Container Query Component Isolation**: Reusable design system components MUST rely on container queries (`@container`) for responsive typography and layout, avoiding rigid viewport media queries (`@media (min-width: ...)`).
- **Strict Cascade Layer Hierarchy (`@layer`)**: Monolithic CSS stylesheets MUST declare explicit cascade layers (`@layer base, components, utilities;`) to eliminate `!important` wars and ensure predictable specificity.

### Non-Functional Requirements (NFR)
- **Animation Fluidity**: 60fps/120fps hardware-accelerated transitions.
- **Zero Runtime Overhead**: 0 kilobytes of JavaScript runtime used for tooltip/popover positioning.
- **Standard Baseline**: 100% compliance with modern browser baseline web standards.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `modern-css-native-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `modern-css-native-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
