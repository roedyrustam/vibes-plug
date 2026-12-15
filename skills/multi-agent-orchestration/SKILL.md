---
name: multi-agent-orchestration
description: "Multi-agent systems, swarm patterns, and agentic memory coordination / Sistem multi-agen, pola swarm, dan koordinasi memori agen."
author: "Roedy Rustam"
version: "5.2.0"

---

# Multi-Agent Orchestration Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
- **Swarm Directorship & Planning**: `brainstorming`, `zero-to-prod-orchestrator`, `speculative-multi-draft-synthesizer`
- **Foundation Models & Providers**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `gemini-agent-booster`, `vercel-ai-sdk-expert`
- **Tool Execution & MCP Protocols**: `mcp-server-architect`, `parallel-tool-orchestrator`, `doku-payment-gateway`
- **Agent Languages & Frameworks**: `pydantic-ai-expert`, `ai-prompt-engineering-expert`, `python-programming-expert`
- **Memory, State & Telemetry**: `session-memory-manager`, `agentic-memory-architect`, `data-telemetry-expert`
- **Security & Quality Gates**: `anti-slop`, `mcp-sampling-critic`, `autonomous-red-teamer`, `zero-trust-secret-vault`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `a2a-agent-protocol-expert`, `agentic-coding-workflow-expert`, `durable-agent-execution-expert`, `agentic-micro-economy-architect`


### Description
Expert guide for designing, building, and deploying production-grade multi-agent AI systems. Covers core agentic design patterns (Prompt Chaining, Routing, Parallelization, Orchestrator-Workers, Evaluator-Optimizer), stateful graph engines (LangGraph, OpenAI Agents SDK, Google ADK, Mastra.ai), shared episodic/semantic memory, tool execution sandboxes, and human-in-the-loop (HITL) guardrails.

**Swarm Synergy:** This skill acts as a master orchestrator when combined with `mcp-server-architect` (for external tool integration) and `ai-llm-integration-expert` (for foundation model setup). Together, they form a complete, end-to-end **AI Engineering Swarm**.


### Trigger Conditions
- Building autonomous AI agents that execute complex, multi-step tasks across several domains.
- Designing systems where multiple specialized AI agents collaborate, deliberate, and cross-validate.
- Implementing stateful, graph-based agent workflows with LangGraph, OpenAI Agents SDK, or Google ADK.
- Implementing Anthropic agentic design patterns: Evaluator-Optimizer loops, Orchestrator-Workers, or Routing.
- Integrating human-in-the-loop (HITL) pause checkpoints for high-risk actions (code execution, database migrations, financial transactions).
- Evaluating and selecting agent architectures across Python, TypeScript, and multi-platform swarms.


### Anthropic 2026 Core Agentic Design Patterns

Production systems should favor explicit **Workflows** over unbounded autonomous loops where predictability and reliability are required:

> **Code Blueprint #1** (`text`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).


### Bridging Internal Swarm Patterns
vibes-plug's internal Swarm Director patterns (from `AGENTS.md`) map directly to these external frameworks:
- **Fan-Out / Fan-In topology**: Mapped via LangGraph parallel node execution + reducer functions, or Google ADK sub-agent arrays.
- **Pipeline Saga topology**: Mapped via OpenAI Agents SDK sequential handoffs or Mastra.ai sequential chains.
- **Critic-Validator Loop topology**: Mapped via LangGraph conditional edges routing back to generator nodes.


### Agent Framework Comparison (2026)

| Framework | Language | Best For | Key Differentiator |
|---|---|---|---|
| **LangGraph (v0.3+)** | Python / TypeScript | Complex stateful workflows & graphs | Graph-based, persistent checkpointers, time-travel debugging |
| **OpenAI Agents SDK** | Python | GPT-5.6 Sol / o4-series native agents | Built-in agent handoffs, tracing, and tripwire guardrails |
| **Google ADK** | Python | Gemini-powered swarms | Native Vertex AI, multi-agent streaming, search grounding |
| **Mastra.ai** | TypeScript | TS-first web apps & microservices | Built-in memory, evals, RAG, and native MCP support |
| **CrewAI** | Python | Role-playing business teams & flows | Event-driven Flows, hierarchical manager execution, multi-tier memory |


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
1. **Bounded Subagent Recursion & Hop Limit (`maxDepth <= 4`)**:
   - The Swarm Director MUST enforce a strict recursion ceiling and hop counter on `invoke_subagent` calls. Any delegation path exceeding `maxDepth` or encountering a cyclic agent dependency MUST terminate immediately with a deadlock exception.
2. **Mandatory Human-in-the-Loop (HITL) on Destructive Operations**:
   - Subagents MUST NOT execute irreversible destructive tool calls (e.g. database schema drops, mass file deletions, production DNS updates, or unsandboxed root commands) without an explicit user confirmation prompt or approval gate.
3. **Hard Cap on Automated Retries (`retries <= 2`)**:
   - A subagent failure loop is strictly capped at 2 consecutive retry attempts. If unrecovered, the director MUST trigger graceful degradation, reassign to an alternative specialist skill, or escalate to human review.
4. **Isolated Task Context Slicing**:
   - Subagents MUST receive only the minimal relevant contract slice (`CONTEXT_MAP.md` slice < 250 tokens); never dump raw full conversation history into child agent prompts.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `multi-agent-orchestration` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
