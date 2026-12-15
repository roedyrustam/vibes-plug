# double-entry-ledger-fintech-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. PostgreSQL Immutable Double-Entry DDL Schema

```sql
CREATE TABLE IF NOT EXISTS ledger_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  normal_balance VARCHAR(6) NOT NULL CHECK (normal_balance IN ('DEBIT', 'CREDIT')),
  currency CHAR(3) NOT NULL DEFAULT 'IDR',
  posted_balance_minor BIGINT NOT NULL DEFAULT 0,
  pending_hold_minor BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_ledger_accounts_tenant ON ledger_accounts(tenant_id);

CREATE TABLE IF NOT EXISTS ledger_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  idempotency_key VARCHAR(128) UNIQUE NOT NULL,
  reference_type VARCHAR(64) NOT NULL,
  reference_id VARCHAR(128) NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ledger_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_id UUID NOT NULL REFERENCES ledger_journals(id) ON DELETE RESTRICT,
  account_id UUID NOT NULL REFERENCES ledger_accounts(id) ON DELETE RESTRICT,
  direction VARCHAR(6) NOT NULL CHECK (direction IN ('DEBIT', 'CREDIT')),
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ledger_postings_journal ON ledger_postings(journal_id);
CREATE INDEX IF NOT EXISTS idx_ledger_postings_account ON ledger_postings(account_id);
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. Deadlock-Free Atomic Journal Posting Engine (TypeScript)

```typescript
// src/ledger/post-journal.ts
export interface PostingLine {
  accountId: string;
  direction: 'DEBIT' | 'CREDIT';
  amountMinor: bigint;
}

export interface JournalCommand {
  tenantId: string;
  idempotencyKey: string;
  referenceType: 'DOKU_SETTLEMENT' | 'WALLET_TRANSFER' | 'REFUND_REVERSAL';
  referenceId: string;
  description: string;
  postings: readonly PostingLine[];
}

export function validateBalancedJournal(postings: readonly PostingLine[]): void {
  if (postings.length < 2) {
    throw new Error('[Ledger] A double-entry journal requires at least 2 postings');
  }

  let totalDebits = 0n;
  let totalCredits = 0n;

  for (const line of postings) {
    if (line.amountMinor <= 0n) {
      throw new Error(`[Ledger] Posting amount for account ${line.accountId} must be > 0`);
    }
    if (line.direction === 'DEBIT') {
      totalDebits += line.amountMinor;
    } else {
      totalCredits += line.amountMinor;
    }
  }

  if (totalDebits !== totalCredits) {
    throw new Error(
      `[Ledger] Unbalanced journal rejected: debits (${totalDebits}) !== credits (${totalCredits})`
    );
  }
}

