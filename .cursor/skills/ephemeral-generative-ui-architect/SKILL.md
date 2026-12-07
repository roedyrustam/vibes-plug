---
name: ephemeral-generative-ui-architect
description: "Ephemeral generative UI streaming with React 19 RSC & Vercel AI SDK / Streaming UI generatif efemeral dengan React 19 RSC & Vercel AI SDK."
author: "Roedy Rustam"
version: "4.8.0"
---

# Ephemeral Generative UI Architect (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & Ephemeral UI Paradigm (2026 Shift)
Traditional web applications render pre-compiled, static templates. Even modern AI chatbots largely output passive markdown text or static charts. In the Gemini 4 (fallback: Gemini 3.8 Flash) / Claude 5.5 (fallback: Claude Opus 4.6) / Muse Wonder era, this architecture is obsolete for high-agency coding and autonomous workflows.

**Ephemeral Generative UI** is an architectural paradigm where interfaces are:
1. **Synthesized on-the-fly**: Generated dynamically based on the exact query context, underlying data topology, and user cognitive state.
2. **Streaming & Progressive**: Emitting immediate optimistic skeletons within milliseconds of the first tool token, progressively streaming numerical metrics, and hydrating into interactive widgets.
3. **Transient by Default**: Existing within the active conversation stream. Once a decision is finalized or the conversation context shifts, the widget collapses into an ultra-compact audit badge or archives into session checkpoints (`session-memory-manager`).
4. **Bidirectional & Actionable**: User interactions inside the generated widget (e.g., date selection, slider tweaks, form submissions) dispatch typed actions directly back into the LLM reasoning loop without page reloads.

### Orchestration & Integration
- **Upstream AI Models & Transports**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `gemini-agent-booster`, `vercel-ai-sdk-expert`.
- **Frontend Presentation & Layout**: `senior-frontend`, `nextjs-app-router-expert`, `design-system-architect`, `tailwind-expert`, `modern-css-native-expert`.
- **Sovereign Quality & Anti-Slop**: `anti-slop`, `visual-ui-auditor`, `ui-ux-pro-max`, `structured-output-contracts`.
- **Emotional & Cognitive Adaptation**: `affective-computing-emotion-ai`, `voice-ai-realtime-agent`.
- **Lifecycle & Security**: `prompt-injection-firewall`, `session-memory-manager`, `zero-to-prod-orchestrator`.

---

### Core Architectural Topologies (The 5 Pillars)

```
┌────────────────────────────────────────────────────────────────────────┐
│                   TOPOLOGY FLOW: EPHEMERAL GENERATIVE UI              │
├────────────────────────────────────────────────────────────────────────┤
│ 1. LLM Tool Call ──► 2. Optimistic Skeleton (<WidgetSkeleton />)       │
│                      │                                                 │
│                      ▼                                                 │
│ 3. Progressive StreamableValue ──► 4. Fully Hydrated Interactive RSC   │
│                                    │                                   │
│                                    ▼                                   │
│ 5. User Interaction (Click/Slider) ──► 6. Typed Server Action Feedback │
│                                    │                                   │
│                                    ▼                                   │
│                                7. Next LLM Reasoning Turn (No Reload)  │
└────────────────────────────────────────────────────────────────────────┘
```

#### 1. Progressive Server-Streamed RSC (`createStreamableUI` + React 19)
The server intercepts LLM tool invocations and immediately yields an optimistic skeleton to the client. As data resolves in parallel, streamable values pipe live numbers into the client, resolving to the full interactive component.

#### 2. Client-Side Tool Invocation Dispatcher (`useChat` + `toolInvocations`)
For high-scale, edge-rendered applications, LLM tool calls emit structured JSON payloads over the standard data stream (`createDataStreamResponse`). The client router dynamically resolves the component from a typed component registry with graceful degradation.

#### 3. Dynamic Multi-Slot Layout Orchestration (AI Layout Engine)
Rather than streaming isolated cards, the LLM emits a `LayoutManifest` (e.g., `split-master`, `masonry-grid`, `dashboard-3col`) and streams multiple widgets concurrently into declared layout slots (`headerSlot`, `primarySlot`, `secondarySlot`, `actionSlot`).

#### 4. Closed-Loop Bidirectional Action Feedback
Ephemeral components are not read-only. Clicking an option, sliding a value, or toggling a tab triggers a typed React 19 Server Action. This action updates the conversation state and re-invokes the agent pipeline with the user's explicit parameters.

#### 5. Affective & Cognitive Adaptation
Coordinates with `affective-computing-emotion-ai`. If the user's `AffectVector` indicates high cognitive load or frustration, the component engine automatically scales down visual clutter:
- Switches from multi-tab dashboards to focused single-metric decision cards.
- Increases typography scale and button hit-targets.
- Suppresses animated transitions in favor of crisp, instant layout updates.

