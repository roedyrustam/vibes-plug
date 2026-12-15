# a2a-agent-protocol-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Standard `/.well-known/agent.json` Agent Card Specification

```typescript
// src/a2a/agent-card.ts
export interface A2AAgentSkill {
  id: string;
  name: string;
  description: string;
  tags: string[];
  inputModes: ('text/plain' | 'application/json')[];
  outputModes: ('text/plain' | 'application/json')[];
}

export interface A2AAgentCard {
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: {
    streaming: boolean;
    pushNotifications: boolean;
    stateTransitionHistory: boolean;
  };
  authentication: {
    schemes: ('Bearer' | 'OAuth2' | 'MutualTLS')[];
  };
  skills: A2AAgentSkill[];
}

export const FINTECH_AUDITOR_AGENT_CARD: A2AAgentCard = {
  name: 'vibes-fintech-auditor',
  description: 'Autonomous SNAP BI payment reconciliation and Z3 invariant verifier agent',
  url: 'https://agents.internal.example.com/a2a/fintech-auditor',
  version: '4.4.2',
  capabilities: {
    streaming: true,
    pushNotifications: true,
    stateTransitionHistory: true,
  },
  authentication: {
    schemes: ['Bearer'],
  },
  skills: [
    {
      id: 'verify-settlement-batch',
      name: 'Verify Settlement Batch',
      description: 'Audits DOKU SNAP BI webhook records against double-entry ledger postings',
      tags: ['fintech', 'doku', 'ledger', 'audit'],
      inputModes: ['application/json'],
      outputModes: ['application/json'],
    },
  ],
};
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. A2A JSON-RPC Task Handler (`tasks/send` & State Machine)

```typescript
// src/a2a/task-router.ts
import { Hono } from 'hono';
import { z } from 'zod';
import { FINTECH_AUDITOR_AGENT_CARD } from './agent-card';

const app = new Hono();

const TaskSendSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number()]),
  method: z.enum(['tasks/send', 'tasks/get', 'tasks/cancel']),
  params: z.object({
    id: z.string().uuid(),
    sessionId: z.string().optional(),
    message: z.object({
      role: z.enum(['user', 'agent']),
      parts: z.array(
        z.object({
          type: z.enum(['text', 'data']),
          text: z.string().optional(),
          data: z.record(z.unknown()).optional(),
        })
      ),
    }),
  }),
});

app.get('/.well-known/agent.json', (c) => c.json(FINTECH_AUDITOR_AGENT_CARD));

app.post('/a2a/fintech-auditor', async (c) => {
  const body = await c.req.json();
  const parsed = TaskSendSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({
      jsonrpc: '2.0',
      id: body?.id ?? null,
      error: { code: -32602, message: 'Invalid A2A task parameters', data: parsed.error.issues },
    }, 400);
  }

  const { id: rpcId, params } = parsed.data;

  return c.json({
    jsonrpc: '2.0',
    id: rpcId,
    result: {
      id: params.id,
      status: {
        state: 'completed',
        timestamp: new Date().toISOString(),
      },
      artifacts: [
        {
          name: 'audit-verdict.json',
          parts: [
            {
              type: 'data',
              data: { verified: true, discrepanciesFound: 0, taskId: params.id },
            },
          ],
        },
      ],
    },
  });
});

export default app;
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. A2A Streaming Task SSE Protocol (`tasks/sendSubscribe`) with Heartbeats (TypeScript)

```typescript
// src/a2a/streaming-sse-handler.ts
export interface A2ATaskEvent {
  taskId: string;
  eventType: 'state_changed' | 'token_stream' | 'artifact_published' | 'heartbeat';
  state?: 'working' | 'input-required' | 'completed' | 'failed';
  chunk?: string;
  artifactUri?: string;
  timestamp: string;
}

export function formatA2aSseFrame(event: A2ATaskEvent): string {
  return `event: a2a_event\ndata: ${JSON.stringify(event)}\n\n`;
}

export class A2aStreamingSession {
  private readonly taskId: string;
  private isClosed = false;

  constructor(taskId: string) {
    this.taskId = taskId;
  }

  public emitHeartbeat(): string {
    return formatA2aSseFrame({
      taskId: this.taskId,
      eventType: 'heartbeat',
      timestamp: new Date().toISOString(),
    });
  }

  public emitTokenChunk(chunk: string): string {
    return formatA2aSseFrame({
      taskId: this.taskId,
      eventType: 'token_stream',
      chunk,
      timestamp: new Date().toISOString(),
    });
  }

  public emitCompletion(artifactUri: string): string {
    this.isClosed = true;
    return formatA2aSseFrame({
      taskId: this.taskId,
      eventType: 'artifact_published',
      state: 'completed',
      artifactUri,
      timestamp: new Date().toISOString(),
    });
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 4. Signed A2A Push-Notification Webhook Dispatcher & Hop-Depth Guard (TypeScript)

```typescript
// src/a2a/push-webhook-and-hop-guard.ts
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface A2APushNotificationPayload {
  readonly taskId: string;
  readonly state: 'completed' | 'failed' | 'input-required';
  readonly timestamp: string;
  readonly hopDepth: number;
}

export function assertDelegationHopDepth(currentHopDepth: number, maxHops = 4): number {
  if (currentHopDepth >= maxHops) {
    throw new Error(`[A2A HopGuard] Delegation hop depth (${currentHopDepth}) exceeded maxHops (${maxHops})`);
  }
  return currentHopDepth + 1;
}

export function signA2aWebhookPayload(rawBody: string, secret: string): string {
  return createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
}

export function verifyA2aWebhookSignature(rawBody: string, signatureHex: string, secret: string): boolean {
  const expectedHex = signA2aWebhookPayload(rawBody, secret);
  const a = Buffer.from(signatureHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 5. A2A Client Discovery & Capability Matcher (TypeScript)

```typescript
// src/a2a/client-discovery.ts
import type { A2AAgentCard, A2AAgentSkill } from './agent-card';

export function matchAgentSkillByTagAndMime(
  card: A2AAgentCard,
  requiredTag: string,
  requiredMime: 'text/plain' | 'application/json'
): A2AAgentSkill | null {
  for (const skill of card.skills) {
    const hasTag = skill.tags.includes(requiredTag);
    const supportsMime =
      skill.inputModes.includes(requiredMime) && skill.outputModes.includes(requiredMime);
    if (hasTag && supportsMime) {
      return skill;
    }
  }
  return null;
}
```
