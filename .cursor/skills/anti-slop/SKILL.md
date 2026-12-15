---
name: anti-slop
description: "Zero-tolerance Anti-AI Slop engine: crisp UI, clean code, no slop / Engine Anti-AI Slop: UI presisi, kode bersih tanpa placeholder."
author: "Roedy Rustam"
version: "5.2.0"
---

# Sovereign Anti-AI Slop & Craftsmanship Engine (2026 Unified Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & Trigger Conditions
The **Sovereign Anti-Slop Directive** is the uncompromising zero-tolerance standard governing all AI agent actions across the vibes-plug swarm. AI slop degrades developer trust, burns context tokens, bloats codebases, and introduces catastrophic production defects.

Anti-slop is a **filter, not a style guide**: it prescribes no fixed colors, fonts, or layouts—your creative direction remains yours. Removing slop clears away generic AI habits, while the **Liveliness Toolkit** ensures the final product is vivid, authentic, and deliberate rather than sterile.

**Universal Trigger Conditions:**
- **Every Code Generation & Modification**: Every function, component, or file created or modified by any agent.
- **Frontend & UI Work**: Design systems, page layouts, components, cards, dashboards, and responsive styling.
- **Copywriting & Prose**: Headlines, CTAs, product copy, documentation, commit messages, and PR summaries.
- **Code Comments**: Documentation comments, inline annotations, and docstrings.
- **Automated Quality Gates & PR Audits**: Code reviews (`ai-code-review-autonomous`), TDD loops (`autonomous-tdd-debugger`), and production release hardening (`production-ready-hardener`).

---

## Two Usage Modes Protocol

On every anti-slop activation, resolve the operational mode in this strict priority:
1. **Explicit Session Instruction**: User specifies `during` or `after` in the prompt. Announce once: `antislop active: <mode> (session override).`
2. **Global Preference**: Read `%APPDATA%\antislop\settings.json` (Windows) or `~/.config/antislop/settings.json` (macOS/Linux).
3. **Default Fallback**: Mode 1 (DURING) for new features/code generation; Mode 2 (AFTER) when auditing existing projects.

### Mode 1: DURING (Active Real-Time Prevention)
- Follow all 40 rules actively while generating code, copy, and UI.
- Prevents slop from being written in the first place.
- Conclude the task with the **Mandatory Delivery Gate** report.

### Mode 2: AFTER (Post-Build Audit & Remediation)
- Audit an existing or completed codebase/project without altering files prematurely.
- Generate a timestamped audit report in `anti-slop/audit-001-YYYY-MM-DD.md` (incrementing sequence).
- Each finding is strictly numbered, citing:
  - Violated Rule ID (`R-XX`)
  - Finding description & exact file/line
  - Priority: Hard Gate = `HIGH`, Purpose-Gate = `MEDIUM`, Quality Lock = `LOW`
- **Hard Gate**: Wait for human approval of specific finding numbers. **Never touch unapproved items.**
- Remediate approved items and deliver a follow-up verification report.

---

## The 3-Tier Rule Framework (40 Mandatory Rules + R-41..R-48)
All 40 core rules (Tier 1 Hard Gates, Tier 2 Purpose-Gates with dose caps, Tier 3 Quality Locks), UI/Visual Slop Deep-Dive, Liveliness Toolkit, and Sub-Disciplines 1-3 are archived via Progressive Disclosure in [references/rules-and-liveliness.md](references/rules-and-liveliness.md).

**Core Non-Negotiable Summary:**
- **Hard Gates (Tier 1)**: Zero placeholders (`// TODO`, `// ...rest`), zero fake mocks, zero silent `catch (e) {}`, zero generic AI buzzwords/em dashes, zero stacked neon blobs or unbounded pill buttons on standard inputs, WCAG 2.2 AA contrast (>=4.5:1 normal / >=3.0:1 large).
- **Purpose-Gates (Tier 2)**: Gradients, glassmorphism, glow, and decorative motion permitted ONLY with explicit hierarchy rationale and strict dose caps.
- **Quality Locks (Tier 3)**: Crisp 1px borders, 3-tier radius (`6px/8px/12px`), `tabular-nums` on all metrics, complete 5-state interactive contract (default, hover, focus-visible, active, disabled).

## Mandatory Delivery Gate Protocol

Before completing any task that involves UI, copy, or code generation, you **MUST** provide the following 4-block report:

> **Code Blueprint #4** (`markdown`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

## Automated Tooling & Scripts

The skill includes built-in automated verification tools in `scripts/`:

1. **AST & Pattern Scanner**:
   ```bash
   node "scripts/check-anti-slop.js" --summary
   node "scripts/check-anti-slop.js" --strict
   ```
2. **WCAG Contrast Checker**:
   ```bash
   python "scripts/contrast-check.py" "#FFFFFF" "#0F172A"
   ```

---

