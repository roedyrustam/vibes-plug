---
name: search-engine-expert
description: "Full-text search engines: Typesense, Meilisearch, and Elasticsearch / Mesin pencarian full-text: Typesense, Meilisearch, Elasticsearch."
author: "Roedy Rustam"
version: "4.8.0"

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

```sql
-- Enable trigram extension for typo tolerance and fuzzy matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create articles table with an automated tsvector generated column
CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(64) NOT NULL,
  search_tokens TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'B')
  ) STORED
);

-- Crucial: GIN index for full-text queries & Trigram index for typos
CREATE INDEX IF NOT EXISTS idx_articles_fts ON articles USING GIN (search_tokens);
CREATE INDEX IF NOT EXISTS idx_articles_title_trgm ON articles USING GIN (title gin_trgm_ops);

-- Fast ranked query with typo fallback
SELECT 
  id, 
  title, 
  ts_rank_cd(search_tokens, websearch_to_tsquery('english', :query)) AS rank,
  similarity(title, :query) AS sim_score
FROM articles
WHERE search_tokens @@ websearch_to_tsquery('english', :query)
   OR title % :query
ORDER BY rank DESC, sim_score DESC
LIMIT 20;
```

### Level 2: Dedicated Typo-Tolerant Engine (Typesense 2026)

```typescript
// src/lib/search/typesense-client.ts
import Typesense from 'typesense';

export const typesenseClient = new Typesense.Client({
  nodes: [{ host: process.env.TYPESENSE_HOST || 'localhost', port: 8108, protocol: 'http' }],
  apiKey: process.env.TYPESENSE_API_KEY!,
  connectionTimeoutSeconds: 2,
});

export async function searchProducts(searchTerm: string, selectedCategory?: string, maxPrice?: number) {
  const filterConditions: string[] = [];
  if (selectedCategory) filterConditions.push(`category:=${selectedCategory}`);
  if (maxPrice) filterConditions.push(`price:<=${maxPrice}`);

  const searchParams = {
    q: searchTerm || '*',
    query_by: 'name,description,brand',
    query_by_weights: '3,2,1',
    filter_by: filterConditions.join(' && '),
    facet_by: 'category,brand,price',
    sort_by: '_text_match:desc,rating:desc',
    num_typos: 2,
    per_page: 24,
  };

  const results = await typesenseClient.collections('products').documents().search(searchParams);
  return {
    hits: results.hits?.map((h: any) => h.document) || [],
    facets: results.facet_counts || [],
    found: results.found,
  };
}
```

### Reciprocal Rank Fusion (RRF) Hybrid Formula
When blending keyword search with vector semantic search, apply RRF to avoid score calibration drift:
$$\text{RRF Score}(d) = \sum_{m \in M} \frac{1}{60 + r_m(d)}$$
Where $r_m(d)$ is the 1-based rank of document $d$ in system $m$ (BM25 or Dense Vector).

### Level 3: Deterministic Reciprocal Rank Fusion (RRF) Hybrid Merger (TypeScript)
Combine lexical BM25 results (Typesense/Postgres FTS) with dense vector search results without brittle min-max score normalization:

```typescript
// src/lib/search/hybrid-rrf-merger.ts
export interface RankedSearchHit<T> {
  readonly id: string;
  readonly document: T;
  readonly sourceScore: number;
}

export interface FusedSearchHit<T> {
  readonly id: string;
  readonly document: T;
  readonly rrfScore: number;
  readonly lexicalRank: number | null;
  readonly vectorRank: number | null;
}

export function fuseHybridSearchResults<T>(
  lexicalHits: readonly RankedSearchHit<T>[],
  vectorHits: readonly RankedSearchHit<T>[],
  kConstant = 60,
  topK = 24
): FusedSearchHit<T>[] {
  const fusedMap = new Map<
    string,
    { document: T; rrfScore: number; lexicalRank: number | null; vectorRank: number | null }
  >();

  lexicalHits.forEach((hit, index) => {
    const rank = index + 1;
    const contribution = 1 / (kConstant + rank);
    fusedMap.set(hit.id, {
      document: hit.document,
      rrfScore: contribution,
      lexicalRank: rank,
      vectorRank: null,
    });
  });

  vectorHits.forEach((hit, index) => {
    const rank = index + 1;
    const contribution = 1 / (kConstant + rank);
    const existing = fusedMap.get(hit.id);
    if (existing) {
      existing.rrfScore += contribution;
      existing.vectorRank = rank;
    } else {
      fusedMap.set(hit.id, {
        document: hit.document,
        rrfScore: contribution,
        lexicalRank: null,
        vectorRank: rank,
      });
    }
  });

  return Array.from(fusedMap.entries())
    .map(([id, entry]) => ({ id, ...entry }))
    .sort((a, b) => b.rrfScore - a.rrfScore)
    .slice(0, topK);
}
```

