---
name: graph-rag-knowledge-expert
description: "Knowledge Graphs, GraphRAG, Neo4j, and multi-hop relational search / Knowledge Graph, GraphRAG, Neo4j, dan pencarian relasional multi-hop."
author: "Roedy Rustam"
version: "5.2.0"

---

# GraphRAG & Knowledge Graph Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Vector & Hybrid Engines**: `vector-db-rag-expert`, `search-engine-expert`, `xerj-search-expert`
- **Relational & Graph Storage**: `database-orm-expert`, `living-codebase-ast-graph`
- **LLM Reasoning & Pipelines**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `kv-cache-prefix-optimizer`
- **Security & Hallucination Guardrails**: `ai-safety-governance-expert`, `prompt-injection-firewall`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Description
Expert guide for implementing Knowledge Graph-augmented Retrieval (GraphRAG), solving the fatal weaknesses of vector search: multi-hop reasoning, relationship discovery, and global corpus understanding. Covers Microsoft GraphRAG, Neo4j Text2Cypher, FalkorDB, and hybrid Vector + Graph retrieval pipelines.

### Trigger Conditions
- Complex multi-hop queries where entities are linked through multiple intermediate nodes.
- High hallucination rate using standard vector RAG on interconnected data.
- Global corpus queries requiring domain-wide thematic summarization across thousands of documents.
- Enterprise knowledge bases containing explicitly structured relational entities (e.g., organizations, code dependencies, regulatory rules).

---

## 1. Why GraphRAG Over Pure Vector Search?

| Capability | Pure Vector Search (RAG) | GraphRAG (Graph + Vector) |
| :--- | :--- | :--- |
| **Direct Similarity ("What is X?")** | 🟢 Fast, accurate | 🟢 High accuracy |
| **Multi-Hop Traversal ("How does X affect Z via Y?")** | 🔴 Blind (returns fragmented chunks) | 🟢 Explores interconnected graph edges |
| **Global Corpus Query ("What are the main themes across all documents?")** | 🔴 Fails (limited to Top-K chunks) | 🟢 Hierarchical Community Summaries |
| **Hallucination Rate on Complex Queries** | 🔴 Moderate to High (context stitching) | 🟢 Grounded in explicit knowledge edges |

---

## 2. Production Recipe: Text2Cypher Knowledge Graph Querying (TypeScript)

Using Neo4j with deterministic schema introspection, preventing arbitrary syntax hallucinations.

> **Code Blueprint #1** (`typescript`, 55 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).cypher|```$/g, '');

    // 3. Execute with read-only transaction
    const session = this.driver.session({ defaultAccessMode: neo4j.session.READ });
    try {
      const res = await session.run(sanitizedCypher);
      return res.records.map((r) => r.toObject());
    } finally {
      await session.close();
    }
  }

  public async close(): Promise<void> {
    await this.driver.close();
  }
}
```

---

## 3. Production Recipe: Entity & Relation Extraction (Python)

```python
# graph_extractor.py - Structured Entity & Relation Extraction
from typing import List
from pydantic import BaseModel, Field
import instructor
from openai import OpenAI

client = instructor.from_openai(OpenAI())

class Entity(BaseModel):
    name: str = Field(description="Normalized entity name, uppercase")
    type: str = Field(description="ORGANIZATION, PERSON, TECHNOLOGY, CONCEPT, LOCATION")
    description: str = Field(description="Summary of entity role")

class Relationship(BaseModel):
    source_entity: str
    target_entity: str
    relation_type: str = Field(description="USES, DEVELOPS, OWNS, LOCATED_IN, DEPENDS_ON")
    weight: float = Field(default=1.0, ge=0.0, le=1.0)
    description: str

class KnowledgeGraph(BaseModel):
    entities: List[Entity]
    relationships: List[Relationship]

def extract_knowledge_graph(document_text: str) -> KnowledgeGraph:
    """Extracts entities and relationships from raw text into structured schema."""
    # Availability Fallback Invariant: Gemini 4 Argon -> Gemini 3.8 Flash
    try:
        return client.chat.completions.create(
            model="gemini-4-argon",
            response_model=KnowledgeGraph,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Extract all named entities and factual relationships between them. "
                        "Ensure entity names are canonicalized and relationships are directed."
                    ),
                },
                {"role": "user", "content": document_text},
            ],
            temperature=0.0,
        )
    except Exception:
        return client.chat.completions.create(
            model="gemini-3.8-flash",
            response_model=KnowledgeGraph,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Extract all named entities and factual relationships between them. "
                        "Ensure entity names are canonicalized and relationships are directed."
                    ),
                },
                {"role": "user", "content": document_text},
            ],
            temperature=0.0,
        )