### Production Code Blueprints

#### 1. Zero-Dependency Programmatic WCAG 2.2 AA Contrast Verifier (TypeScript)
Never eyeball contrast ratios or hallucinate compliance. Compute unrounded luminance and ratio deterministically:

> **Code Blueprint #2** (`typescript`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 2. MCP Stdio Tool Adapter for Anti-Slop Contrast Checker (TypeScript)
Expose programmatic contrast auditing to all MCP clients (Claude, Cursor, Codex, Antigravity):

> **Code Blueprint #3** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### Sub-Discipline 4: Awwwards Anti-Genericness & Real-Build Bug Prevention Rules (R-41 to R-48)
Derived from empirical Awwwards Jury audits (`shoot.mjs` + `audit.mjs`), every production frontend must pass these 8 zero-tolerance craft gates:
- **R-41 (Zero Repeated Copy Across Sections)**: Never repeat a thesis sentence, tagline, or paragraph across two sections on the same page, or reuse the same thumbnail asset twice (`duplicateImages === 0`).
- **R-42 (Accessible Split/Ghost Headings)**: Never place decorative duplicate text (ghost echoes, outline clones, kinetic shadow layers) inside `<h1>–<h3>` tags where screen readers read the heading twice (`" KOBO — KOBO"`). Place decorative clones in a sibling `<span aria-hidden="true">` outside the heading tag.
- **R-43 (Zero Device-Mismatched Copy)**: Never render `"Hover to explore"`, `"Move cursor"`, or `"Click to drag"` statically to touch users. Gate pointer copy behind `@media (hover: hover) and (pointer: fine)` or swap copy dynamically on `pointer: coarse`.
- **R-44 (Ban `colorOnly` Hover on Primary Targets)**: Primary interactive targets (CTAs, nav links, work cards, index rows) must never rely on a bare CSS `color` change on hover (`colorOnly === false`). Use directional fill, letter-roll, underline draw, or cursor preview.
- **R-45 (Ban Portfolio & Editorial AI-Tells)**: Ban the phrases *"where X meets Y"*, *"not just X, but Y"*, *"crafting digital experiences"*, *"at the intersection of"*, *"elevate/empower/unleash/seamless"*, and *"Scroll to explore"*. Ban reflex AI display fonts (*Fraunces*, *Instrument Serif*, *Playfair Display*) unless explicitly requested.
- **R-46 (Zero `glHidden` WebGL Plane Occlusion)**: When syncing DOM `<figure data-gl>` elements to a fixed `#gl` background canvas (`z-index: 0`), enforce `.gl-on [data-gl] { background: none !important }` so an opaque placeholder background never hides the WebGL plane behind it (`glHidden.length === 0`).
- **R-47 (Pre-Paint Motion Gate & Reduced-Motion Safety)**: Gate initial reveal hiding behind `html.js.motion [data-reveal]` added by a synchronous `<head>` script so disabled JS or `prefers-reduced-motion: reduce` never strands text at `opacity: 0` (`reduced.hiddenText === 0`).
- **R-48 (Hard Production Asset & Loader Budgets)**: Total gzipped JS `< 300 KB`, self-hosted `.woff2` fonts `< 300 KB` (max 3 weights), initial page transfer `< 3 MB`, and loader duration capped at `<= 2.6s` (`loaderMs <= 2600`).

---

### Hard Guardrails (Declarative Invariants)
1. **Absolute Zero-Placeholder & Truncation Ban**:
   - Production code MUST NEVER contain placeholder tokens (`// TODO`, `// ...rest of code`, `// implement later`, `<PLACEHOLDER>`). Every generated file and function must be 100% complete and working on the first try.
2. **Deterministic Anti-Slop Audit Verification**:
   - Every file change or generated project MUST pass `node scripts/check-anti-slop.js --strict` with zero errors and zero warnings before the task can be marked complete.
3. **Mandatory 5-State Interactive Contract on Controls**:
   - All interactive components (buttons, links, form inputs) MUST define complete physical feedback across 5 states: default, hover, focus-visible, active (`active:scale-[0.98]`), and disabled. Generic neon glows and unbounded pill buttons (`rounded-full`) on standard inputs are strictly prohibited.
4. **Prohibition of AI Tell Prose & Em Dashes**:
   - Copywriting and UI text MUST NOT use synthetic tell buzzwords ("elevate", "seamlessly empower", "where X meets Y") or em dashes (`—`). Real verified metrics (`tabular-nums`) or honest markers (`[REAL METRIC]`) must replace fabricated social proof.


### Orchestration & Integration
Connects and orchestrates with `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `senior-frontend`, `design-system-architect`, `visual-ui-auditor`, `autonomous-tdd-debugger`, `ai-code-review-autonomous`, and `zero-tech-debt-auditor` to enforce zero-slop delivery across UI, APIs, and tests.

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `anti-slop` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
