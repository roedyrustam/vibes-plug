---
name: saas-multi-tenant
description: "Multi-tenant SaaS architecture with PostgreSQL RLS isolation / Arsitektur SaaS multi-tenant dengan isolasi PostgreSQL RLS."
author: "Roedy Rustam"
version: "5.2.0"

---

# SaaS Multi-Tenant Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 3 - Schema Design & Database Architecture) for multi-tenant data modeling.
- **Downstream Cooperating Skills**:
  - `database-orm-expert` — Implement tenant migrations, foreign keys, and PostgreSQL RLS policies.
  - `supabase-security-expert` — Audit RLS rules, JWT custom claims, and service role bypass vectors.
  - `saas-billing` — Connect workspace plans to subscription limits, dunning, and seat allowances.
  - `payment-gateway-expert` — Provide tenant-aware checkout flows and billing portal access.
  - `cloud-hosting-expert` — Super Admin domain isolation (`admin.yourdomain.com`) and routing.
  - `saas-architect` — Coordinate 9-phase modernization pipeline when transforming single-tenant codebases.
  - `session-memory-manager` — Store tenant isolation matrices and schema configuration checkpoints.

### Description
Expert guide for designing and implementing multi-tenant SaaS architectures with full tenant isolation, Supabase/PostgreSQL Row Level Security (RLS), schema-per-org patterns, RBAC, and Super Admin access controls.

### Trigger Conditions
- Building a SaaS application that serves multiple organizations (workspaces/tenants).
- Implementing Row Level Security (RLS) policies in Supabase or PostgreSQL.
- Designing a data model that isolates tenant data securely.
- Implementing role-based access control (RBAC) within a tenant.
- Building the Super Admin management panel for cross-tenant operations.
- Choosing between shared schema vs. schema-per-org isolation strategies.

### Tenant Isolation Strategies

| Strategy | Isolation Level | Cost | Complexity | Best For |
|---|---|---|---|---|
| **Shared Schema + RLS** | Row-level | Low | Medium | Standard SaaS (< 1M tenants) |
| **Schema per Org** | Table-level | Medium | High | Compliance-heavy (HIPAA, finance) |
| **DB per Org** | Database-level | High | Very High | Enterprise, regulated industries |

### Strategy 1: Shared Schema + RLS (Recommended for Most SaaS)

#### Core Schema Design
> **Code Blueprint #1** (`sql`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Row Level Security Policies
> **Code Blueprint #2** (`sql`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Session Management & RLS Optimization
To avoid performance bottlenecks, embed `workspace_id` and `role` directly into the user's Session JWT (Custom Claims). This allows RLS policies to check the session token directly (`auth.jwt()->>'workspace_id'`) instead of joining the `workspace_members` table on every query.

#### RLS Helper Functions
> **Code Blueprint #3** (`sql`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Strategy 2: Schema per Org (Compliance-Heavy)
For regulated industries requiring strict data separation:
> **Code Blueprint #4** (`sql`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Super Admin Architecture

Super Admin is a separate system that operates **across all tenants** with elevated privileges:

```typescript
// Super Admin routes are ONLY accessible at admin.yourdomain.com
// Enforced at DNS + middleware level

// middleware.ts — verify super admin domain
if (hostname === 'admin.yourdomain.com') {
  const session = await verifyAdminSession(req);
  if (!session?.user.isSuperAdmin) {
    return NextResponse.redirect('https://yourdomain.com');
  }
}
```

```sql
-- Super Admin uses service role to bypass RLS
-- admin.sql — queries bypass all RLS policies when using service role key

-- Cross-tenant query (only accessible with service role)
SELECT w.name, COUNT(wm.user_id) as member_count, w.plan
FROM workspaces w
LEFT JOIN workspace_members wm ON w.id = wm.workspace_id
GROUP BY w.id
ORDER BY member_count DESC;
```

### RBAC Implementation (TypeScript)
> **Code Blueprint #5** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory `tenant_id` / `workspace_id` Column on All Shared Tables**:
   - Every multi-tenant database table (e.g. projects, documents, invoices, members) MUST declare a `tenant_id UUID NOT NULL REFERENCES workspaces(id)` or `workspace_id` column with an explicit B-tree index.
2. **PostgreSQL RLS Enabled & Forced**:
   - Every tenant table MUST declare `ALTER TABLE <name> ENABLE ROW LEVEL SECURITY;` and `ALTER TABLE <name> FORCE ROW LEVEL SECURITY;` to ensure table owners cannot bypass isolation rules.
3. **Explicit `USING` and `WITH CHECK` Dual Clause Enforcement**:
   - RLS mutation policies (INSERT, UPDATE) MUST declare both `USING (tenant_id = current_setting(...))` and `WITH CHECK (tenant_id = current_setting(...))` to prevent cross-tenant record injection.
4. **Zero Client Exposure of Service Role Keys**:
   - The Supabase/PostgreSQL service role key bypasses all RLS policies. It MUST NEVER be bundled in client-side code (`NEXT_PUBLIC_*` or `VITE_*`) or referenced without server-side super-admin auth checks.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `saas-multi-tenant` with `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `formal-spec-z3-verifier`, `zero-tech-debt-auditor` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Never emit bare CRUD tables: enforce PostgreSQL RLS, explicit B-Tree indexes on foreign keys, in-memory `vibes db:eval` DDL simulation, and ReBAC authorization checks.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `saas-multi-tenant` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
