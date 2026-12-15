---
name: global-a11y-i18n-expert
description: "Web accessibility (WCAG 2.2), automated axe-core & Playwright a11y testing, and internationalization (i18n/RTL) / Aksesibilitas web (WCAG 2.2), pengujian otomatis axe-core & Playwright, dan internasionalisasi (i18n/RTL)."
author: "Roedy Rustam"
version: "5.2.0"

---

# Global Accessibility (WCAG 2.2 AA) & i18n Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Production guide for building universally accessible, globally adaptable web applications adhering to WCAG 2.2 Level AA standards and modern Internationalization (i18n) architecture. Covers type-safe translation schemas (`next-intl`), CSS logical properties for bidirectional layout flow (LTR & RTL), accessible keyboard trap navigation, screen reader affordances, and timezone-resilient UTC serialization.

### Trigger Conditions
- Enterprise and public sector readiness requiring legal WCAG 2.2 AA compliance.
- Adding multi-language routing (`/en`, `/id`, `/ja`, `/ar`) to Next.js 16 App Router.
- Supporting Right-to-Left (RTL) reading flows for Arabic or Hebrew markets.
- Fixing keyboard navigation focus traps or screen reader accessibility bugs.
- Localizing currency formatting (`Intl.NumberFormat`) and localized date displays.

### Accessible Modal Component with Focus Trap (HTML5 Native Dialog)

> **Code Blueprint #1** (`tsx`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Type-Safe Locale Routing with `next-intl` (Next.js 16)

> **Code Blueprint #2** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### CSS Logical Properties for RTL Support
Never use physical directional properties (`left`, `right`). Use logical properties so layouts flip automatically in RTL locales:

```css
/* Bad: Physical properties break in RTL */
.card-bad {
  margin-left: 16px;
  text-align: left;
  border-left: 2px solid #0f172a;
}

/* Good: Logical properties adapt seamlessly */
.card-good {
  margin-inline-start: 1rem;
  text-align: start;
  border-inline-start: 2px solid #0f172a;
}
```

## Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- **`design-system-architect`**: Accessible design tokens, semantic focus indicators, and headless primitives.
- ****: Automates axe-core and Pa11y compliance tests in CI.
- **`ui-ux-pro-max`**: Ensures color contrast ratios meet the 4.5:1 WCAG AA baseline and RTL layouts.
- **`visual-ui-auditor`**: Multimodal vision auditing of contrast, typography, and focus ring visibility.
- **`anti-slop`**: Anti-slop accessibility, eliminating fake pseudo-buttons (`<div onClick>`) and missing labels.
- **`senior-frontend`**: Implements accessible headless primitives and semantic HTML.
- **`nextjs-app-router-expert`**: Configures multi-locale middleware and streaming localized routes.

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Semantic Interactive Elements (Zero Div-As-Button)**:
   - Interactive actions MUST use native semantic tags (`<button>`, `<a>`, `<dialog>`) or headless primitives with full keyboard focusability (`Tab`, `Enter`, `Space`) and ARIA roles. Using `<div onClick>` or `<span onClick>` without keyboard accessibility is strictly prohibited.
2. **Text Contrast & Focus Visibility Enforcement**:
   - All body and UI text MUST meet WCAG 2.2 Level AA contrast ratios ($\ge 4.5:1$ for normal text, $\ge 3:1$ for large text). Suppressing focus outlines (`outline: none` or `outline-none`) without providing an explicit replacement `:focus-visible` indicator is strictly prohibited.
3. **CSS Logical Properties Invariant for Bi-Directional Layouts**:
   - Multi-locale applications supporting RTL (Arabic, Hebrew) MUST use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`) instead of physical directional rules (`margin-left`, `padding-right`, `left`).
4. **Strict Type-Safe Translation Key Validation**:
   - UI components MUST NOT hardcode user-facing strings or interpolate dynamic text without type-safe translation keys (`useTranslations()` or `t('key')`). Missing translation fallback keys that render blank or raw identifiers to users are strictly prohibited.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `global-a11y-i18n-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
### Consolidated Automated Accessibility Testing
Includes axe-core + Playwright WCAG 2.2 AA/AAA CI gates, keyboard focus-trap verification, and semantic ARIA checks — see [references/accessibility-testing-expert.md](references/accessibility-testing-expert.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `global-a11y-i18n-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
