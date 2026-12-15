# llm-observability-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. Core Metrics to Track

```typescript
export interface LLMCallMetrics {
  traceId: string;
  spanId: string;
  timestamp: string;

  // Model & Provider
  model: string;
  provider: 'openai' | 'anthropic' | 'google' | 'custom';

  // Token Economics
  promptTokens: number;
  completionTokens: number;
  cachedTokens: number;
  totalCost: number;
  cacheHitRate: number;

  // Latency
  timeToFirstToken: number;
  totalLatency: number;
  tokensPerSecond: number;

  // Quality Signals
  userFeedback?: 'positive' | 'negative' | null;
  hallucinationDetected?: boolean;
  toolCallSuccess?: boolean;
  retryCount: number;

  // Context
  feature: string;
  userId?: string;
  tenantId?: string;
  sessionId: string;
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 3. Langfuse Integration (TypeScript)

```typescript
import { Langfuse } from 'langfuse';

const langfuse = new Langfuse({
  publicKey: process.env.LANGFUSE_PUBLIC_KEY!,
  secretKey: process.env.LANGFUSE_SECRET_KEY!,
  baseUrl: process.env.LANGFUSE_BASE_URL,
});

export function traceLLMCall<T>(
  featureName: string,
  userId: string,
  fn: (trace: ReturnType<typeof langfuse.trace>) => Promise<T>
): Promise<T> {
  const trace = langfuse.trace({
    name: featureName,
    userId,
    metadata: { environment: process.env.NODE_ENV },
  });

  return fn(trace).finally(() => langfuse.flush());
}

