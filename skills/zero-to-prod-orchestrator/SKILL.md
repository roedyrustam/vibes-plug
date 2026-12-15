---
name: zero-to-prod-orchestrator
description: "Master orchestrator to build apps from zero to production readiness / Master orkestrator membangun aplikasi dari nol hingga siap produksi."
author: "Roedy Rustam"
version: "5.2.0"
---

# Zero to Production Orchestrator (2026 Master Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills like `brainstorming`, `zero-to-prod-orchestrator`, and `session-memory-manager` to ensure cohesive execution.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `prd-architect`, `domain-driven-design-expert`, `saas-architect`, `senior-frontend`, `design-system-architect`, `tailwind-expert`, `ui-ux-pro-max`, `js-backend-expert`, `database-orm-expert`, `api-design-expert`, `ai-llm-integration-expert`, `mcp-server-architect`, `multi-agent-orchestration`, `doku-payment-gateway`, `saas-billing`, `double-entry-ledger-fintech-expert`, `ci-cd-devops-architect`, `docker-container-expert`, `kubernetes-gitops-platform-expert`, `anti-slop`, `autonomous-tdd-debugger`, `e2e-testing-expert`, `reverse-engineer-anything`, `zero-trust-secret-vault`

### Overview
The **Zero to Production Orchestrator** is the ultimate master skill designed to orchestrate the entire `vibes-plug` ecosystem as a highly interconnected **engineering swarm**. By acting as the central conductor, it ensures that no sub-skill is executed in isolation. It guides fullstack developers through the complete software engineering lifecycle — from concept discovery to AI integration, multi-platform backend architecture, design systems, automated testing, GEO/AEO optimization, and production deployment.

### Hard Guardrails (Declarative Invariants)
- **Phase Gate Non-Skipping Invariant**: Advancement across the 8-phase pipeline is strictly sequential; transitioning to deployment (Phase 8) without completing automated testing (Phase 6) and pre-flight hardening (Phase 7) is prohibited.
- **Atomic Progress & Blueprint Synchronization**: Every completed phase must atomically update `PROGRESS.md`, `BLUEPRINT.md`, and `CHANGELOG.md` with verifiable deliverables and exit criteria.
- **Selective Fan-Out Context Pruning**: Subagent invocations during swarm fan-out must receive only task-specific context slices (`CONTEXT_MAP.md` slice); dumping unbounded full-session history into subagent prompts is strictly prohibited.
- **Sovereign Anti-Slop Zero-Placeholder Gate**: Every production code generation step must pass `node scripts/check-anti-slop.js --strict` with 0 placeholders, 0 fake mocks, and 100% complete logic.

### Non-Functional Requirements (NFR Contract)
- **Milestone Traceability**: 100% of pipeline phase deliverables documented and verified against PRD requirements.
- **Token Efficiency**: Subagent context payloads kept $< 350\text{ tokens}$ per delegated fan-out invocation.

### Trigger Conditions
- Starting any new application development from scratch.
- Asking for a complete, end-to-end fullstack development roadmap.
- Orchestrating multiple domain skills across UI, Backend, AI/LLM, Database, Security, and Cloud.

### Core Principles & Hard Gates
1. **Never Skip Phases**: Each phase must be completed and validated before advancing to the next.
2. **Continuous Auto-Documentation**: Invoke `prd-architect` to log changes in `CHANGELOG.md` and `BLUEPRINT.md` after every major milestone.
3. **Strict Progress Tracking**: Maintain a `PROGRESS.md` checklist in the repository root.
4. **State Preservation & Context**: Utilize `session-memory-manager` when pausing work or starting a new session to preserve full context.
5. **Sovereign Anti-Slop Mandate**: Zero-tolerance for placeholders (`// TODO`, `// ...`), mock data in prod, syntax comments, and sycophancy across all phases. Run `node scripts/check-anti-slop.js --strict` as a mandatory validation gate before phase completion.

---

### 🐝 Swarm Execution Topologies & Subagent Delegation
- **Topologies**: *Fan-Out / Fan-In* (parallel UI/API/DB with `<350t` `CONTEXT_MAP.md` slices), *Pipeline Saga* (sequential Phases 1–8 with `<300t` checkpoints via `session-memory-manager`), *Critic-Validator* (Implementer → Auditor → `autonomous-tdd-debugger`).
- **Context Passing & Token Protocol**: Pass only target scope, schema/route paths, `PRD.md`/`BLUEPRINT.md`, and verification commands. Lock static prompt prefixes (`kv-cache-prefix-optimizer`), route via `llm-finops-router` (`Gemini 4 -> Gemini 3.8 Flash`, `Claude Opus 5.5 -> Claude Opus 4.6`), and never truncate code.
- Full topologies and detailed per-phase checklists live in [references/phase-checklists.md](references/phase-checklists.md).

