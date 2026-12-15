# agentic-m2m-settlement — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: DOKU SNAP BI Asymmetric & Symmetric Signer (`engine/doku-snap-bi-signer.ts`)

```typescript
import crypto from 'node:crypto';

export class DokuSnapBiSigner {
  // 1. Generate Asymmetric B2B Token Signature (RSA-SHA256)
  public static generateB2bSignature(params: {
    clientId: string;
    timestamp: string; // ISO 8601 (e.g. 2026-10-22T08:30:00+07:00)
    privateKeyPem: string;
  }): string {
    const stringToSign = `${params.clientId}|${params.timestamp}`;
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(stringToSign);
    sign.end();
    return sign.sign(params.privateKeyPem, 'base64');
  }

  // 2. Generate Symmetric Service Request Signature (HMAC-SHA512)
  public static generateServiceSignature(params: {
    httpMethod: 'POST' | 'GET' | 'PUT';
    endpointUrl: string; // e.g. /v1.0/qr/qr-mpm-generate
    accessToken: string;
    requestBody: Record<string, unknown>;
    timestamp: string;
    clientSecret: string;
  }): string {
    // Minify and hash request body with SHA-256
    const minifiedBody = JSON.stringify(params.requestBody);
    const bodyHash = crypto
      .createHash('sha256')
      .update(minifiedBody)
      .digest('hex')
      .toLowerCase();

    // Format SNAP BI String-To-Sign
    const stringToSign = [
      params.httpMethod.toUpperCase(),
      params.endpointUrl,
      params.accessToken,
      bodyHash,
      params.timestamp,
    ].join(':');

    // Compute HMAC-SHA512
    return crypto
      .createHmac('sha512', params.clientSecret)
      .update(stringToSign)
      .digest('base64');
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: Dual-Rail M2M Settlement & Escrow Vault (`engine/m2m-settlement-vault.ts`)

```typescript
import crypto from 'node:crypto';

export interface AgentInvoice {
  invoiceId: string;
  sourceAgentId: string;
  workerAgentId: string;
  taskId: string;
  amountMinor: bigint;
  currency: 'IDR' | 'USD';
  rail: 'DOKU_SNAP_BI' | 'BASE_USDC';
  timestamp: string;
  workerSignature: string;
}

export interface SettlementVaultHold {
  escrowId: string;
  invoice: AgentInvoice;
  maxBudgetCents: bigint;
  status: 'PENDING' | 'RELEASED' | 'REFUNDED';
  criticAgentId: string;
}

export class M2mSettlementVault {
  private readonly escrows: Map<string, SettlementVaultHold> = new Map();

  constructor(private readonly vaultSecret: string) {}

