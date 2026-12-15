---
name: cloud-hosting-expert
description: "Multi-tenant SaaS deployment on modern edge (Vercel, Cloudflare) / Deployment SaaS multi-tenant di edge modern (Vercel, Cloudflare)."
author: "Roedy Rustam"
version: "5.2.0"

---

# Cloud Hosting Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Orchestration**: `zero-to-prod-orchestrator` (Phase 7 deployment), `brainstorming`, `session-memory-manager`.
- **CI/CD & Container Pipelines**: `ci-cd-devops-architect` (deployment automation) (cloud actions & OIDC), `docker-container-expert` (container images for Railway/Fly).
- **Edge Compute & Serverless**: `cloudflare-workers-expert` (Cloudflare Workers, D1, KV, R2), `api-gateway-proxy-expert` (edge routing & proxies).
- **Monitoring & Auto-Remediation**: `self-healing-cloud-orchestrator` (deployment health checks) (production crash hotfixing).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `kubernetes-gitops-platform-expert`

### Description
Expert guide for deploying SaaS applications and their multiple entry points (landing page, app, super admin subdomain) on modern edge and serverless platforms. Covers Vercel, Cloudflare Workers & Pages, Railway, Fly.io, and **Cloudflare Workers AI** for AI-powered edge workloads.

### Trigger Conditions
- Deploying a Next.js, Hono, or Astro application to Vercel, Cloudflare, or Railway.
- Configuring custom domains and subdomain routing (e.g., `app.domain.com`, `admin.domain.com`).
- Setting up Edge Middleware for multi-tenant tenant identification.
- Deploying AI inference workloads to **Cloudflare Workers AI**.
- Deploying long-running backend services to **Railway** or **Fly.io**.
- Implementing CDN caching strategies for SaaS applications.

### Platform Selection Guide (2026)

| Platform | Best For | Free Tier | Cold Start |
|---|---|---|---|
| **Vercel** | Next.js, static, serverless functions | ✅ | ~200ms |
| **Cloudflare Workers** | Ultra-low latency APIs, edge logic | ✅ (100k req/day) | ~0ms |
| **Cloudflare Pages** | Static + full-stack (via Workers) | ✅ | ~0ms |
| **Railway** | Node.js/Go/Python long-running services, Bun | ✅ (5$/mo credit) | None |
| **Fly.io** | Docker containers, global distribution | ✅ (3 shared VMs) | ~500ms |
| **Render** | Node.js/Go/Python persistent services | ✅ (spins down) | ~30s |

### Multi-Entry Point Deployment Architecture

For SaaS applications, separate deployments for each entry point:
```
myapp.com         → Vercel (Marketing/Landing — Next.js static)
app.myapp.com     → Vercel (SaaS App — Next.js dynamic)
admin.myapp.com   → Vercel (Super Admin — Next.js, restricted access)
api.myapp.com     → Railway/Fly.io (Backend API — long-running)
cdn.myapp.com     → Cloudflare R2 (Static assets & user uploads)
```

### Vercel — Next.js Deployment

#### Multi-Domain Configuration
> **Code Blueprint #2** (`json`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Edge Middleware for Tenant Routing
> **Code Blueprint #1** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Cloudflare Workers — Edge APIs

#### Hono on Cloudflare Workers
> **Code Blueprint #3** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Cloudflare Workers AI (On-Device Edge Inference)
Run AI models directly at Cloudflare's edge — no external API calls needed:
> **Code Blueprint #4** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

Available models on Workers AI:
- `@cf/meta/llama-3.1-8b-instruct` — Fast general-purpose chat
- `@cf/mistral/mistral-7b-instruct-v0.2` — Fast instruction model
- `@cf/baai/bge-small-en-v1.5` — Text embedding (for RAG)
- `@cf/stabilityai/stable-diffusion-xl-base-1.0` — Image generation

### Railway — Bun / Node.js Long-Running Services
```dockerfile
# Dockerfile for Railway (Bun runtime)
FROM oven/bun:1.2-alpine
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
EXPOSE 3000
CMD ["bun", "run", "src/server.ts"]
```

```toml
# railway.toml
[build]
builder = "DOCKERFILE"

[deploy]
startCommand = "bun run src/server.ts"
healthcheckPath = "/health"
healthcheckTimeout = 10
restartPolicyType = "ON_FAILURE"
```

### Environment Variables & Secrets Management
- **Vercel**: Use Vercel's built-in secrets panel — supports preview/production scoping.
- **Cloudflare**: Use `wrangler secret put SECRET_NAME` or the dashboard.
- **Railway**: Use Railway's variable groups for shared secrets across services.
- **Never** commit `.env` files — use `.env.example` as documentation only.

### Caching Strategy
> **Code Blueprint #5** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
1. **Edge Deployment Ephemeral State Invariant**:
   - Edge runtimes (Vercel Edge, Cloudflare Workers) MUST NOT rely on local disk storage or long-lived in-process memory. State MUST be persisted in distributed stores (Cloudflare D1/KV, Supabase, Upstash Redis).
2. **Explicit Cache-Control Headers on Static & SWR Responses**:
   - All serverless and edge GET endpoints MUST return explicit `Cache-Control` headers (e.g. `public, s-maxage=..., stale-while-revalidate=...`). Never rely on default unconfigured edge cache behaviors.
3. **Dedicated Subdomain Routing Isolation**:
   - SaaS platforms MUST separate marketing landing pages, tenant user apps (`*.app.domain.com`), and administrative control planes (`admin.domain.com`) through edge middleware or platform routing rules.
4. **Zero Unencrypted Public Secrets in Container Deployments**:
   - Production Docker deployments on Railway or Fly.io MUST NOT bake `.env` files or secrets into images (`COPY .env`). Secrets MUST be injected via platform secret stores at runtime.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `cloud-hosting-expert` with `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `llm-finops-router` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Go beyond basic Docker/CI YAML: mandate rootless distroless builds, CycloneDX SBOM attestation, zero-trust secret rotation, and self-healing telemetry loops.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `cloud-hosting-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
