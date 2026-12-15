# anti-slop — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```
┌────────────────────────────────────────────────────────────────────────┐
│             SOVEREIGN UNIFIED ANTI-SLOP RULE MATRIX                    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼───────────────────────────────┐
    │                               │                               │
┌───▼───────────────────────────┐ ┌─▼───────────────────────────┐ ┌─▼───────────────────────────┐
│     TIER 1: HARD GATE         │ │   TIER 2: PURPOSE-GATE      │ │  TIER 3: QUALITY LOCKS      │
│  (Absolute - Zero Exception)  │ │ (Purpose & Written Reason)  │ │   (Craftsmanship & Invar)   │
├───────────────────────────────┤ ├─────────────────────────────┤ ├─────────────────────────────┤
│ R-02 Copywriting (Em Dash)    │ │ R-01 Color & Gradients      │ │ C-1 Intentionality          │
│ R-03 Mobile Responsiveness    │ │ R-04 Icons Relevance        │ │ C-2 Functional Completeness │
│ R-17 Real Data & Numbers      │ │ R-06 Typography Purpose     │ │ C-3 Content-Driven Comp.    │
│ R-18 Honest Testimonials      │ │ R-07 Background Texture     │ │ C-4 System Resilience       │
│ R-23 Clarification & Assets   │ │ R-08 Spacing Rhythm         │ │ C-5 Evidence Over Claims    │
│ R-24 Real Navigation Dests    │ │ R-09 Layout Diversity       │ └─────────────────────────────┘
│ R-25 WCAG AA Color Contrast   │ │ R-10 Glassmorphism Cap (1-2)│
│ R-26 Functional Interactive   │ │ R-11 Deliberate Radii       │
│ R-27 Mandatory 3 UI States    │ │ R-12 Grounded Shadows       │
│ R-28 Product-Specific FAQ     │ │ R-13 Focus Glow Cap (1-2)   │
│ R-32 Keyboard Accessibility   │ │ R-14 Purposeful Motion      │
│ R-33 No Script File-Patching  │ │ R-15 Action-Driven CTAs     │
│ R-34 All Shipped Themes Work  │ │ R-16 Buzzword Elimination   │
│ R-35 Click-Through Evidence   │ │ R-19 Contextual Visuals     │
│ R-36 No Fabricated Claims     │ │ R-20 Functional Decors Only │
│ R-37 Design Direction & Dials │ │ R-21 Authentic Demos        │
│ R-38 Honest Placeholders      │ │ R-22 Dark Mode Rationale    │
│                               │ │ R-29 No AI Capsule Badges   │
│                               │ │ R-30 No Redundant Eyebrows  │
│                               │ │ R-31 No Banner Comments     │
└───────────────────────────────┘ └─────────────────────────────┘
```

<a name="blueprint-2"></a>
## Blueprint 2: 1. Zero-Dependency Programmatic WCAG 2.2 AA Contrast Verifier (TypeScript)

```typescript
// src/quality/wcag-contrast-verifier.ts
export interface ContrastVerdict {
  foreground: string;
  background: string;
  ratio: number;
  normalText: { threshold: 4.5; pass: boolean };
  largeText: { threshold: 3.0; pass: boolean };
}

function parseHexChannel(hex: string, start: number): number {
  return parseInt(hex.slice(start, start + 2), 16) / 255;
}

function linearizeChannel(val: number): number {
  return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
}

export function computeRelativeLuminance(hexColor: string): number {
  let clean = hexColor.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    throw new Error(`[WCAG] Invalid hex color format: ${hexColor}`);
  }

  const r = linearizeChannel(parseHexChannel(clean, 0));
  const g = linearizeChannel(parseHexChannel(clean, 2));
  const b = linearizeChannel(parseHexChannel(clean, 4));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function evaluateWcagContrast(foreground: string, background: string): ContrastVerdict {
  const lumA = computeRelativeLuminance(foreground);
  const lumB = computeRelativeLuminance(background);

  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  const rawRatio = (lighter + 0.05) / (darker + 0.05);

  return {
    foreground,
    background,
    ratio: Math.round(rawRatio * 100) / 100,
    normalText: { threshold: 4.5, pass: rawRatio >= 4.5 },
    largeText: { threshold: 3.0, pass: rawRatio >= 3.0 },
  };
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 2. MCP Stdio Tool Adapter for Anti-Slop Contrast Checker (TypeScript)

```typescript
// src/mcp/contrast-mcp-tool.ts
import { evaluateWcagContrast, ContrastVerdict } from '../quality/wcag-contrast-verifier';

export interface McpToolResponse {
  content: { type: 'text'; text: string }[];
  isError?: boolean;
}

export function handleMcpCheckContrast(args: { foreground: string; background: string }): McpToolResponse {
  try {
    const verdict = evaluateWcagContrast(args.foreground, args.background);
    const textOutput = [
      `WCAG 2.2 Contrast Ratio: ${verdict.ratio}:1`,
      `Normal Text (<18px, 4.5:1): ${verdict.normalText.pass ? 'PASS' : 'FAIL'}`,
      `Large Text (>=18px bold / 24px, 3.0:1): ${verdict.largeText.pass ? 'PASS' : 'FAIL'}`,
    ].join('\n');

    return {
      content: [{ type: 'text', text: textOutput }],
      isError: !verdict.normalText.pass && !verdict.largeText.pass,
    };
  } catch (err) {
    return {
      content: [{ type: 'text', text: `Contrast check error: ${(err as Error).message}` }],
      isError: true,
    };
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Mandatory Delivery Gate Protocol

```markdown
### 🛡️ Sovereign Anti-Slop Delivery Gate Report

#### Block 1: Liveliness Dials & Archetype
- **Design Archetype**: [Archetype A / B / C / D / Custom]
- **Dials Declared**: ENERGY [1-5] | RHYTHM [1-5] | MOTION [1-5]
- **Direction Source**: [`DESIGN.md` / User Brief / Draft without direction (1/1/1)]

#### Block 2: 38-Rule Compliance Verification
- **Hard Gate (Tier 1)**: [PASS / FAIL] (R-02 Em Dash, R-03 Mobile, R-17 Data, R-25 Contrast, R-26 Functional Controls, R-27 States, R-32 Keyboard, R-35 Verification, R-36 Claims, R-38 Honesty, R-39 Semantics, R-40 Web Vitals)
- **Purpose-Gate (Tier 2)**: [PASS / FAIL] (R-01 Gradients, R-04 Icons, R-06 Fonts, R-10 Glass Cap, R-11 Radii, R-13 Glow Cap, R-16 Buzzwords, R-31 Separators)
- **Quality Locks (Tier 3)**: [PASS / FAIL] (C-1 Intentionality, C-2 Completeness, C-3 Content, C-4 Resilience, C-5 Evidence)

#### Block 3: Interactive Element Click-Through Evidence (R-35)
- [Element 1 Name / Target]: [Action observed & state feedback confirmed]
- [Element 2 Name / Target]: [Action observed & validation feedback confirmed]
- [Theme Toggle]: [Both Light and Dark modes rendered with zero console errors]
- [Mobile Viewport Check]: [Reflow confirmed at 375px with zero horizontal scroll]

#### Block 4: Delivery Verdict
- **Verdict**: [PASS / FAIL]
- **Notes / Overrides**: [Any documented human-approved overrides]
```
