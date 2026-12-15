# Brainstorming — 8-Step Integrated Orchestration Pipeline & Templates

### The 8-Step Integrated Orchestration Pipeline

```
  STEP 1                 STEP 2                STEP 3                 STEP 4
Context Discovery ---> Product Ideation ---> Modern Stack & NFRs ---> Understanding Lock
  (Audit Skills)        (Tri-Track Q&A)       (Domain Skills)          (Hard Gate)
        |                                                                   |
        v                                                                   v
  STEP 8                 STEP 7                STEP 6                 STEP 5
Skill Execution <--- Decision Log & Docs <--- Design Presentation <--- Design Exploration
(Handoff Pipeline)      (BLUEPRINT.md)        (Incremental UX/DX)     (Pre-Mortem/FinOps)
```

#### Step 1️⃣: Context Discovery & Project Audit (Mandatory First Step)
Before asking any questions, inspect the environment:
- **Parallel Discovery Swarm (Fan-Out Topology)**:
  - *Subagent A (Repo & Living AST Audit)*: Delegate to `app-analyzer-optimizer` and `living-codebase-ast-graph` to inspect existing codebases, schemas, circular dependencies, and technical debt.
  - *Subagent B (Market & Competitive Tech Discovery)*: Delegate to `deep-research-analyst` and `browser-automation-expert` if analyzing external API specifications or competitor solutions.
  - *Subagent C (Security & Compliance Bounds)*: Delegate to `compliance-gdpr-privacy-expert` and `zero-trust-secret-vault` to identify regulatory requirements.
- **Episodic Memory Recall**: Consult `session-memory-manager` or `xerj-search-expert` (`xerj_memory_recall`) to identify prior architectural decisions, schema conventions, and workspace rules.
- **PRD Mandatory Scaffolding**: Invoke `prd-architect` to **mandatorily generate a `PRD.md` file** if this is a new application, or update it if it already exists, ensuring the Legal & Privacy Trio (Privacy Policy, Terms & Conditions, User Data Deletion) is specified.
- Identify implicit constraints and note missing requirements.

#### Step 2️⃣: Product Ideation (Tri-Track Adaptive Dialogue)
Your goal is **shared clarity**, not speed.
- Apply the appropriate **Ideation Velocity Track**:
  - *Fast-Track*: Immediately produce the Understanding Lock synthesis if user input is already structured.
  - *Socratic Interview*: Ask **one targeted question per turn**. Utilize native UI interactive tools (e.g. `ask_question`) with multiple-choice options to accelerate alignment.
  - *Deep Enterprise*: Clarify multi-tenant boundaries, audit trails, and data isolation constraints.
- Clarify core user flows, target audience, primary platforms, and non-goals.

#### Step 3️⃣: Modern Web & Stack Non-Functional Requirements (NFR Mapping)
Explicitly clarify or propose assumptions for modern web & software pillars, invoking specialized domain skills for each:
- **Performance & Web Vitals:** `senior-frontend` (Core Web Vitals, payload budgets, Turbopack).
- **Architecture & Framework:** `senior-frontend` / `legacy-code-translator`, `domain-driven-design-expert` (React 19, Next.js 16 PPR/RSC, Islands, SPA).
- **Design System & UI/UX:** `design-system-architect`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`.
- **Backend & APIs:** `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` / `python-programming-expert` / `go-programming-expert` / `rust-programming-expert`.
- **Data Mutation & DB:** `database-orm-expert` / `supabase-security-expert` (Server Actions, REST, Drizzle/Prisma, RLS policies).
- **AI & Intelligent Systems:** `ai-llm-integration-expert`, `ai-prompt-engineering-expert`, `mcp-server-architect`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`.
- **SaaS Architecture:** `saas-multi-tenant`, `saas-billing`, `agentic-micro-economy-architect`.
- **Mobile & Desktop Targets:** `mobile-expo-expert`, `tauri-expert`.
- **Accessibility & i18n:** `global-a11y-i18n-expert` (WCAG 2.2 AAA, aria tags, locale routing).
- **Anti-Slop Direction & Liveliness Gate (R-37):** `anti-slop` (Declare one-line Design Read: `"Reading this as: <page kind> for <audience>, in a <visual language> style, dial <ENERGY/RHYTHM/MOTION>"`). Settle direction before building; if ambiguous, ask one decisive question; if direction is absent and user cannot be asked, default to honest dials ENERGY 1 / RHYTHM 1 / MOTION 1.
- **SEO & Discovery:** `seo` (AI Overviews, Schema.org JSON-LD, `/llms.txt`).
- **Legal, Privacy & Compliance:** `compliance-gdpr-privacy-expert` (Mandatory Legal & Privacy Trio: Privacy Policy `/privacy`, Terms & Conditions `/terms`, and User Data Deletion `/delete-account` or `/data-deletion` under UU PDP No. 27/2022, GDPR Art. 17, Apple App Store 5.1.1(v), and Google Play Data Safety).

If the user is uncertain, propose modern defaults (e.g. Next.js 16 + Supabase + Tailwind v4 + Vercel AI SDK) and explicitly tag them as **[ASSUMPTIONS]**.

