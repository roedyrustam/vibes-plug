---
name: xerj-search-expert
description: "XERJ search engine: vector DB, memory store, and 13 embedded MCP tools / Mesin pencari XERJ: vector DB, memory store, dan 13 tool MCP."
author: "Roedy Rustam"
version: "4.8.0"

---

# XERJ Search & Agent Memory Expert / Panduan Ahli Mesin Pencari & Memori Agen XERJ

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 3 - Database & Search Architecture and Phase 4 - Backend APIs & AI Agents) as the unified retrieval and memory engine.
- **Downstream Cooperating Skills**:
  - `search-engine-expert` — Integrating Elasticsearch wire-compatible endpoints, query DSLs, BM25 ranking, and faceted search.
  - `vector-db-rag-expert` — Hybrid search (BM25 + vector RRF), dense vector indexing, and HNSW graph retrieval.
  - `agentic-memory-architect` — Persistent agent episodic memory with `/_memory/{ns}` and namespace partitioning.
  - `mcp-server-architect` — Configuring and routing the 13 built-in Model Context Protocol (MCP) tools via `xerj mcp`.
  - `anti-slop` — Enforcing honest claims, verified benchmark numbers, and zero-hallucination citations.
  - `session-memory-manager` — Store XERJ index definitions and agent memory configuration checkpoints.

### Description
Expert guide for installing, running, autoindexing, and querying **XERJ** — the unified, AI-native search engine, vector database, agent memory store, and log analytics engine written from scratch in Rust (Apache-2.0). XERJ replaces the complex retrieval stack an AI system normally assembles (Elasticsearch + vector database + embedding service + memory store) with a single native binary, speaking both native REST and Elasticsearch 8.x wire protocol (0-failure conformance gate) and exposing 13 native MCP tools.

### Hard Guardrails (Declarative Invariants)
- **Mandatory Autoindex Dry-Run Inspection**: Automated indexing pipelines (`xerj autoindex`) must execute with `--dry-run` inspection first to evaluate file limits and junk accounting before committing disk writes.
- **Namespace-Sanitized Memory Boundaries**: Agent long-term memory operations (`/_memory/{ns}`) must sanitize and isolate namespace identifiers, preventing cross-tenant memory leakage or directory traversal.
- **ES 8.x Wire Protocol 0-Failure Conformance**: Integrations relying on the `:9200` endpoint must adhere strictly to Elasticsearch 8.x wire response specifications without assuming deprecated ES 6/7 mapping types.
- **13 Native MCP Tool Profile Mapping**: Tool calls dispatched to XERJ MCP must strictly validate input arguments against the 13 registered tool schemas (`xerj_search`, `xerj_vector_search`, `xerj_hybrid_search`, etc.).

### Non-Functional Requirements (NFR Contract)
- **Query Latency**: P99 search latency $< 15\text{ ms}$ on indexed corpora up to 10M records.
- **Hybrid Fusion (RRF) Precision**: Reciprocal Rank Fusion must achieve mean reciprocal rank (MRR) $\ge 0.88$ across benchmark queries.

### Key Capabilities

