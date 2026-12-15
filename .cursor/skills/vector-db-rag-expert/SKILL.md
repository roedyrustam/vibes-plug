---
name: vector-db-rag-expert
description: "High-performance Vector DBs, Deep RAG, pgvector HNSW, and re-ranking / Vector DB performa tinggi, Deep RAG, pgvector HNSW, dan re-ranking."
author: "Roedy Rustam"
version: "5.2.0"

---

# Vector DB & Deep RAG Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream AI Models & Embeddings**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `vercel-ai-sdk-expert`
- **Database & Storage Engines**: `database-orm-expert`, `graph-rag-knowledge-expert`, `search-engine-expert`
- **Retrieval & Pipeline Tooling**: `xerj-search-expert`, `llm-finops-router`, `kv-cache-prefix-optimizer`
- **Security & Quality**: `prompt-injection-firewall`, `ai-safety-governance-expert`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Purpose & Overview
Production-grade architectural guide for Vector Databases (PostgreSQL `pgvector 0.8+`, Qdrant, LanceDB, Pinecone), Deep RAG indexing strategies, HNSW iterative search, **Contextual Retrieval** (Anthropic 2026 standard), **Reciprocal Rank Fusion (RRF)** hybrid retrieval, **Cross-Encoder Re-ranking** (FlashRank, BGE-Reranker-v2), and **Late Chunking** to eliminate context fragmentation.

### Key Capabilities
1. **pgvector 0.8+ & Halfvec / Sparsevec**: High-dimensional vector storage with 50% RAM savings using `halfvec`, native BM25 sparse vectors via `sparsevec`, and iterative HNSW index scans with metadata filtering.
2. **Contextual Retrieval (Anthropic 2026 Standard)**: Prepend 50-100 token LLM-generated document context to each chunk before embedding and BM25 indexing, reducing failed retrieval rates by up to 67%.
3. **Reciprocal Rank Fusion (RRF)**: Combining sparse keyword BM25 ranks with dense semantic vector ranks using $RRF(d) = \sum \frac{1}{k + rank(d)}$ ($k = 60$).
4. **Cross-Encoder Re-ranking**: Two-stage retrieval pipeline: retrieve Top-50 candidates via fast hybrid search, then re-rank down to Top-5 using a cross-encoder model to maximize NDCG@10.
5. **Late Chunking**: Embed long-context documents in full before pooling token embeddings into individual chunks, preserving document-level semantics across boundaries.

---

### Production Implementation Recipes

#### Recipe 1: Contextual Chunk Prepending before Vector Indexing
> **Code Blueprint #1** (`typescript`, 56 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Recipe 2: Reciprocal Rank Fusion (RRF) Hybrid Search with Drizzle ORM
> **Code Blueprint #2** (`typescript`, 54 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Recipe 3: Cross-Encoder Re-Ranking Pipeline with FlashRank
> **Code Blueprint #3** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Reciprocal Rank Fusion Over Naive Score Summation**:
   - Hybrid search combining lexical BM25 and dense vector cosine similarity MUST use Reciprocal Rank Fusion ($RRF = 1 / (60 + rank)$) or normalized score distribution. Never naively add raw cosine similarity to lexical BM25 counts.
2. **Deterministic Distance Operator Parity**:
   - Vector distance calculations in SQL MUST match the embedding normalization: use `<=>` (cosine distance) for unit-normalized vectors and `<#>` (negative inner product) for unnormalized dot product spaces.
3. **Mandatory Index Maintenance on Mass Deletion**:
   - Tables utilizing HNSW indexes (`m = 16`, `ef_construction = 64`) MUST schedule a `REINDEX` or vacuum after deletes exceeding 10% of total rows to prevent graph index degradation.
4. **Two-Stage Re-Ranking on Candidate Windows**:
   - Production RAG pipelines MUST retrieve an expanded candidate set (e.g. top 25-50 candidates) before applying a cross-encoder model to distill down to top 3-5 high-relevance chunks.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `vector-db-rag-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
