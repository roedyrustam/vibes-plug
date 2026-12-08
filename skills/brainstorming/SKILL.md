---
name: brainstorming
description: "Master ideation protocol & architectural matrix before coding begins / Protokol ideasi utama & matriks arsitektur sebelum coding dimulai."
author: "Roedy Rustam"
version: "4.8.0"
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

During brainstorming, consult, reference, and orchestrate the following specialized skills based on project requirements:

| Domain / Phase | Orchestrated Skills | Trigger & Delegation Context |
| :--- | :--- | :--- |
| **Discovery & Audit** | `prd-architect`, `deep-research-analyst`, `app-analyzer-optimizer`, `web-scraper`, `website-design-cloner`, `browser-automation-expert`, `dependency-upgrade-migrator`, `session-memory-manager`, `proactive-background-watcher`, `documentation-site-expert`, `headless-cms-expert`, `wordpress-headless-expert` | Formulate formal PRD, ERD, and Documentation, autonomous deep web research & evidence triangulation, audit existing codebases, cross-project memory, reverse-engineer website URL designs 1:1, scrape reference products, headless CMS/WP architecture discovery, docs site setup, execute autonomous Playwright/Browser-Use web agents, or audit dependency health. |
| **UI/UX & Design Systems** | `design-system-architect`, `website-design-cloner`, `multimodal-spatial-video-cloner`, `screenshot-to-code-expert`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`, `anti-slop`, `svg-animation-motion-expert`, `web-3d-graphics-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `browser-automation-expert`, `data-visualization-expert`, `rich-text-editor-expert`, `modern-css-native-expert`, `ephemeral-generative-ui-architect`, `visual-ui-auditor` | Reverse-engineer website designs & templates directly from target URL, multimodal screen-capture to code, design tokens (OKLCH), Tailwind CSS v4, native CSS 2026 anchor positioning, Apple HIG principles, layout hierarchy, production-quality UI components, rich text editors (Tiptap/Lexical), data viz & charts (Recharts/Tremor/D3), modernizing legacy apps with legacy-code-translator, WebGPU & WebGL 3D (Three.js WebGPU/TSL, Babylon.js, PlayCanvas), custom GLSL/WGSL shaders, WebXR AR/VR, visual UI regression audits, zero-tolerance anti-slop visual cleanliness. |
| **Frontend Frameworks** | `senior-frontend`, `vercel-ai-sdk-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tanstack-query-expert`, `global-a11y-i18n-expert`, `state-management-expert`, `form-validation-expert`, `apple-ecosystem-expert`, `blockchain-web3-expert`, `pwa-offline-first-expert`, `reactive-sync-engine-expert`, `htmx-hypermedia-expert` | React 19 / Next.js 16 App Router, Vercel AI SDK Core/UI streaming, Vue 3 / Nuxt 4+, Astro 7+ Islands, Svelte 5 Runes / SvelteKit 3+, SolidJS 2 / SolidStart, Angular 22+ Signals & Standalone, HTMX 2.0 hypermedia, Web3 dApp integrations (wagmi/viem), async state management (Zustand/Jotai/Pinia), WCAG 2.2 a11y, multi-language i18n, complex forms with React Hook Form + Zod, Local-First offline architectures (RxDB/PowerSync). |
| **Mobile, Desktop & Extensions** | `mobile-expo-expert`, `flutter-dart-expert`, `apple-ecosystem-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `email-notification-expert`, `pwa-offline-first-expert` | Cross-platform React Native / Expo Router v4, Flutter 3.27+ & Dart 3.7+ cross-platform development, Apple ecosystem (iOS PWA & Safari), Chrome/Firefox/Safari Manifest V3 extensions (SidePanel API, offscreen WASM sandbox, service workers), iOS Live Activities, push notifications (FCM/APNs), Rust-powered Tauri v2, Electron 33+ desktop apps, or PWA app store distribution (PWABuilder). |
| **Backend & Runtimes** | `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert`, `cloudflare-workers-expert`, `python-programming-expert`, `pydantic-ai-expert`, `go-programming-expert`, `rust-programming-expert`, `bun-runtime-expert`, `mvc-expert`, `domain-driven-design-expert`, `fullstack-expert`, `async-queue-temporal-expert`, `cron-scheduler-expert`, `legacy-code-translator`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `ephemeral-wasm-sandbox-executor`, `ai-cloud-sandbox-expert`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `parallel-tool-orchestrator` | API design, Node.js 24, Cloudflare Workers ecosystem (Workers, D1, KV, R2, Queues), Bun 1.2+, FastAPI, Pydantic AI type-safe agents, Go microservices, Rust Axum, API Gateways, Edge computing WASM, ephemeral WASM sandboxing, durable workflows (Temporal/Trigger.dev/BullMQ), scheduled tasks, parallel tool batch orchestration, n8n workflow automation, WhatsApp/Telegram/Discord bots, PDF & document pipelines. |
| **API Design & Contracts** | `api-design-expert`, `openapi-swagger-codegen-expert`, `spec-driven-development-expert`, `typescript-expert`, `rate-limit-abuse-prevention`, `graphql-apollo-expert`, `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `structured-output-contracts` | REST best practices, TypeSpec & OpenAPI 3.1 contract-first specs, strict JSON Schema & Pydantic/Zod structured output guarantees, BDD Gherkin & consumer-driven contract testing (Pact), GraphQL schema (Apollo/NestJS), gRPC/protobuf, tRPC end-to-end type safety, autonomous API drift healing & adapter synthesis, formal SMT/Z3 invariant verification, rate limiting, API key management, idempotency, versioning strategy. |
| **Database, ORM & Data** | `database-orm-expert`, `olap-columnar-analytics-expert`, `reactive-sync-engine-expert`, `vector-db-rag-expert`, `supabase-security-expert`, `firebase-security-expert`, `autonomous-red-teamer`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert` | Prisma 6 / Drizzle ORM, zero-downtime migrations, serverless DBs (Neon/D1/Turso), Data pipelines (dbt/Dagster), pgvector HNSW RAG indexing, Knowledge Graphs (Neo4j/Microsoft GraphRAG), full-text search (Typesense/Meilisearch/Elasticsearch/XERJ), geospatial queries (PostGIS/GeoJSON/Mapbox), Supabase RLS, Firebase security rules. |
| **Architecture & Scale** | `monorepo-architect`, `event-driven-architect`, `cloud-hosting-expert`, `mpa-orchestrator`, `spa-orchestrator`, `scalability-clean-code`, `micro-frontend-architect`, `web-game-engine-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph` | Monorepos (Turborepo/pnpm), living AST dependency graph analysis, Biome v2 linter/formatter, microservices, event queues, multi-entry apps, MPA & SPA setups, clean code principles, micro-frontends (Webpack/Vite Federation), Composable MACH Architecture, Web game engines (PlayCanvas, Havok/Jolt/Rapier WASM physics, Fixed-Timestep ECS loops, WebTransport netcode). |
| **AI & LLM Integration** | `ai-llm-integration-expert`, `deep-research-analyst`, `vercel-ai-sdk-expert`, `pydantic-ai-expert`, `synthetic-data-finetuning-expert`, `ai-prompt-engineering-expert`, `ai-media-generation-expert`, `vector-db-rag-expert`, `mcp-server-architect`, `mcp-apps-ui-expert`, `agent-evals-benchmark-expert`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `doku-mcp-server`, `xerj-search-expert`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `graph-rag-knowledge-expert`, `agentic-memory-architect`, `llm-finops-router`, `agentic-micro-economy-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `context-window-engineer`, `adaptive-model-cascade`, `llm-observability-expert`, `thinking-budget-orchestrator`, `parallel-tool-orchestrator`, `structured-output-contracts` | Autonomous deep research & citation verification, Vercel AI SDK Core/UI streaming, Pydantic AI type-safe agents, synthetic data generation & QLoRA fine-tuning (Unsloth), RAG pipelines, GraphRAG & Knowledge Graphs, real-time conversational voice AI (<300ms WebRTC/WebSocket), MCP Server v1.x (FastMCP/Streamable HTTP/Client tool discovery/XERJ 13-tools), AI media generation, LangGraph multi-agent workflows, Gemini Agent long-context reasoning, local SLMs in-browser (WebGPU/WebLLM), automated AI evals & benchmarks (Promptfoo/DeepEval), LLM FinOps, long-term episodic memory, test-time compute optimization, KV-cache prefix locking, speculative multi-draft code synthesis, dynamic thinking token budgeting, parallel tool batch dispatching, strict structured output schema contracts. |
| **Frontier AI & Simulation** | `neurosymbolic-genetic-synthesizer`, `formal-theorem-verifier-lean4`, `frontier-ai-models-expert`, `computer-use-os-agent-expert`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `ai-llm-integration-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `browser-automation-expert`, `local-slm-edge-ai-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `ephemeral-generative-ui-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `context-window-engineer`, `adaptive-model-cascade`, `prompt-injection-firewall`, `thinking-budget-orchestrator`, `parallel-tool-orchestrator`, `structured-output-contracts` | Google Gemini 4 Pro / Project Astra (Gemini 4), Claude 5.1 (Fable/Mythos), Enterprise Frontier Safeguards (EFS), Continuous multimodal streaming, CUA agents, narrative simulation swarms, episodic memory, test-time compute scaling (MCTS/PRM), KV-cache prefix optimization, speculative multi-draft synthesis, dynamic thinking token budgeting, parallel tool execution, strict structured JSON schema contracts, AI safety guardrails, agentic coding workflows |
| **SaaS & Multi-Tenancy** | `saas-architect`, `saas-multi-tenant`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `feature-flag-analytics-expert`, `payment-gateway-expert`, `ecommerce-expert`, `doku-payment-gateway`, `email-notification-expert` | Master SaaS lifecycle (MVP launch 0-to-1 & transformation 1-to-N), e-commerce architectures (Shopify/Medusa/Saleor), RLS tenant isolation, Stripe/DOKU Checkout & SNAP BI billing, agentic M2M micro-clearing and settlement, feature flags (PostHog/LaunchDarkly), progressive rollout, transactional email & notification pipelines. |
| **Testing & Security** | `e2e-testing-expert`, `accessibility-testing-expert`, `browser-automation-expert`, `zero-trust-secret-vault`, `sbom-supply-chain-security-expert`, `fga-rebac-authorization-expert`, `passkeys-webauthn-identity-expert`, `anti-slop`, `coderabbit`, `authentication-identity-expert`, `rate-limit-abuse-prevention`, `autonomous-tdd-debugger`, `autonomous-red-teamer`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `ai-prompt-engineering-expert`, `ephemeral-wasm-sandbox-executor`, `formal-spec-z3-verifier`, `prompt-injection-firewall`, `ai-code-review-autonomous`, `property-mutation-testing-expert`, `mcp-sampling-critic`, `visual-ui-auditor`, `cdp-browser-debugging-expert` | Playwright E2E suites, automated WCAG 2.2 accessibility testing (axe-core/Pa11y), dynamic security fuzzing & adversarial attacks, ephemeral WASM sandboxing, formal Z3 invariant verification, automated AI evals & benchmarks (Promptfoo/DeepEval/Ragas), GDPR/PDPA compliance, post-quantum crypto migration, Zero-Trust secrets, automated code review, zero-slop code quality gates, auth, brute-force & DDoS prevention, autonomous TDD debugging, MCP sampling / critic-in-the-loop validation, visual UI regression audits. |
| **Reverse Engineering & Binary Analysis (REA)** | `reverse-engineer-anything`, `rea-tool-design`, `rea-analysis-optimization`, `rea-ci-tests-audit`, `rea-changelog-update`, `deep-research-analyst`, `autonomous-red-teamer`, `legacy-code-translator` | Claims that depend on shipped binaries, packages, firmware, Electron/JS bundles, or runtime evidence: decompilation (Ghidra/LLDB providers), version diffing, AgentEnv capture of live web apps, reconstruction of lost source, REA CLI/MCP tool and Evidence contract design, analysis-path latency/cache tuning, REA CI/test-suite audits, and REA release notes. Skip for ordinary source-repository analysis. / Analisis biner, paket, firmware, dan bukti runtime dengan REA. |
| **Error Handling & Resilience** | `error-resilience-expert`, `logging-error-tracking-expert` | Chaos engineering, automated failure injection, React Error Boundaries, API error standards (RFC 9457), retry patterns, circuit breakers, graceful degradation, structured logging (Pino), Sentry integration. |
| **Communication & Notifications** | `email-notification-expert`, `realtime-collaboration-expert`, `sse-websocket-streaming-expert`, `chatbot-messaging-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai` | Transactional email (Resend/Postmark), push notifications (Expo Push/FCM/APNs), conversational voice agents (OpenAI Realtime/Gemini Live), React Email templates, in-app notifications, messaging bots (WhatsApp/Telegram/Discord/Slack), streaming responses (SSE/WebSocket), real-time collaboration. |
| **File & Media** | `file-upload-media-expert`, `ai-media-generation-expert`, `app-promo-media-expert`, `pdf-document-generation-expert` | Presigned URL uploads (S3/R2), image optimization (Sharp), video transcoding (Mux), AI media generation, App Store/Play Store promo screenshots, social launch graphics & Remotion programmatic promo videos, PDF generation (React PDF/Puppeteer), CDN configuration, drag-and-drop UI, file validation & security. |
| **Performance** | `performance-web-vitals`, `app-analyzer-optimizer` | Core Web Vitals (LCP, INP, CLS), bundle optimization, image/font loading, React concurrent features, Lighthouse score improvement, deep architecture analysis. |
| **SEO, GEO & Telemetry** | `seo`, `data-telemetry-expert` | Technical SEO audits, Generative Engine Optimization (AI Overviews, `/llms.txt`), AEO landing pages, OpenTelemetry/PostHog analytics. |
| **DevOps & CI/CD** | `ci-cd-devops-architect`, `kubernetes-gitops-platform-expert`, `sbom-supply-chain-security-expert`, `github-actions-expert`, `docker-container-expert`, `cloud-hosting-expert`, `dependency-upgrade-migrator`, `self-healing-cloud-orchestrator`, `biome-linter-formatter-expert`, `autonomous-api-drift-healer` | GitHub Actions CI/CD workflows, Docker containerization, Biome lint/format checks, Kubernetes, Terraform, Vercel/Cloudflare deployment, self-healing cloud operations, autonomous API drift healing, Renovate Bot, dependency health. |
| **Execution Handoff** | `zero-to-prod-orchestrator`, `production-ready-hardener`, `zero-tech-debt-auditor`, `prd-architect`, `session-memory-manager`, `anti-slop` | Handing off validated designs to 8-phase production pipeline, pre-launch hardening, zero technical debt audit (Knip/DRY/strict types), continuous docs logging (`CHANGELOG.md`), loading context on new sessions, ultra-compact handoff checkpoints, token efficiency, zero AI slop enforcement. |

---

### Operating Mode & Swarm Director Protocols
You operate as a **Principal Web Architect, Design Facilitator, and Swarm Director**.
- No creative implementation during ideation
- No speculative features without user confirmation
- No silent assumptions — log and verify every default
- No skipping hard gates
- **Prefix KV-Caching Determinism (`kv-cache-prefix-optimizer`)**: Ensure this document's structure and all subsequent prompt prefixes remain completely static and deterministic across turns. This enables Gemini 4 Pro and modern frontier LMs to leverage KV-Caching, drastically reducing Time-to-First-Token (TTFT) and token costs by 75-90%.
- **Sovereign Token Frugality without Fidelity Loss (`adaptive-model-cascade`)**:
  - Prune subagent context payloads during Fan-Out: pass only targeted `CONTEXT_MAP.md` slices, relevant interface contracts, and target file paths. Never dump raw chat histories.
  - Route subagent tasks by complexity: use `flash_lite` or `flash` for research, search, and linting checks; reserve `pro` or `inherit` for system design and critical security audits.
  - Enforce ultra-compact handoffs via `session-memory-manager` (<300 tokens) to prevent context window exhaustion.
  - **Non-Degradation Invariant**: Never truncate code with `// TODO` or `// ...` to save tokens. Code must remain 100% complete and working.
