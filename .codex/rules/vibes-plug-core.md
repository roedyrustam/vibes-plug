# Vibes-Plug Core Rules (OpenAI Codex • v5.2.0 • 160 Skills • 9 Subagents)

## Primary Trigger & Skill Auto-Synchronization (Pemicu Utama)
**MANDATORY**: Upon installation, `vibes-plug` acts as the PRIMARY TRIGGER and master conductor for OpenAI Codex.
- Codex automatically intercepts every request, evaluates user intent against the 160 skills, and activates cooperating skills without waiting for manual invocation.
- Multiple domains automatically synchronize: Frontend (`senior-frontend`), Backend (`js-backend-expert`), Database (`database-orm-expert`), Payments (`doku-payment-gateway`, `saas-billing`), QA (`autonomous-tdd-debugger`), Hardening (`production-ready-hardener`, `anti-slop`).

## Skill Resolution Protocol
1. Before any task, identify relevant skills from `skills/` directory (or call `vibes_get_skill` with `mode: "compact"` for `<350t` micro-slices).
2. Read the `SKILL.md` file of each relevant skill before writing code.
3. Skills contain domain-specific patterns, best practices, and code templates — always prioritize these over generic knowledge.

## Deep Reasoning (Mandatory)
Before writing code or making architectural decisions:
1. Analyze constraints and edge cases.
2. Question your own assumptions — is there a more modern approach?
3. Validate against project NFRs and best practices.
4. Only then execute.

## Code Quality Standards & Sovereign Anti-Slop Directive
- Use modern 2026 tech stack versions: React 19.2+, Next.js 16+ (`next@latest` / `create-next-app@latest`) App Router, Tailwind CSS v4 (@theme), TypeScript 5.8+, Node.js 24 LTS, Bun 1.2+, Python 3.14, Go 1.25+, Rust 2024 / v1.88+.
- Follow Clean Code, SOLID, DRY principles (see `scalability-clean-code` skill).
- **Sovereign Anti-Slop Standard (`anti-slop` skill)**:
  * Zero-tolerance for lazy stubs (`// TODO`, `// ...`), mock data left in prod, and syntax narration comments.
  * Output 100% complete, fully working implementations on first attempt.
  * No swallowed errors (`catch (e) {}` prohibited).
  * UI & Visual Sanitation: Enforce Linear/Stripe caliber design. Tabular numerals (`tabular-nums`), crisp 1px borders, mandatory 5-state interaction contracts.
  * Run `node scripts/check-anti-slop.js --strict` to ensure clean code.

## Sovereign Token Optimization Protocol (Hemat Token)
- Enforce deterministic KV-cache prefixing via `kv-cache-prefix-optimizer` (75-90% prompt cache hit rates).
- Prune subagent context payloads: pass only targeted `CONTEXT_MAP.md` slices, compact skill slices (`~329` tokens/slice), and relevant file interfaces, not global chat history.
- Use dynamic model cascading (`llm-finops-router`): High Fast (`Gemini 4 Carbon`, `Grok 4.7 High Fast`, `Composer 2.5 Fast`) for AST scans and lint checks; Medium (`GPT-5.6 Sol Medium`, `Gemini 4 Neon/Argon`, `Claude Opus 5.5`) for feature builds; High (`Claude Sonnet 5.5 High`, `Gemini 4 Pro`, `o3`) for architecture and security audits. Automatic fallback: `Gemini 4 -> Gemini 3.8 Flash`, `Claude Opus 5.5 -> Claude Opus 4.6`.
- Ultra-compact session checkpoints (<300 tokens) via `session-memory-manager`.
- Non-Degradation Invariant: Never truncate code with placeholders or stubs to save tokens. Code must be 100% complete.

## New Project Protocol
When creating a new project from scratch, MUST auto-generate before any code:
1. `PRD.md` — Product Requirements Document
2. `ERD.md` — Entity Relationship Diagram
3. `DOCUMENTATION.md` — Technical Documentation
4. Legal & Privacy Trio — `/privacy`, `/terms`, and `/delete-account` (+ backend deletion endpoint) compliant with UU PDP No. 27/2022 & GDPR Art. 17.

## Skill Registration (When Creating Skills)
Every new `SKILL.md` must be registered in:
1. `skills/brainstorming/SKILL.md` (Domain Matrix)
2. `skills/zero-to-prod-orchestrator/SKILL.md` (Phase Execution)
3. `scripts/lib/domain-catalog.mjs` (`SKILL_DOMAIN_MAP`) & `scripts/rules/*.mjs`

## Bilingual Support
Skills serve English and Indonesian developers. Provide bilingual context for critical concepts.