// Usage in API route with graceful availability fallback:
export async function handleChatRequest(req: Request) {
  const { message, userId } = await req.json();

  return traceLLMCall('chat-assistant', userId, async (trace) => {
    let activeModel = 'gemini-4-pro';
    let response: { text: string; usage: { promptTokens: number; completionTokens: number; totalTokens: number } };

    try {
      response = await callLLM(message, activeModel);
    } catch (err) {
      // Invariant: Gracefully fall back to Gemini 3.8 Flash if Gemini 4 Pro is unprovisioned/unavailable
      console.warn('[LLMObservability] Gemini 4 Pro unavailable. Falling back to Gemini 3.8 Flash:', err);
      activeModel = 'gemini-3.8-flash';
      trace.update({ metadata: { fallbackTriggered: true, originalModel: 'gemini-4-pro', fallbackModel: activeModel } });
      response = await callLLM(message, activeModel);
    }

    const generation = trace.generation({
      name: 'chat-completion',
      model: activeModel,
      input: message,
    });

    generation.end({
      output: response.text,
      usage: {
        promptTokens: response.usage.promptTokens,
        completionTokens: response.usage.completionTokens,
        totalTokens: response.usage.totalTokens,
      },
    });

    return new Response(JSON.stringify({ text: response.text }));
  });
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. Cost Anomaly Detection

```typescript
export interface CostAlert {
  type: 'daily_budget_exceeded' | 'cost_per_call_spike' | 'cache_hit_drop';
  severity: 'warning' | 'critical';
  currentValue: number;
  threshold: number;
  message: string;
}

export function detectCostAnomalies(
  metrics: LLMCallMetrics[],
  dailyBudget: number,
  expectedCacheHitRate: number
): CostAlert[] {
  if (metrics.length === 0) {
    return [];
  }

  const alerts: CostAlert[] = [];

  const dailyCost = metrics.reduce((sum, m) => sum + m.totalCost, 0);
  if (dailyCost > dailyBudget) {
    alerts.push({
      type: 'daily_budget_exceeded',
      severity: 'critical',
      currentValue: dailyCost,
      threshold: dailyBudget,
      message: `Daily AI cost $${dailyCost.toFixed(2)} exceeds budget $${dailyBudget.toFixed(2)}`,
    });
  }

  const avgCacheHit = metrics.reduce((sum, m) => sum + m.cacheHitRate, 0) / metrics.length;
  if (avgCacheHit < expectedCacheHitRate * 0.7) {
    alerts.push({
      type: 'cache_hit_drop',
      severity: 'warning',
      currentValue: avgCacheHit,
      threshold: expectedCacheHitRate,
      message: `Cache hit rate dropped to ${(avgCacheHit * 100).toFixed(1)}% (expected ${(expectedCacheHitRate * 100).toFixed(1)}%)`,
    });
  }

  return alerts;
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
export interface GenAISpanAttributes {
  'gen_ai.system': string;
  'gen_ai.request.model': string;
  'gen_ai.response.model': string;
  'gen_ai.usage.input_tokens': number;
  'gen_ai.usage.output_tokens': number;
  'gen_ai.usage.cached_tokens': number;
  'gen_ai.prompt'?: string;
  'gen_ai.completion'?: string;
  'gen_ai.fallback_triggered': boolean;
}

const PII_SCRUB_PATTERNS: ReadonlyArray<{ pattern: RegExp; replacement: string }> = [
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: '[REDACTED_EMAIL]' },
  { pattern: /\bBearer\s+[A-Za-z0-9\-._~+/]+=*\b/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
  { pattern: /\b(?:\d[ -]*?){13,16}\b/g, replacement: '[REDACTED_PAN]' },
];

export function scrubGenAITelemetryText(raw: string): string {
  let sanitized = raw;
  for (const { pattern, replacement } of PII_SCRUB_PATTERNS) {
    sanitized = sanitized.replace(pattern, replacement);
  }
  return sanitized;
}

export function buildSanitizedGenAISpanAttributes(params: {
  provider: string;
  requestedModel: string;
  actualModel: string;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  promptText: string;
  completionText: string;
}): GenAISpanAttributes {
  return {
    'gen_ai.system': params.provider,
    'gen_ai.request.model': params.requestedModel,
    'gen_ai.response.model': params.actualModel,
    'gen_ai.usage.input_tokens': params.inputTokens,
    'gen_ai.usage.output_tokens': params.outputTokens,
    'gen_ai.usage.cached_tokens': params.cachedTokens,
    'gen_ai.prompt': scrubGenAITelemetryText(params.promptText),
    'gen_ai.completion': scrubGenAITelemetryText(params.completionText),
    'gen_ai.fallback_triggered': params.requestedModel !== params.actualModel,
  };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```typescript
export interface TenantSpendWindow {
  tenantId: string;
  dailySpendUsd: number;
  dailySoftCapUsd: number;
  dailyHardCapUsd: number;
  rollingCacheHitRatio: number;
}

export interface BudgetRoutingDecision {
  allowed: boolean;
  selectedModel: string;
  reason: 'NORMAL_TIER' | 'SOFT_CAP_DOWNGRADE' | 'HARD_CAP_CIRCUIT_OPEN';
}

export function evaluateTenantModelBudget(
  window: TenantSpendWindow,
  preferredModel: string,
  economicalFallbackModel = 'gemini-3.8-flash'
): BudgetRoutingDecision {
  if (window.dailySpendUsd >= window.dailyHardCapUsd) {
    return {
      allowed: false,
      selectedModel: economicalFallbackModel,
      reason: 'HARD_CAP_CIRCUIT_OPEN',
    };
  }

  if (window.dailySpendUsd >= window.dailySoftCapUsd) {
    return {
      allowed: true,
      selectedModel: economicalFallbackModel,
      reason: 'SOFT_CAP_DOWNGRADE',
    };
  }

  return {
    allowed: true,
    selectedModel: preferredModel,
    reason: 'NORMAL_TIER',
  };
}
```

<a name="blueprint-6"></a>
## Blueprint 6: 7. Dashboard Architecture

```
┌──────────────────────────────────────────────────────┐
│                  AI OPERATIONS DASHBOARD              │
├──────────────┬───────────────┬────────────────────────┤
│ COST CENTER  │ QUALITY       │ PERFORMANCE            │
├──────────────┼───────────────┼────────────────────────┤
│ Daily spend  │ Hallucination │ P50/P95/P99 latency    │
│ by model     │ rate (24h)    │ by model               │
│              │               │                        │
│ Cost per     │ User feedback │ Tokens/second           │
│ feature      │ ratio (+/-)   │ throughput              │
│              │               │                        │
│ Cache hit    │ Tool call     │ Time-to-first-token     │
│ rate trend   │ success rate  │ distribution            │
│              │               │                        │
│ Token volume │ Retry rate    │ Error rate by           │
│ by tenant    │ by feature    │ provider                │
└──────────────┴───────────────┴────────────────────────┘
```