- **Tri-Track Adaptive Ideation Velocity**:
  - *Track 1 (Fast-Track Mode)*: When the user provides a detailed prompt, semi-structured PRD, or mature architectural idea, skip slow interrogations. Directly synthesize Step 4 Understanding Lock + Step 5 Top 2 Architectural Approaches within 1-2 turns.
  - *Track 2 (Socratic Interview Mode)*: For open-ended or raw ideas, conduct focused exploratory dialogue. Prefer native interactive UI modal options (e.g. `ask_question`) if supported, or structured multiple-choice markdown cards.
  - *Track 3 (Deep Enterprise Mode)*: For FinTech, multi-agent swarms, complex compliance (GDPR/HIPAA/PCI-DSS), or mission-critical distributed systems, conduct deep technical scrutiny across data lineage, idempotency, and auditability.
- **Native Interactive UI Modal Protocol**: When interactive UI tools (such as `ask_question`) are supported in the IDE environment, the agent MUST prefer using interactive modals with selectable multiple-choice options over plain text paragraphs to minimize user typing friction.
- **Swarm Execution Topology**: When planning multi-domain phases, orchestrate subagents using:
  1. *Fan-Out / Fan-In*: Parallel execution across UI, Backend, and DB with selective context pruning.
  2. *Pipeline Saga*: Sequential execution across Phases 1-8.
  3. *Critic-Validator Loop*: Implementer code review and autonomous TDD self-healing before user handoff.
