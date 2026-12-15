---
name: svg-animation-motion-expert
description: "Web animations: Framer Motion 12+, GSAP 3, and CSS scroll animations / Animasi web: Framer Motion 12+, GSAP 3, dan animasi scroll CSS."
author: "Roedy Rustam"
version: "5.2.0"
---

# SVG & Web Animation Motion Expert

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
A dedicated skill for crafting fluid, high-performance web animations and micro-interactions. Covers direct SVG manipulation (paths, masks, clip-paths), React-based animations using Framer Motion 12+, advanced timeline choreography with GSAP 3, native CSS Scroll-Driven Animations, and the View Transitions API for seamless page navigations.

### Hard Guardrails (Declarative Invariants)
- **GPU-Composited Transform Invariant**: Animating layout or box-model properties (`top`, `left`, `margin`, `padding`, `width`, `height`) on continuous frame loops is strictly prohibited. Animations must execute exclusively on GPU-composited layers via `transform` (`translate3d`, `scale`, `rotate`) and `opacity`.
- **Mandatory SVG `viewBox` & Aspect Ratio**: Inline animated `<svg>` elements must declare a valid `viewBox="0 0 w h"` and `preserveAspectRatio` attribute to ensure deterministic coordinate scaling and prevent layout shifts (CLS).
- **Mandatory `prefers-reduced-motion` Compliance**: Every animated sequence with significant motion or translation must provide an accessible fallback respecting `@media (prefers-reduced-motion: reduce)` or Framer Motion's `useReducedMotion()` in compliance with WCAG 2.2 AA.
- **Compositor-Threaded Scroll Animations**: Scroll-linked interactions must use native CSS Scroll-Driven Animations (`animation-timeline: view() / scroll()`) or RAF-throttled transforms; raw `window.addEventListener('scroll', ...)` bound to reactive component state is prohibited.

### Non-Functional Requirements (NFR Contract)
- **Frame Rate SLA**: All micro-interactions and transitions must maintain continuous 60fps ($16.6\text{ ms}$ budget) with zero compositor thread stutter.
- **Bundle Footprint**: Animation packages must be tree-shaken, keeping client animation code $< 35\text{ KB}$ gzipped.

### Trigger Conditions
- When building complex landing page animations or scroll reveals.
- When creating interactive SVG graphics, charts, or diagrams.
- When the user asks for "buttery smooth", "apple-like", or "dynamic" interactions.
- When implementing page transitions using the native View Transitions API.

### Core Architecture & Guidelines

#### 1. Framer Motion 12+ (React/Next.js)
Use Framer Motion for declarative component animations, layout animations, and gesture-driven interactions.
- **Layout Animations**: Use the `layout` prop to automatically animate between flexbox/grid state changes.
- **Performance**: Use `style={{ x, y }}` with `useTransform` and `useScroll` instead of triggering React state updates on every frame.

> **Code Blueprint #3** (`tsx`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 2. GSAP 3 (Complex Choreography)
Use GSAP when you need highly coordinated timeline sequences, path tracing, or when working outside of React (Vanilla JS).
- **ScrollTrigger**: The industry standard for complex scroll-based animations.
- **DrawSVG / MorphSVG**: Use for advanced SVG path drawing and morphing (requires Club GreenSock, use open-source alternatives if unavailable).

#### 3. Native CSS Scroll-Driven Animations
Where possible, leverage modern native CSS to tie animations to scroll position on the compositor thread for zero-JS performance.
```css
@keyframes slide-in {
  from { opacity: 0; transform: translateY(100px); }
  to { opacity: 1; transform: translateY(0); }
}

.reveal-on-scroll {
  animation: slide-in linear both;
  animation-timeline: view();
  animation-range: entry 25% cover 50%;
}
```

#### 4. SVG Optimization & Manipulation
- Always run SVGs through SVGO to strip bloat before animating.
- Keep `viewBox` responsive.
- Target `<path>`, `<circle>`, and `<mask/>` elements via CSS vars or inline Framer Motion logic.

#### 5. Material Design 3 (M3) Motion Architecture (https://m3.material.io/styles/motion/overview)
M3 motion establishes physical purpose, directing user focus through spatial continuity:

**M3 Easing & Duration Tokens:**
> **Code Blueprint #4** (`css`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

