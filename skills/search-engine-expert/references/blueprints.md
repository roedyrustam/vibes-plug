# search-engine-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Level 1: Native PostgreSQL Full-Text Search (Zero Extra Infrastructure)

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

<a name="blueprint-2"></a>
## Blueprint 2: Level 2: Dedicated Typo-Tolerant Engine (Typesense 2026)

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

<a name="blueprint-3"></a>
## Blueprint 3: Level 3: Deterministic Reciprocal Rank Fusion (RRF) Hybrid Merger (TypeScript)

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

<a name="blueprint-4"></a>
## Blueprint 4: Level 4: Zero-Downtime Blue/Green Collection Alias Reindexer (TypeScript)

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
