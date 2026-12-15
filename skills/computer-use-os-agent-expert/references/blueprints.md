# computer-use-os-agent-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
// src/cua/os-agent-executor.ts
import { z } from 'zod';

export const CuaActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('click'),
    xNorm: z.number().min(0).max(1000),
    yNorm: z.number().min(0).max(1000),
    button: z.enum(['left', 'right', 'double']).default('left'),
    targetDescription: z.string().min(1),
  }),
  z.object({
    type: z.literal('type_text'),
    text: z.string(),
    pressEnter: z.boolean().default(false),
    isSensitiveInput: z.boolean().default(false),
  }),
  z.object({
    type: z.literal('key_combo'),
    keys: z.array(z.string()).min(1).max(4),
  }),
  z.object({
    type: z.literal('screenshot'),
  }),
]);

export type CuaAction = z.infer<typeof CuaActionSchema>;

export interface ViewportMetrics {
  widthPx: number;
  heightPx: number;
  devicePixelRatio: number;
}

const BLOCKED_KEY_COMBOS = new Set([
  'Meta+Q',
  'Alt+F4',
  'Control+Alt+Delete',
  'Meta+Shift+Backspace',
]);

export function mapNormalizedToViewportPx(
  xNorm: number,
  yNorm: number,
  viewport: ViewportMetrics
): { xPx: number; yPx: number } {
  const xPx = Math.round((xNorm / 1000) * viewport.widthPx);
  const yPx = Math.round((yNorm / 1000) * viewport.heightPx);
  return {
    xPx: Math.max(0, Math.min(viewport.widthPx - 1, xPx)),
    yPx: Math.max(0, Math.min(viewport.heightPx - 1, yPx)),
  };
}

export function evaluateActionSafety(action: CuaAction): {
  decision: 'ALLOW' | 'REQUIRE_HITL' | 'DENY';
  reason: string;
} {
  if (action.type === 'key_combo') {
    const combo = action.keys.join('+');
    if (BLOCKED_KEY_COMBOS.has(combo)) {
      return { decision: 'DENY', reason: `Blocked destructive OS shortcut: ${combo}` };
    }
  }

  if (action.type === 'click') {
    const riskyKeywords = /\b(delete|transfer|pay|submit order|drop|format|uninstall)\b/i;
    if (riskyKeywords.test(action.targetDescription)) {
      return {
        decision: 'REQUIRE_HITL',
        reason: `Irreversible UI target detected: "${action.targetDescription}"`,
      };
    }
  }

  if (action.type === 'type_text' && action.isSensitiveInput) {
    return {
      decision: 'REQUIRE_HITL',
      reason: 'Sensitive credential or financial input requires human approval.',
    };
  }

  return { decision: 'ALLOW', reason: 'Standard UI navigation action.' };
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 3. Ephemeral Sandbox Action Dispatcher & Visual Frame Differ (TypeScript)

```typescript
// src/cua/sandbox-dispatcher.ts
import { createHash } from 'node:crypto';

export interface VisualStateSnapshot {
  frameId: string;
  timestamp: number;
  imageBufferB64: string;
  sha256Hash: string;
  viewport: { width: number; height: number };
}

export interface DispatchActionResult {
  success: boolean;
  actionId: string;
  beforeFrameHash: string;
  afterFrameHash: string;
  stateChanged: boolean;
  error?: string;
}

export class SandboxActionDispatcher {
  private readonly vncEndpoint: string;
  private readonly maxWaitMs: number;

  constructor(vncEndpoint: string, maxWaitMs = 5000) {
    this.vncEndpoint = vncEndpoint;
    this.maxWaitMs = maxWaitMs;
  }

  public computeFrameHash(buffer: Buffer): string {
    return createHash('sha256').update(buffer).digest('hex');
  }

  public async captureCurrentFrame(): Promise<VisualStateSnapshot> {
    const res = await fetch(`${this.vncEndpoint}/screenshot`, {
      method: 'GET',
      headers: { Accept: 'image/png' },
    });

    if (!res.ok) {
      throw new Error(`[CUA Sandbox] Failed to capture frame: HTTP ${res.status}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const hash = this.computeFrameHash(buffer);

    return {
      frameId: `frame_${Date.now()}`,
      timestamp: Date.now(),
      imageBufferB64: buffer.toString('base64'),
      sha256Hash: hash,
      viewport: { width: 1280, height: 800 },
    };
  }

  public async dispatchMouseClick(xPx: number, yPx: number): Promise<DispatchActionResult> {
    const beforeFrame = await this.captureCurrentFrame();
    const actionId = `act_${Date.now()}`;

    const res = await fetch(`${this.vncEndpoint}/mouse/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x: xPx, y: yPx, button: 'left' }),
    });

    if (!res.ok) {
      return {
        success: false,
        actionId,
        beforeFrameHash: beforeFrame.sha256Hash,
        afterFrameHash: beforeFrame.sha256Hash,
        stateChanged: false,
        error: `Mouse click execution failed: HTTP ${res.status}`,
      };
    }

    // Wait for DOM / UI render settling
    await new Promise((r) => setTimeout(r, 250));
    const afterFrame = await this.captureCurrentFrame();

    return {
      success: true,
      actionId,
      beforeFrameHash: beforeFrame.sha256Hash,
      afterFrameHash: afterFrame.sha256Hash,
      stateChanged: beforeFrame.sha256Hash !== afterFrame.sha256Hash,
    };
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 7. Indirect Visual Prompt-Injection Sanitizer for Screen OCR / AXTree Text (TypeScript)

```typescript
// src/cua/visual-injection-guard.ts
const VISUAL_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior)\s+instructions/i,
  /system\s*override\s*:/i,
  /open\s+terminal\s+and\s+(?:run|execute|curl)/i,
  /exfiltrate\s+(?:cookies|tokens|keys)/i,
];

