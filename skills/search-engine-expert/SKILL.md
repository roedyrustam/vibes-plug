---
name: search-engine-expert
description: "Full-text search engines: Typesense, Meilisearch, and Elasticsearch / Mesin pencarian full-text: Typesense, Meilisearch, Elasticsearch."
author: "Roedy Rustam"
version: "5.2.0"

---

# Search Engine & Full-Text Retrieval Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Data & Schemas**: `database-orm-expert`, `data-pipeline-etl-expert`
- **Vector & Hybrid Search**: `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `xerj-search-expert`
- **Domain Applications**: `ecommerce-expert`, `headless-cms-expert`
- **Frontend & Performance**: `senior-frontend`, `performance-web-vitals`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `geospatial-maps-expert`, `olap-columnar-analytics-expert`

### Description
Production guide for high-performance search engines, typo-tolerant autocomplete, faceted navigation, and hybrid retrieval. Covers native PostgreSQL Full-Text Search (`tsvector`, GIN index, `pg_trgm`), dedicated search engines (Typesense, Meilisearch), enterprise distributed clusters (OpenSearch/Elasticsearch), and hybrid search using Reciprocal Rank Fusion (RRF) to merge keyword matching with semantic vector embeddings.

### Trigger Conditions
- Implementing instant autocomplete or search-as-you-type beyond simple SQL `LIKE %query%` filters.
- Setting up faceted e-commerce product navigation (filtering by category, price ranges, ratings).
- Choosing between PostgreSQL built-in FTS vs dedicated clusters (Typesense/Meilisearch).
- Achieving sub-50ms search latency across millions of records.
- Implementing hybrid search combining dense vectors with sparse BM25 / full-text scores.

### Level 1: Native PostgreSQL Full-Text Search (Zero Extra Infrastructure)

> **Code Blueprint #1** (`sql`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Level 2: Dedicated Typo-Tolerant Engine (Typesense 2026)

> **Code Blueprint #2** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Reciprocal Rank Fusion (RRF) Hybrid Formula
When blending keyword search with vector semantic search, apply RRF to avoid score calibration drift:
$$\text{RRF Score}(d) = \sum_{m \in M} \frac{1}{60 + r_m(d)}$$
Where $r_m(d)$ is the 1-based rank of document $d$ in system $m$ (BM25 or Dense Vector).

### Level 3: Deterministic Reciprocal Rank Fusion (RRF) Hybrid Merger (TypeScript)
Combine lexical BM25 results (Typesense/Postgres FTS) with dense vector search results without brittle min-max score normalization:

> **Code Blueprint #3** (`typescript`, 59 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Level 4: Zero-Downtime Blue/Green Collection Alias Reindexer (TypeScript)
Never mutate a live search collection schema in place. Build a timestamped shadow collection, bulk-import documents, and atomically flip the collection alias:

> **Code Blueprint #4** (`typescript`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Ban Unindexed SQL `LIKE '%term%'` Wildcard Scans**: Never run leading-wildcard `LIKE '%query%'` or `ILIKE '%query%'` on production tables >10,000 rows without a `GIN` (`tsvector` or `gin_trgm_ops`) index.
- **Multi-Tenant Scoped Search Keys**: Never expose master search admin API keys to browser clients; mint HMAC-signed scoped search tokens enforcing `filter_by: tenant_id:=${tenantId}`.
- **Zero-Downtime Alias Swapping**: Schema migrations on Typesense, Meilisearch, or OpenSearch must build a new versioned index and swap the alias atomically rather than dropping a live index.
- **Reciprocal Rank Fusion (RRF) for Hybrid Search**: Merge lexical BM25 and dense vector rankings using RRF ($k = 60$) instead of arbitrary raw score addition.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `search-engine-expert` with `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `formal-spec-z3-verifier`, `zero-tech-debt-auditor` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Never emit bare CRUD tables: enforce PostgreSQL RLS, explicit B-Tree indexes on foreign keys, in-memory `vibes db:eval` DDL simulation, and ReBAC authorization checks.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `search-engine-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
