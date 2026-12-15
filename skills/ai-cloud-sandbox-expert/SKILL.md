---
name: ai-cloud-sandbox-expert
description: "Isolated cloud microVM sandboxes for AI code execution: Firecracker, E2B, Modal, Daytona, and egress controls / Sandbox microVM cloud terisolasi untuk eksekusi kode AI: Firecracker, E2B, Modal, Daytona, dan kontrol egress."
author: "Roedy Rustam"
version: "5.2.0"
---

# AI Cloud MicroVM Sandbox Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Trigger Conditions
- Running untrusted LLM-generated code, shell commands, or test suites in production SaaS backends.
- Selecting and integrating microVM / container sandboxes (Firecracker, E2B, Modal, Daytona, Fly Machines, gVisor).
- Enforcing network egress allowlists, CPU/RAM/disk quotas, ephemeral filesystem snapshots, and automatic idle teardown.

### Hard Guardrails (Declarative Invariants)
1. **Hardware/Kernel Isolation Mandate**: Never execute LLM-generated code in the host Node/Python process (`eval`, `child_process`, `exec`) or plain privileged Docker containers. Require microVM isolation (Firecracker/Kata) or syscall-filtered gVisor sandboxes.
2. **Default-Deny Egress Policy**: Outbound network access from agent sandboxes MUST default to deny; permit only explicit allowlisted registries (e.g., `registry.npmjs.org`, `pypi.org`) and block RFC1918/metadata endpoints (`169.254.169.254`).
3. **Hard Wall-Clock, CPU & Memory Kill Switches**: Every execution request MUST enforce bounded timeouts (`<= 60 s` per command, `<= 15 min` sandbox TTL), memory limits, and stdout/stderr byte caps to prevent fork bombs and log-flood OOMs.
4. **Zero Host Secret Injection**: Never mount host `.env` files or cloud IAM credentials inside the sandbox; proxy authenticated API calls through a host-side broker with scoped, short-lived tokens.

### Non-Functional Requirements (NFR Contract)
- **Cold/Warm Boot Latency**: Pre-warmed snapshot restore `< 500 ms` (p95); full teardown `< 2 s`.
- **Output Cap**: Truncate captured stdout/stderr deterministically at `<= 256 KB` per command with explicit byte-count metadata.

### Core Blueprint: Bounded Sandbox Execution Contract
> **Code Blueprint #1** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

## Orchestration & Integration
- **`wasm-edge-computing-expert`**: Use WASM for lightweight pure-compute plugins; use `ai-cloud-sandbox-expert` when full Linux syscalls, compilers, or browsers are required.
- **`docker-container-expert`** & **`kubernetes-gitops-platform-expert`**: Hardens base images and sandbox runner pools.
- **`prompt-injection-firewall`** & **`zero-trust-secret-vault`**: Prevents SSRF and credential exfiltration from untrusted agent code.
- **`durable-agent-execution-expert`**: Persists workspace snapshots across durable workflow retries.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Architecture and lifecycle alignment.

### Executable Verification Script
Audit cloud microVM sandbox configs for SSRF metadata egress allowlists, host `process.env` leaks, and unbounded timeouts:
```bash
node skills/ai-cloud-sandbox-expert/scripts/sandbox-policy-audit.mjs src/
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap orkestrasi sandbox microVM cloud (Firecracker, E2B, Modal, Daytona), kebijakan egress default-deny, dan batas eksekusi kode AI dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
