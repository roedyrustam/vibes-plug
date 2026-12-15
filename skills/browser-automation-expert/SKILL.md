---
name: browser-automation-expert
description: "Autonomous web agents (Stagehand, Browser-Use), agentic web scraping (Crawl4AI, Firecrawl), and anti-bot evasion / Agen web otonom (Stagehand, Browser-Use), web scraping agentic (Crawl4AI, Firecrawl), dan anti-bot."
author: "Roedy Rustam"
version: "5.2.0"

---

# Autonomous Web Agent & Automation Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Testing & E2E Verification**: `e2e-testing-expert`, `visual-ui-auditor`, `website-design-cloner`, `global-a11y-i18n-expert`
- **Security & Red Teaming**: `autonomous-red-teamer`, `rate-limit-abuse-prevention`
- **Web Scraping & Data Extraction**: `deep-research-analyst`
- **Frontend & UI Craft**: `senior-frontend`, `tailwind-expert`, `design-system-architect`, `modern-css-native-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `browser-extension-mv3-pro`, `computer-use-os-agent-expert`

### Purpose & Overview
Deploy ultra-powerful autonomous web agents that perceive, navigate, and execute complex workflows without human intervention. Combine modern agentic web automation frameworks (**Browser-Use**, **Stagehand v0.4+**) with hardcore anti-detection evasion techniques (Playwright Stealth, fingerprint spoofing, residential proxy rotation) and frontier Vision LLMs (**Gemini 4 Argon / Gemini 4 Pro**, **Project Astra**, **Claude Sonnet 5.5 / Fable 5.1 Computer Use**, **OpenAI GPT-5.6 Sol / o3**, **Grok 4.7 High Fast**) for pixel-accurate visual QA.

### Core Capabilities

1. **Autonomous Execution Frameworks (2026 Standard)**
   - **Stagehand v0.4+**: Natural language DOM perception with semantic actions (`page.act()`, `page.extract()`, `page.observe()`). Avoid fragile CSS/XPath selectors.
   - **Browser-Use**: Autonomous multi-turn web browsing driven by LLMs with accessibility-tree parsing, visual bounding boxes, and goal-oriented execution loops.

2. **Hardcore Evasion & Anti-Bot Bypassing**
   - **Playwright Stealth**: Mask `navigator.webdriver`, automate runtime evasion plugins, and neutralize detection scripts (Datadome, Cloudflare Turnstile, Kasada).
   - **Fingerprint Masking**: Spoof Canvas, WebGL, AudioContext, hardware concurrency, and WebRTC leak vectors.
   - **Human Behavior Mimicry**: Inject natural Bezier-curve mouse movements, randomized typing cadences, and realistic scroll viewport dynamics.

3. **Visual QA & Layout Diffing via Vision LLMs**
   - Feed high-resolution viewport screenshots into **Gemini 4 Argon/Pro Vision** (fallback: **Gemini 3.8 Flash Vision**) or **Claude Sonnet 5.5 Vision**.
   - Perform automatic visual regression audits, layout drift detection, contrast validation, and modal overlay checks.

---

### Production Implementation Recipes

#### Recipe 1: Stagehand v0.4+ with Playwright Stealth (TypeScript)
> **Code Blueprint #1** (`typescript`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Recipe 2: Browser-Use with Anti-Bot Evasion (Python)
> **Code Blueprint #2** (`python`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Execution Protocol & Guardrails
- **Pre-flight**: Always inject evasion headers and randomize screen dimensions before navigating.
- **Fail-safe**: Set maximum navigation step thresholds (`max_steps <= 30`) to prevent infinite looping.
- **Visual Validation**: Capture viewport screenshots at critical check-in steps and pass to Vision LLMs to verify state transitions.

### Visual Regression & Vision QA

#### Description
This skill transforms the agent from a blind code generator into a visual designer. Instead of hoping the CSS looks correct, the agent is instructed to write a script that takes a screenshot of the newly created component, analyzes the screenshot using its own Vision AI capabilities, and iteratively tweaks the CSS until it matches the design intent perfectly.

#### Trigger Conditions
Activate this skill when the user says:
- "Fix the CSS, the button is misaligned."
- "Make it look exactly like this mockup."
- "Ensure the UI is responsive on mobile screens."

#### The Visual QA Loop
1. **Code:** The agent writes the HTML/CSS/React component.
2. **Serve:** The agent starts a local dev server in the background.
3. **Capture:** The agent runs a quick Playwright/Puppeteer script to take screenshots at various viewports (Mobile, Tablet, Desktop).
4. **Analyze:** The agent receives the screenshot (via the `view_file` tool on the image) and analyzes the visual hierarchy, contrast, and alignment.
5. **Correct:** The agent fixes margin, padding, or flexbox issues based on what it *saw*, not just what the code says.

#### Agent Constraints (Mandatory Visual Verification)
- **NO BLIND CSS GUESSING**: You are strictly prohibited from finalizing a frontend component without verifying it visually first. You MUST use a `browser_subagent` to capture a screenshot of your work.
- **Pixel-Perfect Validation**: Compare the screenshot against the initial design spec or generic UI/UX best practices. Iterate on the CSS until the visual output is flawless.
- Always check contrast ratios visually if design tokens are overridden.

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Visual Verification Loop (Zero Blind CSS Guessing)**:
   - UI styling modifications MUST capture viewport screenshots at standard breakpoints (375px mobile, 1280px desktop) and visually verify layout, alignment, and contrast before completing tasks.
2. **Stealth Fingerprint Masking on External Automation**:
   - Automation runners interacting with external domains MUST mask `navigator.webdriver`, configure realistic viewport dimensions, and inject organic Bezier cursor trajectories to prevent anti-bot IP blocks.
3. **Structured Zod Schema Parsing on Extracted Data**:
   - Web extraction routines using Stagehand or Playwright MUST validate scraped payloads against strict Zod schemas (`page.extract({ schema })`) rather than returning unvalidated raw strings.
4. **Deterministic Browser Context Lifecycle & Cleanup**:
   - Every automation execution MUST guarantee deterministic cleanup (`browser.close()` / `context.close()`) in a `finally` block to prevent orphaned Chromium processes and memory leaks.


---
### Consolidated Agentic Web Scraping
Includes DOM-to-Markdown extraction, bounded concurrency, Crawl4AI/Firecrawl pipelines, and structured output transforms — see [references/web-scraper.md](references/web-scraper.md), [references/extraction-patterns.md](references/extraction-patterns.md), and [references/data-transforms.md](references/data-transforms.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `browser-automation-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
