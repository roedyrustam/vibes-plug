# ai-cloud-sandbox-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Blueprint: Bounded Sandbox Execution Contract

```typescript
export interface SandboxExecPolicy {
  timeoutMs: number;
  maxMemoryMb: number;
  maxOutputBytes: number;
  egressAllowlist: string[];
}

export const DEFAULT_AGENT_SANDBOX_POLICY: Readonly<SandboxExecPolicy> = {
  timeoutMs: 30_000,
  maxMemoryMb: 1024,
  maxOutputBytes: 262_144,
  egressAllowlist: []
};

export function assertSafeSandboxPolicy(policy: SandboxExecPolicy): void {
  if (policy.timeoutMs <= 0 || policy.timeoutMs > 120_000) {
    throw new Error(`Unsafe timeoutMs=${policy.timeoutMs}; must be within 1..120000ms.`);
  }
  if (policy.maxMemoryMb < 128 || policy.maxMemoryMb > 8192) {
    throw new Error(`Unsafe maxMemoryMb=${policy.maxMemoryMb}; must be within 128..8192MB.`);
  }
  const forbiddenHosts = ['169.254.169.254', '127.0.0.1', 'localhost', 'metadata.google.internal'];
  for (const host of policy.egressAllowlist) {
    if (forbiddenHosts.includes(host.toLowerCase())) {
      throw new Error(`Forbidden SSRF egress target in allowlist: ${host}`);
    }
  }
}
```