---

### The 8-Phase Master Fullstack Pipeline

```text
PHASE 1 (Discovery/PRD) -> PHASE 2 (Foundation) -> PHASE 3 (DB/ORM) -> PHASE 4 (Backend/AI)
  -> PHASE 5 (Frontend/UI) -> PHASE 6 (QA/Security) -> PHASE 7 (DevOps/GEO) -> PHASE 8 (Launch)
```

#### PHASE 1: Discovery & AI PRD Architectural Planning
**Orchestrates:** `prd-architect`, `brainstorming`, `deep-research-analyst`, `mcp-server-architect`, `mcp-apps-ui-expert`, `agent-evals-benchmark-expert`, `session-memory-manager`, `dependency-upgrade-migrator`, `app-analyzer-optimizer`, `seo`, `saas-architect`, `browser-automation-expert`, `website-design-cloner`, `headless-cms-expert`, `documentation-site-expert`, `anti-slop`, `speculative-multi-draft-synthesizer`, `test-time-compute-optimizer`, `reverse-engineer-anything`
- **Exit Gate**: `PRD.md`, `ERD.md`, `DOCUMENTATION.md`, `BLUEPRINT.md`, `PROGRESS.md` initialized; Legal & Privacy Trio (`/privacy`, `/terms`, `/delete-account`) and dynamic thinking budget (`test-time-compute-optimizer`) locked.

