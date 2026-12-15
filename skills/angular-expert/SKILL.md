---
name: angular-expert
description: "Angular 22+ (latest) enterprise apps: Zoneless Signals, Standalone, Vitest, and NgRx SignalStore / Aplikasi enterprise Angular 22+ (terbaru): Zoneless Signals, Standalone, Vitest, dan NgRx SignalStore."
author: "Roedy Rustam"

version: "5.2.0"

---

# Angular 22+ (Latest) Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern browser APIs, and accessibility guidelines.
- **`design-system-architect`**: Material Design 3 (M3) design tokens and headless component primitives.
- **`ui-ux-pro-max`**: Enterprise dashboard patterns, tabular data layouts, and color harmony.
- **`visual-ui-auditor`**: Multimodal vision auditing of rendered Angular components and M3 theming.
- **`anti-slop`**: Enforces complete Angular component and service implementations with zero placeholder stubs.
- **`typescript-expert`**: Strict TypeScript typing and decorators in Angular 22+.
- **`api-design-expert`**: REST and GraphQL client architecture with Angular `HttpClient`.
- **`e2e-testing-expert`**: Playwright and Cypress end-to-end testing for Angular apps.
- **`global-a11y-i18n-expert`**: Angular localized translations (`@angular/localize`) and accessibility compliance.
- **`ci-cd-devops-architect`**: Dockerizing and deploying Angular SSR applications.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`, `tailwind-expert`, `state-management-expert`, `tanstack-query-expert`, `pwa-offline-first-expert`, `form-validation-expert`

### Description
Production-ready guide for building scalable, enterprise-grade web applications using Angular 22+. Covers modern Standalone Components (NgModule-free), fine-grained Signals (`signal()`, `computed()`, `effect()`), Signal-based inputs/outputs, NgRx SignalStore, deferrable views (`@defer`), SSR with Event Replay hydration, and Angular Material 3.

### Trigger Conditions
- Building or refactoring enterprise-scale Angular applications.
- Migrating legacy Angular (NgModules / RxJS heavy) to Angular 22+ Standalone Components & Signals.
- Implementing state management with NgRx SignalStore.
- Configuring Angular SSR with hydration and deferrable views (`@defer`).

---

### Mandatory Scaffolding & Latest Version Protocol
Always initialize new Angular apps with the latest CLI (Angular 22+ / 21+ with Zoneless Signals-first change detection by default, Standalone components, and Vitest):
```bash
npx @angular/cli@latest new my-angular-app --standalone --style=css --ssr
# Upgrade existing project to latest:
npx @angular/cli@latest update @angular/core @angular/cli
```

### Core Architecture & Modern Patterns

#### 1. Standalone Component with Signals & Signal Inputs
> **Code Blueprint #1** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. NgRx SignalStore
> **Code Blueprint #2** (`typescript`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Deferrable Views (`@defer`)
```html
@defer (on viewport; prefetch on idle) {
  <app-analytics-dashboard [data]="dashboardData()" />
} @placeholder {
  <div class="skeleton-loader">Loading analytics widget...</div>
} @error {
  <p>Failed to load analytics dashboard.</p>
}
```


#### 4. Angular Material 3 (M3) Theming & Components (Angular 22+)
Angular Material 18/19+ natively adheres to Material Design 3 via `mat.define-theme()`, outputting semantic CSS tokens (`--mat-sys-*`):

**Theme Configuration (`src/styles.scss`):**
> **Code Blueprint #3** (`scss`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

**M3 Standalone Component with Signals & Angular Material:**
> **Code Blueprint #4** (`typescript`, 55 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
1. **Strict Standalone Components Enforcement (NgModule-Free)**:
   - All new Angular 22+ components, directives, and pipes MUST declare `standalone: true`. Scaffolding legacy `NgModule` architecture is strictly prohibited.
2. **Mandatory ChangeDetectionStrategy.OnPush**:
   - Every Angular component MUST declare `changeDetection: ChangeDetectionStrategy.OnPush`. Default full-tree dirty checking is forbidden in production code.
3. **Signal Inputs & Output Functions Over Legacy Decorators**:
   - Components MUST utilize modern Signal primitives `input()` / `input.required()` and `output()` rather than legacy `@Input()` and `@Output()` decorators.
4. **Strict Functional Signal Effect Invariant**:
   - Angular `effect()` MUST NOT be used for bidirectional state syncing or writing to other signals (which introduces cyclic expression changes). Use `computed()` for all derived state representations.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `angular-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `angular-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
