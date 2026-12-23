---
name: zero-to-prod-orchestrator
description: "Master orchestrator to build apps from zero to production readiness / Master orkestrator membangun aplikasi dari nol hingga siap produksi."
author: "Roedy Rustam"
version: "5.2.1"
---

# Zero to Production Orchestrator

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

<a name="english"></a>
## English

### Orchestration & Integration
Central conductor coordinating `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, and all 160 ecosystem skills across the 8-phase software delivery pipeline.

### Hard Guardrails
- **Sequential Phase Gates**: Never skip Phase 6 (testing) or Phase 7 (hardening) before Phase 8 (launch).
- **Atomic Sync**: Update `PROGRESS.md`, `BLUEPRINT.md`, and `CHANGELOG.md` at each milestone.
- **Pruned Fan-Out**: Pass `<350t` `CONTEXT_MAP.md` slices to subagents; never dump full transcripts.
- **Anti-Slop Gate**: Pass `node scripts/check-anti-slop.js --strict` with 0 errors and 0 placeholders.
- **Topologies**: *Fan-Out/Fan-In*, *Pipeline Saga*, *Critic-Validator* (full checklists: [references/phase-checklists.md](references/phase-checklists.md)).

### The 8-Phase Master Pipeline

```text
P1 (Discovery/PRD) -> P2 (Foundation) -> P3 (DB/ORM) -> P4 (Backend/AI)
  -> P5 (Frontend/UI) -> P6 (QA/Security) -> P7 (DevOps/GEO) -> P8 (Launch)
```

- **Phase 1 — Discovery & PRD**: `prd-architect`, `brainstorming`, `deep-research-analyst`, `mcp-server-architect`, `mcp-apps-ui-expert`, `agent-evals-benchmark-expert`, `session-memory-manager`, `dependency-upgrade-migrator`, `app-analyzer-optimizer`, `seo`, `saas-architect`, `browser-automation-expert`, `website-design-cloner`, `headless-cms-expert`, `documentation-site-expert`, `anti-slop`, `speculative-multi-draft-synthesizer`, `test-time-compute-optimizer`, `reverse-engineer-anything`. *Gate:* `PRD.md`, `ERD.md`, `DOCUMENTATION.md`, Legal Trio (`/privacy`, `/terms`, `/delete-account`).
- **Phase 2 — Foundation**: `monorepo-architect`, `micro-frontend-architect`, `bun-runtime-expert`, `python-programming-expert`, `go-programming-expert`, `ci-cd-devops-architect`, `spa-orchestrator`, `cloud-hosting-expert`, `legacy-code-translator`, `scalability-clean-code`, `api-design-expert`, `web-3d-graphics-expert`, `web-game-engine-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `rust-programming-expert`, `typescript-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph`, `formal-spec-z3-verifier`, `ai-prompt-engineering-expert`. *Gate:* strict TS/lint, contracts, base CI/Docker.
- **Phase 3 — Database & Multi-Tenant Core**: `fullstack-expert`, `database-orm-expert`, `olap-columnar-analytics-expert`, `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `domain-driven-design-expert`, `saas-multi-tenant`, `supabase-security-expert`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert`. *Gate:* schemas, RLS, migrations, indexes.
- **Phase 4 — Backend, APIs & AI Agents**: `neurosymbolic-genetic-synthesizer`, `js-backend-expert`, `cloudflare-workers-expert`, `pydantic-ai-expert`, `vercel-ai-sdk-expert`, `frontier-ai-models-expert`, `synthetic-data-finetuning-expert`, `graphql-apollo-expert`, `spec-driven-development-expert`, `ai-llm-integration-expert`, `ai-media-generation-expert`, `multi-agent-orchestration`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `computer-use-os-agent-expert`, `authentication-identity-expert`, `passkeys-webauthn-identity-expert`, `email-notification-expert`, `async-queue-temporal-expert`, `rate-limit-abuse-prevention`, `file-upload-media-expert`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `payment-gateway-expert`, `vector-db-rag-expert`, `doku-payment-gateway`, `event-driven-architect`, `gemini-agent-booster`, `realtime-collaboration-expert`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `sse-websocket-streaming-expert`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `ecommerce-expert`, `blockchain-web3-expert`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `agentic-memory-architect`, `llm-finops-router`, `kv-cache-prefix-optimizer`, `autonomous-api-drift-healer`, `ai-cloud-sandbox-expert`, `llm-observability-expert`, `prompt-injection-firewall`, `parallel-tool-orchestrator`. *Gate:* typed APIs, Auth/RBAC, `/api/user/delete-account`, billing/webhooks.
- **Phase 5 — Frontend, Design Systems & Mobile**: `modern-web-guidance`, `design-system-architect`, `senior-frontend`, `nextjs-app-router-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tailwind-expert`, `tanstack-query-expert`, `mobile-expo-expert`, `flutter-dart-expert`, `htmx-hypermedia-expert`, `apple-ecosystem-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `form-validation-expert`, `svg-animation-motion-expert`, `app-promo-media-expert`, `hig`, `global-a11y-i18n-expert`, `state-management-expert`, `ui-ux-pro-max`, `data-visualization-expert`, `rich-text-editor-expert`, `modern-css-native-expert`, `pwa-offline-first-expert`, `ephemeral-generative-ui-architect`, `visual-ui-auditor`. *Gate:* OKLCH `@theme`, 5-state UI, Legal Trio routes, visual audit green.
- **Phase 6 — QA, Resilience & Security**: `e2e-testing-expert`, `cdp-browser-debugging-expert`, `autonomous-red-teamer`, `firebase-security-expert`, `sbom-supply-chain-security-expert`, `error-resilience-expert`, `logging-error-tracking-expert`, `ai-code-review-autonomous`, `autonomous-tdd-debugger`, `zero-trust-secret-vault`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `zero-tech-debt-auditor`, `property-mutation-testing-expert`, `mcp-sampling-critic`. *Gate:* unit/E2E/fuzz green, `check-anti-slop --strict` = 0.
- **Phase 7 — DevOps & Monitoring**: `kubernetes-gitops-platform-expert`, `docker-container-expert`, `performance-web-vitals`, `production-ready-hardener`, `self-healing-cloud-orchestrator`, `data-telemetry-expert`, `feature-flag-analytics-expert`. *Gate:* Web Vitals, SLO alerts, `/llms.txt`, JSON-LD verified.
- **Phase 8 — Launch & Handover**: production deploy, Super Admin isolated, billing/webhooks live, docs finalized.

> Blueprint template: [references/blueprints.md](references/blueprints.md#blueprint-1).

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