### Level 4: Zero-Downtime Blue/Green Collection Alias Reindexer (TypeScript)
Never mutate a live search collection schema in place. Build a timestamped shadow collection, bulk-import documents, and atomically flip the collection alias:

```typescript
// src/lib/search/zero-downtime-reindex.ts
import { typesenseClient } from './typesense-client';

export async function reindexProductsZeroDowntime(
  documents: Record<string, unknown>[],
  aliasName = 'products'
): Promise<{ activeCollection: string; indexedCount: number }> {
  const timestamp = Date.now();
  const nextCollectionName = `${aliasName}_v_${timestamp}`;

  await typesenseClient.collections().create({
    name: nextCollectionName,
    fields: [
      { name: 'id', type: 'string' },
      { name: 'tenant_id', type: 'string', facet: true },
      { name: 'name', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'brand', type: 'string', facet: true },
      { name: 'category', type: 'string', facet: true },
      { name: 'price', type: 'float', facet: true },
      { name: 'rating', type: 'float' },
    ],
    default_sorting_field: 'rating',
  });

  if (documents.length > 0) {
    await typesenseClient
      .collections(nextCollectionName)
      .documents()
      .import(documents, { action: 'upsert' });
  }

  let previousCollectionName: string | null = null;
  try {
    const existingAlias = await typesenseClient.aliases(aliasName).retrieve();
    previousCollectionName = existingAlias.collection_name;
  } catch {
    previousCollectionName = null;
  }

  await typesenseClient.aliases().upsert(aliasName, {
    collection_name: nextCollectionName,
  });

  if (previousCollectionName && previousCollectionName !== nextCollectionName) {
    await typesenseClient.collections(previousCollectionName).delete();
  }

  return { activeCollection: nextCollectionName, indexedCount: documents.length };
}
```

### Hard Guardrails (Declarative Invariants)
- **Ban Unindexed SQL `LIKE '%term%'` Wildcard Scans**: Never run leading-wildcard `LIKE '%query%'` or `ILIKE '%query%'` on production tables >10,000 rows without a `GIN` (`tsvector` or `gin_trgm_ops`) index.
- **Multi-Tenant Scoped Search Keys**: Never expose master search admin API keys to browser clients; mint HMAC-signed scoped search tokens enforcing `filter_by: tenant_id:=${tenantId}`.
- **Zero-Downtime Alias Swapping**: Schema migrations on Typesense, Meilisearch, or OpenSearch must build a new versioned index and swap the alias atomically rather than dropping a live index.
- **Reciprocal Rank Fusion (RRF) for Hybrid Search**: Merge lexical BM25 and dense vector rankings using RRF ($k = 60$) instead of arbitrary raw score addition.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `search-engine-expert` with `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `formal-spec-z3-verifier`, `zero-tech-debt-auditor` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Never emit bare CRUD tables: enforce PostgreSQL RLS, explicit B-Tree indexes on foreign keys, in-memory `vibes db:eval` DDL simulation, and ReBAC authorization checks.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec search-engine-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 Query Latency < 15ms, 100% Row Level Security (RLS) coverage on multi-tenant tables, explicit B-Tree indexes on all Foreign Keys; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `search-engine-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