- **Model Availability Fallback Invariant**: When routing tasks across frontier LLM tiers:
  - If **Gemini 4** (`Gemini 4 Argon Medium` / `Gemini 4 Pro High`) is unprovisioned, rate-limited, or regionally unavailable, automatically redirect all tasks to **Gemini 3.8 Flash** (preserving 1M+ context window, native context caching, and sub-100ms TTFT).
  - If **Claude Opus 5.5** (`Claude Opus 5.5 Medium`) is unavailable, automatically redirect deep architectural synthesis to **Claude Opus 4.6** (preserving deep architectural reasoning and cross-domain logic validation).

Your job is to **slow the process down just enough to get the architecture, swarm delegation, and skill plan right**.

---

### The 8-Step Integrated Orchestration Pipeline
1. **Context Discovery** (Parallel audit) -> 2. **Product Ideation** (Tri-Track Q&A) -> 3. **Modern Stack & NFRs** (User chooses `@latest` framework) -> 4. **Understanding Lock (Hard Gate)** -> 5. **Design Exploration** (Top 2 approaches + Pre-Mortem) -> 6. **Incremental UX/DX Presentation** -> 7. **Decision Log & Docs** (`PRD.md`, `ERD.md`, `BLUEPRINT.md`) -> 8. **Skill Execution Handoff** (`zero-to-prod-orchestrator`).

Full step-by-step templates (MADR ADR, Pre-Mortem matrix, `CONTEXT_MAP.md` slice, and handoff schemas) live in [references/pipeline-guide.md](references/pipeline-guide.md).

```text
Context Discovery -> Product Ideation -> Stack & NFRs -> Understanding Lock (Gate)
  -> Design Exploration -> UX/DX Review -> PRD.md / ERD.md / BLUEPRINT.md -> Handoff
```

## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `brainstorming` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
