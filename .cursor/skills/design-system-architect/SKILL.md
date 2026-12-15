---
name: design-system-architect
description: "UI design systems, design tokens, headless primitives, and WCAG 2.2 / Sistem desain UI, token desain, headless primitives, dan WCAG 2.2."
author: "Roedy Rustam"
version: "5.2.0"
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
- **Cross-Domain Synergy & Subagent Swarm Integration**: `website-design-cloner`, `documentation-site-expert`, `rich-text-editor-expert`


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


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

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
- **Mandatory Blue-Ocean Pairing**: Always compose `design-system-architect` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `design-system-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