  public createSignedInvoice(params: {
    sourceAgentId: string;
    workerAgentId: string;
    taskId: string;
    amountMinor: bigint;
    currency: 'IDR' | 'USD';
    rail: 'DOKU_SNAP_BI' | 'BASE_USDC';
  }): AgentInvoice {
    const invoiceId = `inv_${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();
    const payload = `${invoiceId}|${params.sourceAgentId}|${params.workerAgentId}|${params.taskId}|${params.amountMinor.toString()}|${timestamp}`;

    const workerSignature = crypto
      .createHmac('sha512', this.vaultSecret)
      .update(payload)
      .digest('hex');

    return {
      ...params,
      invoiceId,
      timestamp,
      workerSignature,
    };
  }

  public openEscrowHold(
    invoice: AgentInvoice,
    maxBudgetCents: bigint,
    criticAgentId: string
  ): SettlementVaultHold {
    // 1. Verify invoice cryptographic authenticity
    const payload = `${invoice.invoiceId}|${invoice.sourceAgentId}|${invoice.workerAgentId}|${invoice.taskId}|${invoice.amountMinor.toString()}|${invoice.timestamp}`;
    const expectedSig = crypto
      .createHmac('sha512', this.vaultSecret)
      .update(payload)
      .digest('hex');

    if (invoice.workerSignature !== expectedSig) {
      throw new Error('[SettlementVault] Cryptographic invoice signature tampering detected.');
    }

    // 2. Enforce hard budget ceiling
    if (invoice.amountMinor > maxBudgetCents) {
      throw new Error(
        `[FinOps Gate] Invoice amount (${invoice.amountMinor}) exceeds allocated ceiling (${maxBudgetCents}).`
      );
    }

    const hold: SettlementVaultHold = {
      escrowId: `escrow_${crypto.randomUUID()}`,
      invoice,
      maxBudgetCents,
      status: 'PENDING',
      criticAgentId,
    };

    this.escrows.set(hold.escrowId, hold);
    return hold;
  }

  public releaseSettlement(
    escrowId: string,
    criticQualityScore: number
  ): { status: 'RELEASED' | 'REFUNDED'; settlementReference: string } {
    const hold = this.escrows.get(escrowId);
    if (!hold) {
      throw new Error(`[SettlementVault] Escrow hold ${escrowId} not found.`);
    }

    if (hold.status !== 'PENDING') {
      throw new Error(`[SettlementVault] Escrow ${escrowId} already finalized as ${hold.status}.`);
    }

    if (criticQualityScore >= 0.85) {
      hold.status = 'RELEASED';
      const settlementReference = `tx_${crypto.randomUUID().replace(/-/g, '')}`;
      return { status: 'RELEASED', settlementReference };
    }

    // Refund due to quality failure
    hold.status = 'REFUNDED';
    return { status: 'REFUNDED', settlementReference: `refund_${crypto.randomUUID().replace(/-/g, '')}` };
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 4: Autonomous HTTP 402 & x402 Protocol Client (`engine/http-402-x402-client.ts`)

```typescript
import crypto from 'node:crypto';

export interface X402PaymentChallenge {
  scheme: 'x402-v1';
  network: 'base' | 'arbitrum' | 'polygon';
  tokenAddress: string;
  recipientAddress: string;
  amountMinor: string;
  challengeNonce: string;
  expiresAt: number;
}

export interface X402SessionKeyConfig {
  agentAddress: string;
  sessionPrivateKeyPem: string;
  maxVelocityMinorPerTx: bigint;
  dailyCapMinor: bigint;
}

export class Http402AgentClient {
  public static async executeWithPayment(
    targetUrl: string,
    payload: Record<string, unknown>,
    sessionKey: X402SessionKeyConfig
  ): Promise<{ status: number; data: unknown }> {
    // 1. Initial Request probe
    const initialRes = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Agent-Protocol': 'x402/2026',
        'X-Agent-Id': sessionKey.agentAddress
      },
      body: JSON.stringify(payload)
    });

    if (initialRes.status !== 402) {
      return { status: initialRes.status, data: await initialRes.json() };
    }

    // 2. Parse RFC-compliant 402 Payment Challenge
    const paymentHeader = initialRes.headers.get('X-Payment-Required');
    if (!paymentHeader) {
      throw new Error('[Http402Client] Missing X-Payment-Required challenge header on 402 response');
    }

    const challenge = JSON.parse(Buffer.from(paymentHeader, 'base64').toString('utf8')) as X402PaymentChallenge;
    const paymentAmount = BigInt(challenge.amountMinor);

    // 3. Enforce Strict Velocity Cap
    if (paymentAmount > sessionKey.maxVelocityMinorPerTx) {
      throw new Error(`[Http402Client] Payment amount ${paymentAmount} exceeds velocity limit ${sessionKey.maxVelocityMinorPerTx}`);
    }

    // 4. Sign Autonomous Payment Proof with Session Key
    const proofPayload = `${sessionKey.agentAddress}:${challenge.recipientAddress}:${challenge.amountMinor}:${challenge.challengeNonce}:${challenge.expiresAt}`;
    const signer = crypto.createSign('SHA256');
    signer.update(proofPayload);
    signer.end();
    const proofSignature = signer.sign(sessionKey.sessionPrivateKeyPem, 'base64');

    // 5. Retrigger Request with Validated Payment Authorization
    const settledRes = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Agent-Protocol': 'x402/2026',
        'X-Agent-Id': sessionKey.agentAddress,
        'Authorization': `x402 ${Buffer.from(JSON.stringify({ challengeNonce: challenge.challengeNonce, signature: proofSignature, amountMinor: challenge.amountMinor })).toString('base64')}`
      },
      body: JSON.stringify(payload)
    });

    return { status: settledRes.status, data: await settledRes.json() };
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 3: PostgreSQL M2M Ledger & Idempotency DDL (`database/m2m-ledger-schema.sql`)

