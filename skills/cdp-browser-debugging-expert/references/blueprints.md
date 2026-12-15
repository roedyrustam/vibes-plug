# cdp-browser-debugging-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Blueprint: Playwright CDP Console, Network & Layout-Shift Probe

```typescript
import type { Page } from '@playwright/test';

export async function captureLiveDiagnostics(page: Page, url: string) {
  const consoleErrors: string[] = [];
  const failedRequests: Array<{ url: string; status: number }> = [];

  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', res => {
    if (res.status() >= 400) failedRequests.push({ url: res.url(), status: res.status() });
  });

  await page.goto(url, { waitUntil: 'networkidle' });

  const layoutMetrics = await page.evaluate(() => ({
    horizontalOverflowPx: document.documentElement.scrollWidth - window.innerWidth,
    brokenImages: Array.from(document.images).filter(img => img.complete && img.naturalWidth === 0).length
  }));

  return { url, consoleErrors, failedRequests, layoutMetrics };
}
```
