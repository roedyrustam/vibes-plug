# speculative-multi-draft-synthesizer — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Core Architectural Topologies

> **Code Blueprint #1** (`text`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 1. Heterogeneous Prompt Specialization
Never run identical prompts across drafters. Assign explicit structural roles:
- **Drafter Alpha (Algorithmic Minimizer — `Grok 4.7 High Fast` / `Composer 2.5 Fast`)**: Instructed to optimize asymptotic Big-O runtime, memory allocation profiles, and minimize allocations.
- **Drafter Beta (Type & Invariant Maximizer — `Claude Sonnet 5.5 High` / `Claude Opus 5.5 Medium`)**: Instructed to construct zero-`any` branded types, tagged unions, immutable schema contracts, and strict compiler boundaries.
- **Drafter Gamma (Error & Telemetry Sentinel — `Gemini 4 Argon Medium` / `GPT-5.6 Sol Medium`)**: Instructed to build defensive retry budgets, explicit custom domain error hierarchies, rate limiting, and structured telemetry markers.
- **Drafter Delta (Generative UI Explorer — `Muse Wonder High`)**: Instructed to construct fluid responsive layouts, micro-animations, and aesthetic design systems.

#### 2. AST Decomposition & Slicing Protocol
The Arbiter decomposes each candidate draft into four distinct AST slices:
1. **Slice T (Type Schema)**: Exported interfaces, branded types, parameter contracts, and Zod schemas.
2. **Slice A (Algorithmic Core)**: The core loop, transform pipeline, or mathematical routine.
3. **Slice E (Defensive Boundary)**: Guard clauses, parameter validation, error mapping, and recovery paths.
4. **Slice L (Resource Lifecycle)**: Cleanup routines, abort signal propagation, and memory leak prevention.

#### 3. Quantitative Selection Rubric
Candidates are scored across four quantitative vectors prior to fusion:
$$S_{\text{total}} = 0.30 \cdot S_{\text{types}} + 0.30 \cdot S_{\text{algo}} + 0.25 \cdot S_{\text{resilience}} + 0.15 \cdot S_{\text{anti-slop}}$$

- $S_{\text{types}}$: Ratio of strictly typed symbols vs `any` or loose type assertions.
- $S_{\text{algo}}$: Asymptotic complexity score and absence of redundant iterations.
- $S_{\text{resilience}}$: Coverage of non-happy paths, explicit custom errors, and signal abort handling.
- $S_{\text{anti-slop}}$: Absence of placeholder comments, speculative factory abstractions, and unused imports.

---


### Production Implementation Blueprints

#### Blueprint 1: High-Concurrency Multi-Model Dispatcher (`engine/multi-draft-dispatcher.ts`)
> **Code Blueprint #2** (`typescript`, 133 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).(?:[a-zA-Z0-9_-]+)?\s*([\s\S]*?)```/);
    return match ? match[1].trim() : raw.trim();
  }
}
```

---

#### Blueprint 2: AST Arbiter & Node Reconciliation Engine (`engine/ast-arbiter.ts`)
```typescript
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { CandidateDraft } from './multi-draft-dispatcher';

export const SynthesisSchema = z.object({
  selectedTypeFoundationDrafter: z.enum(['alpha', 'beta', 'gamma']),
  selectedAlgorithmCoreDrafter: z.enum(['alpha', 'beta', 'gamma']),
  selectedDefensiveStrategyDrafter: z.enum(['alpha', 'beta', 'gamma']),
  typeSoundnessScore: z.number().min(0).max(100),
  algorithmicEfficiencyScore: z.number().min(0).max(100),
  resilienceScore: z.number().min(0).max(100),
  synthesisRationale: z.string(),
  synthesizedCode: z.string(),
});

export type SynthesisReport = z.infer<typeof SynthesisSchema>;

export class AstArbiter {
  public static async reconcileDrafts(
    spec: string,
    drafts: CandidateDraft[]
  ): Promise<SynthesisReport> {
    const validDrafts = drafts.filter((d) => d.status === 'fulfilled' && d.code.length > 0);

    if (validDrafts.length === 0) {
      throw new Error('[AstArbiter] All candidate drafts failed execution.');
    }

    const arbiterInstructions = [
      'You are the Master Frontier Arbiter in an autonomous AI engineering swarm.',
      'You have received concurrent, speculative code drafts from diverse models for a single specification.',
      'Your objective is NOT to pick a single winner, but to perform AST-node-level reconciliation:',
      '1. Extract the cleanest branded types, schemas, and interfaces from the strongest candidate.',
      '2. Extract the fastest asymptotic algorithm and optimal data structures from the strongest candidate.',
      '3. Extract the most exhaustive defensive guard clauses, custom error classes, and cancellation hooks.',
      '4. Fuse these into a unified, 100% complete production implementation.',
      '5. Strictly adhere to Anti-Slop Pillar 2: zero placeholder comments, zero stubs, zero truncated code.',
    ].join('\n');

    const formattedDrafts = validDrafts
      .map(
        (draft) =>
          `### DRAFT: ${draft.drafterId.toUpperCase()} (Model: ${draft.modelName} | Focus: ${draft.focus} | Latency: ${draft.latencyMs}ms)\n` +
          '```typescript\n' +
          draft.code +
          '\n```'
      )
      .join('\n\n---\n\n');

    let result;
    try {
      result = await generateObject({
        model: google('gemini-4-pro'),
        schema: SynthesisSchema,
        system: arbiterInstructions,
        prompt: [
          '### SPECIFICATION:',
          spec,
          '',
          '### CANDIDATE DRAFTS:',
          formattedDrafts,
        ].join('\n'),
      });
    } catch (error) {
      // Automatic availability fallback: Gemini 4 Pro -> Gemini 3.8 Flash
      console.warn('[AstArbiter] Gemini 4 Pro unavailable, falling back to Gemini 3.8 Flash...');
      result = await generateObject({
        model: google('gemini-3.8-flash'),
        schema: SynthesisSchema,
        system: arbiterInstructions,
        prompt: [
          '### SPECIFICATION:',
          spec,
          '',
          '### CANDIDATE DRAFTS:',
          formattedDrafts,
        ].join('\n'),
      });
    }

    return result.object;
  }
}
```

---

#### Blueprint 3: End-to-End Speculative Synthesis Pipeline (`engine/speculative-pipeline.ts`)
```typescript
import { MultiDraftDispatcher } from './multi-draft-dispatcher';
import { AstArbiter, SynthesisReport } from './ast-arbiter';

export interface PipelineOutput {
  spec: string;
  synthesizedCode: string;
  report: SynthesisReport;
  benchmarkStats: {
    totalDraftsDispatched: number;
    successfulDrafts: number;
    wallClockLatencyMs: number;
  };
}

export class SpeculativeSynthesisPipeline {
  public static async execute(spec: string): Promise<PipelineOutput> {
    const pipelineStart = performance.now();

    // 1. Concurrent Multi-Model Fan-Out
    const drafts = await MultiDraftDispatcher.dispatchParallelDrafts({
      specification: spec,
      targetLanguage: 'typescript',
      timeoutMs: 20000,
    });

    // 2. Frontier Arbiter AST Reconciliation
    const report = await AstArbiter.reconcileDrafts(spec, drafts);

    const totalDuration = Math.round(performance.now() - pipelineStart);

    return {
      spec,
      synthesizedCode: report.synthesizedCode,
      report,
      benchmarkStats: {
        totalDraftsDispatched: drafts.length,
        successfulDrafts: drafts.filter((d) => d.status === 'fulfilled').length,
        wallClockLatencyMs: totalDuration,
      },
    };
  }
}
```

---