**M3 Container Transform Pattern (Framer Motion `layoutId`):**
Morphing a card into a modal detail view with shared geometry:
> **Code Blueprint #1** (`tsx`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 6. Sovereign Anti-Slop Motion Directives
Zero-tolerance principles for intentional, high-performance web motion:
- **Strict `prefers-reduced-motion` Enforcement**: Every animation MUST respect user accessibility settings. In Framer Motion, check `useReducedMotion()`; in CSS, provide `@media (prefers-reduced-motion: reduce) { animation: none !important; transition: none !important; }`.
- **Compositor-Only Animations (Zero Layout Thrashing)**: Only animate `transform` and `opacity`. Strictly ban animating layout triggers (`top`, `left`, `width`, `height`, `margin`, `padding`).
- **Ban Bouncy Slop & Excessive Springs**: Avoid cartoonish, excessive spring bounces (`damping: 5, stiffness: 500`) on UI controls. Interactive components must use subtle, purposeful easings (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **No Orphan Infinite Animations**: Eliminate infinite CSS/JS loops that run off-screen, eating CPU and mobile battery. Use `IntersectionObserver` or CSS `content-visibility` to halt animations when not in viewport.

---

#### 7. Framework-Agnostic Single-Clock Motion Engine (`gsap.ticker` + Lenis + ScrollTrigger)

For Awwwards-grade sites across Astro, Next.js App Router, Vite, or SvelteKit, isolate all choreography inside `src/engine/` governed by **Two Architectural Invariants**:
1. **The Single-Clock Invariant**: Every animation—Lenis smooth scrolling, GSAP timelines, ScrollTrigger, WebGL shaders, and idle hero breathing—ticks on **`gsap.ticker`**. Never spawn separate `requestAnimationFrame` loops or raw `window.addEventListener('scroll')` handlers.
2. **The 4-Hook Router Lifecycle**: Every page transition executes `boot(setup)` (once) -> `leave()` (overlaps in parallel with route prefetch/fetch!) -> `cleanup()` (`ctx.revert()` + `unmountGL()`) -> `enter({ transition, scrollTop })`.

##### Pre-Paint Progressive Enhancement Guard (`<head>`)
Never set `opacity: 0` in static CSS where a JS failure or `prefers-reduced-motion: reduce` leaves a blank screen:
```html
<script>
  document.documentElement.classList.add('js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('motion');
  }
</script>
```

##### Complete Single-Clock Engine Blueprint (`src/engine/index.ts`)
> **Code Blueprint #2** (`typescript`, 258 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

##### Micro-Interaction Role Contract (Never `colorOnly` on Primary Targets)
Every primary interactive element (CTAs, nav links, project rows, work cards) must respond with a spatial/structural verb—never a bare CSS `color` swap (`colorOnly: true` in `shoot.mjs` is an automatic deduction):
- **Letter Roll (`.roll`)**: Two stacked `.roll__line` spans inside `overflow: hidden; height: 1.15em`; hover translates both `-100%` with per-character stagger.
- **Pointer-Side Fill (`[data-fill]`)**: Reads entry coordinates `(e.offsetX, e.offsetY)` on `pointerenter` to expand a background `.fill` layer from the exact side the cursor entered.
- **Underline Draw (`.draw`)**: `scaleX(0)` with `transform-origin: right` at rest; on `:hover`, flips to `transform-origin: left; transform: scaleX(1)`.

## Orchestration & Integration
- **`modern-web-guidance`**: Evaluates modern web animation specifications and scroll-driven APIs before implementation.
- **`modern-css-native-expert`**: Bridges CSS Scroll-Driven Animations and native View Transitions Level 2.
- **`ui-ux-pro-max`** and **`design-system-architect`**: Brings static UI/UX designs to life with harmonious timing.
- **`senior-frontend`**: Integrates declarative motion layers into React 19 / Next.js 16 architectures.
- **`seo`**: Balances rich visual landing page transitions with Core Web Vitals (INP/CLS).
- **`anti-slop`**: Enforces zero-bouncy slop, strict prefers-reduced-motion fallbacks, and compositor-only transforms.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `glsl-shader-expert`, `webxr-ar-vr-expert`, `website-design-cloner`

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `svg-animation-motion-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `svg-animation-motion-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
