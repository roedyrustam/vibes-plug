# svg-animation-motion-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```tsx
import { motion, AnimatePresence } from 'framer-motion';

// M3 Container Transform with Emphasized Decelerate Easing
const m3Transition = {
  duration: 0.4,
  ease: [0.05, 0.7, 0.1, 1.0], // M3 Emphasized Decelerate
};

export function M3CardToDetail({ selectedId, onSelect, item }: any) {
  return (
    <>
      <motion.div
        layoutId={`m3-container-${item.id}`}
        onClick={() => onSelect(item.id)}
        className="bg-surface-container rounded-2xl p-4 cursor-pointer shadow-sm hover:shadow-md transition-shadow"
        transition={m3Transition}
      >
        <motion.h3 layoutId={`m3-title-${item.id}`} className="text-lg font-medium text-on-surface">
          {item.title}
        </motion.h3>
        <p className="text-sm text-on-surface-variant mt-1">{item.subtitle}</p>
      </motion.div>

      <AnimatePresence>
        {selectedId === item.id && (
          <motion.div
            layoutId={`m3-container-${item.id}`}
            className="fixed inset-4 md:inset-20 z-50 bg-surface-container-high rounded-3xl p-8 shadow-2xl flex flex-col"
            transition={m3Transition}
          >
            <motion.h3 layoutId={`m3-title-${item.id}`} className="text-2xl font-bold text-on-surface">
              {item.title}
            </motion.h3>
            <div className="mt-4 flex-1 overflow-y-auto text-on-surface-variant">
              {item.fullContent}
            </div>
            <button
              onClick={() => onSelect(null)}
              className="mt-4 self-end bg-primary text-on-primary rounded-full px-6 py-2.5 font-medium"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Complete Single-Clock Engine Blueprint (`src/engine/index.ts`)

```typescript
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);

export const EASE = {
  expo: CustomEase.create('expo-out', '0.16, 1, 0.3, 1'),
  quart: CustomEase.create('quart-out', '0.25, 1, 0.5, 1'),
  curtain: CustomEase.create('curtain', '0.76, 0, 0.24, 1'),
};

export interface EngineEnv {
  reduced: boolean;
  coarse: boolean;
  fine: boolean;
  lenis: Lenis | null;
  velocity: number;
  scroll: number;
  progress: number;
}

export const env: EngineEnv = {
  reduced: false,
  coarse: false,
  fine: true,
  lenis: null,
  velocity: 0,
  scroll: 0,
  progress: 0,
};

let ctx: gsap.Context | null = null;
let pageCleanups: Array<() => void> = [];
let glTick: ((time: number, velocity: number, scroll: number, progress: number) => void) | null = null;

export function registerGLTick(fn: typeof glTick): void {
  glTick = fn;
}

export function onPage(setup: () => void | (() => void)): void {
  const teardown = setup();
  if (typeof teardown === 'function') pageCleanups.push(teardown);
}

/**
 * Real-progress loader with 1.1s minimum floor and 2.6s hard cap (loaderMs <= 2600).
 * Waits for document.fonts.ready and visible <img> decoding.
 */
export async function runLoader(onProgress?: (val: number) => void): Promise<void> {
  const start = performance.now();
  const minMs = 1100;
  const maxMs = 2400;

  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img[loading="eager"], header img, main img')).slice(0, 8);
  const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve()];
  for (const img of imgs) {
    if (!img.complete) tasks.push(img.decode().catch(() => undefined));
  }

  let loaded = 0;
  const total = tasks.length;
  tasks.forEach((p) =>
    p.finally(() => {
      loaded += 1;
      onProgress?.(Math.min(0.95, loaded / total));
    })
  );

  await Promise.race([
    Promise.allSettled(tasks),
    new Promise((resolve) => setTimeout(resolve, maxMs)),
  ]);

  const elapsed = performance.now() - start;
  if (elapsed < minMs && !env.reduced) {
    await new Promise((resolve) => setTimeout(resolve, minMs - elapsed));
  }
  onProgress?.(1);
}

/**
 * Mounts declarative attributes: data-split, data-reveal, data-parallax, data-magnetic
 */
function mountDeclarativeReveals(scope: Element | Document = document): void {
  if (env.reduced) return;

  // 1. AutoSplit-safe SplitText with revealed guard so late font swaps never re-hide lines
  scope.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const mode = el.dataset.split || 'lines';
    let revealed = false;
    SplitText.create(el, {
      type: mode === 'chars' ? 'lines,words,chars' : 'lines,words',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        const targets = mode === 'chars' ? self.chars : mode === 'words' ? self.words : self.lines;
        if (revealed) {
          gsap.set(targets, { yPercent: 0, autoAlpha: 1 });
          return;
        }
        gsap.set(targets, { yPercent: 108 });
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            revealed = true;
            gsap.to(targets, {
              yPercent: 0,
              duration: 1.05,
              stagger: mode === 'chars' ? 0.018 : 0.065,
              ease: EASE.expo,
            });
          },
        });
      },
    });
  });

  // 2. Standard Reveals (up | fade | clip | scale)
  scope.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const kind = el.dataset.reveal || 'up';
    const fromVars: gsap.TweenVars =
      kind === 'clip'
        ? { clipPath: 'inset(100% 0% 0% 0%)' }
        : kind === 'scale'
          ? { scale: 0.94, autoAlpha: 0 }
          : kind === 'fade'
            ? { autoAlpha: 0 }
            : { y: 36, autoAlpha: 0 };
    const toVars: gsap.TweenVars =
      kind === 'clip'
        ? { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: EASE.expo }
        : { y: 0, scale: 1, autoAlpha: 1, duration: 0.95, ease: EASE.expo };

    gsap.fromTo(el, fromVars, {
      ...toVars,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // 3. Fine-pointer Magnetic Pull
  if (env.fine) {
    scope.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.dataset.magnetic || '0.28');
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      pageCleanups.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}

/**
 * Starts continuous subtle idle breathing so the hero is alive when the user stops scrolling.
 * Satisfies shoot.mjs `idleMotion: true` check and pauses automatically off-screen.
 */
export function startIdle(targetSelector = '[data-idle]'): () => void {
  if (env.reduced) return () => undefined;
  const targets = gsap.utils.toArray<HTMLElement>(targetSelector);
  if (targets.length === 0) return () => undefined;

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  io.observe(targets[0]);

  const tick = (time: number) => {
    if (!visible) return;
    targets.forEach((el, i) => {
      const y = Math.sin(time * 1.1 + i * 0.9) * 4.5;
      const rot = Math.cos(time * 0.8 + i) * 0.6;
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    });
  };
  gsap.ticker.add(tick);
  return () => {
    io.disconnect();
    gsap.ticker.remove(tick);
  };
}

export async function boot(setup?: () => void): Promise<void> {
  env.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  env.coarse = window.matchMedia('(pointer: coarse)').matches;
  env.fine = window.matchMedia('(pointer: fine)').matches;

  if (!env.reduced) {
    env.lenis = new Lenis({ lerp: 0.095, smoothWheel: true });
    env.lenis.on('scroll', (e: { scroll: number; velocity: number; progress: number }) => {
      env.scroll = e.scroll;
      env.velocity = e.velocity;
      env.progress = e.progress;
      ScrollTrigger.update();
    });
  }

  gsap.ticker.add((time) => {
    env.lenis?.raf(time * 1000);
    glTick?.(time, env.velocity, env.scroll, env.progress);
  });
  gsap.ticker.lagSmoothing(0);

  await runLoader();
  enter({ transition: false, scrollTop: false });
  setup?.();
}

export async function leave(): Promise<void> {
  const curtain = document.querySelector<HTMLElement>('#curtain');
  if (!curtain || env.reduced) return;
  await gsap.fromTo(
    curtain,
    { scaleY: 0, transformOrigin: 'bottom' },
    { scaleY: 1, duration: 0.48, ease: EASE.curtain }
  );
}

export function cleanup(): void {
  pageCleanups.forEach((fn) => fn());
  pageCleanups = [];
  ctx?.revert();
  ctx = null;
}

export function enter(opts: { transition: boolean; scrollTop: boolean } = { transition: true, scrollTop: true }): void {
  if (opts.scrollTop) {
    env.lenis ? env.lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
  }
  ctx = gsap.context(() => {
    mountDeclarativeReveals(document);
    pageCleanups.push(startIdle());
  });
  ScrollTrigger.refresh();

  const curtain = document.querySelector<HTMLElement>('#curtain');
  if (opts.transition && curtain && !env.reduced) {
    gsap.to(curtain, { scaleY: 0, transformOrigin: 'top', duration: 0.55, ease: EASE.curtain });
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```tsx
'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['0 1', '1 1'] })
  const y = useTransform(scrollYProgress, [0, 1], [100, 0])
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <motion.div ref={ref} style={{ y, opacity }}>
      {children}
    </motion.div>
  )
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 5. Material Design 3 (M3) Motion Architecture (https://m3.material.io/styles/motion/overview)

```css
:root {
  /* M3 Easing Curves */
  --md-sys-motion-easing-emphasized:             cubic-bezier(0.2, 0.0, 0, 1.0);
  --md-sys-motion-easing-emphasized-decelerate:  cubic-bezier(0.05, 0.7, 0.1, 1.0);
  --md-sys-motion-easing-emphasized-accelerate:  cubic-bezier(0.3, 0.0, 0.8, 0.15);
  --md-sys-motion-easing-standard:               cubic-bezier(0.2, 0.0, 0, 1.0);
  --md-sys-motion-easing-standard-decelerate:     cubic-bezier(0, 0, 0.2, 1.0);

  /* M3 Durations */
  --md-sys-motion-duration-short-4:  200ms;
  --md-sys-motion-duration-medium-2: 300ms;
  --md-sys-motion-duration-medium-4: 400ms;
  --md-sys-motion-duration-long-2:   600ms;
}
```
