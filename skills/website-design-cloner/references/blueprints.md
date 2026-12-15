# website-design-cloner — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Example: Recreated Hero Component (`HeroSection.tsx`)

```tsx
import React from 'react';
import { ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative bg-neutral-50 dark:bg-neutral-950 py-20 md:py-28 px-6">
      <div className="mx-auto max-w-4xl text-center">
        {/* Eyebrow: Crisp typographic landmark with optical tracking */}
        <span className="inline-flex items-center rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 shadow-xs">
          Architecture Verified
        </span>

        {/* Title: Punchy authority with tight tracking */}
        <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 leading-[1.1]">
          Precision Web Engineering with Sovereign Aesthetics
        </h1>

        {/* Subtitle: High-readability body copy */}
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed">
          Cleanly engineered, fully accessible UI components extracted with precision tokens and robust visual hierarchy.
        </p>

        {/* Actions: Single primary CTA dominance + subtle ghost action */}
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-neutral-900 dark:bg-neutral-100 px-6 py-3 text-sm font-medium text-white dark:text-neutral-900 shadow-xs transition hover:bg-neutral-800 dark:hover:bg-white active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            Explore System
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-6 py-3 text-sm font-medium text-neutral-700 dark:text-neutral-300 transition hover:bg-neutral-100 dark:hover:bg-neutral-800 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            Documentation
          </button>
        </div>
      </div>
    </section>
  );
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Example: Extracted Tailwind CSS v4 Theme (`tokens.css`)

```css
@import "tailwindcss";

@theme {
  --font-sans: "Outfit", "Inter", system-ui, sans-serif;
  --font-mono: "Fira Code", monospace;

  /* Extracted OKLCH Palette */
  --color-brand-primary: oklch(58% 0.23 255);
  --color-brand-accent:  oklch(68% 0.19 160);
  --color-surface-dark:  oklch(14% 0.02 255);
  --color-surface-card:  oklch(18% 0.03 255 / 80%);

  --radius-card: 1.25rem;
}
```

<a name="blueprint-3"></a>
## Blueprint 3: The Inconsistency Register Contract (`cloner/inconsistency-register.json`)

```json
{
  "site": "https://example.com",
  "inconsistencies": [
    {
      "id": "INC-01",
      "target": "header > .nav-cta",
      "issue": "Primary CTA uses ungrounded 2018 pill radius with blurry drop shadow",
      "disposition": "align-to-theme",
      "resolution": "Use standard rounded-xl with crisp 1px neutral border",
      "approvedBy": "migration-policy"
    }
  ]
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```css
  @theme {
    --color-bg: #080a0f;              /* Deep Cosmic Obsidian Canvas */
    --color-panel: #11141e;           /* Layer 1 Surface */
    --color-panel-2: #181b29;         /* Layer 2 Surface */
    --color-line: #272b3c;            /* 1px Hairline Border */
    --color-text-main: #f5f4fa;       /* Crisp White with subtle lavender tint */
    --color-text-muted: #979aaf;      /* Muted Slate-Violet */
    --color-accent-purple: #b7a0ff;   /* Electric Lavender (Action & Active State) */
    --color-accent-green: #7ce4b0;    /* Emerald Jade (Verified Evidence Signal) */
    --color-glow-purple: #76508d;     /* Deep Violet Focus Glow */
  }
  ```
