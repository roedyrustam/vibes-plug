---
name: docker-container-expert
description: "Production Docker containerization, BuildKit, distroless, and Compose / Kontainerisasi Docker produksi, BuildKit, distroless, dan Compose."
author: "Roedy Rustam"
version: "5.2.0"
---

# Docker Container Expert (Production Standard 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Lifecycle**: `zero-to-prod-orchestrator` (Phase 7 containerization), `brainstorming`, `session-memory-manager`.
- **CI/CD & Cloud Runtime**: `ci-cd-devops-architect` (K8s & deployment pipelines) (BuildKit actions & registry push), `cloud-hosting-expert` (container runtime hosts).
- **Backend & Database Runtimes**: `js-backend-expert` (Node/Bun/Deno), `python-programming-expert`, `go-programming-expert`, `rust-programming-expert`, `database-orm-expert` (Postgres/Redis services).
- **Security & Hardening**: `production-ready-hardener` (distroless & nonroot audit), `zero-trust-secret-vault` (build secret mounts).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `kubernetes-gitops-platform-expert`, `sbom-supply-chain-security-expert`

### Description
Enterprise guide for building ultra-lean, hardened, and reproducible container images and orchestrating local and production workloads with **Docker Engine 27+** and **Docker Compose v2**. Covers BuildKit cache mounts (`--mount=type=cache`), secret mounts (`--mount=type=secret`), multi-stage builds targeting Google Distroless or Alpine Linux, non-root execution (UID 65532), dropping Linux kernel capabilities (`cap_drop: ALL`), health checks (`HEALTHCHECK`), internal isolated bridge networks, compose dependency sequencing (`condition: service_healthy`), and multi-architecture builds via `docker buildx`.

### Trigger Conditions
- Writing, refactoring, or optimizing `Dockerfile` manifests for Node.js, Python, Go, Rust, or Bun.
- Structuring multi-container local and staging topologies with `compose.yaml`.
- Accelerating build speeds using Docker BuildKit cache mounts and layer ordering.
- Minimizing image attack surface: eliminating shell binaries, package managers, and root permissions.
- Hardening container security: dropping Linux capabilities, setting read-only filesystems, and enforcing memory/CPU limits.
- Configuring robust health checks and zero-downtime container lifecycle management.

### What's New in 2026 (Modern Containerization Standards)

#### 1. BuildKit as the De Facto Engine
- Always specify `# syntax=docker/dockerfile:1.7` at the top of the Dockerfile.
- Use `--mount=type=cache` for package manager caches (`/root/.local/share/pnpm/store`, `/root/.cache/pip`, `/var/cache/apt`).
- Use `--mount=type=secret,id=npmrc` to inject credentials without leaving traces in image layers.

#### 2. Rootless & Distroless Execution
- Never run containers as `root` (UID 0). Use Google Distroless `nonroot` (UID 65532) or explicitly created system users with no shell (`/sbin/nologin`).
- Discard build tools (`gcc`, `npm`, `cargo`) completely in intermediate build stages.

#### 3. Compose Specification Standard
- Standard filename is `compose.yaml` (preferred over deprecated `docker-compose.yml`).
- Explicit health checks with dependency conditions (`depends_on: service: condition: service_healthy`).
- Strict resource reservations and limits (CPU and memory envelopes).

---

### Core Architecture Patterns

#### Pattern 1: Production Multi-Stage Distroless Node.js Dockerfile (`Dockerfile`)

> **Code Blueprint #1** (`dockerfile`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Pattern 2: Ultra-Minimal Static Go/Rust Binary Container (`Dockerfile.go`)

> **Code Blueprint #2** (`dockerfile`, 34 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Pattern 3: Production-Grade Multi-Service `compose.yaml`

> **Code Blueprint #3** (`yaml`, 90 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

#### Pattern 4: BuildKit Secret Mount Private Registry Install & Strict `.dockerignore`
Never pass `NPM_TOKEN` or `GITHUB_TOKEN` via Docker `ARG` or `ENV` (which bakes credentials into `docker history` layers). Mount secrets ephemerally via `--mount=type=secret`:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS secure-builder
WORKDIR /app

COPY package.json pnpm-lock.yaml ./

# Ephemeral secret mount: never persisted in image layer history
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    corepack enable && pnpm install --frozen-lockfile
```

---

#### Pattern 5: PID 1 `SIGTERM` Graceful Drain Handler for Containerized Node.js/Bun Services (TypeScript)
When Docker or Kubernetes stops a container, it sends `SIGTERM` followed by `SIGKILL` after the grace period (`stop_grace_period: 30s`). Always trap `SIGTERM` to stop accepting new connections, drain in-flight HTTP requests, and close DB pools cleanly:

> **Code Blueprint #4** (`typescript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Zero Root Containers**: Every production `Dockerfile` must declare a non-root `USER` (`nonroot`, `node`, or `65532:65532`) before `CMD`/`ENTRYPOINT`.
- **No Secrets in `ARG` or `ENV`**: Never pass private registry tokens or API keys via `ARG` or `ENV` in a `Dockerfile`; always use BuildKit `--mount=type=secret`.
- **Mandatory Multi-Stage Separation**: Compilers, TypeScript sources, and devDependencies must remain in builder stages; final runtime stages must use `distroless`, `scratch`, or minimal `alpine` images.
- **Exec-Form `CMD` / `ENTRYPOINT` Only**: Always use JSON array exec form (`CMD ["dist/index.js"]`), never shell form (`CMD node dist/index.js`), so the process receives `SIGTERM` directly from PID 1.
- **Health-Gated Compose Dependencies**: Multi-container `compose.yaml` files must gate application startup on `condition: service_healthy` and isolate databases inside `internal: true` networks.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `docker-container-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

### Executable Verification Script
Audit Dockerfiles for pinned tags, non-root `USER`, multi-stage builds, and secret leaks:
```bash
node skills/docker-container-expert/scripts/dockerfile-audit.mjs Dockerfile
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `docker-container-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
