# mcp-sampling-critic — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. MCP Sampling Request Construction (TypeScript)

```typescript
export interface SamplingMessagePayload {
  messages: Array<{
    role: 'user' | 'assistant';
    content: { type: 'text'; text: string };
  }>;
  systemPrompt: string;
  maxTokens: number;
  modelPreferences?: {
    hints?: Array<{ name: string }>;
    costPriority?: number;
    speedPriority?: number;
    intelligencePriority?: number;
  };
}

export function buildCriticSamplingPayload(
  targetFile: string,
  proposedCode: string,
  staticFindings: Array<{ ruleName: string; message: string }>
): SamplingMessagePayload {
  const findingsSummary = staticFindings.length > 0
    ? staticFindings.map(f => `- ${f.ruleName}: ${f.message}`).join('\n')
    : 'None detected by initial AST filter.';

  return {
    systemPrompt: `You are the Sovereign Anti-Slop Critic (2026 Edition).
Perform a strict code audit against:
1. Zero placeholder stubs (// TODO, // ...rest of code).
2. Zero silent error suppression (empty catch blocks).
3. 5-state interactive UI contract (hover, focus-visible, active, disabled).
4. SQL injection prevention (parameterized queries only).
Output JSON: { "verdict": "APPROVED" | "REJECTED", "score": 0-100, "rationale": "..." }`,
    maxTokens: 2048,
    modelPreferences: {
      intelligencePriority: 1.0,
      costPriority: 0.2
    },
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Target: ${targetFile}\nPreliminary AST Warnings:\n${findingsSummary}\n\nCode to Audit:\n\`\`\`typescript\n${proposedCode}\n\`\`\``
        }
      }
    ]
  };
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Critic-in-the-Loop Protocol Architecture

```
PROPOSED CODE DRAFT
        │
        ▼
┌───────────────────────────┐
│ STATIC REGEX & AST FILTER │  Instant rule scan (P1-P7 Anti-Slop, silent catches)
└─────────────┬─────────────┘
              │
  ┌───────────┴───────────┐
  ▼                       ▼
FAIL (Score < 85)     PASS (Score >= 85)
  │                       │
Reject immediately   ┌────▼────────────────────────┐
with suggestions     │ MCP SAMPLING REQUEST        │  sampling/createMessage
                     │ to Host LLM (Independent)   │
                     └────────────┬────────────────┘
                                  │
                                  ▼
                        FINAL CRITIC VERDICT
                     (APPROVED -> Write to disk)
```
