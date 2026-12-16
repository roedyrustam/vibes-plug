---
name: e2e-testing-expert
description: "End-to-end & component testing with Playwright 1.50+, fixtures, and Vitest 3–5.x / Pengujian E2E dengan Playwright 1.50+, fixtures, dan Vitest 3–5.x."
author: "Roedy Rustam"
version: "5.2.0"

---

# E2E Testing Expert (Playwright 1.50+ & Vitest 5.x Standard)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **TDD & Autonomous Debugging**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`
- **Quality Gates & Anti-Slop**: `anti-slop`, `ai-code-review-autonomous`, `zero-tech-debt-auditor`
- **Accessibility & Browser Automation**: `global-a11y-i18n-expert`, `browser-automation-expert`
- **CI/CD & DevOps Automation**: `ci-cd-devops-architect`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production-grade guide for automated browser and component testing using **Playwright 1.50+** and **Vitest 5.x**. Covers virtual clock manipulation with `page.clock`, semantic accessibility assertions with `toMatchAriaSnapshot`, type-safe composable fixtures, dynamic UI banner interception (`page.addLocatorHandler`), session state reuse (`storageState`), and CI matrix sharding.

### Trigger Conditions
- Writing End-to-End (E2E) browser test suites for Next.js 16, React 19, or Svelte 5 applications.
- Testing time-sensitive UI (countdown timers, session expiries, debounced search) deterministically.
- Verifying WCAG accessibility tree structure using semantic `aria-snapshot`.
- Creating composable test fixtures with authenticated contexts and isolated database state.
- Setting up parallel CI test execution with artifact uploads on test failure.

---

### Playwright 1.50+ Core Architectural Patterns

#### 1. Deterministic Time Testing with the Clock API (`page.clock`)
Eliminate flaky `page.waitForTimeout` by freezing, fast-forwarding, or setting system time:
> **Code Blueprint #3** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 2. Semantic Accessibility Assertions (`toMatchAriaSnapshot`)
Assert the rendered accessible role tree rather than fragile DOM classes:
> **Code Blueprint #4** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 3. Automatic Banner & Dialog Interception (`page.addLocatorHandler`)
Dismiss cookie banners or dynamic popups automatically whenever they appear:
> **Code Blueprint #5** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 4. Reusable Authentication State (`storageState`)
Authenticate once in a setup project and inject session cookies into all test suites:
> **Code Blueprint #6** (`typescript`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

```typescript
// tests/e2e/billing.spec.ts
import { test, expect } from '@playwright/test';

// Reuse authenticated state automatically
test.use({ storageState: 'playwright/.auth/admin.json' });

test('admin can view billing invoices', async ({ page }) => {
  await page.goto('/billing/invoices');
  await expect(page.getByRole('heading', { name: 'Invoices' })).toBeVisible();
});
```

#### 5. CI Test Sharding in GitHub Actions
Split Playwright test executions across parallel workers in CI:
> **Code Blueprint #1** (`yaml`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 6. Zero-Console-Error / Uncaught-Page-Error Gate & Deterministic Route Mocking
Fail E2E tests automatically if the browser emits any uncaught runtime exception (`pageerror`) or `console.error`, while mocking third-party HTTP dependencies deterministically via `page.route`:

> **Code Blueprint #2** (`typescript`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Hard Guardrails (Declarative Invariants)
- **Zero Arbitrary Sleep Calls**: MUST ban `page.waitForTimeout(...)` in E2E suites; always synchronize using web-first assertions (`await expect(locator).toBeVisible()`) or virtual clock manipulation (`page.clock`).
- **Role & Accessible-Name Locators First**: MUST prioritize `page.getByRole()`, `page.getByLabel()`, and `toMatchAriaSnapshot()` over brittle CSS class or XPath selectors.
- **Zero Uncaught Page or Console Errors**: MUST attach `page.on('pageerror')` and `page.on('console')` guards in shared fixtures so unexpected runtime exceptions fail the test immediately.
- **Isolated Storage State & Per-Worker Tenancy**: MUST isolate authentication (`storageState`) and database fixtures per worker index so parallel shards never mutate shared state.
- **Deterministic External Boundary Mocking**: MUST intercept unstable third-party webhooks or external APIs via `page.route()` / HAR replay in CI runs.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `e2e-testing-expert` with `autonomous-tdd-debugger`, `autonomous-red-teamer`, `wasm-edge-computing-expert`, `prompt-injection-firewall`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Elevate routine tests into continuous self-healing: validate candidate patches in `vibes sandbox --verify`, fuzz OWASP/injection vectors, and gate commits via `vibes skill auto-diff`.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `e2e-testing-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
