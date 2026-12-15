---
name: vercel-ai-sdk-expert
description: "Vercel AI SDK Core/UI, streaming structured data, and tool calling / Vercel AI SDK Core/UI, streaming data terstruktur, dan tool calling."
author: "Roedy Rustam"
version: "5.2.0"

---

# Vercel AI SDK Expert (Core, UI & Fullstack AI Engineering)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Models & Transports**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `gemini-agent-booster`
- **Frontend Presentation & Generative UI**: `senior-frontend`, `nextjs-app-router-expert`, `ephemeral-generative-ui-architect`
- **Tooling & Swarms**: `mcp-server-architect`, `multi-agent-orchestration`, `parallel-tool-orchestrator`
- **Contracts & Schemas**: `ai-prompt-engineering-expert`, `form-validation-expert`, `typescript-expert`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`

### Description
Production-grade guide for building AI applications using the **Vercel AI SDK (Core & UI)**. Covers unified model provider abstraction (`@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`), streaming text and structured objects (`streamText`, `streamObject`), dynamic multi-step tool execution loops with `maxSteps`, client-side React 19 hooks (`useChat`, `useCompletion`), streaming data attachments (`createDataStreamResponse`), and generative UI rendering.

**Swarm Synergy:** Within the **Frontend & UI Swarm**, this skill serves as the AI UI Presentation Lead. It translates complex backend multi-agent outputs and streaming tokens into accessible, beautiful web components in Phase 4 & Phase 5.

### Trigger Conditions
- Integrating conversational chat, streaming completions, or generative UI in React 19 / Next.js 16.
- Implementing structured data extraction using `generateObject` or `streamObject` with Zod schemas.
- Building autonomous multi-step tool-calling loops on Next.js Route Handlers or Server Actions.
- Switching seamlessly across frontier providers (Claude Sonnet 5.5 / Fable 5.1, Gemini 4 Argon / Pro, OpenAI GPT-5.6 Sol, Grok 4.7, Ollama).
- Building streaming data channels with custom metadata, tool status indicators, and citations.

### Vercel AI SDK Architecture (Core vs UI)

> **Code Blueprint #7** (`text`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Core Implementation Guidelines

#### 1. Next.js 16 Route Handler with Multi-Step Tool Calling & Step Hooks
Use `streamText` with `maxSteps`, `onStepFinish`, and native prompt caching for iterative tool calling:
> **Code Blueprint #1** (`typescript`, 47 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Streaming Type-Safe Structured Objects (`streamObject`)
Stream validated structured objects to client components with partial object completion:
> **Code Blueprint #2** (`typescript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 3. Client Hook Integration (`useChat` with Interactive Tool Invocations)
Render streaming markdown, reasoning tokens, and interactive human-in-the-loop tool approvals:
> **Code Blueprint #3** (`tsx`, 74 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 4. Multimodal Attachments (Images, PDFs & Audio)
Pass multimodal file buffers or URLs directly into `streamText` message arrays:
> **Code Blueprint #4** (`typescript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 5. Custom LanguageModelV1 Middleware (`wrapLanguageModel`)
Implement security screening, prompt caching telemetry, or rate limiting via unified middleware:
> **Code Blueprint #8** (`typescript`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

#### 6. Direct Data Stream Control with `createDataStreamResponse`
Send custom progress updates, telemetry events, and citations alongside model tokens:
> **Code Blueprint #5** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 7. Abort-Safe `streamText` with Token Caps & Malformed Tool Call Self-Repair
Propagate `req.signal` (`abortSignal`) to immediately halt token billing when a client disconnects, enforce `maxTokens` + `maxSteps`, and repair malformed JSON tool arguments via `experimental_repairToolCall`:

> **Code Blueprint #6** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

### Hard Guardrails (Declarative Invariants)
- **Bounded Agentic Tool Loops**: MUST set an explicit `maxSteps` ceiling (`<= 15`) whenever `tools` are passed to `streamText` or `generateText` to prevent infinite tool-calling loops.
- **Strict Zod Tool Parameter Schemas**: MUST validate every `tool()` definition with a strict `z.object(...)` schema and field constraints before execution.
- **Client Disconnect Abort Propagation**: MUST forward `req.signal` via `abortSignal` on server-side streaming calls to cancel upstream token generation when the client disconnects.
- **Availability Fallback Discipline**: MUST gracefully degrade `gemini-4-argon` / `gemini-4-pro` to `gemini-3.8-flash` and `claude-opus-5.5` to `claude-opus-4.6` without unhandled missing-model crashes.
- **Prompt Cache Control Pinning**: MUST attach `cacheControl: { type: 'ephemeral' }` on large static system prompts or multi-step tool loops to maximize KV-cache reuse.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `vercel-ai-sdk-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
