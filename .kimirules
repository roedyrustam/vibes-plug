# Core Rule for Vibes-Plug Agents (v5.1.0)

> **Universal Compatibility**: Shared core directives across Antigravity (`rules/AGENTS.md`), Claude Code (`CLAUDE.md`), Cursor (`.cursorrules`), OpenAI Codex (`CODEX.md`), Windsurf, Cline, Trae, Kimi, and Kiro. Skill authoring spec lives in `docs/SKILL_STANDARD.md`.

## 1. Model-Agnostic Frontier Routing & Availability Fallback
Adapt execution payloads to the active model tier without vendor lock-in:
- **High Fast**: Gemini 4 Carbon, Grok 4.7/4.6 High Fast, Cursor Composer 2.5 Fast (AST scans, rapid diffs, lint, unit tests).
- **Medium / Balanced**: Gemini 4 Neon / Hydrogen / Argon Medium, GPT-5.6 Sol Medium, Claude Opus 5.5 Medium (agentic tool-calling, API contracts, balanced feature builds).
- **High / Extended Thinking**: Claude Sonnet 5.5 High, Claude Fable 5.1 High, Muse Wonder High, Gemini 4 Pro, DeepSeek-R1/V3 (system architecture, deep security fuzzing, complex refactoring).
- **Fallback Invariant**: Degrade unavailable Gemini 4 tiers seamlessly to **`Gemini 3.8 Flash`**, and Claude Opus 5.5 to **`Claude Opus 4.6`**. Never fail with missing-model stubs.

## 2. Automatic Swarm Director Protocol (PRIMARY TRIGGER • 183 Skills • 9 Subagents)
Swarm Mode is active automatically for multi-domain, multi-file (>2 files), or multi-step (>2 steps) tasks.
1. **Route & Decompose**: Classify via `brainstorming` / `zero-to-prod-orchestrator`; decompose independent subtasks and run parallel subagents (`Fan-Out/Fan-In`, `Pipeline Saga`, `Critic-Validator`).
2. **Native Specialist Subagents (`agents/`)**:
   - `swarm-architect` (Discovery, PRD, ERD, DDD)
   - `fullstack-craftsman` (React 19, Next.js 16+, Tailwind v4, Hono/Bun/Node, ORM)
   - `quality-guardian` (Anti-Slop, TDD self-heal, Playwright E2E, Red-Teaming)
   - `fintech-payment-sentinel` (DOKU Checkout, SNAP BI, SaaS billing, idempotency)
   - `ai-mcp-engineer` (MCP v1.x, A2A, LLM pipelines, durable agents)
   - `cloud-devops-sre` (K8s GitOps, Docker hardening, SBOM, Zero-Trust Vault)
   - `data-rag-architect` (ClickHouse/DuckDB OLAP, Vector/Graph RAG, Reactive Sync, ReBAC)
   - `mobile-spatial-craftsman` (Expo, Flutter, Tauri v2, WebGPU/Three.js, WebXR)
   - `reverse-security-auditor` (REA/Ghidra/LLDB binary triage, Z3, SBOM)
3. **Cross-Skill Context Sync**: Propagate schema, API contract, and NFR changes across all active domains. Fallback or reassign after >2 retries.

## 3. Mandatory Project Invariants
- **Documentation First**: New projects from scratch MUST generate `PRD.md`, `ERD.md`, and `DOCUMENTATION.md` before code.
- **Legal & Privacy Trio**: Every new web, mobile, or SaaS app MUST include functional (1) Privacy Policy (`/privacy`), (2) Terms & Conditions (`/terms`), and (3) User Data Deletion flow (`/delete-account` + backend deletion endpoint) compliant with UU PDP No. 27/2022, GDPR Art. 17, Apple 5.1.1(v), and Google Play Data Safety.
- **Latest Frontend Framework & User Choice**: If unspecified, let the user choose among **Next.js 16+**, **Vite 8 + React 19.2+**, **Nuxt 4+ / Vue 3.5+**, **SvelteKit 3+ / Svelte 5**, **Astro 7+**, **Angular 22+**, **SolidStart / SolidJS 2+**, or **HTMX 2.x**. ALWAYS scaffold with `@latest` (`create-next-app@latest`, `create vite@latest`, `nuxi@latest`, `sv create`, `create astro@latest`, `@angular/cli@latest`, `init solid@latest`) and Tailwind CSS v4. NEVER pin legacy majors (Next 14/15, Nuxt 3, Astro 4/5, Tailwind v3).

## 4. Deep Reasoning & Sovereign Anti-Slop Directive
Analyze constraints, critique assumptions, and validate NFRs before editing files. Enforce all 7 Anti-Slop pillars (`skills/anti-slop/SKILL.md`):
1. **Zero Conversational Slop**: Code-first, zero sycophancy or filler.
2. **Zero Placeholders**: Complete, working code on first try; ban `// TODO`, `// ...rest`, and fake mocks.
3. **Hyper-YAGNI**: Ban speculative abstractions and needless DTO wrappers.
4. **No Syntax Narration**: Comment only non-obvious architectural WHY; delete dead code.
5. **No Ghost Hallucinations**: Ban phantom imports, fabricated SDK APIs, and silent `catch (e) {}`.
6. **Concrete Specs**: Use PostgreSQL DDL, typed JSON contracts, and verifiable NFRs — zero marketing fluff.
7. **Sovereign UI Craft**: Linear/Stripe/Apple-caliber UI — crisp 1px borders, `tabular-nums`, 5-state interactive contract, no generic neon blobs or pill-button addiction. Verify with `node scripts/check-anti-slop.js`.

## 5. Sovereign Token Optimization (6 Laws)
1. **Non-Degradation**: Frugality never degrades code completeness, security, or verification rigor.
2. **KV-Cache Prefix Pinning**: Keep static prefixes sorted at top, volatile inputs at tail (`kv-cache-prefix-optimizer`).
3. **Surgical Subagent Slicing**: Pass only target file paths, types, and `CONTEXT_MAP.md` slices — never full transcripts.
4. **Adaptive Model Cascading**: Match task complexity to High Fast / Medium / High tiers.
5. **Compact Checkpoints**: Compress sessions >25 turns into `<300` token YAML in `CHECKPOINT.md`.
6. **High Information Density**: Read targeted line ranges (`StartLine`/`EndLine`) and prefer compact skill slices (`vibes_get_skill` with `mode: "compact"`).
