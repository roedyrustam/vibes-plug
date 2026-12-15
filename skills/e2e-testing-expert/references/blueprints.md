# e2e-testing-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 5. CI Test Sharding in GitHub Actions

```yaml
# .github/workflows/e2e.yml
name: Playwright Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22', cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium
      - name: Run Playwright Tests (Shard ${{ matrix.shardIndex }}/${{ matrix.shardTotal }})
        run: pnpm exec playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-blob-${{ matrix.shardIndex }}
          path: blob-report/
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
import { test as base, expect } from '@playwright/test';

export const test = base.extend<{ assertZeroRuntimeErrors: void }>({
  assertZeroRuntimeErrors: [
    async ({ page }, use) => {
      const runtimeErrors: string[] = [];

      page.on('pageerror', (err) => {
        runtimeErrors.push(`[UncaughtPageError] ${err.message}`);
      });

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          runtimeErrors.push(`[ConsoleError] ${msg.text()}`);
        }
      });

      await use();
      expect(runtimeErrors, 'Expected zero uncaught page errors or console.error logs').toEqual([]);
    },
    { auto: true },
  ],
});

test('checkout flow handles deterministic payment gateway response cleanly', async ({ page }) => {
  await page.route('**/api/checkout/session', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sessionId: 'cs_test_99182736',
        status: 'READY',
        amountCents: 4900,
      }),
    });
  });

  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Complete Order' }).click();
  await expect(page.getByRole('status')).toContainText('cs_test_99182736');
});
```

<a name="blueprint-3"></a>
## Blueprint 3: 1. Deterministic Time Testing with the Clock API (`page.clock`)

```typescript
// tests/e2e/timer.spec.ts
import { test, expect } from '@playwright/test';

test('advances countdown timer deterministically', async ({ page }) => {
  // 1. Install virtual clock fixed at specific timestamp
  await page.clock.install({ time: new Date('2026-03-01T12:00:00Z') });
  await page.goto('/promotions/flash-sale');

  // Verify initial state
  const countdown = page.getByRole('timer');
  await expect(countdown).toHaveText('24:00:00');

  // 2. Fast forward 6 hours in 1 millisecond without waiting!
  await page.clock.fastForward('06:00:00');
  await expect(countdown).toHaveText('18:00:00');

  // 3. Fast forward past expiration
  await page.clock.fastForward('18:00:01');
  await expect(page.getByRole('alert')).toHaveText('This promotion has ended.');
});
```

<a name="blueprint-4"></a>
## Blueprint 4: 2. Semantic Accessibility Assertions (`toMatchAriaSnapshot`)

```typescript
// tests/e2e/navigation.spec.ts
import { test, expect } from '@playwright/test';

test('navigation bar renders semantic accessible structure', async ({ page }) => {
  await page.goto('/');

  const header = page.locator('header');
  await expect(header).toMatchAriaSnapshot(`
    - banner:
      - link "Brand Logo":
        - /url: //
      - navigation:
        - link "Products"
        - link "Docs"
        - link "Pricing"
      - button "Sign in"
  `);
});
```

<a name="blueprint-5"></a>
## Blueprint 5: 3. Automatic Banner & Dialog Interception (`page.addLocatorHandler`)

```typescript
// tests/e2e/fixtures.ts
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    // Automatically dismiss cookie consent modals whenever they overlay the page
    const consentButton = page.getByRole('button', { name: 'Accept all cookies' });
    await page.addLocatorHandler(consentButton, async () => {
      await consentButton.click();
    });

    await use(page);
  },
});
```

<a name="blueprint-6"></a>
## Blueprint 6: 4. Reusable Authentication State (`storageState`)

```typescript
// tests/e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/admin.json';

setup('authenticate admin user', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@enterprise.test');
  await page.getByLabel('Password').fill('VaultP@ssw0rd2026!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.waitForURL('/dashboard');
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();

  // Persist storage state (cookies, localStorage, session tokens)
  await page.context().storageState({ path: authFile });
});
```
