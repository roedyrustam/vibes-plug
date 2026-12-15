---
name: a2a-agent-protocol-expert
description: "A2A agent protocol interoperability, Agent Cards, and MCP bridging / Protokol agen A2A, Agent Cards, dan integrasi MCP."
author: "Roedy Rustam"
version: "5.2.0"

---

# Agent-to-Agent (A2A) Protocol & Federated Swarm Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Multi-Agent & MCP Ecosystem**: `multi-agent-orchestration`, `mcp-server-architect`, `mcp-sampling-critic`, `parallel-tool-orchestrator`, `durable-agent-execution-expert`, `computer-use-os-agent-expert`
- **Agentic Economy & Settlement**: `agentic-m2m-settlement`, `agentic-micro-economy-architect`, `doku-payment-gateway`
- **Security & Contracts**: `ai-prompt-engineering-expert`, `prompt-injection-firewall`, `zero-trust-secret-vault`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `ai-llm-integration-expert`

### Description
Production guide for implementing the open **Agent-to-Agent (A2A) Protocol** alongside **Model Context Protocol (MCP)**. While **MCP** connects an agent to deterministic tools and resources (*Agent-to-Tool*), **A2A** enables opaque autonomous agents built on different frameworks (LangGraph, Pydantic AI, Google ADK, OpenAI Agents SDK, Mastra) to discover capabilities via `/.well-known/agent.json` **Agent Cards**, negotiate multi-turn tasks (`tasks/send`, `tasks/sendSubscribe`), exchange typed **Artifacts**, and settle M2M budgets.

### Trigger Conditions
- Exposing an autonomous agent service to external partner agents via standard HTTP JSON-RPC + SSE.
- Publishing or consuming `/.well-known/agent.json` Agent Cards for dynamic capability discovery.
- Orchestrating cross-organization or polyglot multi-agent workflows where subagents do not share internal memory.
- Combining A2A horizontal agent delegation with MCP vertical tool execution.

### Hard Guardrails (Declarative Invariants)
- **Publish Validated `/.well-known/agent.json` Agent Cards**: Every remote A2A agent must expose a canonical Agent Card declaring `capabilities`, `authentication.schemes`, and typed `skills` (`inputModes`/`outputModes`).
- **Enforce Canonical Task State Machine Transitions**: Transition A2A tasks strictly through `submitted` $\rightarrow$ `working` $\rightarrow$ `input-required` | `completed` | `failed` | `canceled`; never mutate a terminal state.
- **Authenticate & Sign Cross-Agent Requests**: Require `Bearer` OAuth2/JWT or `MutualTLS` on every `tasks/send` and `tasks/sendSubscribe` endpoint, and sign outbound push-notification webhooks with HMAC-SHA256.
- **Sanitize Untrusted Peer Agent Payloads**: Treat all `message.parts` and `artifacts` received from external agents as untrusted input; validate against `.strict()` Zod schemas and filter through `prompt-injection-firewall`.
- **Separate Horizontal A2A Delegation from Vertical MCP Tools**: Use A2A (`tasks/send`) for goal-oriented multi-turn agent delegation and MCP (`tools/call`) for deterministic stateless tool execution.
- **Enforce M2M Budget & Hop Limits**: Attach a maximum hop count (`maxDelegationDepth <= 4`) and token/cost budget to federated A2A task headers to prevent infinite agent ping-pong loops.

---

### A2A vs MCP Architectural Separation

| Dimension | Model Context Protocol (MCP v1.x) | Agent-to-Agent Protocol (A2A) |
| :--- | :--- | :--- |
| **Primary Relationship** | Agent $\leftrightarrow$ Deterministic Tool / Resource | Client Agent $\leftrightarrow$ Remote Autonomous Agent |
| **Discovery Mechanism** | `tools/list`, `resources/list`, `prompts/list` | `GET /.well-known/agent.json` (Agent Card) |
| **Execution Lifecycle** | Synchronous RPC call (`tools/call`) | Stateful Task lifecycle (`submitted` $\rightarrow$ `working` $\rightarrow$ `input-required` $\rightarrow$ `completed`) |
| **State & Reasoning** | Stateless function execution | Opaque internal reasoning, memory, and multi-step planning |

---

### Core Implementation Patterns

#### 1. Standard `/.well-known/agent.json` Agent Card Specification
> **Code Blueprint #1** (`typescript`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. A2A JSON-RPC Task Handler (`tasks/send` & State Machine)
> **Code Blueprint #2** (`typescript`, 67 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. A2A Streaming Task SSE Protocol (`tasks/sendSubscribe`) with Heartbeats (TypeScript)
Real-time state streaming and token emission for long-running federated agent tasks:

> **Code Blueprint #3** (`typescript`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 4. Signed A2A Push-Notification Webhook Dispatcher & Hop-Depth Guard (TypeScript)
Deliver asynchronous task completion notifications to partner agents using HMAC-SHA256 signatures and prevent infinite cross-agent delegation cycles:

> **Code Blueprint #4** (`typescript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 5. A2A Client Discovery & Capability Matcher (TypeScript)
Discover remote `/.well-known/agent.json` cards and match required skill tags and input/output MIME modes before delegating tasks:

> **Code Blueprint #5** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Verification Checklist
- [ ] Agent service publishes a valid `/.well-known/agent.json` endpoint declaring authentication schemes and typed skills.
- [ ] All A2A task states adhere to standard transitions (`submitted` $\rightarrow$ `working` $\rightarrow$ `input-required` | `completed` | `failed` | `canceled`).
- [ ] Incoming `parts` payloads from remote agents are validated via Zod schemas and sanitized through `prompt-injection-firewall`.
- [ ] Long-running tasks support SSE streaming (`tasks/sendSubscribe`) or signed webhook push notifications.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `a2a-agent-protocol-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
