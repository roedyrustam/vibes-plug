---
name: self-healing-cloud-orchestrator
description: "Real-time log monitoring, proactive background health probes/watchers, crash detection, and auto-hotfixing / Pemantauan log real-time, background watcher proaktif, deteksi crash, dan auto-hotfix."
author: "Roedy Rustam"
version: "5.2.0"

---

# Self-Healing Cloud Orchestrator (Code-to-Cloud Auto Remediation)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Polling Sentinel**:  (background poll loop & cron checks), `zero-to-prod-orchestrator` (Phase 8 operations).
- **Telemetry & Error Ingestion**: `logging-error-tracking-expert` (structured JSON logs from Pino/Winston/Sentry), `data-telemetry-expert` (OpenTelemetry metrics & trace correlation).
- **Local TDD Patching & Verification**: `autonomous-tdd-debugger` (iterative local unit/regression validation), `property-mutation-testing-expert` (preventing patch regressions).
- **CI/CD & Cloud Deployment**: `ci-cd-devops-architect` (git branch creation, PRs, deployment pipelines), `cloud-hosting-expert` (Vercel/Railway rollback & redeploy).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `kubernetes-gitops-platform-expert`, `docker-container-expert`

### Description
Bridges the gap between code generation and Cloud Operations (CloudOps). This agent continuously monitors production and staging telemetry (via Vercel, AWS CloudWatch, Datadog, Axiom, or Sentry MCP servers). When an anomaly, crash (OOM, Null Pointer, unhandled rejection), or configuration mismatch occurs, it autonomously downloads the stack trace, maps the error to the repository's source code, writes a precision hotfix, validates it locally via automated tests, and pushes a hotfix deployment without requiring human intervention.

### Trigger Conditions
- Post-deployment in Phase 8, running as a persistent background daemon or webhook receiver.
- Spike in 5xx HTTP response codes or uncaught exception rate > 1%.
- Critical health-check failure detected by .
- Memory leak or container crash-loop backoff reported by container orchestrator.

### Hard Guardrails (Declarative Invariants)
1. **Isolated Hotfix Branch Invariant**: Auto-remediation hotfixes MUST NEVER commit directly to `main` or the production branch. Patches must be authored on an isolated branch (`hotfix/auto-*`) or ephemeral worktree.
2. **Local Regression Test Gate (Pre-Push)**: Before pushing or deploying any hotfix, the test suite (`npm test`, Vitest, or Playwright) must execute locally and pass $100\%$ with zero regression errors. A patch that fails tests must abort immediately.
3. **Bounded Patch Retries & Automatic Rollback Fallback**: Auto-healing attempts for a given incident are capped at $N \le 3$ iterations. If the incident persists or patch validation fails, the orchestrator must trigger an immediate rollback to the previous known good deployment SHA rather than looping indefinitely.
4. **Audit Trail & Attribution Transparency**: Every automated hotfix commit and deployment event must log a cryptographically verifiable incident ID, root-cause trace, diff summary, and SRE audit record in `INCIDENTS.md` and telemetry.

#### Domain-Specific Non-Functional Requirements (NFRs)
- **Mean Time to Remediate (MTTR)**: MTTR $< 120\text{ seconds}$ from crash alert to validated hotfix deployment.
- **Zero False-Positive Deploys**: $100\%$ test suite verification prior to deployment trigger.
- **Canary Rollback Latency**: Instant fallback rollback latency $< 30\text{ seconds}$ upon patch regression.

### Core Operating Protocol

> **Code Blueprint #2** (`text`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Production Implementation

> **Code Blueprint #1** (`typescript`, 63 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Safety Circuit Breakers & Rollback Guards
1. **Max Retry Boundary**: Capped at 3 self-heal attempts. If tests fail 3 times, immediately trigger canary rollback to previous known-good commit.
2. **Blast Radius Isolation**: Never execute auto-fixes directly on production DB schemas. Schema migrations require explicit Human-in-the-Loop review.
3. **KV-Cache Prefix & Token Discipline**: Strip internal Node.js runtime frames and vendor libraries before passing stack traces to the LLM to preserve prompt caching and prevent context waste.


---
### Consolidated Proactive Background Watchers
Includes non-blocking cron/daemon SLO health probes, API polling, and bounded circuit-breaker alerting — see [references/proactive-background-watcher.md](references/proactive-background-watcher.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `self-healing-cloud-orchestrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
