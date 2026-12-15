# speculative-multi-draft-synthesizer — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Architectural Topologies

```
┌────────────────────────────────────────────────────────────────────────┐
│               SPECULATIVE MULTI-DRAFT SYNTHESIS PIPELINE               │
├────────────────────────────────────────────────────────────────────────┤
│                           User Prompt / Spec                           │
│                                   │                                    │
│                 ┌─────────────────┼─────────────────┐                  │
│                 ▼                 ▼                 ▼                  │
│           [Drafter Alpha]   [Drafter Beta]   [Drafter Gamma]           │
│           (Grok 4.7 Fast)   (Claude Sonnet)  (Gemini 4 Argon)          │
│            Target: Speed     Target: Types    Target: Guards           │
│                 │                 │                 │                  │
│                 └─────────────────┼─────────────────┘                  │
│                                   ▼                                    │
│                     Parallel Promise.allSettled                        │
│                                   │                                    │
│                                   ▼                                    │
│                      AST Slicing & Metric Scoring                      │
│             (Complexity, Type Soundness, Defensive Branch)             │
│                                   │                                    │
│                                   ▼                                    │
│             FRONTIER ARBITER (Claude Sonnet 5.5 / Gemini 4 Pro)        │
│              AST Node Reconciliation & Hybrid Construction             │
│                                   │                                    │
│                                   ▼                                    │
│                    Ephemeral WASM Test Verification                    │
│                                   │                                    │
│                                   ▼                                    │
│                       Synthesized Gold Artifact                        │
└────────────────────────────────────────────────────────────────────────┘
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 1: High-Concurrency Multi-Model Dispatcher (`engine/multi-draft-dispatcher.ts`)

```typescript
import { generateText } from 'ai';
import { xai } from '@ai-sdk/xai';
import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';

export interface CandidateDraft {
  drafterId: 'alpha' | 'beta' | 'gamma';
  modelName: string;
  focus: string;
  code: string;
  latencyMs: number;
  status: 'fulfilled' | 'rejected';
  failureReason?: string;
}

export interface SpeculativeRequest {
  specification: string;
  targetLanguage: 'typescript' | 'python' | 'rust';
  timeoutMs?: number;
}

export class MultiDraftDispatcher {
  public static async dispatchParallelDrafts(
    request: SpeculativeRequest
  ): Promise<CandidateDraft[]> {
    const timeout = request.timeoutMs ?? 15000;
    const abortController = new AbortController();
    const timer = setTimeout(() => abortController.abort(), timeout);

    const drafterTasks = [
      // Drafter Alpha: Algorithmic & Memory Efficiency (High Fast Tier)
      (async (): Promise<CandidateDraft> => {
        const start = performance.now();
        const systemPrompt = [
          `You are Drafter Alpha, an expert in high-performance ${request.targetLanguage} systems.`,
          'Focus exclusively on optimal Big-O time complexity, zero-allocation data paths, and raw speed.',
          'Output ONLY the executable code block with zero conversational filler.'
        ].join('\n');

        const { text } = await generateText({
          model: xai('grok-4.7-high-fast'),
          system: systemPrompt,
          prompt: request.specification,
          abortSignal: abortController.signal,
        });

        return {
          drafterId: 'alpha',
          modelName: 'grok-4.7-high-fast',
          focus: 'Algorithmic Efficiency',
          code: this.extractCodeBlock(text),
          latencyMs: Math.round(performance.now() - start),
          status: 'fulfilled',
        };
      })(),

      // Drafter Beta: Type Rigor & Static Correctness (High Tier)
      (async (): Promise<CandidateDraft> => {
        const start = performance.now();
        const systemPrompt = [
          `You are Drafter Beta, an expert in ${request.targetLanguage} type systems and invariant safety.`,
          'Focus exclusively on branded types, tagged unions, exhaustive pattern matching, and zero "any" or loose casts.',
          'Output ONLY the executable code block with zero conversational filler.'
        ].join('\n');

        const { text } = await generateText({
          model: anthropic('claude-sonnet-5.5-20261022'),
          system: systemPrompt,
          prompt: request.specification,
          abortSignal: abortController.signal,
        });

        return {
          drafterId: 'beta',
          modelName: 'claude-sonnet-5.5-high',
          focus: 'Type Soundness & Invariants',
          code: this.extractCodeBlock(text),
          latencyMs: Math.round(performance.now() - start),
          status: 'fulfilled',
        };
      })(),

      // Drafter Gamma: Failure Resilience & Operational Boundary (Medium Tier)
      (async (): Promise<CandidateDraft> => {
        const start = performance.now();
        const systemPrompt = [
          `You are Drafter Gamma, an expert in ${request.targetLanguage} resilience engineering.`,
          'Focus exclusively on boundary conditions, explicit domain errors, timeout aborts, and defensive logging.',
          'Output ONLY the executable code block with zero conversational filler.'
        ].join('\n');

        const { text } = await generateText({
          model: openai('gpt-5.6-sol-medium'),
          system: systemPrompt,
          prompt: request.specification,
          abortSignal: abortController.signal,
        });

        return {
          drafterId: 'gamma',
          modelName: 'gpt-5.6-sol-medium',
          focus: 'Defensive Resilience',
          code: this.extractCodeBlock(text),
          latencyMs: Math.round(performance.now() - start),
          status: 'fulfilled',
        };
      })(),
    ];

    try {
      const results = await Promise.allSettled(drafterTasks);
      return results.map((res, index) => {
        if (res.status === 'fulfilled') {
          return res.value;
        }
        const drafters: Array<'alpha' | 'beta' | 'gamma'> = ['alpha', 'beta', 'gamma'];
        return {
          drafterId: drafters[index],
          modelName: 'unknown',
          focus: 'failed',
          code: '',
          latencyMs: timeout,
          status: 'rejected',
          failureReason: res.reason instanceof Error ? res.reason.message : 'Unknown execution failure',
        };
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private static extractCodeBlock(raw: string): string {
    const match = raw.match(/```
