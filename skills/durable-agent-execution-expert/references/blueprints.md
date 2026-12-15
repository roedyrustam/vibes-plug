# durable-agent-execution-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
// src/workflows/durable-research-agent.ts
export interface ResearchJobParams {
  jobId: string;
  tenantId: string;
  topic: string;
  requireHumanSignoff: boolean;
}

export interface WorkflowStep {
  do<T>(name: string, config: { retries?: { limit: number; delay: string; backoff: 'exponential' } }, fn: () => Promise<T>): Promise<T>;
  sleep(name: string, duration: string): Promise<void>;
  waitForEvent<T>(name: string, options: { type: string; timeout: string }): Promise<{ payload: T }>;
}

export async function runDurableAgentWorkflow(
  params: ResearchJobParams,
  step: WorkflowStep
) {
  // Step 1: Journaled LLM planning call (never re-runs on downstream retry)
  const plan = await step.do(
    'generate-research-plan',
    { retries: { limit: 3, delay: '2 seconds', backoff: 'exponential' } },
    async () => {
      return {
        queries: [`${params.topic} architecture 2026`, `${params.topic} security invariants`],
        estimatedTokens: 4096,
      };
    }
  );

  // Step 2: Journaled parallel evidence gathering
  const synthesis = await step.do(
    'synthesize-findings',
    { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
    async () => {
      return {
        summary: `Verified findings for ${params.topic}`,
        sourcesCount: plan.queries.length,
      };
    }
  );

  // Step 3: Zero-compute durable pause for Human-in-the-Loop approval (up to 72 hours)
  if (params.requireHumanSignoff) {
    const approval = await step.waitForEvent<{ approved: boolean; reviewerId: string }>(
      'await-human-approval',
      { type: 'human.approval.submitted', timeout: '72 hours' }
    );

    if (!approval.payload.approved) {
      return { status: 'REJECTED_BY_REVIEWER' as const, reviewerId: approval.payload.reviewerId };
    }
  }

  // Step 4: Commit final output
  return await step.do('publish-artifact', {}, async () => {
    return {
      status: 'COMPLETED' as const,
      jobId: params.jobId,
      synthesis,
    };
  });
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 3. Temporal.io AI Agent Saga Workflow with Signal Handlers (TypeScript)

```typescript
// src/workflows/temporal-agent-saga.ts
export interface AgentSagaInput {
  workflowId: string;
  tenantId: string;
  maxIterations: number;
  initialPrompt: string;
}

export interface AgentSignalPayload {
  action: 'PAUSE' | 'RESUME' | 'INJECT_CORRECTION' | 'ABORT';
  message?: string;
}

export class TemporalAgentWorkflowSaga {
  private isPaused = false;
  private isAborted = false;
  private pendingCorrection: string | null = null;
  private currentIteration = 0;

  public handleSignal(payload: AgentSignalPayload): void {
    if (payload.action === 'PAUSE') {
      this.isPaused = true;
    } else if (payload.action === 'RESUME') {
      this.isPaused = false;
    } else if (payload.action === 'ABORT') {
      this.isAborted = true;
    } else if (payload.action === 'INJECT_CORRECTION' && payload.message) {
      this.pendingCorrection = payload.message;
    }
  }

  public async execute(
    input: AgentSagaInput,
    activities: {
      invokeLlmStep: (prompt: string, iteration: number) => Promise<{ nextAction: string; isComplete: boolean }>;
      executeToolCall: (action: string) => Promise<{ result: string }>;
      publishResult: (workflowId: string, output: string) => Promise<void>;
    }
  ): Promise<{ status: 'COMPLETED' | 'ABORTED'; iterations: number }> {
    let currentContext = input.initialPrompt;

    while (this.currentIteration < input.maxIterations) {
      if (this.isAborted) {
        return { status: 'ABORTED', iterations: this.currentIteration };
      }

      if (this.isPaused) {
        // Yield execution without burning CPU or memory
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }

      if (this.pendingCorrection) {
        currentContext += `\n[Operator Correction]: ${this.pendingCorrection}`;
        this.pendingCorrection = null;
      }

      this.currentIteration += 1;
      const stepResult = await activities.invokeLlmStep(currentContext, this.currentIteration);

      if (stepResult.isComplete) {
        await activities.publishResult(input.workflowId, stepResult.nextAction);
        return { status: 'COMPLETED', iterations: this.currentIteration };
      }

      const toolResult = await activities.executeToolCall(stepResult.nextAction);
      currentContext += `\n[Tool Output]: ${toolResult.result}`;
    }

    await activities.publishResult(input.workflowId, currentContext);
    return { status: 'COMPLETED', iterations: this.currentIteration };
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Restate.dev Durable Virtual Object Agent with Awakeable HITL Gate (TypeScript)

```typescript
// src/workflows/restate-agent-object.ts
export interface RestateObjectContext {
  key: string;
  get<T>(stateKey: string): Promise<T | null>;
  set<T>(stateKey: string, value: T): void;
  run<T>(name: string, fn: () => Promise<T>): Promise<T>;
  awakeable<T>(): { id: string; promise: Promise<T> };
  resolveAwakeable<T>(id: string, payload: T): void;
}

export interface PayoutProposal {
  proposalId: string;
  amountMinor: number;
  currency: 'IDR' | 'USD';
  recipientAccount: string;
}

export async function executeDurablePayoutAgent(
  ctx: RestateObjectContext,
  proposal: PayoutProposal
): Promise<{ status: 'EXECUTED' | 'DENIED'; awakeableId: string; txRef?: string }> {
  const riskScore = await ctx.run('score-fraud-risk', async () => {
    return proposal.amountMinor > 10_000_000 ? 85 : 10;
  });

  const gate = ctx.awakeable<{ approved: boolean; approverId: string }>();
  ctx.set('pending_awakeable_id', gate.id);

  if (riskScore >= 50) {
    const decision = await gate.promise;
    if (!decision.approved) {
      return { status: 'DENIED', awakeableId: gate.id };
    }
  }

  const txRef = await ctx.run('execute-ledger-transfer', async () => {
    return `tx_${ctx.key}_${proposal.proposalId}`;
  });

  return { status: 'EXECUTED', awakeableId: gate.id, txRef };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 5. Durable Token Budget & Cost Circuit Breaker (TypeScript)

```typescript
// src/workflows/durable-budget-breaker.ts
export interface WorkflowCostLedger {
  readonly workflowId: string;
  readonly maxBudgetMicrosUsd: number;
  readonly spentMicrosUsd: number;
  readonly stepCount: number;
  readonly maxSteps: number;
}

export function recordDurableStepCost(
  ledger: WorkflowCostLedger,
  stepCostMicrosUsd: number
): WorkflowCostLedger {
  const nextSpent = ledger.spentMicrosUsd + stepCostMicrosUsd;
  const nextStep = ledger.stepCount + 1;

  if (nextStep > ledger.maxSteps) {
    throw new Error(`[BudgetBreaker] Workflow ${ledger.workflowId} exceeded maxSteps (${ledger.maxSteps})`);
  }
  if (nextSpent > ledger.maxBudgetMicrosUsd) {
    throw new Error(
      `[BudgetBreaker] Workflow ${ledger.workflowId} exceeded budget: ${nextSpent} > ${ledger.maxBudgetMicrosUsd} micros USD`
    );
  }

  return {
    ...ledger,
    spentMicrosUsd: nextSpent,
    stepCount: nextStep,
  };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Idempotent Step Checkpoint Executor (TypeScript)

```typescript
export interface StepJournalStore {
  getStepOutput<T>(workflowId: string, stepKey: string): Promise<T | undefined>;
  saveStepOutput<T>(workflowId: string, stepKey: string, output: T): Promise<void>;
}

export async function runDurableStep<T>(
  store: StepJournalStore,
  workflowId: string,
  stepKey: string,
  operation: () => Promise<T>
): Promise<T> {
  const cached = await store.getStepOutput<T>(workflowId, stepKey);
  if (cached !== undefined) {
    return cached;
  }
  const freshOutput = await operation();
  await store.saveStepOutput(workflowId, stepKey, freshOutput);
  return freshOutput;
}
```