```sql
-- Production PostgreSQL DDL for Agentic M2M Settlements
CREATE TABLE agent_wallets (
  agent_id VARCHAR(64) PRIMARY KEY,
  wallet_address VARCHAR(128) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'USD',
  balance_minor BIGINT NOT NULL DEFAULT 0 CHECK (balance_minor >= 0),
  hourly_velocity_cap_minor BIGINT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE m2m_settlement_escrows (
  escrow_id VARCHAR(64) PRIMARY KEY,
  task_id VARCHAR(64) NOT NULL,
  source_agent_id VARCHAR(64) NOT NULL REFERENCES agent_wallets(agent_id),
  worker_agent_id VARCHAR(64) NOT NULL REFERENCES agent_wallets(agent_id),
  critic_agent_id VARCHAR(64) NOT NULL,
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  rail VARCHAR(32) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RELEASED', 'REFUNDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalized_at TIMESTAMPTZ
);

CREATE TABLE m2m_idempotency_records (
  external_id VARCHAR(128) PRIMARY KEY,
  escrow_id VARCHAR(64) NOT NULL REFERENCES m2m_settlement_escrows(escrow_id),
  settlement_ref VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Atomic Escrow Release Function
CREATE OR REPLACE FUNCTION finalize_m2m_escrow(
  p_escrow_id VARCHAR(64),
  p_action VARCHAR(24),
  p_external_id VARCHAR(128),
  p_settlement_ref VARCHAR(128)
) RETURNS BOOLEAN AS $$
DECLARE
  v_escrow m2m_settlement_escrows%ROWTYPE;
BEGIN
  -- Lock row for update to guarantee single-execution
  SELECT * INTO v_escrow
  FROM m2m_settlement_escrows
  WHERE escrow_id = p_escrow_id
  FOR UPDATE;

  IF NOT FOUND OR v_escrow.status <> 'PENDING' THEN
    RETURN FALSE;
  END IF;

  IF p_action = 'RELEASE' THEN
    UPDATE agent_wallets
    SET balance_minor = balance_minor + v_escrow.amount_minor,
        updated_at = now()
    WHERE agent_id = v_escrow.worker_agent_id;

    UPDATE m2m_settlement_escrows
    SET status = 'RELEASED', finalized_at = now()
    WHERE escrow_id = p_escrow_id;
  ELSE
    UPDATE agent_wallets
    SET balance_minor = balance_minor + v_escrow.amount_minor,
        updated_at = now()
    WHERE agent_id = v_escrow.source_agent_id;

    UPDATE m2m_settlement_escrows
    SET status = 'REFUNDED', finalized_at = now()
    WHERE escrow_id = p_escrow_id;
  END IF;

  INSERT INTO m2m_idempotency_records (external_id, escrow_id, settlement_ref)
  VALUES (p_external_id, p_escrow_id, p_settlement_ref);

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

<a name="blueprint-5"></a>
## Blueprint 5: Core Architectural Topologies

```
┌────────────────────────────────────────────────────────────────────────┐
│                   DUAL-RAIL M2M SETTLEMENT TOPOLOGY                   │
├────────────────────────────────────────────────────────────────────────┤
│                      [ Swarm Director Treasury ]                       │
│                                   │                                    │
│                 ┌─────────────────┴─────────────────┐                  │
│                 ▼                                   ▼                  │
│       [ Fiat Settlement Rail ]            [ Stablecoin Micro Rail ]    │
│       (DOKU SNAP BI QRIS / VA)            (USDC via Base ERC-4337)     │
│       • Asymmetric RSA-SHA256 Auth        • Scoped Session Keys        │
│       • HMAC-SHA512 Request Signature     • Paymaster Gas Sponsorship  │
│                 │                                   │                  │
│                 └─────────────────┬─────────────────┘                  │
│                                   ▼                                    │
│                    [ Escrow & Verification Vault ]                     │
│               Critic Agent Validates Output (Score >= 0.85)            │
│                 ┌─────────────────┴─────────────────┐                  │
│                 ▼                                   ▼                  │
│      [Critic Approves Quality]           [Critic Rejects Quality]      │
│      Release Escrow to Worker            Atomic Refund to Treasury     │
│      Emit Idempotent Settlement Tx       Zero Double-Spend Guaranteed  │
└────────────────────────────────────────────────────────────────────────┘
```
