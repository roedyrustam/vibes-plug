---
name: cdp-browser-debugging-expert
description: "Live Chrome DevTools Protocol (CDP) & Playwright MCP debugging: DOM inspection, network traces, hydration errors, and Web Vitals / Debugging live Chrome DevTools Protocol (CDP) & Playwright MCP: inspeksi DOM, trace jaringan, error hidrasi, dan Web Vitals."
author: "Roedy Rustam"
version: "5.0.0"
---

# CDP Live Browser Debugging Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Trigger Conditions
- Diagnosing runtime frontend bugs in a live browser: React/Next.js hydration mismatches, layout shifts (CLS), failed XHR/fetch calls, CORS errors, or console exceptions.
- Inspecting computed CSS styles, stacking contexts (`z-index`), overflow clipping, or WebGL canvas visibility via Chrome DevTools Protocol (CDP) or Playwright MCP.
- Capturing live Performance traces (LCP/INP/Long Tasks) and JS heap snapshots for memory-leak triage.

### Hard Guardrails (Declarative Invariants)
1. **Evidence-First Triage**: Never guess the root cause of a UI or network bug from static source code alone when a live browser session is available. Capture exact console errors, failing HTTP status codes, and computed DOM styles before proposing a fix.
2. **Zero Sensitive Data in Traces**: Strip `Authorization`, `Cookie`, and `Set-Cookie` headers before saving or printing HAR/network dumps to workspace logs.
3. **Deterministic Viewport & Throttling**: Always record viewport dimensions, DPR, and network/CPU throttling presets (`Emulation.setDeviceMetricsOverride`) alongside every performance or layout finding.
4. **Clean Session Teardown**: Always detach CDP listeners and close ephemeral browser contexts in `finally` blocks so orphaned Chromium processes do not leak memory.

### Non-Functional Requirements (NFR Contract)
- **Diagnostic Capture**: Console + Network + Web Vitals snapshot collected in `< 5 s` per route.
- **Zero Blind Retries**: If a selector or route fails twice, inspect the live DOM snapshot and network log rather than retrying unchanged clicks.

### Core Blueprint: Playwright CDP Console, Network & Layout-Shift Probe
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

## Orchestration & Integration
- **`visual-ui-auditor`**: Pairs CDP computed-style/overflow telemetry with multimodal screenshot audits.
- **`e2e-testing-expert`**: Converts reproduced live browser bugs into permanent Playwright regression tests.
- **`performance-web-vitals`**: Uses CDP Performance traces to eliminate LCP, INP, and CLS bottlenecks.
- **`browser-automation-expert`**: Delegates multi-step autonomous web workflows while keeping debugging deterministic.
- **`anti-slop`**, **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Quality gate and lifecycle sync.

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap debugging browser langsung melalui Chrome DevTools Protocol (CDP) dan Playwright MCP (inspeksi DOM, network trace, error hidrasi, dan Core Web Vitals) dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
