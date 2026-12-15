# agentic-micro-economy-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: HTTP 402 Payment Required Middleware (`server/http402-middleware.ts`)

```typescript
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';

export interface PaymentChallenge {
  invoiceId: string;
  amountCents: number;
  recipientWallet: string;
  expiresAt: string;
  currency: 'USD' | 'IDR';
}

export function createHttp402Challenge(
  amountCents: number,
  recipientWallet: string,
  secretKey: string
): { response: NextResponse; challenge: PaymentChallenge } {
  const invoiceId = `inv_${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + 60000).toISOString(); // 60s TTL

  const challenge: PaymentChallenge = {
    invoiceId,
    amountCents,
    recipientWallet,
    expiresAt,
    currency: 'USD',
  };

  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(`${invoiceId}|${amountCents}|${recipientWallet}|${expiresAt}`)
    .digest('hex');

  const response = new NextResponse(
    JSON.stringify({
      error: 'Payment Required',
      message: 'Autonomous agent micropayment required to access this endpoint.',
      challenge,
    }),
    {
      status: 402,
      headers: {
        'Content-Type': 'application/json',
        'WWW-Authenticate': `AgentMicropay invoice="${invoiceId}", amount="${amountCents}", currency="USD"`,
        'X-Agent-Signature': signature,
      },
    }
  );

  return { response, challenge };
}

export function verifyPaymentAuthorization(
  req: NextRequest,
  secretKey: string
): { authorized: boolean; invoiceId?: string; error?: string } {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('AgentToken ')) {
    return { authorized: false, error: 'Missing AgentToken authorization header.' };
  }

  const token = authHeader.replace('AgentToken ', '').trim();
  const [invoiceId, timestamp, signature] = token.split(':');

  if (!invoiceId || !timestamp || !signature) {
    return { authorized: false, error: 'Malformed payment authorization token.' };
  }

  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(`${invoiceId}|${timestamp}`)
    .digest('hex');

  if (signature !== expectedSignature) {
    return { authorized: false, error: 'Cryptographic payment signature mismatch.' };
  }

  // Check timestamp freshness (30s window)
  const tokenTime = parseInt(timestamp, 10);
  if (Math.abs(Date.now() - tokenTime) > 30000) {
    return { authorized: false, error: 'Micropayment token expired.' };
  }

  return { authorized: true, invoiceId };
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: Atomic Multi-Agent Treasury & Escrow Ledger (`engine/agent-treasury-engine.ts`)

```typescript
import crypto from 'node:crypto';

export interface EscrowHold {
  id: string;
  taskId: string;
  workerAgentId: string;
  amountCents: number;
  status: 'PENDING' | 'RELEASED' | 'REFUNDED';
  expiresAt: number;
  criticAgentId: string;
}

export interface TaskBid {
  workerAgentId: string;
  bidAmountCents: number;
  estimatedDurationMs: number;
  confidenceScore: number;
  signature: string;
}

export class AgentTreasuryEngine {
  private balanceCents: number;
  private readonly maxRootBudgetCents: number;
  private readonly escrows: Map<string, EscrowHold> = new Map();
  private readonly agentSpending: Map<string, number> = new Map();

  constructor(maxRootBudgetUsd: number) {
    this.maxRootBudgetCents = Math.round(maxRootBudgetUsd * 100);
    this.balanceCents = this.maxRootBudgetCents;
  }

  // Evaluate Bids and Lock Funds into Escrow
  public awardTaskAndEscrow(
    taskId: string,
    bids: TaskBid[],
    criticAgentId: string,
    ttlSeconds: number = 60
  ): { awardedBid: TaskBid; escrow: EscrowHold } {
    if (bids.length === 0) {
      throw new Error(`[Treasury] No candidate bids submitted for task ${taskId}.`);
    }

    // Sort by best cost-confidence ratio: lowest (cost / confidence)
    const sortedBids = [...bids].sort((a, b) => {
      const scoreA = a.bidAmountCents / Math.max(a.confidenceScore, 0.1);
      const scoreB = b.bidAmountCents / Math.max(b.confidenceScore, 0.1);
      return scoreA - scoreB;
    });

    const winningBid = sortedBids[0];

    if (this.balanceCents < winningBid.bidAmountCents) {
      throw new Error(
        `[Treasury: FinOps Killswitch] Root budget exhausted! Available: ${this.balanceCents}¢, Bid: ${winningBid.bidAmountCents}¢.`
      );
    }

    // Atomic Balance Deduction
    this.balanceCents -= winningBid.bidAmountCents;

    const escrow: EscrowHold = {
      id: `escrow_${crypto.randomUUID()}`,
      taskId,
      workerAgentId: winningBid.workerAgentId,
      amountCents: winningBid.bidAmountCents,
      status: 'PENDING',
      expiresAt: Date.now() + ttlSeconds * 1000,
      criticAgentId,
    };

    this.escrows.set(escrow.id, escrow);
    return { awardedBid: winningBid, escrow };
  }

  // Milestone Gated Settlement
  public settleEscrow(
    escrowId: string,
    criticApproval: boolean,
    criticScore: number
  ): { status: 'RELEASED' | 'REFUNDED'; amountCents: number } {
    const escrow = this.escrows.get(escrowId);
    if (!escrow) {
      throw new Error(`[Treasury] Escrow contract ${escrowId} not found.`);
    }

    if (escrow.status !== 'PENDING') {
      throw new Error(`[Treasury] Escrow ${escrowId} already concluded with status ${escrow.status}.`);
    }

    const isExpired = Date.now() > escrow.expiresAt;

    if (criticApproval && criticScore >= 0.85 && !isExpired) {
      escrow.status = 'RELEASED';
      const currentSpent = this.agentSpending.get(escrow.workerAgentId) || 0;
      this.agentSpending.set(escrow.workerAgentId, currentSpent + escrow.amountCents);
      return { status: 'RELEASED', amountCents: escrow.amountCents };
    }

    // Refund back to root treasury
    escrow.status = 'REFUNDED';
    this.balanceCents += escrow.amountCents;
    return { status: 'REFUNDED', amountCents: escrow.amountCents };
  }

  public getTelemetry() {
    return {
      availableBalanceUsd: (this.balanceCents / 100).toFixed(2),
      totalBudgetUsd: (this.maxRootBudgetCents / 100).toFixed(2),
      burnRatePercent: (((this.maxRootBudgetCents - this.balanceCents) / this.maxRootBudgetCents) * 100).toFixed(1),
      activeEscrowCount: Array.from(this.escrows.values()).filter((e) => e.status === 'PENDING').length,
    };
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3: Real-Time Agent Budget Telemetry Dashboard (`components/economy/agent-budget-dashboard.tsx`)

```tsx
'use client';