#### PHASE 2: Project Foundation & Monorepo Setup
**Orchestrates:** `monorepo-architect`, `micro-frontend-architect`, `bun-runtime-expert`, `python-programming-expert`, `go-programming-expert`, `ci-cd-devops-architect`, `spa-orchestrator`, `cloud-hosting-expert`, `legacy-code-translator`, `scalability-clean-code`, `api-design-expert`, `web-3d-graphics-expert`, `web-game-engine-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `rust-programming-expert`, `typescript-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph`, `formal-spec-z3-verifier`, `ai-prompt-engineering-expert`
- **Exit Gate**: Repo/monorepo initialized with modern runtimes (Node 24 / Bun 1.2+ / Python 3.13/3.14+ `uv` / Go 1.24+ / Rust 2024), Biome/TS strict checks, schema contracts, and base CI/Docker config.

#### PHASE 3: Database & Multi-Tenant Core Architecture
**Orchestrates:** `fullstack-expert`, `database-orm-expert`, `olap-columnar-analytics-expert`, `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `domain-driven-design-expert`, `saas-multi-tenant`, `supabase-security-expert`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert`
- **Exit Gate**: Normalized Drizzle/Prisma/sqlc schemas, PostgreSQL RLS multi-tenant policies, migrations, and search/vector/OLAP indexes verified.

#### PHASE 4: Backend APIs, Microservices & AI Agents
**Orchestrates:** `neurosymbolic-genetic-synthesizer`, `js-backend-expert`, `cloudflare-workers-expert`, `go-programming-expert`, `pydantic-ai-expert`, `vercel-ai-sdk-expert`, `frontier-ai-models-expert`, `synthetic-data-finetuning-expert`, `graphql-apollo-expert`, `spec-driven-development-expert`, `ai-llm-integration-expert`, `ai-prompt-engineering-expert`, `ai-media-generation-expert`, `multi-agent-orchestration`, `mcp-server-architect`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `computer-use-os-agent-expert`, `authentication-identity-expert`, `passkeys-webauthn-identity-expert`, `fga-rebac-authorization-expert`, `email-notification-expert`, `async-queue-temporal-expert`, `rate-limit-abuse-prevention`, `file-upload-media-expert`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `payment-gateway-expert`, `vector-db-rag-expert`, `doku-payment-gateway`, `xerj-search-expert`, `event-driven-architect`, `gemini-agent-booster`, `realtime-collaboration-expert`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `sse-websocket-streaming-expert`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `ecommerce-expert`, `blockchain-web3-expert`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `graph-rag-knowledge-expert`, `browser-automation-expert`, `agentic-memory-architect`, `llm-finops-router`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `autonomous-api-drift-healer`, `ai-cloud-sandbox-expert`, `llm-observability-expert`, `prompt-injection-firewall`, `parallel-tool-orchestrator`
- **Exit Gate**: Typed APIs, Auth/RBAC, mandatory User Data Deletion endpoint (`/api/user/delete-account`), MCP/agentic workflows, prompt-injection guards, observability, and billing/webhooks verified.

#### PHASE 5: Frontend, Design Systems & Mobile Apps
**Orchestrates:** `modern-web-guidance`, `design-system-architect`, `senior-frontend`, `anti-slop`, `vercel-ai-sdk-expert`, `nextjs-app-router-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tailwind-expert`, `tanstack-query-expert`, `spa-orchestrator`, `mobile-expo-expert`, `flutter-dart-expert`, `htmx-hypermedia-expert`, `apple-ecosystem-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `form-validation-expert`, `svg-animation-motion-expert`, `app-promo-media-expert`, `web-3d-graphics-expert`, `web-game-engine-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `browser-automation-expert`, `hig`, `global-a11y-i18n-expert`, `state-management-expert`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `data-visualization-expert`, `rich-text-editor-expert`, `documentation-site-expert`, `blockchain-web3-expert`, `modern-css-native-expert`, `pwa-offline-first-expert`, `reactive-sync-engine-expert`, `ephemeral-generative-ui-architect`, `website-design-cloner`, `visual-ui-auditor`, `parallel-tool-orchestrator`
- **Exit Gate**: `@latest` frontend scaffolded with OKLCH `@theme`, 5-state interactive contracts, Legal & Privacy Trio UI routes, and Pillar 7 `visual-ui-auditor` clearance.

#### PHASE 6: Automated Testing, Error Resilience & Security Audit
**Orchestrates:** `formal-spec-z3-verifier`, `e2e-testing-expert`, `cdp-browser-debugging-expert`, `global-a11y-i18n-expert`, `autonomous-red-teamer`, `firebase-security-expert`, `fga-rebac-authorization-expert`, `passkeys-webauthn-identity-expert`, `sbom-supply-chain-security-expert`, `error-resilience-expert`, `logging-error-tracking-expert`, `anti-slop`, `ai-code-review-autonomous`, `autonomous-tdd-debugger`, `browser-automation-expert`, `zero-trust-secret-vault`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `zero-tech-debt-auditor`, `living-codebase-ast-graph`, `wasm-edge-computing-expert`, `prompt-injection-firewall`, `property-mutation-testing-expert`, `spec-driven-development-expert`, `mcp-sampling-critic`, `visual-ui-auditor`, `reverse-engineer-anything`
- **Exit Gate**: Vitest/pytest/Playwright E2E + property/fuzz suites green, `check-anti-slop.js --strict` = 0 violations, `zero-tech-debt-auditor` & `mcp-sampling-critic` passed.

#### PHASE 7: DevOps, Deployment & Proactive Monitoring
**Orchestrates:** `ci-cd-devops-architect`, `kubernetes-gitops-platform-expert`, `sbom-supply-chain-security-expert`, `docker-container-expert`, `cloud-hosting-expert`, `performance-web-vitals`, `logging-error-tracking-expert`, `production-ready-hardener`, `self-healing-cloud-orchestrator`, `data-telemetry-expert`, `feature-flag-analytics-expert`, `error-resilience-expert`, `llm-observability-expert`
- **Exit Gate**: Core Web Vitals, SLO alerts, LLM spend telemetry, `/llms.txt`, and Schema.org JSON-LD verified.

#### PHASE 8: Launch, Deployment & Handover
**Orchestrates:** `cloud-hosting-expert`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `saas-architect`, `prd-architect`, `ci-cd-devops-architect`, `doku-payment-gateway`, `payment-gateway-expert`, `app-promo-media-expert`, `zero-tech-debt-auditor`, `autonomous-api-drift-healer`, `reverse-engineer-anything`
- **Exit Gate**: Production deploy live, Super Admin isolated, billing/webhooks verified, `CHANGELOG.md`, `BLUEPRINT.md`, and `PROGRESS.md` finalized.

---

#### 8-Phase Zero-to-Prod Gate State Machine (TypeScript)
> **Code Blueprint #1** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Automated Phase Verification Pipeline
See `scripts/verify-phase-gate.sh` in [references/phase-checklists.md](references/phase-checklists.md).


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `zero-to-prod-orchestrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
