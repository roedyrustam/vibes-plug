---
name: supabase-security-expert
description: "Supabase security audit: RLS policies, RBAC, and data leak prevention / Audit keamanan Supabase: aturan RLS, RBAC, dan pencegahan bocor."
author: "Roedy Rustam"
version: "5.2.0"

---

# Supabase Security Expert (2026 Edition — Auth v3 / PKCE)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Database Architecture & ORM**: `database-orm-expert`, `saas-multi-tenant`, `saas-billing`
- **Identity & Authentication**: `authentication-identity-expert`, `zero-trust-secret-vault`
- **Threat Defense & Pen-Testing**: `autonomous-red-teamer`, `rate-limit-abuse-prevention`, `prompt-injection-firewall`
- **Frontend & Storage Integration**: `senior-frontend`, `nextjs-app-router-expert`, `file-upload-media-expert`
- **Lifecycle & Governance**: `production-ready-hardener`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Expert guide for auditing and hardening Supabase applications. Covers Row Level Security (RLS), Supabase Auth v3 (PKCE flow), API key hygiene, data leakage prevention, Supabase Linter, and production security checklists.

### Trigger Conditions
- Auditing RLS policies for correctness and security gaps.
- Setting up Supabase Auth v3 with PKCE flow (replaces implicit flow).
- Reviewing API key usage (anon key vs. service role key).
- Preventing data leakage from misconfigured policies.
- Running Supabase Linter (`supabase lint`) for automated security checks.
- Implementing user roles and access control in a Supabase project.

### Supabase Auth v3 — PKCE Flow (2026 Default)

Supabase Auth v3 now uses **PKCE (Proof Key for Code Exchange)** as the default flow for all OAuth and magic link authentication — replacing the older implicit flow:

> **Code Blueprint #2** (`typescript`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

> **Code Blueprint #3** (`typescript`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### API Key Security

| Key Type | Purpose | Where to Use |
|---|---|---|
| `anon` key | Public client access — restricted by RLS | Frontend (browser) |
| `service_role` key | Bypasses ALL RLS | Backend only (server) |

> ⚠️ **NEVER** expose `service_role` key to the frontend. If it leaks, an attacker can read/write all data in your database, bypassing RLS completely.

```typescript
// ✅ CORRECT: service_role used only in server-side code
// app/api/admin/route.ts (only accessible at admin.domain.com)
import { createClient } from '@supabase/supabase-js';

const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // NOT exposed to client
);

// 🔴 WRONG: service_role in client-side code
const publicClient = createBrowserClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!);
```

### RLS Policy Audit Checklist

#### Common RLS Mistakes
> **Code Blueprint #4** (`sql`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### RLS Audit SQL Queries
> **Code Blueprint #5** (`sql`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Supabase Linter
Run automated security checks:
```bash
# Install Supabase CLI
npm install -g supabase

# Run the linter against your project
supabase db lint --project-id <your-project-id>

# Common lint checks:
# - Tables with RLS disabled
# - Policies using mutable functions (NOW(), RANDOM())
# - Security definer functions without search_path
# - Auth functions used incorrectly
```

### Storage Security
```typescript
// Create a private storage bucket (files not publicly accessible by URL)
const { data, error } = await supabase.storage.createBucket('user-uploads', {
  public: false,  // Private — requires signed URLs
  fileSizeLimit: 10 * 1024 * 1024, // 10MB
  allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
});

// Generate a signed URL (expires in 1 hour)
const { data: { signedUrl } } = await supabase.storage
  .from('user-uploads')
  .createSignedUrl(`${userId}/${filename}`, 3600);
```

```sql
-- Storage RLS: users can only access their own files
CREATE POLICY "users can manage own files"
ON storage.objects FOR ALL
USING (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Defense-in-Depth RLS Migration Blueprint (`supabase/migrations/20261111_rls_hardening.sql`)
> **Code Blueprint #1** (`sql`, 58 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Hard Guardrails (Declarative Invariants)
1. **Zero Client-Side Exposure of `service_role` Key**:
   - `SUPABASE_SERVICE_ROLE_KEY` MUST NEVER be prefixed with `NEXT_PUBLIC_`, `VITE_`, or `EXPO_PUBLIC_`. Any appearance of `service_role` in browser client code is a critical vulnerability.
2. **Mandatory Explicit RLS Enablement (`ENABLE` + `FORCE`)**:
   - Every table residing in the `public` schema MUST execute `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`. For multi-tenant tables, `FORCE ROW LEVEL SECURITY` MUST be applied to prevent table owners from accidentally bypassing policies.
3. **Hardened `search_path` on `SECURITY DEFINER` Functions**:
   - All PostgreSQL functions declared as `SECURITY DEFINER` MUST explicitly set `SET search_path = ''` to eliminate schema hijacking vulnerabilities.

### Production Security Checklist
- [ ] All tables in `public` schema have RLS enabled.
- [ ] `service_role` key is only in server-side environment variables.
- [ ] PKCE flow enabled (`flowType: 'pkce'`) in Auth v3 client.
- [ ] Storage buckets are private by default.
- [ ] JWT expiry set appropriately (recommended: 1 hour + refresh tokens).
- [ ] Email confirmations required for new signups.
- [ ] Supabase Linter (`supabase db lint`) passes with no critical issues.
- [ ] MFA (Multi-Factor Authentication) enabled for admin users.
- [ ] Realtime subscriptions restricted — filter by authenticated user.
- [ ] Custom `auth.uid()` policies tested with anonymous/different user sessions.


---
---

### Executable Verification Script
Run deterministic SQL RLS auditing before applying migrations:
```bash
node skills/supabase-security-expert/scripts/rls-audit.mjs supabase/migrations
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `supabase-security-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
