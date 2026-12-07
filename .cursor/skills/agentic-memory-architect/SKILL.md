---
name: agentic-memory-architect
description: "Long-term episodic memory (Mem0, Letta) and pgvector HNSW storage / Memori episodik jangka panjang (Mem0, Letta) dan storage pgvector."
author: "Roedy Rustam"
version: "4.8.0"

---

# Agentic Memory Architect & Episodic Memory Guide

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Agent Swarms & Multi-Agent State**: `multi-agent-orchestration`, `pydantic-ai-expert`, `speculative-multi-draft-synthesizer`
- **Short-Term Context & Checkpoints**: `session-memory-manager`, `context-window-engineer`, `kv-cache-prefix-optimizer`
- **Vector Storage & Long-Term Retrieval**: `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `database-orm-expert`
- **Inference & LLM Routing**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `llm-finops-router`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `anti-slop`, `compliance-gdpr-privacy-expert`

---

### Purpose

Design and implement persistent, multi-tier memory systems for autonomous AI agents that transcend simple context windows. Enable agents to **remember users across sessions**, recall past decisions, maintain knowledge graphs, and operate with human-like episodic continuity — all while remaining within token budget constraints.

---

### Memory Tier Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AGENT MEMORY HIERARCHY                        │
├─────────────────────────────────────────────────────────────────┤
│  TIER 0 │ In-Context Working Memory (current conversation)       │
│         │ ≤ 128K tokens │ Lost on session end                   │
│         │ Implementation: Raw messages array in LLM call         │
├─────────────────────────────────────────────────────────────────┤
│  TIER 1 │ Session Memory (within-session graph)                  │
│         │ Hours to days │ Redis / Zep session store              │
│         │ Implementation: Zep v2 session + entity graph          │
├─────────────────────────────────────────────────────────────────┤
│  TIER 2 │ Episodic Memory (cross-session, user-scoped)           │
│         │ Weeks to months │ Mem0 + pgvector HNSW                 │
│         │ Implementation: Mem0 Memory.add() / Memory.search()    │
├─────────────────────────────────────────────────────────────────┤
│  TIER 3 │ Semantic / Procedural Memory (agent knowledge base)    │
│         │ Permanent │ pgvector + structured KB tables            │
│         │ Implementation: RAG pipeline over domain knowledge     │
└─────────────────────────────────────────────────────────────────┘
```

```mermaid
flowchart TD
    IN["User Input"] --> T0["Tier 0: In-Context\n(current messages)"]
    T0 --> AGENT["Agent LLM Call"]
    AGENT --> OUT["Response"]
    AGENT <-->|"recall + store"| T1["Tier 1: Zep Session\n(entity + temporal graph)"]
    AGENT <-->|"recall + store"| T2["Tier 2: Mem0 Episodic\n(cross-session user memories)"]
    AGENT <-->|"retrieve only"| T3["Tier 3: pgvector RAG\n(domain knowledge base)"]
    T1 -->|"promotes key facts"| T2
    T2 -->|"populates embeddings"| T3
```

---

### 1. Mem0 v2 — Cross-Session Episodic Memory

Mem0 provides a managed memory layer that extracts and stores entities, preferences, and facts from conversations, making them searchable across sessions.

```bash
pip install mem0ai
# OR for self-hosted:
pip install mem0ai[oss]
```

#### Python: Full CRUD Memory Operations

> **Code Blueprint #1** (`python`, 118 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### TypeScript: Mem0 Client

> **Code Blueprint #2** (`typescript`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 2. Letta (MemGPT) — Unbounded In-Context Memory Management

Letta enables LLMs to manage their own memory by providing explicit memory blocks (`core_memory`, `archival_memory`) that the model can read/write through tool calls, effectively giving LLMs unlimited memory.

```bash
pip install letta-client
letta server start  # starts local Letta server on :8283
```

#### Python: Persisted Agent with Custom Memory

> **Code Blueprint #3** (`python`, 55 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 3. Zep v2 — Temporal Memory & User Knowledge Graph

Zep provides a fast memory service with temporal awareness, entity extraction, and user knowledge graph construction. It handles the Tier 1 (session) and bridges to Tier 2 (episodic).

```bash
pip install zep-cloud
# OR self-hosted:
docker run -p 8000:8000 ghcr.io/getzep/zep:latest
```

#### Python: Zep Session + Graph Memory

> **Code Blueprint #4** (`python`, 81 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 4. pgvector + HNSW — Long-Term Episodic Storage

For Tier 2/3 storage, use PostgreSQL with pgvector and HNSW indexes for sub-millisecond similarity search over millions of memory embeddings.

#### SQL Schema

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Episodic memory table
CREATE TABLE agent_memories (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      TEXT NOT NULL,
    agent_id     TEXT,
    content      TEXT NOT NULL,
    embedding    VECTOR(1536) NOT NULL,  -- OpenAI text-embedding-3-small
    tier         SMALLINT NOT NULL DEFAULT 2,  -- 1=session, 2=episodic, 3=semantic
    source       TEXT NOT NULL DEFAULT 'conversation',
    metadata     JSONB NOT NULL DEFAULT '{}',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at   TIMESTAMPTZ              -- NULL = permanent
);

-- HNSW index for cosine similarity (outperforms IVFFlat at recall@10)
CREATE INDEX idx_memories_embedding_hnsw ON agent_memories
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- B-tree for user-scoped filtering
CREATE INDEX idx_memories_user_id ON agent_memories (user_id);

-- Composite for time-scoped recall
CREATE INDEX idx_memories_user_created ON agent_memories (user_id, created_at DESC);
```

#### TypeScript: pgvector Memory Repository

> **Code Blueprint #5** (`typescript`, 77 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### 5. Memory Injection Template — RAG Pipeline Integration

> **Code Blueprint #6** (`typescript`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### 6. Memory CRUD — Full TypeScript Interface

> **Code Blueprint #7** (`typescript`, 85 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory User & Tenant Scoping on All Memory Lookups**:
   - Every semantic, episodic, and working memory query MUST mandate a non-null `userId` or `tenantId` filter (e.g. `WHERE user_id = $1` or `{ user_id }` parameter in Mem0/Letta).
   - Never perform unbounded cross-tenant vector scans or global similarity searches without an explicit tenancy filter.
2. **Relevance Thresholding & Cut-Off (`similarity >= 0.70`)**:
   - Semantic retrieval MUST enforce a strict cosine similarity lower bound (minimum 0.70) to prevent hallucinated or irrelevant memory drift from polluting the model's context window.
3. **Deterministic TTL on Ephemeral Working Context**:
   - Short-term episodic working memories and scratchpads MUST declare an `expiresAt` timestamp or TTL policy to prevent memory bloat and stale context replay.
4. **GDPR / PDP Art. 17 User Right-to-Forget Purge Path**:
   - Every memory architecture MUST provide a verified, atomic `purgeUserMemories(userId)` cascade across working, vector (pgvector/Qdrant), and episodic graph stores.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec agentic-memory-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | HNSW Recall@10 >= 99%, Vector Search Latency P99 < 15ms, strictly user-scoped episodic namespaces, similarity cut-off >= 0.70; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `agentic-memory-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
