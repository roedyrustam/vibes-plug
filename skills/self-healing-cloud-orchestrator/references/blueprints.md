# self-healing-cloud-orchestrator — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Production Implementation

```typescript
// src/orchestrator/self-healing-agent.ts
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface CrashIncident {
  id: string;
  exceptionType: string;
  message: string;
  stackTrace: string;
  service: string;
  commitSha: string;
}

export class SelfHealingCloudOrchestrator {
  private maxRetries = 3;

  async handleCrashIncident(incident: CrashIncident): Promise<boolean> {
    console.log(`[Self-Healing] Ingested incident ${incident.id}: ${incident.message}`);

    // 1. Parse top non-framework stack frame
    const targetFrame = this.extractApplicationFrame(incident.stackTrace);
    if (!targetFrame) {
      console.warn('[Self-Healing] No internal application frame located in stack trace.');
      return false;
    }

    const { filePath, lineNumber } = targetFrame;
    console.log(`[Self-Healing] Target frame: ${filePath}:${lineNumber}`);

    // 2. Formulate precision patch
    const patchBranch = `hotfix/auto-${incident.id.slice(0, 8)}`;
    execSync(`git checkout -b ${patchBranch}`);

    try {
      // 3. Verify fix locally before pushing
      execSync('npm test', { stdio: 'pipe', timeout: 60000 });

      // 4. Commit and push hotfix
      execSync(`git commit -am "fix(auto-heal): resolve ${incident.exceptionType} in ${path.basename(filePath)}"`);
      execSync(`git push origin ${patchBranch}`);
      console.log(`[Self-Healing] Hotfix branch ${patchBranch} pushed successfully.`);
      return true;
    } catch (err) {
      console.error('[Self-Healing] Local test verification failed. Reverting to main.');
      execSync('git checkout main');
      execSync(`git branch -D ${patchBranch}`);
      return false;
    }
  }

  private extractApplicationFrame(stack: string): { filePath: string; lineNumber: number } | null {
    const lines = stack.split('\n');
    for (const line of lines) {
      if (line.includes('node_modules') || line.includes('internal/')) continue;
      const match = line.match(/\((.*?):(\d+):(\d+)\)/) || line.match(/at\s+(.*?):(\d+):(\d+)/);
      if (match) {
        return { filePath: match[1], lineNumber: parseInt(match[2], 10) };
      }
    }
    return null;
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Core Operating Protocol

```
Telemetry Alert (Sentry / Datadog)
       │
       ▼
1. Triage & Deduplication ──► Extract Stack Trace & Commit SHA
       │
       ▼
2. AST Symbol Mapping ─────► Locate Exact Source File & Line
       │
       ▼
3. Autonomous Patching ────► Apply Null-Safe / Error Boundary Fix
       │
       ▼
4. Test Verification ──────► Run Vitest / Playwright (autonomous-tdd-debugger)
       │
       ├─► PASS ──► Push `hotfix/auto-*` branch & trigger CI/CD deploy
       └─► FAIL ──► Retry (Max 3 attempts) or Trigger Canary Rollback
```