```
┌────────────────────────────────────────────────────────────────────────┐
│                              XERJ ENGINE                               │
│                                                                        │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌────────────┐  │
│  │ xerj autoindex <dir>  │  │ xerj autoindex map    │  │ /_memory/  │  │
│  │ Zero-config indexing  │  │ Self-describing data  │  │ Long-term  │  │
│  │ Sniffs & types data   │  │ Ready-to-use queries  │  │ Agent Mem  │  │
│  └───────────────────────┘  └───────────────────────┘  └────────────┘  │
│                                                                        │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌────────────┐  │
│  │ xerj mcp (13 Tools)   │  │ ES 8.x Wire Protocol  │  │ xerj code  │  │
│  │ Native stdio proxy    │  │ :9200 compatible      │  │ Reference  │  │
│  │ Full AI Agent toolkit │  │ 0-failure YAML gate   │  │ Coding Hub │  │
│  └───────────────────────┘  └───────────────────────┘  └────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Zero-Config Autoindex (`xerj autoindex <folder>`)**:
   - Walks, sniffs content (not just file extensions), samples types, and builds typed, queryable indices.
   - Always run with `--dry-run` first to estimate size and see ignore accounting.
   - Exit codes: `0` complete, `3` completed-with-junk (success; corpus is committed), `4` needs user decision.
2. **Data Map (`xerj autoindex map`)**:
   - Inspects the autoindex catalog and outputs dataset schemas, cardinality, semantic fields, and ready-to-copy curl queries.
3. **Agent Episodic Memory (`/_memory/{ns}`)**:
   - Built-in persistent namespace-isolated agent memory for stateful conversational agents and long-running swarms.
4. **Embedded MCP Server (`xerj mcp`)**:
   - Zero-dependency Model Context Protocol stdio server inside the same binary.

---

### The 13 Native MCP Tools

| Tool Name | Type | Description |
|---|---|---|
| `xerj_search` | Thin Proxy | Full-text BM25 search across indexed fields. |
| `xerj_semantic_search` | Thin Proxy | Semantic search (lexical hash by default; neural Candle BERT when `--embed-mode neural`). |
| `xerj_vector_search` | Thin Proxy | Dense vector search via persisted HNSW graph with exact rescoring. |
| `xerj_hybrid_search` | Thin Proxy | Reciprocal Rank Fusion (RRF) combining BM25 keyword and dense vector scores. |
| `xerj_memory_store` | Thin Proxy | Writes an agent memory observation into namespace `/_memory/{ns}`. |
| `xerj_memory_recall` | Thin Proxy | Recalls relevant agent memory observations from namespace `/_memory/{ns}`. |
| `xerj_brain_overview` | Thin Proxy | High-level topology overview of the deterministic link graph. |
| `xerj_brain_ego` | Thin Proxy | Queries the ego-network and outgoing/incoming edges for a node. |
| `xerj_brain_link` | Thin Proxy | Adds a directed semantic edge between two entities. |
| `xerj_brain_unlink` | Thin Proxy | Removes a directed edge between two entities. |
| `xerj_plan` | Thin Proxy | Invokes the deterministic rule-based query planner (`POST /_ask`). |
| `xerj_map` | Catalog Reader | Returns the autoindex catalog and per-index field mappings. |
| `xerj_code_search` | Rich Pipeline | Reference-coding search with staleness checks and licence attribution. |

---

### MCP Client Configurations

#### 1. Antigravity IDE (`.agents/mcp.json` or `~/.gemini/config/mcp.json`)
```json
{
  "mcpServers": {
    "xerj": {
      "command": "xerj",
      "args": ["mcp"],
      "env": {
        "XERJ_URL": "http://localhost:9200"
      }
    }
  }
}
```
*Note for Windows:* If `xerj` is not in system PATH, use absolute path: `%LOCALAPPDATA%\\Programs\\xerj\\xerj.exe`. Add `"XERJ_AUTH": "ApiKey <key>"` if auth is enabled.

#### 2. Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "xerj": {
      "command": "/usr/local/bin/xerj",
      "args": ["mcp"],
      "env": {
        "XERJ_URL": "http://127.0.0.1:9200"
      }
    }
  }
}
```

#### 3. Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "xerj": {
      "command": "xerj",
      "args": ["mcp"],
      "env": {
        "XERJ_URL": "http://localhost:9200"
      }
    }
  }
}
```

---

### Invariants & Anti-Slop Honesty Rules
1. **Embedding Mode Transparency**: The default embedder is **lexical feature-hashing**. Never describe default output as neural or semantic transformer embeddings unless the node runs with `--embed-mode neural`.
2. **Deterministic Link Graph**: `xerj_brain_*` tools operate a deterministic link index, not a full graph database.
3. **Verified Measurements**: Always quote measured benchmarks (e.g. from `scripts/bench/` or `demo/playbooks/SCORECARD.md`); never fabricate unverified speedup ratios.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec xerj-search-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 Query Latency < 15ms, 100% Row Level Security (RLS) coverage on multi-tenant tables, explicit B-Tree indexes on all Foreign Keys; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `xerj-search-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