> **Code Blueprint #2** (`text`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).typescript
// src/lib/graph/cypher-firewall.ts
const FORBIDDEN_CYPHER_MUTATIONS =
  /\b(CREATE|MERGE|DELETE|DETACH|SET|REMOVE|DROP|LOAD\s+CSV|CALL\s+dbms|CALL\s+apoc\.periodic)\b/i;

const UNBOUNDED_STAR_HOP = /\[\s*[a-zA-Z0-9_]*\s*\*\s*\]/;

export interface ValidatedCypherQuery {
  readonly cypher: string;
  readonly params: Record<string, unknown>;
}

export function assertReadOnlyTenantCypher(
  rawCypher: string,
  tenantId: string,
  maxRows = 50
): ValidatedCypherQuery {
  const cleaned = rawCypher.trim().replace(/^```(?:cypher)?|```$/gi, '').trim();

  if (!cleaned) {
    throw new Error('CYPHER_FIREWALL_REJECTED: Empty Cypher query.');
  }
  if (FORBIDDEN_CYPHER_MUTATIONS.test(cleaned)) {
    throw new Error('CYPHER_FIREWALL_REJECTED: Mutating or administrative Cypher clause detected.');
  }
  if (UNBOUNDED_STAR_HOP.test(cleaned)) {
    throw new Error('CYPHER_FIREWALL_REJECTED: Unbounded variable-length path [*] is prohibited; cap hops to [*1..3].');
  }
  if (!cleaned.includes('$tenantId')) {
    throw new Error('CYPHER_FIREWALL_REJECTED: Query must bind $tenantId for multi-tenant subgraph isolation.');
  }

  const hasLimit = /\bLIMIT\s+\d+/i.test(cleaned);
  const boundedCypher = hasLimit ? cleaned : `${cleaned}\nLIMIT ${maxRows}`;

  return {
    cypher: boundedCypher,
    params: { tenantId },
  };
}
```

---

## 6. Production Recipe: Hybrid Vector + 2-Hop Subgraph Context Assembler (TypeScript)

Combine top-K vector chunk hits with their 2-hop knowledge graph neighborhood under a strict token budget:

```typescript
// src/lib/graph/hybrid-subgraph-assembler.ts
export interface GraphEdgeFact {
  readonly source: string;
  readonly relation: string;
  readonly target: string;
  readonly weight: number;
}

export interface VectorChunkHit {
  readonly chunkId: string;
  readonly text: string;
  readonly similarity: number;
}

export function assembleGraphRagContextWindow(
  chunks: readonly VectorChunkHit[],
  edges: readonly GraphEdgeFact[],
  maxCharBudget = 12000
): { contextMarkdown: string; includedChunks: number; includedEdges: number } {
  const sortedEdges = [...edges].sort((a, b) => b.weight - a.weight);
  const sortedChunks = [...chunks].sort((a, b) => b.similarity - a.similarity);

  const lines: string[] = ['### Knowledge Graph Relational Facts'];
  let usedChars = lines[0].length;
  let includedEdges = 0;

  for (const edge of sortedEdges) {
    const factLine = `- (${edge.source}) -[${edge.relation} (w=${edge.weight.toFixed(2)})]-> (${edge.target})`;
    if (usedChars + factLine.length > maxCharBudget * 0.45) break;
    lines.push(factLine);
    usedChars += factLine.length + 1;
    includedEdges++;
  }

  lines.push('\n### Grounded Document Chunks');
  let includedChunks = 0;

  for (const chunk of sortedChunks) {
    const block = `[Chunk ${chunk.chunkId} | sim=${chunk.similarity.toFixed(3)}]: ${chunk.text}`;
    if (usedChars + block.length > maxCharBudget) break;
    lines.push(block);
    usedChars += block.length + 1;
    includedChunks++;
  }

  return {
    contextMarkdown: lines.join('\n'),
    includedChunks,
    includedEdges,
  };
}
```

### Hard Guardrails (Declarative Invariants)
- **Deterministic Read-Only Cypher Firewall**: Every LLM-generated Text2Cypher query must pass a deterministic regex/AST firewall rejecting `CREATE`, `MERGE`, `DELETE`, `DETACH`, `SET`, `REMOVE`, and `DROP` before reaching `session.run()`, in addition to `neo4j.session.READ`.
- **Bounded Multi-Hop Traversal Depth**: Prohibit unbounded variable-length patterns (`-[*]->`); explicitly cap traversal depth to `[*1..3]` and enforce a hard `LIMIT` clause (`<= 100` records).
- **Tenant Subgraph Isolation**: Every multi-tenant GraphRAG query must parameterize and filter nodes/edges by `$tenantId` to prevent cross-tenant knowledge graph leakage.
- **Canonical Entity Resolution**: Normalize extracted entity names (uppercase/trimmed + embedding cosine similarity deduplication) before upserting nodes to prevent fragmented duplicate vertices.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `graph-rag-knowledge-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
