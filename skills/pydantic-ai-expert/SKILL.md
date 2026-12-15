---
name: pydantic-ai-expert
description: "Type-safe Python AI agents with Pydantic AI and structured outputs / Agen AI Python type-safe dengan Pydantic AI dan output terstruktur."
author: "Roedy Rustam"
version: "5.2.0"

---

# Pydantic AI Expert (Type-Safe Python Agent Engineering)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Python Language & Runtime**: `python-programming-expert`, `ai-prompt-engineering-expert`
- **Agent Frameworks & Swarms**: `multi-agent-orchestration`, `ai-llm-integration-expert`, `frontier-ai-models-expert`
- **MCP & Tool Protocols**: `mcp-server-architect`, `parallel-tool-orchestrator`
- **Persistence & Databases**: `database-orm-expert`, `vector-db-rag-expert`
- **Evaluation & Testing**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production-grade guide for building enterprise AI agents using **Pydantic AI** (from the creators of Pydantic). Unlike untyped or fragile agent libraries, Pydantic AI provides strict static typing (`Agent[DepsType, ReturnType]`), first-class dependency injection (`RunContext[Deps]`), automatic tool parameter validation via Pydantic v2 schemas, model-agnostic provider switching (Anthropic, OpenAI, Gemini, Groq, Ollama), dynamic system prompts, and deterministic structured outputs.

**Swarm Synergy:** Within the **Backend & APIs Swarm**, this skill serves as the Lead Python Agent Engineer. It executes critical business operations, runs data pipelines, and integrates with SQL databases with compile-time type safety in Phase 4.

### Trigger Conditions
- Engineering Python-based autonomous agents requiring strict type safety and schema validation.
- Implementing dependency injection (passing database connections, API clients, or user sessions) into agent tools.
- Extracting guaranteed structured outputs from frontier reasoning models without JSON parsing errors.
- Designing multi-agent delegation or agent handoffs in Python microservices.
- Running unit tests and deterministic evals on agent logic using mock models (`TestModel`).

### Pydantic AI Architecture

> **Code Blueprint #6** (`text`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

### Core Implementation Guidelines

#### 1. Type-Safe Agent with Dependency Injection
Pass database pools or HTTP clients directly into tools without global state:
> **Code Blueprint #1** (`python`, 55 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Model-Agnostic Switching & Local SLM Fallback
Pydantic AI allows switching between cloud APIs and local Ollama models effortlessly:
> **Code Blueprint #2** (`python`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Deterministic Testing with `TestModel`
Write unit tests that verify tool invocations and structured output parsing without calling live LLMs:
```python
import pytest
from pydantic_ai.models.test import TestModel

@pytest.mark.asyncio
async def test_security_agent_tool_dispatch():
    # TestModel can simulate deterministic responses or tool calls
    test_model = TestModel(call_tools=['query_audit_logs'])

    with security_agent.override(model=test_model):
        deps = DatabaseDeps(pool=mock_pool, tenant_id="tenant_123")
        result = await security_agent.run("Audit user 456", deps=deps)
        assert result.data is not None
```

#### 4. Streaming Structured Output Validation (`run_stream`)
Stream typed Pydantic models with real-time field-level validation as tokens arrive:
> **Code Blueprint #3** (`python`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 5. Multi-Agent Delegation & Handoffs via `RunContext`
Sub-agents invoked as specialized tools with context isolation:
> **Code Blueprint #4** (`python`, 51 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 6. Observability & OpenTelemetry Instrumentation with Pydantic Logfire
Instrument agents with zero boilerplate for token tracking, tool latency, and structured traces:
> **Code Blueprint #7** (`python`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

#### 7. Self-Healing Result Validators (`ModelRetry`) & Hard Token Caps (`UsageLimits`)
Use `@agent.result_validator` with `ModelRetry` so the model automatically corrects domain invariant violations in-flight, while enforcing strict `UsageLimits` on request and token budgets:

> **Code Blueprint #5** (`python`, 41 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

### Hard Guardrails (Declarative Invariants)
- **Strict Generic Agent Typing**: MUST parameterize `Agent[DepsType, ReturnType]` and `RunContext[DepsType]` so dependency injection and structured outputs are verified by static type checkers (`pyright` / `mypy`).
- **Zero Global State in Tools**: MUST pass database pools, HTTP clients, and tenant context exclusively through `ctx.deps` (`RunContext`) — never via module-level mutable globals.
- **Bounded Token & Request Budgets**: MUST enforce `UsageLimits(request_limit=..., total_tokens_limit=...)` on production `agent.run()` / `agent.run_stream()` calls to prevent runaway retry loops.
- **Self-Healing Domain Validation**: MUST raise `ModelRetry("...")` inside `@agent.result_validator` or `@agent.tool` when recoverable semantic invariants fail, capped by explicit `retries`.
- **Deterministic Offline Unit Testing**: MUST verify agent tool routing and result schema parsing in CI using `TestModel` or `FunctionModel` with `agent.override(model=...)`.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `pydantic-ai-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
