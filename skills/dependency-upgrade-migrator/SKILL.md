---
name: dependency-upgrade-migrator
description: "Dependency upgrades, breaking change migrations, and codemod tooling / Upgrade dependensi, migrasi breaking change, dan otomasi codemod."
author: "Roedy Rustam"
version: "5.2.0"

---

# Dependency Upgrade Migrator (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Lifecycle**: `zero-to-prod-orchestrator` (Phase 2 & Phase 7 upgrades), `brainstorming`, `session-memory-manager`.
- **Monorepos & Package Architecture**: `monorepo-architect` (pnpm catalogs & workspace dependency alignment), `living-codebase-ast-graph` (breaking change blast radius).
- **Quality Gates & Testing**: `e2e-testing-expert` (post-upgrade regression suites), `autonomous-tdd-debugger` (lockfile & test runner self-healing), `production-ready-hardener` (vulnerability audit).
- **CI/CD & Debt Cleanup**: `ci-cd-devops-architect` (Renovate bot pipelines), `zero-tech-debt-auditor` (dead code & deprecated API removal).

### Description
Production-grade guide for safely upgrading dependencies, migrating through breaking changes, and maintaining healthy dependency trees. Covers **automated upgrade tooling** (`npm-check-updates`, `taze`, Renovate Bot), **major framework migration guides** (React 18→19, Next.js 14→15, Tailwind v3→v4), **codemod automation** (jscodeshift, ts-morph), **vulnerability remediation** (`npm audit`, `pnpm audit`), **lockfile hygiene**, **monorepo alignment** (pnpm catalogs), and **breaking change detection workflows**.

### Trigger Conditions
Activate this skill when:
- Upgrading major versions of frameworks (React, Next.js, Tailwind, etc.).
- Running security audits and remediating vulnerabilities.
- Setting up automated dependency update bots (Renovate, Dependabot).
- Writing or running codemods for API migration.
- Cleaning up dependency trees and removing unused packages.
- Aligning dependency versions across monorepo packages.

---

### 1. Upgrade Strategy Matrix

| Upgrade Type | Risk Level | Strategy | Tools |
|---|---|---|---|
| **Patch** (1.0.x) | 🟢 Low | Auto-merge after tests pass | Renovate, Dependabot |
| **Minor** (1.x.0) | 🟡 Medium | Auto-merge with manual review | Renovate + test suite |
| **Major** (x.0.0) | 🔴 High | Manual review, migration guide, branch | Manual + codemods |
| **Security** (any) | 🔴 Critical | Immediate upgrade, hotfix | `npm audit fix`, manual |

---

### 2. Pre-Upgrade Checklist

```markdown
- [ ] Run `pnpm audit` / `npm audit` to identify vulnerabilities
- [ ] Check changelog/migration guide for the target version
- [ ] Ensure test suite is passing on current version (baseline)
- [ ] Create a dedicated branch for the upgrade
- [ ] Check peer dependency compatibility
- [ ] Review breaking changes list
- [ ] Identify files that need codemod transformation
- [ ] Back up lockfile before changes
```

---

### 3. Automated Upgrade Tooling

#### Checking for Updates
```bash
# Using taze (recommended — supports monorepos)
npx taze major          # Show available major upgrades
npx taze minor -w       # Auto-write minor updates to package.json
npx taze -r             # Recursive (monorepo)

# Using npm-check-updates
npx ncu                 # Show available updates
npx ncu -u              # Auto-write updates to package.json
npx ncu --target minor  # Only show minor updates
```

#### Renovate Bot Configuration
> **Code Blueprint #1** (`json`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### 4. Major Framework Migration Guides

#### React 18 → 19
> **Code Blueprint #3** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Next.js 14/15 → 16
```typescript
// Key changes:
// 1. params/searchParams are async Promises in page/layout/route (breaking from Next 14)
// ❌ Before: export default function Page({ params }: { params: { id: string } })
// ✅ After:  export default async function Page({ params }: { params: Promise<{ id: string }> }) {
//             const { id } = await params;

// 2. Caching: fetch() uncached by default; Next.js 16 adds Cache Components ('use cache')
// ❌ Before: fetch() cached implicitly or legacy experimental PPR
// ✅ After:  'use cache' directive + cacheLife() / cacheTag() for deterministic caching

// 3. Turbopack & Proxy boundary (Next.js 16)
// - Turbopack is default bundler for dev & build; middleware.ts migrates to proxy.ts
```

#### Tailwind CSS v3 → v4
> **Code Blueprint #4** (`css`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 5. Codemod Automation (jscodeshift)

> **Code Blueprint #2** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 6. Vulnerability Remediation

> **Code Blueprint #5** (`bash`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### 7. Dependency Cleanup

> **Code Blueprint #6** (`bash`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Upgrading all deps at once | Hard to identify breaking changes | Upgrade one major dep at a time |
| Ignoring peer dependency warnings | Runtime errors, subtle bugs | Resolve all peer dep conflicts |
| No test suite before upgrading | Can't verify nothing broke | Ensure tests pass before AND after |
| `npm audit fix --force` blindly | Can introduce breaking changes | Review each fix manually for major bumps |
| Skipping changelogs | Missing breaking changes | Always read CHANGELOG/migration guide |
| No lockfile in version control | Non-reproducible builds | Always commit `pnpm-lock.yaml` |

### Hard Guardrails (Declarative Invariants)
1. **Strict Prohibition of Blind `audit fix --force`**:
   - Automated migration routines MUST NOT execute `npm audit fix --force` or unconstrained major package overrides without prior breaking change analysis. Major bumps must be reviewed against migration guides.
2. **Dedicated Branch & Pre/Post Regression Gates**:
   - Major framework and library upgrades MUST execute on dedicated feature branches with full test suite verification executed both before and after dependency bumps.
3. **Deterministic Frozen Lockfile Invariant**:
   - Repositories MUST commit verified lockfiles (`pnpm-lock.yaml`, `bun.lockb`, `package-lock.json`). Running continuous integration builds with unfrozen or missing lockfiles is strictly forbidden.
4. **Monorepo Version Catalog Synchronization**:
   - In monorepo workspaces, core shared dependencies (React, TypeScript, query libraries) MUST be pinned via workspace catalogs (`pnpm-workspace.yaml` `catalog:`) to avoid divergent dependency versions across packages.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `dependency-upgrade-migrator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
