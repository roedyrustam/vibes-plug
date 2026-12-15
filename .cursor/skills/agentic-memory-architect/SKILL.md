---
name: agentic-memory-architect
description: "Long-term episodic memory (Mem0, Letta) and pgvector HNSW storage / Memori episodik jangka panjang (Mem0, Letta) dan storage pgvector."
author: "Roedy Rustam"
version: "5.2.0"

---

# Agentic Memory Architect & Episodic Memory Guide

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Agent Swarms & Multi-Agent State**: `multi-agent-orchestration`, `pydantic-ai-expert`, `speculative-multi-draft-synthesizer`
- **Short-Term Context & Checkpoints**: `session-memory-manager`, `kv-cache-prefix-optimizer`
- **Vector Storage & Long-Term Retrieval**: `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `database-orm-expert`
- **Inference & LLM Routing**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `llm-finops-router`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `anti-slop`, `compliance-gdpr-privacy-expert`

---

### Purpose

Design and implement persistent, multi-tier memory systems for autonomous AI agents that transcend simple context windows. Enable agents to **remember users across sessions**, recall past decisions, maintain knowledge graphs, and operate with human-like episodic continuity — all while remaining within token budget constraints.

---

### Memory Tier Architecture

> **Code Blueprint #9** (`text`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-9).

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

> **Code Blueprint #8** (`sql`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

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


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `agentic-memory-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
