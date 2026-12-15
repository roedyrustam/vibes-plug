---
name: mcp-server-architect
description: "Model Context Protocol (MCP v1.x) server design in TS and Python / Merancang server Model Context Protocol (MCP v1.x) TS dan Python."
author: "Roedy Rustam"
version: "5.2.0"

---

# MCP Server Architect (Modern AI Tools & Agentic Protocol)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream AI Models & Protocol**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `mcp-sampling-critic`
- **Agent Clients & Swarms**: `multi-agent-orchestration`, `parallel-tool-orchestrator`, `gemini-agent-booster`
- **Domain Server Implementations**: `doku-payment-gateway`, `xerj-search-expert`, `database-orm-expert`
- **Security & Authorization**: `zero-trust-secret-vault`, `authentication-identity-expert`, `prompt-injection-firewall`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `a2a-agent-protocol-expert`, `mcp-apps-ui-expert`

### Description
Ultimate architectural guide for engineering high-performance, production-ready AI Tools/Bots via the **Model Context Protocol (MCP v1.x)**. Enforces the use of `FastMCP` (Python) and `@modelcontextprotocol/sdk` (TypeScript). Mandates strict security guardrails, schema validation, stateful resource streaming, and support for both Standard Stdio and Streamable HTTP / Server-Sent Events (SSE) transports.

### Trigger Conditions
- Building an MCP server to expose tools, resources, or prompt templates to AI agents.
- Integrating backend APIs, file systems, or databases as MCP agent tools.
- Implementing stateful, real-time MCP servers (resource subscriptions, log tailing, live metrics).
- Securing and auditing MCP servers exposing sensitive financial or production data.

---

### SDK Selection (Mandatory Standard)
1. **Python**: `FastMCP` (FastAPI-like high-level DX for MCP tools, resources, and prompt templates).
2. **TypeScript**: `@modelcontextprotocol/sdk` (official SDK using the `McpServer` high-level abstraction with `zod`).

---

### Production Implementation Recipes

#### Recipe 1: Production TypeScript MCP Server (Streamable HTTP / SSE)
> **Code Blueprint #1** (`typescript`, 69 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Recipe 2: Production FastMCP Server (Python)
> **Code Blueprint #2** (`python`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Security & Operational Guardrails
1. **OAuth 2.1 & Bearer Authentication**: Bind session tokens to transport connections. Validate claims before executing any tool logic.
2. **Schema Strictness**: Never use untyped payloads. Every argument must have explicit types, range constraints, and descriptions to guide LLM tool-calling accuracy.
3. **Row-Level Security (RLS)**: Enforce tenant and user context propagation to the database layer.
4. **Circuit Breakers & Rate Limits**: Cap consecutive tool executions per agent turn to prevent endless agentic recursive loops.
5. **Idempotency**: All destructive or state-mutating tools must require an `idempotency_key` argument.

### Agent MCP Client Consumption & Tool Discovery
When acting as an AI Agent consuming external MCP servers:
1. **Dynamic Tool Discovery**: Check `list_resources` or `mcp_config.json` before assuming external capabilities do not exist.
2. **Defensive Schema Querying**: Never guess database schema or table names. Always execute `list_tables` or `get_schema` before generating SQL queries (`execute_sql`).
3. **Cross-System Workflow Loop**: Dynamically chain tools across domains: GitHub MCP (find issue) -> `grep_search` (locate file) -> `autonomous-tdd-debugger` (test & fix) -> GitHub MCP (create PR).
4. **Rate Limit Awareness**: Avoid rapid unthrottled loops against external MCP servers.

### High-Throughput / Batched MCP Tool Execution (Gemini 4 Pro Readiness & Fallback)
- Ensure your MCP endpoints can handle **Massive Parallel Tool Execution** as models shift towards Agentic MoE architectures (Gemini 4 Pro / Gemini 4 Argon, Claude Opus 5.5).
- **Availability Fallback Invariant**: When orchestrating multi-tool agent loops:
  - Automatically and seamlessly degrade tasks from **Gemini 4** (`Argon` & `Pro`) to **`Gemini 3.8 Flash`** if Gemini 4 is unprovisioned, rate-limited, or unavailable (preserving native parallel tool call execution, sub-100ms TTFT, and 1M+ context window).
  - Automatically and seamlessly degrade tasks from **Claude Opus 5.5** to **`Claude Opus 4.6`** if unprovisioned or rate-limited.
  - Zero disruption: MCP tool dispatchers must execute immediately through fallback paths without throwing unhandled missing-model errors.
- Implement parallel sub-processing in tools that expect to be called concurrently (e.g., using `Promise.all` or `asyncio.gather` for batch database queries instead of blocking sequentially).


---
---

### Executable Verification Script
Audit `mcp.json` server contracts, transport declarations, and secret hygiene:
```bash
node skills/mcp-server-architect/scripts/mcp-contract-check.mjs mcp.json
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `mcp-server-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
