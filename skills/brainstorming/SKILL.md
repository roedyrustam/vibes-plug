---
name: brainstorming
description: "Master ideation protocol & architectural matrix before coding begins / Protokol ideasi utama & matriks arsitektur sebelum coding dimulai."
author: "Roedy Rustam"
version: "5.2.1"
---

# Brainstorming & Skill Orchestration Protocol

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

<a name="english"></a>
## English

### Orchestration & Integration
Coordinates `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, and all 160 specialized skills before coding begins.

### Purpose & Hard Guardrails
- **Zero-Code Barrier**: No production source edits while in `brainstorming` mode; output structured questions, ADRs, and skill handoff specs only.
- **PRD-First**: New apps MUST trigger `prd-architect` to generate `PRD.md`, `ERD.md`, and `DOCUMENTATION.md` before coding.
- **Legal Trio**: Customer-facing apps specify `/privacy` (UU PDP No. 27/2022 & GDPR Art. 13), `/terms`, and `/delete-account` (GDPR Art. 17).
- **Anti-YAGNI**: No speculative abstractions, microservices, or multi-tenant layers without documented requirements.
- **NFR Contract**: Ideation TTFT `< 800ms`; explicitly declare Data Store, Auth Mechanism, and Deployment Target.

### Skill Integration & Orchestration Matrix

| Domain | Orchestrated Skills |
| :--- | :--- |
| **Discovery & Docs** | `prd-architect`, `deep-research-analyst`, `app-analyzer-optimizer`, `browser-automation-expert`, `website-design-cloner`, `dependency-upgrade-migrator`, `session-memory-manager`, `self-healing-cloud-orchestrator`, `documentation-site-expert`, `headless-cms-expert` |
| **UI/UX & Design** | `design-system-architect`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`, `anti-slop`, `svg-animation-motion-expert`, `web-3d-graphics-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `data-visualization-expert`, `rich-text-editor-expert`, `modern-css-native-expert`, `ephemeral-generative-ui-architect`, `visual-ui-auditor` |
| **Frontend** | `senior-frontend`, `vercel-ai-sdk-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tanstack-query-expert`, `global-a11y-i18n-expert`, `state-management-expert`, `form-validation-expert`, `apple-ecosystem-expert`, `blockchain-web3-expert`, `pwa-offline-first-expert`, `reactive-sync-engine-expert`, `htmx-hypermedia-expert` |
| **Mobile & Desktop** | `mobile-expo-expert`, `flutter-dart-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `email-notification-expert` |
| **Backend & Runtimes** | `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert`, `cloudflare-workers-expert`, `python-programming-expert`, `pydantic-ai-expert`, `go-programming-expert`, `rust-programming-expert`, `bun-runtime-expert`, `legacy-code-translator`, `domain-driven-design-expert`, `fullstack-expert`, `async-queue-temporal-expert`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `ai-cloud-sandbox-expert`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `parallel-tool-orchestrator` |
| **API & Contracts** | `api-design-expert`, `spec-driven-development-expert`, `typescript-expert`, `rate-limit-abuse-prevention`, `graphql-apollo-expert`, `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `ai-prompt-engineering-expert` |
| **Database & Data** | `olap-columnar-analytics-expert`, `vector-db-rag-expert`, `supabase-security-expert`, `firebase-security-expert`, `autonomous-red-teamer`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert` |
| **Architecture & Scale** | `monorepo-architect`, `event-driven-architect`, `cloud-hosting-expert`, `spa-orchestrator`, `scalability-clean-code`, `micro-frontend-architect`, `web-game-engine-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph` |
| **AI & Agents** | `ai-llm-integration-expert`, `synthetic-data-finetuning-expert`, `ai-media-generation-expert`, `mcp-server-architect`, `mcp-apps-ui-expert`, `agent-evals-benchmark-expert`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `agentic-memory-architect`, `llm-finops-router`, `agentic-micro-economy-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `llm-observability-expert`, `neurosymbolic-genetic-synthesizer`, `frontier-ai-models-expert`, `computer-use-os-agent-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `prompt-injection-firewall` |
| **SaaS & FinTech** | `saas-architect`, `saas-multi-tenant`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-m2m-settlement`, `feature-flag-analytics-expert`, `payment-gateway-expert`, `ecommerce-expert`, `doku-payment-gateway` |
| **Security & QA** | `e2e-testing-expert`, `zero-trust-secret-vault`, `sbom-supply-chain-security-expert`, `fga-rebac-authorization-expert`, `passkeys-webauthn-identity-expert`, `ai-code-review-autonomous`, `authentication-identity-expert`, `autonomous-tdd-debugger`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `property-mutation-testing-expert`, `mcp-sampling-critic`, `cdp-browser-debugging-expert`, `reverse-engineer-anything` |
| **Resilience & Ops** | `error-resilience-expert`, `logging-error-tracking-expert`, `realtime-collaboration-expert`, `sse-websocket-streaming-expert`, `file-upload-media-expert`, `app-promo-media-expert`, `performance-web-vitals`, `seo`, `data-telemetry-expert`, `ci-cd-devops-architect`, `kubernetes-gitops-platform-expert`, `docker-container-expert`, `production-ready-hardener`, `zero-tech-debt-auditor` |

### Operating Mode & 8-Step Pipeline
- **Tracks**: *Fast-Track* (Understanding Lock + Top 2), *Socratic* (1 question/turn), *Deep Enterprise* (multi-tenant/FinTech/compliance).
- **Topologies**: *Fan-Out/Fan-In*, *Pipeline Saga*, *Critic-Validator Loop*.
- **Pipeline**: Context Discovery -> Ideation -> Stack & NFRs (`@latest`) -> Understanding Lock -> Design Exploration -> UX/DX -> Docs (`PRD.md`, `ERD.md`, `BLUEPRINT.md`) -> Handoff (`zero-to-prod-orchestrator`).
- Templates (ADR, Pre-Mortem, `CONTEXT_MAP.md` slice, handoff schemas): [references/pipeline-guide.md](references/pipeline-guide.md).

## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
