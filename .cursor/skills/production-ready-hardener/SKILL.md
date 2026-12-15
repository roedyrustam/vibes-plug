---
name: production-ready-hardener
description: "Pre-deployment application hardening across security, perf, and tests / Pengerasan aplikasi pra-deploy: keamanan, performa, dan tes."
author: "Roedy Rustam"
version: "5.2.0"

---

# Production-Ready Hardener

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **Testing & Quality Assurance**: `autonomous-tdd-debugger`, `e2e-testing-expert`, `property-mutation-testing-expert`, `formal-spec-z3-verifier`, `ai-code-review-autonomous`, `zero-tech-debt-auditor`
- **Security & Red Teaming**: `autonomous-red-teamer`, `prompt-injection-firewall`, `zero-trust-secret-vault`, `supabase-security-expert`, `firebase-security-expert`
- **Frontend & Design Systems**: `senior-frontend`, `tailwind-expert`, `design-system-architect`, `modern-css-native-expert`, `ui-ux-pro-max`, `global-a11y-i18n-expert`
- **Backend & Data Integrity**: `js-backend-expert`, `database-orm-expert`, `api-design-expert`, `spec-driven-development-expert`, `authentication-identity-expert`
- **DevOps, CI/CD & Observability**: `ci-cd-devops-architect`, `cloud-hosting-expert`, `data-telemetry-expert`, `logging-error-tracking-expert`, `self-healing-cloud-orchestrator`
- **Performance & SEO**: `performance-web-vitals`, `seo`, `app-analyzer-optimizer`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `prd-architect`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `dependency-upgrade-migrator`, `feature-flag-analytics-expert`


### Description
The **Production-Ready Hardener** is a master orchestrator skill that combines and delegates to all relevant vibes-plug skills to ensure your application is rock-solid, secure, performant, and production-grade before deployment. It acts as a comprehensive pre-production checklist that leaves no stone unturned — from frontend polish to backend resilience, from data security to observability.

This skill does NOT replace individual skills — it **coordinates** them into a structured, phased audit-and-hardening workflow.


### Orchestrated Skills Map

> **Code Blueprint #1** (`text`, 75 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).


### Automated Readiness Scanner
An automated Python scanner script is included at [production_readiness_scanner.py](scripts/production_readiness_scanner.py) to perform all check phases automatically. It automatically detects technology stacks (Vite, React 19, Supabase, Vitest, Playwright, ESLint) and parses local developer logs (`tsc_errors.txt`, `eslint_output.txt`, etc.) to calculate a live readiness score and compile an interactive, clickable markdown report (`PRODUCTION_READINESS_REPORT.md`).

**Usage:**
```bash
# Run basic static checklist checks on a project
python scripts/production_readiness_scanner.py /path/to/project

# Run active compilation, linting, and test execution diagnostics
python scripts/production_readiness_scanner.py /path/to/project --run-tsc --run-lint --run-tests --run-build
```

---


### Production Readiness Report Format

After completing all 7 phases, compile a **Production Readiness Report** with:

> **Code Blueprint #2** (`markdown`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).


### Scoring Methodology

Each phase is scored 0-100 based on checklist completion:
- **95-100**: Production-ready ✅
- **80-94**: Needs minor fixes ⚠️
- **60-79**: Significant issues 🟡
- **Below 60**: Not production-ready 🔴

**Overall Score** = Weighted average:
- Architecture (10%) + Frontend (15%) + Backend (15%) + **Security (25%)** + Testing (15%) + Performance (10%) + DevOps (10%)

> **Note:** Security is weighted highest because data breaches and vulnerabilities are the most damaging production issues.


### Trigger Conditions
Active whenever the user asks to:
1. Prepare an application for production deployment.
2. Run a production readiness review, pre-launch checklist, or hardening audit.
3. Ensure an application is secure, performant, and robust before going live.
4. Perform a comprehensive quality audit across frontend, backend, and infrastructure.


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
1. **Zero Blocker / Critical Issue Deployment Gate**:
   - Production deployments MUST be blocked if the overall readiness score is $<95$ or if any P0 / Critical issue exists in `PRODUCTION_READINESS_REPORT.md`. Deploying with unresolved critical security or reliability defects is strictly prohibited.
2. **Mandatory Strict Anti-Slop Audit Verification**:
   - Every candidate release build MUST pass `node scripts/check-anti-slop.js --strict` with 0 errors and 0 warnings. The presence of unfinished stubs, debug logs, or placeholder tokens in production code is prohibited.
3. **Mandatory Health & Readiness Probe Endpoints**:
   - Backend services MUST expose deterministic `/healthz` (liveness) and `/readyz` (readiness) HTTP endpoints returning explicit JSON health status with database connectivity verification.
4. **Zero Unscrubbed Exception Leaks to Clients**:
   - Production error handlers MUST redact internal stack traces, database schema details, and environment credentials from client responses, emitting standardized error envelopes with correlation request IDs.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `production-ready-hardener` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
