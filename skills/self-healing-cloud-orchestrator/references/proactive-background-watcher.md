# proactive-background-watcher (Consolidated into `self-healing-cloud-orchestrator`)

# Proactive Background Watcher (Sentinel Daemon Protocol)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Task Lifecycle**: `zero-to-prod-orchestrator` (Phase 7-8 lifecycle), `session-memory-manager` (checkpoint sentinel state), `brainstorming`.
- **Background Cron & Execution**: `cron-scheduler-expert` (app-level cron vs agent-native schedule tool), `parallel-tool-orchestrator` (concurrent polling jobs).
- **Incident Escalation & Self-Healing**: `self-healing-cloud-orchestrator` (auto-patch upon anomaly detection), `logging-error-tracking-expert` (Sentry/Pino trace alerts).
- **Build & CI/CD Watchers**: `ci-cd-devops-architect` (pipeline completion checks), `cloud-hosting-expert` (Vercel/Railway build state).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `async-queue-temporal-expert`, `data-telemetry-expert`

### Description
Standard LLM chat sessions are strictly reactive—they remain dormant until the user submits a prompt. This skill unlocks proactive agency. Utilizing the runtime's native `schedule` tool (one-shot timers and recurring cron schedules), the agent can autonomously monitor background build pipelines, poll health endpoints, inspect server logs, or track deployment state machines. When an anomaly occurs or a long-running job finishes, the agent wakes up autonomously to diagnose, notify, or remediate without waiting for human prompting.

### 1. Proactive Watcher Mode Selection Matrix

| Watcher Mode | `schedule` Parameter | Cancellation Trigger | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Task Completion Watchdog** | `DurationSeconds: 180` + `TimerCondition: "<taskId>"` | Cancels early the instant the background task finishes | Long DB migrations, Docker builds, E2E test suites |
| **Bounded Canary Poll** | `CronExpression: "*/5 * * * *"` + `MaxIterations: 6` | Stops automatically after 30 minutes (6 checks) | Post-deploy canary error-rate observation |
| **Standing Sentinel Daemon** | `CronExpression: "*/15 * * * *"` + `IsDaemon: true` | Runs across turns until explicitly killed via `manage_task` | Continuous SSL, queue depth, or API SLO monitoring |

### Hard Guardrails (Declarative Invariants)
1. **Never Sleep in Shell Invariant**: Agents MUST NEVER use blocking shell `sleep` commands (e.g., `sleep 30` or `Start-Sleep -Seconds 30`). Proactive waiting MUST be scheduled exclusively via runtime `schedule` tool or non-blocking event-driven webhooks.
2. **Bounded Iteration / TTL Cap**: Recurring cron schedules MUST specify a finite `MaxIterations` or strict termination condition, unless explicitly flagged `IsDaemon: true` with persistent task tracking in `CHECKPOINT.md`.
3. **Reactive Wakeup & Anti-Polling Invariant**: Do NOT poll `manage_task` or check logs in an active tight loop. Terminate the tool execution turn immediately after scheduling; allow the reactive wakeup mechanism to resume execution upon timer trigger or task completion.
4. **Jittered Scheduling & Rate Limit Backoff**: When polling external third-party APIs or health endpoints, cron intervals must include exponential backoff and randomized jitter to prevent self-inflicted Denial-of-Service or thundering herd spikes.

#### Domain-Specific Non-Functional Requirements (NFRs)
- **Zero Blocking CPU Cycles**: Zero CPU waste during background wait periods (strictly event-driven / timer-driven).
- **Wake-up Dispatch Latency**: Dispatch reaction latency $< 500\text{ ms}$ upon schedule trigger or task completion signal.
- **Task Garbage Collection**: $100\%$ cleanup of finished one-shot schedules and killed daemon tasks via `manage_task`.

### 2. Production Tool Invocation Payloads

#### Pattern A: One-Shot Asynchronous Task Watcher
```json
{
  "DurationSeconds": 180,
  "Prompt": "Audit background migration task-42. Verify exit code and schema integrity.",
  "TimerCondition": "task-42"
}
```

#### Pattern B: Recurring Canary Health Daemon (Cron Mode)
```json
{
  "CronExpression": "*/10 * * * *",
  "MaxIterations": 6,
  "IsDaemon": true,
  "Prompt": "Poll /api/health and report error budget violations > 0.5% in HEALTH_LOG.md"
}
```

### 3. Deterministic Health Probe & SLO Evaluator (TypeScript)
When awakened by a scheduled cron trigger, run a deterministic probe script that exits with a non-zero code only when an SLO threshold is breached:

```typescript
// src/sentinel/slo-health-probe.ts
export interface HealthProbeResult {
  healthy: boolean;
  statusCode: number;
  latencyMs: number;
  errorRatePct: number;
  breachReason?: string;
}

export async function evaluateEndpointSlo(params: {
  url: string;
  maxLatencyMs: number;
  maxErrorRatePct: number;
  timeoutMs?: number;
}): Promise<HealthProbeResult> {
  const start = performance.now();
  const response = await fetch(params.url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(params.timeoutMs ?? 5000),
  });
  const latencyMs = Math.round(performance.now() - start);

  if (!response.ok) {
    return {
      healthy: false,
      statusCode: response.status,
      latencyMs,
      errorRatePct: 100,
      breachReason: `HTTP ${response.status} returned from ${params.url}`,
    };
  }

  const body = (await response.json()) as { errorRatePct?: number };
  const errorRatePct = Number(body.errorRatePct ?? 0);

  if (latencyMs > params.maxLatencyMs) {
    return {
      healthy: false,
      statusCode: response.status,
      latencyMs,
      errorRatePct,
      breachReason: `Latency ${latencyMs}ms exceeded budget ${params.maxLatencyMs}ms`,
    };
  }

  if (errorRatePct > params.maxErrorRatePct) {
    return {
      healthy: false,
      statusCode: response.status,
      latencyMs,
      errorRatePct,
      breachReason: `Error rate ${errorRatePct}% exceeded budget ${params.maxErrorRatePct}%`,
    };
  }

  return { healthy: true, statusCode: response.status, latencyMs, errorRatePct };
}
```

### 4. Production Verification Checklist
- [ ] **Zero-Spam Silent Success**: If a periodic poll detects normal operation, do not spam the user with empty status messages; log quietly or wait until an anomaly or milestone occurs.
- [ ] **Never Use Shell `sleep`**: Always use the native `schedule` tool instead of blocking a shell process with `sleep` or `Start-Sleep`.
- [ ] **KV-Cache Prefix Preservation**: Keep the recurring `Prompt` string byte-identical across iterations to maximize prompt cache hits.
- [ ] **Lifecycle Cleanup**: Once a watched task or canary window completes, cancel lingering schedules via `manage_task` (`Action: "kill"`).

---


---
