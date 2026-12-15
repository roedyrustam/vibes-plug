# saas-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Multi-Tenant Subdomain & Entry-Point Isolation Middleware (Next.js 16 / Edge)

```typescript
import { NextRequest, NextResponse } from 'next/server';

export interface TenantRoutingConfig {
  rootDomain: string;
  adminSubdomain: string;
}

export function routeMultiEntrySaaS(req: NextRequest, config: TenantRoutingConfig): NextResponse {
  const host = req.headers.get('host') ?? config.rootDomain;
  const hostname = host.split(':')[0];
  const url = req.nextUrl.clone();

  if (hostname === `${config.adminSubdomain}.${config.rootDomain}`) {
    url.pathname = `/super-admin${url.pathname === '/' ? '' : url.pathname}`;
    return NextResponse.rewrite(url);
  }

  if (hostname !== config.rootDomain && hostname.endsWith(`.${config.rootDomain}`)) {
    const tenantSlug = hostname.replace(`.${config.rootDomain}`, '');
    url.pathname = `/tenant/${tenantSlug}${url.pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set('x-tenant-slug', tenantSlug);
    return res;
  }

  return NextResponse.next();
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Hierarchical Feature Gating Evaluator

```typescript
export interface EntitlementContext {
  systemFlags: Record<string, boolean>;
  planFeatures: ReadonlySet<string>;
  tenantAddons: ReadonlySet<string>;
  userRolePermissions: ReadonlySet<string>;
}

export function evaluateFeatureAccess(featureKey: string, ctx: EntitlementContext): boolean {
  if (ctx.systemFlags[featureKey] === false) {
    return false;
  }
  const hasTenantEntitlement = ctx.planFeatures.has(featureKey) || ctx.tenantAddons.has(featureKey);
  if (!hasTenantEntitlement) {
    return false;
  }
  return ctx.userRolePermissions.has(featureKey);
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Mode B: SaaS Transformation & Modernization (1 to N)

```
┌──────────────────────────────────────────────────────────────────┐
│                   SAAS TRANSFORMATION PIPELINE                   │
│  Phase 1: Discovery & Architecture Audit (Scanner script)        │
│  Phase 2: Multi-Tenancy & Data Isolation (saas-multi-tenant)    │
│  Phase 3: Identity & RBAC Management (authentication-identity)  │
│  Phase 4: Billing, Subscriptions & Webhooks (saas-billing)      │
│  Phase 5: Workspace & Team Collaboration (Invites, Roles)        │
│  Phase 6: Frontend App Shell & Multi-Entry Points               │
│  Phase 7: Feature Gating, Limits & Metering                     │
│  Phase 8: Production Hardening, Testing & Security Audit        │
│  Phase 9: Deployment, Multi-Tenant Monitoring & Launch          │
└──────────────────────────────────────────────────────────────────┘
```
