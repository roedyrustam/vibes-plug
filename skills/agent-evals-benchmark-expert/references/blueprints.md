# agent-evals-benchmark-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Blueprint: Deterministic Trajectory & Negative-Routing Grader

```typescript
export interface EvalCase {
  id: string;
  prompt: string;
  expectedTools: string[];
  forbiddenTools?: string[];
  maxSteps: number;
}

export interface EvalTrace {
  calledTools: string[];
  steps: number;
  finalPassed: boolean;
}

export function gradeTrajectory(testCase: EvalCase, trace: EvalTrace) {
  const called = new Set(trace.calledTools);
  const missing = testCase.expectedTools.filter(t => !called.has(t));
  const forbiddenHit = (testCase.forbiddenTools ?? []).filter(t => called.has(t));
  const withinBudget = trace.steps <= testCase.maxSteps;
  const pass = trace.finalPassed && missing.length === 0 && forbiddenHit.length === 0 && withinBudget;

  return { id: testCase.id, pass, missing, forbiddenHit, withinBudget };
}
```
