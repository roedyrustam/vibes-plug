---
name: feature-flag-analytics-expert
description: "Feature flags, progressive rollouts (PostHog), and A/B testing / Feature flag, rollout bertahap (PostHog), dan pengujian A/B."
author: "Roedy Rustam"
version: "5.2.0"

---

# Feature Flag & Progressive Rollout Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 6 - Hardening, Canary Rollouts & Experimentation) to manage feature releases.
- **Downstream Cooperating Skills**:
  - `data-telemetry-expert` — Bridge flag evaluation events with analytics data pipelines.
  - `nextjs-app-router-expert` — Implement zero-flicker server-side flag evaluation in Server Components.
  - `e2e-testing-expert` — Mock feature flag overrides during automated Playwright test suites.
  - `zero-tech-debt-auditor` — Scan and remove obsolete/deprecated flags to prevent code rot.
  - `session-memory-manager` — Store active flag definitions and progressive rollout percentages.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `saas-architect`, `production-ready-hardener`, `saas-billing`

### Description
Production-grade engineering guide for feature flag management, progressive rollouts (canary releases), A/B testing statistical orchestration, and dynamic server-side/client-side flag evaluation using PostHog, LaunchDarkly, and GrowthBook. Covers zero-flicker server-side bootstrapping in Next.js 16 App Router, deterministic user bucketing, conversion metric tracking, and automated flag lifecycle deprecation.

### Trigger Conditions
- Decoupling software deployment from feature release with instant operational kill-switches.
- Phased rollouts to user cohorts (e.g., internal team -> 5% beta -> 25% canary -> 100% GA).
- Setting up multivariate A/B/n testing experiments with statistical significance monitoring.
- Managing server-side gating in Next.js Server Components, Fastify, or Bun backends.
- Retiring obsolete feature flags to prevent technical debt accumulation.

### Zero-Flicker Server Component Pattern (Next.js 16 / PostHog)

> **Code Blueprint #1** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Client-Side Integration & Tracking (React 19)

> **Code Blueprint #2** (`tsx`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Deterministic Local SHA-256 Rollout Bucketing Engine with Timeout Fallback (TypeScript)
Guarantee zero-latency, deterministic cohort assignment (`0–99` bucket) using SHA-256 hashing over `flagKey:distinctId` so flag evaluations never use `Math.random()` or block page rendering when an external provider is unreachable:

> **Code Blueprint #3** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Stale Feature-Flag Expiration & Tech-Debt Gate Auditor (TypeScript)
Prevent permanent flag debt by enforcing a strict `expiresAtIso` SLA on every temporary rollout flag in CI:

> **Code Blueprint #4** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Never Use `Math.random()` for Flag Bucketing**: Cohort bucketing must be 100% deterministic over `(flagKey, distinctId)` using cryptographic or Murmur3 hashing so a user never flips variants across page reloads.
- **Zero-Flicker Server Evaluation**: UI-impacting feature flags in Next.js/SSR apps must be evaluated on the server or edge middleware before HTML streaming to guarantee `CLS = 0`.
- **Bounded Timeout with Safe Control Fallback**: Remote flag evaluations must enforce a hard timeout (`<= 100ms`) and default to the safe `'control'` / `false` state on timeout.
- **Mandatory Expiration SLA on Rollout Flags**: Temporary experiment and canary flags must declare an `expiresAtIso` date (`<= 30 days`) audited in CI to prevent stale branching debt.

### Progressive Rollout Checklist
- [ ] **Deterministic Hashing**: Ensure flag evaluations use stable identifiers (`distinct_id` / user UUID) so users do not oscillate between variants.
- [ ] **Server-Side Fallbacks**: Always provide hardcoded safe fallbacks (`false` or `'control'`) if the flag provider times out (>100ms).
- [ ] **Flag Cleanup Cadence**: Add calendar reminders or GitHub issues to remove flags that reach 100% rollout within 14 days.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `feature-flag-analytics-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
