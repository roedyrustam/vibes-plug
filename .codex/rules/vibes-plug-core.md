# Vibes-Plug Core Rules (OpenAI Codex • v5.2.0 • 160 Skills • 9 Subagents)

## Skill Routing & Domain Synchronization
Evaluate user intent against the 160 skills in `skills/` and coordinate cooperating domains cleanly:
- Multiple domains synchronize across specialized skills: Frontend (`senior-frontend`), Backend (`js-backend-expert`), Database (`database-orm-expert`), Payments (`doku-payment-gateway`, `saas-billing`), QA (`autonomous-tdd-debugger`), Hardening (`production-ready-hardener`, `anti-slop`).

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

## Code Quality & Anti-Slop Standards
- Use modern tech stack versions: React 19.2+, Next.js 16+ (`next@latest` / `create-next-app@latest`) App Router, Tailwind CSS v4 (@theme), TypeScript 5.8+, Node.js 24 LTS, Bun 1.2+, Python 3.13+, Go 1.24+, Rust 2024 / v1.88+.
- Follow Clean Code, SOLID, DRY principles (see `scalability-clean-code` skill).
- **Anti-Slop Standard (`anti-slop` skill)**:
  * No lazy stubs (`// TODO`, `// ...`), mock data left in prod, or syntax narration comments.
  * Output complete, working implementations on first attempt.
  * No swallowed errors (`catch (e) {}` prohibited).
  * UI & Visual Sanitation: tabular numerals (`tabular-nums`), crisp 1px borders, 5-state interaction contracts.
  * Run `node scripts/check-anti-slop.js --strict` to verify clean code.

## Token & Context Efficiency Protocol (Hemat Token)
- Enforce deterministic KV-cache prefixing via `kv-cache-prefix-optimizer`.
- Prune subagent context payloads: pass only targeted `CONTEXT_MAP.md` slices, compact skill slices (`~329` tokens/slice, or `tier: "reasoning"` delta invariants), and relevant file interfaces.
- Route models pragmatically: Fast (`Gemini 2.5 Flash`, `Claude Haiku`, `GPT-4.1 mini`) for AST scans and lint; Balanced (`Gemini 2.5 Pro`, `Claude Sonnet 4`, `GPT-4.1`) for feature builds; Deep Reasoning (`Gemini 2.5 Pro thinking`, `Claude Opus 4`, `o3`) for architecture and security audits.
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
