# zero-to-prod-orchestrator — Detailed 8-Phase Checklists & Verification Pipeline

Offloaded via Progressive Disclosure from `SKILL.md`.

## Swarm Topologies & Subagent Context Passing
- **Fan-Out / Fan-In**: Dispatch UI (`senior-frontend`), Backend (`js-backend-expert`), and DB (`database-orm-expert`) subagents in parallel with targeted `CONTEXT_MAP.md` slices (<350t/call), interface paths, `PRD.md`, `BLUEPRINT.md`, and verification commands.
- **Pipeline Saga**: Sequential execution across Phases 1–8 with ultra-compact (<300t) `PROGRESS.md` / `CHECKPOINT.md` handoffs (`session-memory-manager`).
- **Critic-Validator Gate**: Implementer -> Auditor (`ai-code-review-autonomous`, `autonomous-red-teamer`) -> Fixer (`autonomous-tdd-debugger`).
- **Adaptive Model Cascade (`llm-finops-router`)**: `flash_lite`/`flash` for AST scans & lint checks; `pro`/`inherit` for architecture & security red-teaming. Fallback: `Gemini 4 -> Gemini 3.8 Flash`, `Claude Opus 5.5 -> Claude Opus 4.6`.

## Detailed Phase Checklists

### PHASE 1: Discovery & AI PRD Architectural Planning
- Clarify product intent, target audience, and non-functional goals via structured dialogue.
- Draft `PRD.md`, `ERD.md`, `DOCUMENTATION.md`, and `ROADMAP.md` mandating the Legal & Privacy Trio (`/privacy`, `/terms`, `/delete-account`).
- Determine dynamic thinking budget profile (`test-time-compute-optimizer`: speed 1,024t / balanced 4,096t / deep 32,768t / exhaustive 65,536t).
- Plan AI/LLM integration strategy (Vercel AI SDK, MCP Server tools, or Multi-Agent Graph) and audit existing dependency health (`dependency-upgrade-migrator`).

### PHASE 2: Project Foundation & Monorepo Setup
- Initialize monorepo (Turborepo + pnpm) or single repo foundation; configure Node 24 LTS / Bun 1.2+ / Python 3.13/3.14+ (uv) / Go 1.24+ / Rust 2024.
- Configure `Biome v2` / `Ruff`, TypeScript strict mode, JSON Schema contracts (`ai-prompt-engineering-expert`), and CI/CD pipelines (`ci-cd-devops-architect`, Docker).

### PHASE 3: Database & Multi-Tenant Core Architecture
- Design normalized relational schemas, PostGIS spatial structures, Drizzle/Prisma 6/SQLx/sqlc ORM layers, and full-text search (Typesense/Meilisearch).
- Enforce Row-Level Security (RLS) tenant isolation, migrations, and connection poolers (PgBouncer/Supavisor/Neon).

### PHASE 4: Backend APIs, Microservices & AI Agents
- Build REST / GraphQL / gRPC APIs (Hono, Fastify 5, NestJS, Gin, Axum), auth (Clerk/Auth.js/Supabase Auth), and RBAC/ReBAC middleware.
- Implement mandatory User Data Deletion endpoint (`POST /api/user/delete-account` or `DELETE /api/user/account`) compliant with UU PDP No. 27/2022 and GDPR Art. 17.
- Build MCP Server tools, parallel tool execution (`parallel-tool-orchestrator`), prompt-injection defenses (`prompt-injection-firewall`), LLM observability, BullMQ/Temporal queues, S3/R2 presigned uploads, and transactional email/PDF pipelines.

### PHASE 5: Frontend, Design Systems & Mobile Apps
- Follow `modern-web-guidance` & `anti-slop` (zero generic gradients, fake stat cards, or placeholder text); audit with `visual-ui-auditor`.
- Implement OKLCH tokens (`@theme`), accessible primitives (Radix/Base UI), RHF + Zod forms, TanStack Query v5, and `@latest` framework choices (Next.js 16, Vite 8 + React 19, Nuxt 4, SvelteKit 3, Astro 7, Angular 22, SolidStart, HTMX 2.x).
- Scaffold standard & legal pages (`/about`, `/profile`, `/contact`, `/terms`, `/privacy`, `/delete-account`).

### PHASE 6: Automated Testing, Error Resilience & Security Audit
- Write Vitest / pytest / Playwright E2E suites, property-based (`fast-check`) & mutation (`Stryker`) tests, and security fuzzing.
- Run autonomous code review (`ai-code-review-autonomous`), `sampling/createMessage` critic gates (`mcp-sampling-critic`), Error Boundaries, Pino + Sentry telemetry, and `node scripts/check-anti-slop.js --strict`.

### PHASE 7: DevOps, Deployment & Proactive Monitoring
- Audit Core Web Vitals (LCP, INP, CLS), production alerting, Langfuse/Helicone token spend telemetry, GEO (`/llms.txt`), and Schema.org JSON-LD.

### PHASE 8: Launch, Deployment & Handover
- Deploy to Vercel/Cloudflare/AWS/Railway, isolate Super Admin (`admin.yourdomain.com`), configure Stripe/DOKU SNAP BI billing, generate promo media (`app-promo-media-expert`), verify zero tech debt (`zero-tech-debt-auditor`), and finalize `CHANGELOG.md`, `BLUEPRINT.md`, and `PROGRESS.md`.

## Automated Phase Verification Pipeline (`scripts/verify-phase-gate.sh`)
```bash
#!/usr/bin/env bash
set -euo pipefail

test -f PRD.md && test -f ERD.md && test -f DOCUMENTATION.md
node scripts/audit-graph.mjs
node scripts/validate-skills.mjs
node scripts/check-anti-slop.js --strict
```
