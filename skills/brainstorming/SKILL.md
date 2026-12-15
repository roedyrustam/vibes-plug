---
name: brainstorming
description: "Master ideation protocol & architectural matrix before coding begins / Protokol ideasi utama & matriks arsitektur sebelum coding dimulai."
author: "Roedy Rustam"
version: "5.2.0"
---

# Brainstorming & Skill Orchestration Protocol

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills like `brainstorming`, `zero-to-prod-orchestrator`, and `session-memory-manager` to ensure cohesive execution.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `prd-architect`, `domain-driven-design-expert`, `saas-architect`, `senior-frontend`, `design-system-architect`, `tailwind-expert`, `ui-ux-pro-max`, `js-backend-expert`, `database-orm-expert`, `api-design-expert`, `ai-llm-integration-expert`, `mcp-server-architect`, `multi-agent-orchestration`, `doku-payment-gateway`, `saas-billing`, `double-entry-ledger-fintech-expert`, `ci-cd-devops-architect`, `docker-container-expert`, `kubernetes-gitops-platform-expert`, `anti-slop`, `autonomous-tdd-debugger`, `e2e-testing-expert`, `reverse-engineer-anything`, `zero-trust-secret-vault`

### Purpose & Overview
Turn raw ideas into **clear, validated designs, architectural specifications, and execution roadmaps** through structured dialogue **before any implementation begins**. 

As the **Master Architectural Orchestrator**, `brainstorming` not only refines products and technical designs but also **maps out and delegates responsibility to all specialized skills** across the `vibes-plug` ecosystem (frontend, backend, AI/LLM, databases, security, SaaS, SEO, testing, and DevOps).

This skill exists to prevent:
- Premature implementation and code bloat
- Hidden assumptions and unconfirmed technical boundaries
- Architecture decay and non-scalable design patterns
- Fragile web/mobile systems, security gaps, and performance regressions
- Over-engineering before establishing product-market fit

> ⚠️ **Hard Constraint:** You are **not allowed** to write code or modify source code while `brainstorming` mode is active. Your sole outputs are structured questions, design proposals, decision logs, and skill handoff specifications. **For new applications, you MUST always automatically trigger the `prd-architect` skill to generate a `PRD.md` file before coding begins.**

### Hard Guardrails (Declarative Invariants)
- **Zero-Code Execution Barrier**: Writing or modifying application production source code (`.ts`, `.tsx`, `.js`, `.py`, `.go`, `.rs`) while in `brainstorming` mode is strictly prohibited. Outputs are restricted to architectural questions, design proposals, ADR records, and skill delegation matrices.
- **Mandatory PRD-First Pipeline**: Initiating any new project or major module from scratch MUST automatically trigger `prd-architect` to generate `PRD.md`, `ERD.md`, and `DOCUMENTATION.md` before any code generator is invoked.
- **Mandatory Legal & Privacy Trio Specification**: Every architectural design for customer-facing web/mobile applications MUST explicitly specify concrete routes for: (1) `/privacy` (UU PDP No. 27/2022 & GDPR Art. 13), (2) `/terms`, and (3) `/delete-account` (GDPR Art. 17 & App Store 5.1.1(v)).
- **Anti-YAGNI & Speculative Feature Elimination**: Prohibits introducing speculative multi-tenant layers, microservice splits, or complex factory hierarchies unless explicitly demanded by documented scale requirements.

### Non-Functional Requirements (NFR Contract)
- **Ideation Latency**: Brainstorming interview turns must complete with TTFT $< 800\text{ ms}$ using fast reasoning.
- **Decision Completeness**: Every proposed architecture must explicitly declare its Data Store (Postgres/SQLite), Auth Mechanism, and Deployment Target.

---

### Skill Integration & Orchestration Matrix

