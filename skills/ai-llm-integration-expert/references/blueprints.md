# ai-llm-integration-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
  import { streamText } from 'ai';
  import { anthropic } from '@ai-sdk/anthropic';

  // Availability Fallback Invariant: Claude Sonnet 5.5 / Opus 5.5 -> Claude Opus 4.6
  const getThinkingModel = () => {
    try {
      return anthropic('claude-sonnet-5.5');
    } catch {
      return anthropic('claude-opus-4.6');
    }
  };

  const result = streamText({
    model: getThinkingModel(),
    providerOptions: {
      anthropic: {
        thinking: { type: 'enabled', budgetTokens: 4096 },
      },
    },
    prompt: 'Refactor this distributed consensus engine...',
  });

  // Access reasoning stream alongside main text
  for await (const part of result.fullStream) {
    if (part.type === 'reasoning') {
      process.stdout.write(`[Thinking]: ${part.textDelta}`);
    } else if (part.type === 'text-delta') {
      process.stdout.write(part.textDelta);
    }
  }
  ```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
  // Basic Gemini Multimodal Live streaming setup
  const ws = new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent');
  ws.onopen = () => {
    // Availability Fallback Invariant: Gemini 4 Argon -> Gemini 3.8 Flash
    const liveModel = process.env.GEMINI_FALLBACK === 'true' ? 'models/gemini-3.8-flash' : 'models/gemini-4-argon';
    ws.send(JSON.stringify({ setup: { model: liveModel } }));
  };
  ws.onmessage = (event) => {
    const response = JSON.parse(event.data);
    if (response.serverContent) {
      console.log('Received audio/text delta:', response.serverContent);
    }
  };
  ```