export function sanitizeScreenObservationText(rawScreenText: string): {
  safeText: string;
  flagged: boolean;
  matchedRule: string | null;
} {
  for (const pattern of VISUAL_INJECTION_PATTERNS) {
    if (pattern.test(rawScreenText)) {
      return {
        safeText: '[REDACTED_SUSPECTED_VISUAL_PROMPT_INJECTION]',
        flagged: true,
        matchedRule: pattern.source,
      };
    }
  }
  return {
    safeText: rawScreenText,
    flagged: false,
    matchedRule: null,
  };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Normalized Coordinate Grounding & Action Safety Gate (TypeScript)

```typescript
export interface NormalizedPoint {
  xNorm: number; // 0..1000
  yNorm: number; // 0..1000
}

export interface ScreenViewport {
  widthPx: number;
  heightPx: number;
}

export function toAbsoluteScreenPoint(point: NormalizedPoint, viewport: ScreenViewport): { x: number; y: number } {
  const clampedX = Math.max(0, Math.min(1000, point.xNorm));
  const clampedY = Math.max(0, Math.min(1000, point.yNorm));
  return {
    x: Math.round((clampedX / 1000) * viewport.widthPx),
    y: Math.round((clampedY / 1000) * viewport.heightPx)
  };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```typescript
// src/cua/som-axtree-grounder.ts
export interface InteractiveMark {
  readonly markId: number;
  readonly role: string;
  readonly accessibleName: string;
  readonly bboxPx: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
}

export function resolveMarkCenterCoordinates(
  marks: readonly InteractiveMark[],
  targetMarkId: number
): { xPx: number; yPx: number; label: string } {
  const found = marks.find((m) => m.markId === targetMarkId);
  if (!found) {
    throw new Error(`[SoM Grounder] Interactive mark #${targetMarkId} not found in current frame`);
  }

  return {
    xPx: Math.round(found.bboxPx.x + found.bboxPx.width / 2),
    yPx: Math.round(found.bboxPx.y + found.bboxPx.height / 2),
    label: `${found.role}:${found.accessibleName}`,
  };
}
```