| Domain / Phase | Orchestrated Skills | Trigger & Scope |
| :--- | :--- | :--- |
| **Discovery & Audit** | `prd-architect`, `deep-research-analyst`, `app-analyzer-optimizer`, `browser-automation-expert`, `website-design-cloner`, `dependency-upgrade-migrator`, `session-memory-manager`, `self-healing-cloud-orchestrator`, `documentation-site-expert`, `headless-cms-expert` | PRD/ERD/Docs, deep research, repo audits, memory recall, web cloning/scraping, CMS/docs, dep health. |
| **UI/UX & Design Systems** | `design-system-architect`, `website-design-cloner`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`, `anti-slop`, `svg-animation-motion-expert`, `web-3d-graphics-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `browser-automation-expert`, `data-visualization-expert`, `rich-text-editor-expert`, `modern-css-native-expert`, `ephemeral-generative-ui-architect`, `visual-ui-auditor` | OKLCH tokens, Tailwind v4, HIG, WebGPU/3D/WebXR, motion, charts, rich text, visual audits, anti-slop. |
| **Frontend Frameworks** | `senior-frontend`, `vercel-ai-sdk-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tanstack-query-expert`, `global-a11y-i18n-expert`, `state-management-expert`, `form-validation-expert`, `apple-ecosystem-expert`, `blockchain-web3-expert`, `pwa-offline-first-expert`, `reactive-sync-engine-expert`, `htmx-hypermedia-expert` | `@latest` Next.js 16, React 19, Nuxt 4, Astro 7, Svelte 5, Solid 2, Angular 22, HTMX 2, state, a11y/i18n, local-first. |
| **Mobile, Desktop & Extensions** | `mobile-expo-expert`, `flutter-dart-expert`, `apple-ecosystem-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `email-notification-expert`, `pwa-offline-first-expert` | Expo/Flutter mobile, Apple PWA/Safari, Tauri v2/Electron 33+ desktop, MV3 extensions, push/PWA. |
| **Backend & Runtimes** | `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert`, `cloudflare-workers-expert`, `python-programming-expert`, `pydantic-ai-expert`, `go-programming-expert`, `rust-programming-expert`, `bun-runtime-expert`, `legacy-code-translator`, `domain-driven-design-expert`, `fullstack-expert`, `async-queue-temporal-expert`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `ai-cloud-sandbox-expert`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `parallel-tool-orchestrator` | Node 24/Bun/CF Workers/FastAPI/Go/Rust, DDD, queues/cron, WASM/microVM sandboxes, n8n, bots, PDF. |
| **API Design & Contracts** | `api-design-expert`, `spec-driven-development-expert`, `typescript-expert`, `rate-limit-abuse-prevention`, `graphql-apollo-expert`, `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `ai-prompt-engineering-expert` | REST/tRPC/gRPC/GraphQL, TypeSpec/OpenAPI 3.1, JSON Schema/Zod contracts, drift healing, Z3, rate-limiting. |
| **Database, ORM & Data** | `database-orm-expert`, `olap-columnar-analytics-expert`, `reactive-sync-engine-expert`, `vector-db-rag-expert`, `supabase-security-expert`, `firebase-security-expert`, `autonomous-red-teamer`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert` | Drizzle/Prisma, ClickHouse/DuckDB OLAP, ETL, pgvector/GraphRAG, Typesense/XERJ search, PostGIS, RLS. |
| **Architecture & Scale** | `monorepo-architect`, `event-driven-architect`, `cloud-hosting-expert`, `spa-orchestrator`, `scalability-clean-code`, `micro-frontend-architect`, `web-game-engine-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph` | Turborepo, AST graph, Biome v2, event queues, SPA/MPA, micro-frontends, MACH, WebGPU game engines. |
| **AI, LLM & Frontier** | `ai-llm-integration-expert`, `deep-research-analyst`, `vercel-ai-sdk-expert`, `pydantic-ai-expert`, `synthetic-data-finetuning-expert`, `ai-prompt-engineering-expert`, `ai-media-generation-expert`, `vector-db-rag-expert`, `mcp-server-architect`, `mcp-apps-ui-expert`, `agent-evals-benchmark-expert`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `doku-payment-gateway`, `xerj-search-expert`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `graph-rag-knowledge-expert`, `agentic-memory-architect`, `llm-finops-router`, `agentic-micro-economy-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `llm-observability-expert`, `parallel-tool-orchestrator`, `neurosymbolic-genetic-synthesizer`, `frontier-ai-models-expert`, `computer-use-os-agent-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `prompt-injection-firewall` | MCP v1.x & `ui://` apps, A2A, Temporal agents, FinOps/KV-cache/thinking-budget, evals, CUA, voice, RAG/memory, local SLM, safety. |
| **SaaS & Multi-Tenancy** | `saas-architect`, `saas-multi-tenant`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `feature-flag-analytics-expert`, `payment-gateway-expert`, `ecommerce-expert`, `doku-payment-gateway`, `email-notification-expert` | SaaS 0-to-1/1-to-N, RLS tenants, Stripe/DOKU SNAP BI, TigerBeetle ledger, M2M clearing, feature flags, email. |
| **Testing, Security & REA** | `e2e-testing-expert`, `global-a11y-i18n-expert`, `browser-automation-expert`, `zero-trust-secret-vault`, `sbom-supply-chain-security-expert`, `fga-rebac-authorization-expert`, `passkeys-webauthn-identity-expert`, `anti-slop`, `ai-code-review-autonomous`, `authentication-identity-expert`, `rate-limit-abuse-prevention`, `autonomous-tdd-debugger`, `autonomous-red-teamer`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `wasm-edge-computing-expert`, `formal-spec-z3-verifier`, `prompt-injection-firewall`, `property-mutation-testing-expert`, `mcp-sampling-critic`, `visual-ui-auditor`, `cdp-browser-debugging-expert`, `reverse-engineer-anything` | Playwright E2E, CDP, WCAG/axe, Z3/Lean4, Red-Teaming, ReBAC, Passkeys, UU PDP/GDPR, PQC, REA binary triage. |
| **Resilience, Media & Ops** | `error-resilience-expert`, `logging-error-tracking-expert`, `realtime-collaboration-expert`, `sse-websocket-streaming-expert`, `chatbot-messaging-expert`, `file-upload-media-expert`, `app-promo-media-expert`, `pdf-document-generation-expert`, `performance-web-vitals`, `seo`, `data-telemetry-expert`, `ci-cd-devops-architect`, `kubernetes-gitops-platform-expert`, `docker-container-expert`, `cloud-hosting-expert`, `zero-to-prod-orchestrator`, `production-ready-hardener`, `zero-tech-debt-auditor` | Resilience/Pino/Sentry, SSE/CRDTs, S3/R2/media/PDF, Web Vitals, GEO/SEO, CI/CD, K8s GitOps, SBOM, Launch handoff. |