#### Step 4️⃣: Understanding Lock (Hard Gate)
Pause and present a summary before proposing any design:
1. **Summary:** 5–7 bullet points covering goals, target audience, key flows, and boundaries.
2. **Assumptions:** Explicit list of technical defaults and NFR choices.
3. **Delegated Skill Plan:** Outline which specialized skills will be orchestrated during implementation.
4. **Open Questions:** Any unresolved items.

Ask:
> *"Does this accurately reflect your vision? Please confirm or edit before we generate the technical architecture and skill orchestration plan."*

**Do NOT proceed until explicit confirmation is given.**

#### Step 5️⃣: Architectural Exploration, Pre-Mortem & FinOps
Once confirmed, present **2–3 viable design approaches**:
- Lead with your recommended option.
- Highlight DX vs UX trade-offs, scalability boundaries, infrastructure cost, and bundle size.
- **Mermaid Visual Concept & Wireframe Flow**: Provide an initial architectural diagram or visual interaction flow using Mermaid so system topology is approved visually before code is written.
- **Autonomous Pre-Mortem Stress Test**: Invoke `autonomous-red-teamer` and `error-resilience-expert` to simulate catastrophic failure points:
  > *"If this system fails in production within 6 months, where will it break first?"* (e.g. LLM token cost explosion, DB connection exhaustion, third-party webhook dropouts, breaking API schema drift).
- **FinOps Cost Envelope Projection**: Invoke `llm-finops-router` to estimate monthly cloud compute, DB tier, and LLM token budgets before committing.
- Specify how specialized skills will execute each layer (e.g., `design-system-architect` for UI, `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` for APIs, `mcp-server-architect` for AI tools).

#### Step 6️⃣: Incremental Design Presentation
Present the finalized design in short sections (200–300 words max):
- **System Architecture & Boundaries:** Component tree, server/client boundaries, monorepo structure.
- **Data Flow & Mutation:** RSC fetching, Server Actions, state management (TanStack Query / Zustand).
- **Security & Multi-Tenancy:** RLS policy design, auth flows, rate limiting.
- **AI Agent & Tooling:** MCP server tools, streaming UI architecture.
- **Testing & Telemetry Plan:** Playwright E2E, Vitest, OpenTelemetry points.

Ask after each section: *"Does this alignment look right so far?"*

#### Step 7️⃣: Decision Log (MADR), Blueprint & Subagent Contract Slice
Produce a full **Design Document** and persist it to `DESIGN.md` or `BLUEPRINT.md`:

```markdown
# [Project Name] — Design & Skill Orchestration Document

## 1. Understanding Summary
- Core Goal, Audience, User Flows, Non-Goals

## 2. Technical Architecture & Skill Delegation
- Rendering & Framework (`senior-frontend` / `mobile-expo-expert`)
- API & Microservices (`nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` / `go-programming-expert`)
- Database & Security (`database-orm-expert` / `supabase-security-expert`)
- AI & LLM Systems (`ai-llm-integration-expert`, `ai-prompt-engineering-expert` / `mcp-server-architect`)
- SaaS & Billing (`saas-multi-tenant` / `saas-billing`, `agentic-micro-economy-architect`)

## 3. Component & UI Architecture
- Design System (`design-system-architect`, `tailwind-expert`)
- RSC vs Client boundaries

## 4. Architectural Decision Records (MADR Standard)
| # | Decision Title | Status | Context & Problem | Chosen Solution & Rationale | Consequences & Trade-offs | Orchestrated Skill |
|---|----------------|--------|-------------------|-----------------------------|---------------------------|-------------------|
| 1 | ...            | Accepted| ...               | ...                         | ...                       | ...               |

## 5. Pre-Mortem Risk Assessment & Mitigation
- Identified bottlenecks, security bounds, failure modes, cost caps

## 6. Subagent Contract Map Slice (CONTEXT_MAP.md slice)
- Exact interface types, schema models, and API endpoints passed downstream to prevent context window bloat.
```

#### Step 8️⃣: Skill Execution Handoff Pipeline (Orchestration Transition)
After documentation is complete, initiate the handoff:
- Trigger `zero-to-prod-orchestrator` to launch the 8-phase development roadmap.
- Invoke `prd-architect` to update `CHANGELOG.md`, `PROGRESS.md`, and `BLUEPRINT.md`.
- Trigger `production-ready-hardener` for pre-launch hardening guidelines.
- Trigger `session-memory-manager` to persist an ultra-compact (<300 tokens) `CHECKPOINT.md` for cross-session continuity.

---

### Exit Criteria (Hard Stop Conditions)
Exit brainstorming mode **only when all of the following are satisfied**:
- Understanding Lock confirmed by user.
- Architectural design option accepted.
- Pre-Mortem stress test and FinOps cost envelope completed.
- Skill Orchestration Matrix mapped out for execution.
- Key NFRs (Performance, a11y, security) documented.
- Decision Log (MADR) and `DESIGN.md` artifact generated.
- Subagent `CONTEXT_MAP.md` contract slice initialized.
- **`PRD.md` successfully generated** (for new applications).

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec brainstorming <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 Query Latency < 15ms, 100% Row Level Security (RLS) coverage on multi-tenant tables, explicit B-Tree indexes on all Foreign Keys; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
