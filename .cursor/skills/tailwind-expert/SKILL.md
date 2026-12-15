---
name: tailwind-expert
description: "Tailwind CSS v4, CSS-first @theme configuration, and modern styling / Panduan Tailwind CSS v4, konfigurasi @theme, dan styling modern."
author: "Roedy Rustam"
version: "5.2.0"
---

# Tailwind CSS Expert (v4 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Strict guidelines and best practices for Tailwind CSS v4. Enforces the CSS-first configuration model, `@theme` token definitions, dynamic utilities, and performance optimization via Lightning CSS.

### Trigger Conditions
- Scaffold or configure a Tailwind CSS v4 project.
- Migrate a codebase from Tailwind CSS v3 to v4.
- Implement design tokens via `@theme`.
- Apply 3D transforms, CSS container queries, or `field-sizing`.

## Orchestration & Integration
Integrates tightly with the following skills:
- **`modern-web-guidance`**: Query modern web platform best practices before implementing bespoke styles.
- **`anti-slop`**: Enforces strict anti-slop rules on Tailwind usage (no arbitrary value hacks, accessible focus rings, zero div-soup, and no cliché AI gradients).
- **`design-system-architect`**: Establishes core tokens mapped inside `@theme` and surface container tiers.
- **`modern-css-native-expert`**: Pairs Tailwind utilities with pure native CSS anchor positioning, `@starting-style`, and View Transitions.
- **`visual-ui-auditor`**: Audits rendered Tailwind UI against the 20-point visual quality rubric.
- **`senior-frontend`**: Feeds modern CSS capabilities into Next.js/React component architecture.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `angular-expert`, `solidjs-expert`, `svelte-sveltekit-expert`, `astro-framework-expert`

### Execution Standards

#### 1. CSS-First Architecture
Do NOT create `tailwind.config.js`. Define all configuration inside CSS using the `@theme` directive.

> **Code Blueprint #3** (`css`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 2. Advanced v4 Utilities, Migration & Blueprints
Full v3->v4 migration guide, 3D transforms, container queries (`@container`), OKLCH palettes, dynamic spacing, and component blueprints live in [references/v4-recipes.md](references/v4-recipes.md) and [references/blueprints.md](references/blueprints.md).
- **Hard Guardrails**: Never create `tailwind.config.js` in Tailwind v4; define all tokens inside `@theme` in CSS; ban arbitrary-value hacks when semantic tokens exist; enforce accessible `focus-visible` rings and 5-state interactive contracts.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, resep migrasi v3 ke v4, dan contoh kode dalam Bahasa Indonesia untuk skill `tailwind-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