---

### Sovereign Visual Hierarchy & Anti-Slop Enforcement
All ephemeral components must strictly comply with **Anti-Slop Pillar 7**:
1. **Container Grounding**: Enforce Level 1 Surface containers with crisp 1px borders:
   `bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-xl shadow-xs overflow-hidden`.
2. **Three-Tier Radius Contract**:
   - `rounded-lg` (8px) for buttons, inputs, pills, and badges.
   - `rounded-xl` (12px) for card surfaces and widget panels.
   - `rounded-2xl` (16px) for root generative modals and sheets.
3. **Typographic Rhythm**:
   - Category Eyebrow: `text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400`.
   - Primary Heading: `text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100`.
   - Data Values & Metrics: `font-mono text-xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 tabular-nums`.
   - Body & Supporting Context: `text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed`.
4. **Mandatory 5-State Interactive Contract**:
   - Every interactive element within a generated widget MUST handle: `idle`, `hover`, `active`, `focus-visible`, and `disabled`/`loading`.
5. **Accessibility & Screen Reader Contracts**:
   - Wrap dynamic streaming slots with `role="region"` and `aria-live="polite"`.
   - Add `aria-busy="true"` while props are streaming; flip to `false` upon hydration completion.
6. **Anti-Slop Prohibitions**:
   - Zero generic purple-blue gradients (`bg-gradient-to-r from-purple-500 to-blue-500` is strictly banned).
   - Zero blurred floating neon orbs behind cards.
   - Zero pill buttons on rectangular card layouts (`rounded-full` is restricted to avatar rings and status indicator chips).

---

### Production Implementation Blueprints

#### Blueprint 1: Progressive Server-Streamed RSC Dashboard (`app/actions/stream-dashboard.tsx`)
> **Code Blueprint #1** (`tsx`, 95 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: Client-Side Tool Invocation Registry & Component Dispatcher (`components/ephemeral/tool-registry.tsx`)
> **Code Blueprint #2** (`tsx`, 127 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 3: Self-Healing Error Boundary Sandbox (`components/ephemeral/widget-error-boundary.tsx`)
> **Code Blueprint #3** (`tsx`, 62 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### Blueprint 4: Multi-Slot Adaptive Grid Container (`components/ephemeral/multi-widget-grid.tsx`)
> **Code Blueprint #4** (`tsx`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### Latency Budget & Production Hardening
- **TTFS (Time to First Skeleton)**: Under **100ms**. The moment an LLM generates a tool call opening token, stream the corresponding placeholder skeleton immediately.
- **Hydration Target**: Under **450ms** from stream completion to interactive readiness.
- **Input Sanitization**: All props supplied by the LLM MUST be strictly validated via Zod schemas before passing to client components to prevent indirect prompt injection (`prompt-injection-firewall`).
- **Memory Hygiene**: Ephemeral components must clean up active polling subscriptions or event listeners when removed from the DOM.
- **Model Availability Fallback**: If streaming structured UI manifests via Gemini 4 or Claude Opus 5.5, maintain seamless failover to Gemini 3.8 Flash and Claude Opus 4.6 to safeguard <100ms TTFS.

### Hard Guardrails (Declarative Invariants)
- **Sub-100ms Time-to-First-Skeleton (TTFS)**: Generative UI streams MUST emit an optimistic placeholder skeleton within $100\text{ms}$ of tool invocation initiation.
- **Strict Zod Schema Sanitization Boundary**: All generative UI arguments and tool payloads from LLMs MUST be strictly parsed and validated through Zod schemas before hydrating client components to prevent indirect prompt injection.
- **Sovereign Surface & 5-State Interactive Contract**: Every ephemeral card/widget MUST feature a crisp 1px container border (`border border-neutral-200/80 dark:border-neutral-800`), 3-tier corner radius (8px/12px/16px), tabular numbers (`tabular-nums`), and explicit 5-state interaction support (`idle`, `hover`, `active`, `focus-visible`, `disabled`).
- **Anti-Slop Visual Purity Invariant**: Generative widgets MUST NEVER render generic AI-cliché purple-blue glowing gradient backgrounds, floating neon blur orbs, or unstyled pill buttons on rectangular card headers.

### Non-Functional Requirements (NFR)
- **TTFS Metric**: Time to first skeleton stream $\le 100\text{ms}$.
- **Hydration Readiness**: Complete client interactive readiness $\le 450\text{ms}$.
- **Layout Shift Ceiling**: Zero layout shift during stream completion (CLS $\le 0.02$).

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec ephemeral-generative-ui-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | LCP < 1.8s, INP < 100ms, CLS < 0.05, 1px crisp borders, 3-tier radius (6px/8px/12px), `tabular-nums`, 5-state interactive contract; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ephemeral-generative-ui-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
