---
name: ci-cd-devops-architect
description: "CI/CD deployment pipelines, GitHub Actions reusable workflows, keyless OIDC auth, Docker, Kubernetes, and IaC / Pipeline deploy CI/CD, workflow GitHub Actions, auth OIDC keyless, Docker, Kubernetes, dan IaC."
author: "Roedy Rustam"
version: "5.2.0"

---

# CI/CD & DevOps Architect (Production Standard 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Pipelines**: `zero-to-prod-orchestrator` (Phase 7 CI/CD release), `brainstorming`.
- **Infrastructure & Containerization**: `docker-container-expert` (multi-stage distroless images), `cloud-hosting-expert` (Vercel, Cloudflare, Railway targets).
- **Security & Secrets**: `zero-trust-secret-vault` (OIDC federated auth, short-lived tokens), `production-ready-hardener` (container & SBOM security audits).
- **Test Automation & Quality Gates**: `autonomous-tdd-debugger` (CI test runner execution), `e2e-testing-expert` (Playwright regression runs).
- **Proactive Health & Self-Healing**: `self-healing-cloud-orchestrator` (auto-patch failed deployments) (pipeline build monitoring), `feature-flag-analytics-expert` (progressive canary rollouts), `dependency-upgrade-migrator` (automated Renovate/package audits), `agentic-coding-workflow-expert` (autonomous PR & CI workflows).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `kubernetes-gitops-platform-expert`, `sbom-supply-chain-security-expert`, `biome-linter-formatter-expert`

### Description
Enterprise guide for modern Continuous Integration & Continuous Delivery (CI/CD) pipelines, immutable container workflows (Docker & Kubernetes 1.30+), and Infrastructure as Code (Terraform / OpenTofu). Covers parallelized GitHub Actions workflows with dependency caching (pnpm/bun), multi-stage non-root distroless Docker builds, Trivy container vulnerability scanning, zero-downtime rolling/canary deployments, and zero-trust secret injection via OIDC.

### Trigger Conditions
- Scaffolding new GitHub Actions or GitLab CI/CD pipelines (Phase 7).
- Writing hardened multi-stage Dockerfiles for Node.js, Bun, Go, or Rust applications.
- Setting up automated PR status checks and branch protection rules.
- Implementing container vulnerability scanning and SBOM generation.
- Configuring Infrastructure as Code (OpenTofu/Terraform) for cloud providers.

### Production Multi-Stage Dockerfile (Node.js 24 / Distroless)

> **Code Blueprint #1** (`dockerfile`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Production GitHub Actions Workflow (`.github/workflows/ci.yml`)

> **Code Blueprint #2** (`yaml`, 52 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Keyless OIDC Cloud Deployment & Canary Smoke-Test Gate (`.github/workflows/deploy-prod.yml`)
Authenticate to AWS/GCP/Azure via short-lived OIDC tokens (`id-token: write`) with zero static IAM keys stored in GitHub Secrets, followed by an automated post-deploy smoke test:

> **Code Blueprint #3** (`yaml`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### OpenTofu / Terraform Plan Destructive Change Gate (TypeScript)
Block CI/CD auto-apply pipelines if an OpenTofu/Terraform plan (`tofu show -json tfplan`) attempts to destroy stateful production database or storage resources without manual approval:

> **Code Blueprint #4** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Key DevOps Invariants
1. **Immutable Artifacts**: Build the container image exactly once in CI. The identical binary is promoted across Staging and Production; only environment variables change.
2. **Non-Root Runtime**: Never run Docker containers as `root`. Always use unprivileged users (`nonroot` or `node`) to minimize container breakout vulnerabilities.
3. **No Hardcoded Secrets**: Secrets must never be stored in GitHub Secrets as plaintext strings. Use GitHub OIDC tokens to fetch short-lived credentials from AWS IAM or Vault (`zero-trust-secret-vault`).
4. **Frozen Lockfile & Pinned Action Versions**: Every CI workflow must install dependencies with `--frozen-lockfile` (`npm ci`) and pin third-party GitHub Actions to immutable commit SHAs or explicit release tags—never `@master` or `@main`.
5. **Stateful IaC Deletion Gate**: Automated OpenTofu/Terraform pipelines must inspect `tfplan` JSON and halt if any stateful database or storage bucket is scheduled for `delete`.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `ci-cd-devops-architect` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
### Consolidated GitHub Actions Workflows & OIDC Hardening
Includes least-privilege `permissions`, pinned action SHAs, keyless OIDC cloud auth, and concurrency/cache matrices — see [references/github-actions-expert.md](references/github-actions-expert.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ci-cd-devops-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