import React from 'react';

interface BudgetTelemetryProps {
  telemetry: {
    availableBalanceUsd: string;
    totalBudgetUsd: string;
    burnRatePercent: string;
    activeEscrowCount: number;
  };
  agentSpendBreakdown: Array<{
    agentId: string;
    role: string;
    spentUsd: string;
    activeTasks: number;
  }>;
}

export function AgentBudgetDashboard({ telemetry, agentSpendBreakdown }: BudgetTelemetryProps) {
  const burnPercentNumber = parseFloat(telemetry.burnRatePercent);

  return (
    <div className="w-full my-4 border border-neutral-200/80 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Swarm Treasury & FinOps
          </span>
          <h3 className="text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            Autonomous Micro-Economy
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
            {telemetry.activeEscrowCount} Active Escrows
          </span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-neutral-100 dark:border-neutral-800">
        <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200/60 dark:border-neutral-800">
          <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-1">Available Liquidity</span>
          <div className="text-xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-50 tabular-nums">
            ${telemetry.availableBalanceUsd}
          </div>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 block">
            Limit: ${telemetry.totalBudgetUsd}
          </span>
        </div>

        <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200/60 dark:border-neutral-800">
          <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-1">Budget Burn Rate</span>
          <div className="text-xl font-bold font-mono tracking-tight text-neutral-900 dark:text-neutral-50 tabular-nums">
            {telemetry.burnRatePercent}%
          </div>
          <div className="w-full bg-neutral-200 dark:bg-neutral-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                burnPercentNumber > 80 ? 'bg-rose-500' : burnPercentNumber > 50 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(burnPercentNumber, 100)}%` }}
            />
          </div>
        </div>

        <div className="p-3 bg-neutral-50 dark:bg-neutral-800/40 rounded-lg border border-neutral-200/60 dark:border-neutral-800">
          <span className="text-xs text-neutral-500 dark:text-neutral-400 block mb-1">Safety Killswitch</span>
          <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Active & Armed
          </div>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 block">
            Auto-halts on 100% budget breach
          </span>
        </div>
      </div>

      {/* Itemized Agent Spend */}
      <div className="p-4">
        <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
          Subagent Cost Allocation:
        </span>
        <div className="space-y-2">
          {agentSpendBreakdown.map((agent) => (
            <div
              key={agent.agentId}
              className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-neutral-800/20 text-xs"
            >
              <div>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">{agent.agentId}</span>
                <span className="text-neutral-400 dark:text-neutral-500 ml-2">({agent.role})</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-neutral-500 dark:text-neutral-400">{agent.activeTasks} in flight</span>
                <span className="font-mono font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
                  ${agent.spentUsd}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Core Architectural Topologies (The 4 Pillars)

```
┌────────────────────────────────────────────────────────────────────────┐
│                   AGENTIC MICRO-ECONOMY PIPELINE                       │
├────────────────────────────────────────────────────────────────────────┤
│ 1. SWARM TREASURY (Root Envelope: $10.00 Max Cap)                      │
│    Director decomposes user request into priced subtasks               │
│                                  │                                     │
│                                  ▼                                     │
│ 2. REVERSE-AUCTION BIDDING PROTOCOL                                    │
│    Worker A (Flash / $0.02) vs Worker B (Pro / $0.15)                  │
│    Director awards task to optimal Cost-Quality bid                    │
│                                  │                                     │
│                                  ▼                                     │
│ 3. HTTP 402 PAYMENT REQUIRED INTERACTION                               │
│    Worker requests paid API ──► Gateway returns 402 with Invoice       │
│    Worker pays via Escrow Envelope Token ──► Gateway yields data       │
│                                  │                                     │
│                                  ▼                                     │
│ 4. CRITIC MILESTONE ESCROW RELEASE                                     │
│    Quality Gate Passes (Score >= 0.85) ──► Funds Released to Worker    │
│    Quality Gate Fails                  ──► Full Refund to Root Treasury│
└────────────────────────────────────────────────────────────────────────┘
```
