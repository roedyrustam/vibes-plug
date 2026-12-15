---
name: mcp-sampling-critic
description: "MCP client sampling and critic-in-the-loop multi-model consensus / Sampling MCP client dan validasi konsensus multi-model AI."
author: "Roedy Rustam"
version: "5.2.0"

---

# mcp-sampling-critic — vibes-plug Skill

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Protocol & Model Sampling**: `mcp-server-architect`, `ai-llm-integration-expert`, `frontier-ai-models-expert`
- **Adversarial Audit & Quality**: `autonomous-red-teamer`, `ai-code-review-autonomous`, `anti-slop`
- **Multi-Agent Consensus**: `speculative-multi-draft-synthesizer`, `multi-agent-orchestration`, `parallel-tool-orchestrator`
- **Testing & Verification**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `formal-spec-z3-verifier`
- **Lifecycle Gate**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Production protocol for leveraging Model Context Protocol (MCP v1.x) Client Sampling (`sampling/createMessage`) to create recursive adversarial quality gates. In standard architectures, tools execute code blindly upon invocation. With MCP Sampling, a specialized Critic engine pauses execution, initiates a nested sampling call to the host LLM (or a secondary frontier model), and asks the Critic model to inspect proposed diffs against the 7 Anti-Slop Pillars, security boundaries, and invariant state machines. Writes are only permitted when the Critic grants an `APPROVED` verdict.

### Trigger Conditions
Activate this skill when:
- Designing autonomous agent loops that modify filesystem files or execute database migrations.
- Implementing the `CRITIC_VALIDATOR` swarm topology where an implementer agent's draft must pass an independent quality audit.
- Eliminating AI-generated placeholders (`// TODO`), silent error suppressions, or SQL injection vectors before pull request creation.
- Enforcing human-in-the-loop or critic-in-the-loop safeguards without requiring manual human clicking.

---

### Critic-in-the-Loop Protocol Architecture

> **Code Blueprint #2** (`text`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 1. MCP Sampling Request Construction (TypeScript)

> **Code Blueprint #1** (`typescript`, 48 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Hard Guardrails (Declarative Invariants)
- **Recursive Critic Approval Gate**: High-risk mutating tool calls (filesystem writes, database DDL/DML, shell commands) MUST pass an independent `sampling/createMessage` adversarial audit with an explicit `APPROVED` verdict before execution.
- **Static Anti-Slop AST Pre-Filter**: Proposed code diffs MUST pass deterministic AST static filters (checking for empty catch blocks, placeholder stubs, unparameterized SQL) before initiating model sampling to conserve thinking tokens.
- **Model Diversity / Independent Evaluator Invariant**: The Critic sampling request MUST prioritize a distinct model family or separate evaluation prompt instance from the generator agent to prevent confirmation bias.
- **Unambiguous Structured JSON Contract**: Critic sampling responses MUST strictly conform to typed JSON contracts (`{ "verdict": "APPROVED" | "REJECTED", "score": number, "rationale": string }`), rejecting markdown conversational fluff.

### Non-Functional Requirements (NFR)
- **Critic Sampling Latency**: Round-trip sampling evaluation $\le 1,200\text{ms}$.
- **Zero False Approvals**: 0 passes granted to code with Anti-Slop violations or raw SQL injections.
- **Strict Schema Conformance**: 100% adherence to MCP `sampling/createMessage` specification.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `mcp-sampling-critic` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