export function getCanonicalLockOrder(postings: readonly PostingLine[]): string[] {
  return [...new Set(postings.map((p) => p.accountId))].sort((a, b) => a.localeCompare(b));
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/ledger/tigerbeetle-two-phase.ts
export interface TigerBeetleTransfer {
  id: bigint;
  debitAccountId: bigint;
  creditAccountId: bigint;
  amountMinor: bigint;
  pendingId?: bigint;
  flags: {
    pending: boolean;
    postPendingTransfer: boolean;
    voidPendingTransfer: boolean;
  };
  timeoutSeconds?: number;
}

export class TigerBeetleLedgerAdapter {
  private readonly clusterId: bigint;
  private readonly replicaAddresses: readonly string[];

  constructor(clusterId: bigint, replicaAddresses: readonly string[]) {
    this.clusterId = clusterId;
    this.replicaAddresses = replicaAddresses;
  }

  public createAuthorizationHold(params: {
    transferId: bigint;
    debitAccountId: bigint;
    creditEscrowAccountId: bigint;
    amountMinor: bigint;
    timeoutSeconds: number;
  }): TigerBeetleTransfer {
    if (params.amountMinor <= 0n) {
      throw new Error('[TigerBeetle] Hold amount must be strictly positive');
    }

    return {
      id: params.transferId,
      debitAccountId: params.debitAccountId,
      creditAccountId: params.creditEscrowAccountId,
      amountMinor: params.amountMinor,
      flags: {
        pending: true,
        postPendingTransfer: false,
        voidPendingTransfer: false,
      },
      timeoutSeconds: params.timeoutSeconds,
    };
  }

  public capturePendingHold(params: {
    transferId: bigint;
    pendingTransferId: bigint;
    captureAmountMinor: bigint;
  }): TigerBeetleTransfer {
    return {
      id: params.transferId,
      debitAccountId: 0n,
      creditAccountId: 0n,
      amountMinor: params.captureAmountMinor,
      pendingId: params.pendingTransferId,
      flags: {
        pending: false,
        postPendingTransfer: true,
        voidPendingTransfer: false,
      },
    };
  }

  public voidPendingHold(params: {
    transferId: bigint;
    pendingTransferId: bigint;
  }): TigerBeetleTransfer {
    return {
      id: params.transferId,
      debitAccountId: 0n,
      creditAccountId: 0n,
      amountMinor: 0n,
      pendingId: params.pendingTransferId,
      flags: {
        pending: false,
        postPendingTransfer: false,
        voidPendingTransfer: true,
      },
    };
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 4. PostgreSQL Append-Only Immutability Trigger & Zero-Sum Constraint (`migrations/002_ledger_immutability_triggers.sql`)

```sql
-- migrations/002_ledger_immutability_triggers.sql
CREATE OR REPLACE FUNCTION forbid_ledger_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Ledger tables (%) are strictly append-only; use a compensating reversal journal instead.', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER trg_immutable_ledger_journals
BEFORE UPDATE OR DELETE ON ledger_journals
FOR EACH ROW EXECUTE FUNCTION forbid_ledger_mutation();

CREATE TRIGGER trg_immutable_ledger_postings
BEFORE UPDATE OR DELETE ON ledger_postings
FOR EACH ROW EXECUTE FUNCTION forbid_ledger_mutation();

ALTER TABLE ledger_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_journals ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_ledger_accounts ON ledger_accounts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);

CREATE POLICY tenant_isolation_ledger_journals ON ledger_journals
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid);
```

<a name="blueprint-5"></a>
## Blueprint 5: 5. Daily Gateway Settlement vs. Internal Ledger Reconciliation Engine (TypeScript)

```typescript
// src/ledger/reconciliation-engine.ts
export interface ExternalSettlementRow {
  readonly referenceId: string;
  readonly settledAmountMinor: bigint;
  readonly currency: string;
}

export interface InternalJournalSummary {
  readonly referenceId: string;
  readonly postedAmountMinor: bigint;
  readonly currency: string;
}

export interface ReconciliationDiscrepancy {
  readonly referenceId: string;
  readonly type: 'MISSING_IN_LEDGER' | 'MISSING_IN_GATEWAY' | 'AMOUNT_MISMATCH';
  readonly gatewayAmountMinor: bigint | null;
  readonly ledgerAmountMinor: bigint | null;
}

export function reconcileSettlementBatch(
  gatewayRows: readonly ExternalSettlementRow[],
  ledgerRows: readonly InternalJournalSummary[]
): ReconciliationDiscrepancy[] {
  const discrepancies: ReconciliationDiscrepancy[] = [];
  const ledgerByRef = new Map<string, InternalJournalSummary>();
  for (const row of ledgerRows) {
    ledgerByRef.set(row.referenceId, row);
  }

  const seenRefs = new Set<string>();
  for (const gw of gatewayRows) {
    seenRefs.add(gw.referenceId);
    const internal = ledgerByRef.get(gw.referenceId);
    if (!internal) {
      discrepancies.push({
        referenceId: gw.referenceId,
        type: 'MISSING_IN_LEDGER',
        gatewayAmountMinor: gw.settledAmountMinor,
        ledgerAmountMinor: null,
      });
    } else if (internal.postedAmountMinor !== gw.settledAmountMinor || internal.currency !== gw.currency) {
      discrepancies.push({
        referenceId: gw.referenceId,
        type: 'AMOUNT_MISMATCH',
        gatewayAmountMinor: gw.settledAmountMinor,
        ledgerAmountMinor: internal.postedAmountMinor,
      });
    }
  }

  for (const internal of ledgerRows) {
    if (!seenRefs.has(internal.referenceId)) {
      discrepancies.push({
        referenceId: internal.referenceId,
        type: 'MISSING_IN_GATEWAY',
        gatewayAmountMinor: null,
        ledgerAmountMinor: internal.postedAmountMinor,
      });
    }
  }

  return discrepancies;
}
```
