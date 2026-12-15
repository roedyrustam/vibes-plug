# visual-ui-auditor — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Architectural Topologies

```
┌────────────────────────────────────────────────────────────────────────┐
│                   MULTIMODAL VISUAL UI AUDIT PIPELINE                  │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Render Target UI Component (Playwright / Headless Browser)          │
│                                  │                                     │
│                                  ▼                                     │
│ 2. High-DPI Screenshot Capture (1080p Desktop & 390p Mobile)           │
│                                  │                                     │
│                                  ▼                                     │
│ 3. Frontier Vision LLM Audit (Gemini 4 Pro / Claude Sonnet 5.5 Vision) │
│    • 40 Mandatory Anti-Slop Rules  • 1px Crisp Borders • Tabular-Nums  │
│    • 7-Domain Visual Inspection    • Ban AI Gradients  • Unsized Media │
│                                  │                                     │
│        ┌─────────────────────────┴─────────────────────────┐           │
│        ▼                                                   ▼           │
│  [Score >= 90: Passed]                               [Violations Found]│
│  Generate Audit Certificate                          Emit Exact Diff   │
│  Proceed to Production                               Patch Tailwind CSS│
│                                                            │           │
│                                                            ▼           │
│                                                  Re-render & Re-verify │
└────────────────────────────────────────────────────────────────────────┘
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. The Complementary Dual-Probe Reconcile Engine (`diff`)

```
┌────────────────────────────────────────────────────────────────────────┐
│               COMPLEMENTARY DUAL-PROBE RECONCILE ENGINE                │
├──────────────────────────────────┬─────────────────────────────────────┤
│   PROBE 1: PIXEL / LAYOUT DIFF   │  PROBE 2: STRUCTURAL CONTENT DIFF   │
├──────────────────────────────────┼─────────────────────────────────────┤
│ • Stretched/distorted images     │ • Missing / role-swapped headings   │
│ • Dropped max-width wraps        │ • Dropped eyebrows or body copy     │
│ • Blank/failed component renders │ • Missing or redirected CTA buttons │
│ • Surface/ground color flips     │ • Rendered-face font forks          │
│ • Element height/padding drifts  │ • Dropped aria-label / title values │
└──────────────────────────────────┴─────────────────────────────────────┘
```
