---
name: performance-web-vitals
description: "Web performance optimization: Core Web Vitals (LCP, INP, CLS) / Optimasi performa web dan metrik Core Web Vitals (LCP, INP, CLS)."
author: "Roedy Rustam"
version: "5.2.0"

---

# Web Performance & Core Web Vitals Expert

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 6 - Production Hardening & Web Performance) to achieve Lighthouse 95+ and green Core Web Vitals.
- **Downstream Cooperating Skills**:
  - `senior-frontend` — Implement React 19 `useTransition`, memoization, and component virtualization.
  - `modern-web-guidance` — Apply CSS content-visibility, fetchpriority, and modern browser APIs.
  - `seo` — Align Core Web Vitals (LCP, INP, CLS) with search indexing criteria.
  - `cloud-hosting-expert` — Optimize edge caching, Brotli/Gzip compression, and CDN asset delivery.
  - `session-memory-manager` — Store performance benchmark results and bundle budgets.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `app-analyzer-optimizer`, `spa-orchestrator`

### Description
Expert guide for measuring, diagnosing, and optimizing web application performance with a focus on **Core Web Vitals** (LCP, INP, CLS), JavaScript bundle optimization, image and font loading strategies, rendering performance, and achieving high Lighthouse scores. Covers Next.js 16, React 19, and modern browser APIs.

### Trigger Conditions
- Improving Lighthouse performance score below 90.
- Diagnosing poor LCP, INP, or CLS metrics.
- Reducing JavaScript bundle size or eliminating render-blocking resources.
- Optimizing image loading, lazy loading, or font delivery.
- Implementing React performance patterns (memo, useDeferredValue, Suspense).
- Setting up Real User Monitoring (RUM) for Core Web Vitals.
- Optimizing server response times (TTFB).

---

### Core Web Vitals Targets (2026 Standards)

| Metric | Good | Needs Improvement | Poor | Measures |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | ≤ 2.5s | 2.5–4.0s | > 4.0s | Loading performance |
| **INP** (Interaction to Next Paint) | ≤ 200ms | 200–500ms | > 500ms | Interactivity (replaced FID) |
| **CLS** (Cumulative Layout Shift) | ≤ 0.1 | 0.1–0.25 | > 0.25 | Visual stability |
| **FCP** (First Contentful Paint) | ≤ 1.8s | 1.8–3.0s | > 3.0s | Perceived loading |
| **TTFB** (Time to First Byte) | ≤ 800ms | 800–1800ms | > 1800ms | Server responsiveness |

---

### LCP Optimization Strategies

#### 1. Identify and Optimize the LCP Element
```typescript
// Measure LCP with web-vitals library
import { onLCP, onINP, onCLS } from 'web-vitals';

onLCP((metric) => {
  console.log('LCP:', metric.value, 'element:', metric.attribution.lcpEntry?.element);
  // Send to analytics
  sendToAnalytics({ name: metric.name, value: metric.value });
});
```

#### 2. Preload LCP Image (Hero Image)
```html
<!-- In <head> — preload the hero image before CSS blocks it -->
<link rel="preload" as="image" href="/hero.webp"
      imagesrcset="/hero-480.webp 480w, /hero-800.webp 800w"
      imagesizes="(max-width: 600px) 480px, 800px"
      fetchpriority="high">
```

#### 3. Next.js Image Component (LCP Hero)
> **Code Blueprint #3** (`tsx`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### INP Optimization Strategies

#### 1. Break Up Long Tasks
> **Code Blueprint #4** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 2. React 19 — Concurrent Features for INP
> **Code Blueprint #1** (`tsx`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Virtualize Long Lists
> **Code Blueprint #2** (`tsx`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### CLS Optimization Strategies

> **Code Blueprint #5** (`css`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

```tsx
// 4. Avoid inserting content above existing content
// BAD: inserting notification banner at top pushes content down
setShowBanner(true); // causes CLS

// GOOD: use position:fixed or reserve space at the top
<div className="h-12">{showBanner && <Banner />}</div>
```

---

### Bundle Optimization

#### Next.js Bundle Analysis
```bash
# Analyze bundle composition
ANALYZE=true npm run build
# Or use @next/bundle-analyzer
```

#### Code Splitting Patterns
```tsx
import dynamic from 'next/dynamic';

// Dynamic import — code splits automatically
const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <ChartSkeleton />,
  ssr: false, // disable SSR for client-only components
});

// Lazy load with React.lazy (non-Next.js)
const Modal = React.lazy(() => import('./Modal'));
```

#### Tree-shaking Checklist
- Use named imports: `import { debounce } from 'lodash-es'` (not `import _ from 'lodash'`)
- Set `"sideEffects": false` in `package.json` for libraries.
- Avoid `import *` from large libraries.
- Replace `moment.js` with `date-fns` or `dayjs`.
- Use `sharp` for server-side image processing.

---

### React Performance Patterns

> **Code Blueprint #6** (`tsx`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### Performance Monitoring Setup

> **Code Blueprint #7** (`typescript`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

---

### Lighthouse Score Improvement Checklist

- [ ] LCP image has `priority` or `fetchpriority="high"` + preload link.
- [ ] All non-LCP images use `loading="lazy"`.
- [ ] Fonts loaded with `font-display: optional` or preloaded with `rel="preload"`.
- [ ] No render-blocking `<script>` tags without `defer` or `async`.
- [ ] Bundle size < 200KB gzipped for initial JS.
- [ ] Images served in WebP/AVIF format with `srcset`.
- [ ] Server response time (TTFB) < 600ms — use CDN edge caching.
- [ ] Long tasks (> 50ms) are broken up or deferred.
- [ ] Virtual lists used for > 100 items.
- [ ] Unused CSS removed (PurgeCSS / Tailwind purge).
- [ ] HTTP/2 or HTTP/3 enabled on server.
- [ ] Resource hints: `dns-prefetch`, `preconnect` for third-party origins.

### Hard Guardrails (Declarative Invariants)
1. **LCP Hero Image Priority & Preload Invariant**:
   - The primary Above-The-Fold hero image MUST declare `priority` or `fetchpriority="high"` with preloaded `rel="preload"` hints. Lazy loading the primary LCP hero image (`loading="lazy"`) is strictly prohibited.
2. **Cumulative Layout Shift (CLS) Dimension Reservation Gate**:
   - All image elements, video embeds, and dynamic advert slots MUST specify explicit `width` and `height` attributes or CSS `aspect-ratio` to reserve layout dimensions prior to loading. Unsized media causing layout shifts ($\text{CLS} > 0.1$) is strictly prohibited.
3. **Initial JavaScript Client Bundle Ceiling**:
   - Initial entry-point JavaScript bundle size MUST NOT exceed 200KB gzipped. Heavy client-only libraries (>50KB, e.g. Three.js, ECharts, Quill) MUST be code-split via dynamic imports (`next/dynamic` or `React.lazy` with `ssr: false`).
4. **Interaction to Next Paint (INP) Long-Task Yielding**:
   - Event handlers executing computations exceeding 50ms MUST yield control back to the main thread via `scheduler.yield()`, `requestAnimationFrame()`, or Web Workers to preserve INP $\le 200\text{ms}$.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `performance-web-vitals` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `performance-web-vitals` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
