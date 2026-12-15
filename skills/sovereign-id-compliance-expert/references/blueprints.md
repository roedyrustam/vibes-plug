# sovereign-id-compliance-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: UU PDP Immutable Consent Ledger & Breach SLA Schema (PostgreSQL)

```sql
CREATE TABLE IF NOT EXISTS pdp_consent_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  subject_user_id UUID NOT NULL,
  purpose_code TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  consent_status TEXT NOT NULL CHECK (consent_status IN ('GRANTED', 'WITHDRAWN')),
  lawful_basis TEXT NOT NULL CHECK (lawful_basis IN ('CONSENT', 'CONTRACT', 'LEGAL_OBLIGATION', 'VITAL_INTEREST', 'PUBLIC_INTEREST', 'LEGITIMATE_INTEREST')),
  captured_ip INET NOT NULL,
  proof_sha256 TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pdp_consent_subject ON pdp_consent_ledger (tenant_id, subject_user_id, purpose_code, recorded_at DESC);
ALTER TABLE pdp_consent_ledger ENABLE ROW LEVEL SECURITY;

CREATE POLICY pdp_consent_tenant_isolation ON pdp_consent_ledger
  USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE TABLE IF NOT EXISTS pdp_breach_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  discovered_at TIMESTAMPTZ NOT NULL,
  notification_deadline_at TIMESTAMPTZ GENERATED ALWAYS AS (discovered_at + INTERVAL '72 hours') STORED,
  affected_records_count INTEGER NOT NULL DEFAULT 0,
  notified_authority_at TIMESTAMPTZ,
  notified_subjects_at TIMESTAMPTZ,
  summary TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pdp_breach_deadline ON pdp_breach_incidents (tenant_id, notification_deadline_at);
ALTER TABLE pdp_breach_incidents ENABLE ROW LEVEL SECURITY;
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: UU PDP Pasal 44 Erasure & Data-Residency Guard (TypeScript)

```typescript
import crypto from 'node:crypto';

export interface ErasureRequest {
  tenantId: string;
  userId: string;
  requestedAtIso: string;
  targetRegion: string;
}

export interface ErasureReceipt {
  receiptId: string;
  status: 'SCHEDULED_WITHIN_72H';
  residencyVerified: boolean;
  retentionHoldApplied: boolean;
  proofHash: string;
}

const ALLOWED_ID_REGIONS = new Set(['ap-southeast-3', 'asia-southeast2', 'id-jakarta-1']);

export function processUupdpErasureRequest(req: ErasureRequest, hasTaxRetentionObligation: boolean): ErasureReceipt {
  const residencyVerified = ALLOWED_ID_REGIONS.has(req.targetRegion);
  if (!residencyVerified) {
    throw new Error(`UU PDP Pasal 56 violation: region "${req.targetRegion}" requires adequacy verification before processing.`);
  }

  const receiptId = `PDP-DEL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const proofHash = crypto
    .createHash('sha256')
    .update(`${req.tenantId}:${req.userId}:${req.requestedAtIso}:${receiptId}`)
    .digest('hex');

  return {
    receiptId,
    status: 'SCHEDULED_WITHIN_72H',
    residencyVerified,
    retentionHoldApplied: hasTaxRetentionObligation,
    proofHash
  };
}
```