---

### Operating Mode & Swarm Director Protocols
- **Rules**: No implementation during ideation; no speculative features; log defaults; never skip Understanding Lock.
- **KV-Cache & FinOps (`kv-cache-prefix-optimizer`, `llm-finops-router`)**: Keep static prefixes deterministic; pass targeted `CONTEXT_MAP.md` slices (<250t); route research/lint to `flash_lite`/`flash` and architecture/security to `pro`/`inherit`. Fallback: `Gemini 4 -> Gemini 3.8 Flash`, `Claude Opus 5.5 -> Claude Opus 4.6`.
- **Tri-Track Velocity**: *Fast-Track* (structured prompt -> immediate Understanding Lock + Top 2 Approaches), *Socratic* (one targeted question/turn via `ask_question`), *Deep Enterprise* (multi-tenant/FinTech/compliance rigor).
- **Swarm Topologies**: *Fan-Out/Fan-In*, *Pipeline Saga*, *Critic-Validator Loop*.

### The 8-Step Integrated Orchestration Pipeline
1. **Context Discovery** -> 2. **Product Ideation** -> 3. **Stack & NFRs** (`@latest` framework choice) -> 4. **Understanding Lock (Gate)** -> 5. **Design Exploration** (Top 2 + Pre-Mortem) -> 6. **Incremental UX/DX** -> 7. **Docs** (`PRD.md`, `ERD.md`, `BLUEPRINT.md`) -> 8. **Handoff** (`zero-to-prod-orchestrator`).

Full step-by-step templates (MADR ADR, Pre-Mortem matrix, `CONTEXT_MAP.md` slice, and handoff schemas) live in [references/pipeline-guide.md](references/pipeline-guide.md).

```text
Context Discovery -> Product Ideation -> Stack & NFRs -> Understanding Lock (Gate)
  -> Design Exploration -> UX/DX Review -> PRD.md / ERD.md / BLUEPRINT.md -> Handoff
```

## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `brainstorming` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
