---
name: deep-research-analyst
description: "Autonomous deep research, evidence graph synthesis, citation checks / Riset mendalam otonom, sintesis bukti, dan verifikasi sitasi."
author: "Roedy Rustam"
version: "4.8.0"

---

# Deep Research Analyst (2026 Autonomous Research Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 1 - Product Discovery, PRD & Architecture Selection) to resolve critical technical unknowns.
- **Downstream Cooperating Skills**:
  - `web-scraper` — Multi-strategy web content extraction and anti-bot bypass.
  - `browser-automation-expert` — Headless browser execution and interactive evidence gathering.
  - `prd-architect` — Integrate research findings into grounded PRD specifications and NFRs.
  - `multi-agent-orchestration` — Lead Intelligence Subagent in fan-out / fan-in research swarms.
  - `session-memory-manager` — Store evidence dossiers, citation maps, and research state checkpoints.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `synthetic-data-finetuning-expert`, `graph-rag-knowledge-expert`

### Description
Production guide for architecting and executing autonomous **Deep Research** pipelines. Unlike simple one-shot retrieval (RAG), Deep Research operates as a goal-directed autonomous loop: decomposing queries into multi-perspective sub-questions, crawling and scraping academic/technical sources, scoring source credibility, cross-verifying facts across multiple independent citations, constructing an evidence graph, and synthesizing comprehensive, citation-grounded intelligence briefs.

**Swarm Synergy:** Within the **Fan-Out / Fan-In Research Swarm**, this skill acts as the Lead Intelligence Subagent. It is deployed in Phase 1 (Discovery & PRD) to gather ground truth, audit competitor architectures, and resolve high-risk technical unknowns before code is written.

### Trigger Conditions
- Requiring deep, multi-source investigation before architectural decision-making.
- Benchmarking libraries, database engines, or cloud architectures with empirical data.
- Building autonomous research agents, competitive intelligence scrapers, or literature synthesis tools.
- Eliminating LLM hallucinations in high-stakes technical or business documentation.
- Synthesizing complex multi-page web information into structured, cited intelligence reports.

### Deep Research Operational Workflow

```
1. QUERY DECOMPOSITION & HYPOTHESIS FORMULATION
   [User Objective] ──► [Query Expander] ──┬──► Sub-query A (Technical Specs)
                                           ├──► Sub-query B (Benchmarks & Limitations)
                                           └──► Sub-query C (Community Issues & Regressions)

2. RECURSIVE SOURCE DISCOVERY & CRAWLING
   [Sub-queries] ──► [Crawl4AI / Firecrawl / SerpAPI] ──► Raw Markdown / HTML Sources

3. SOURCE CREDIBILITY & FACT TRIANGULATION
   Raw Documents ──► [Evidence Evaluator] ──► Triangulate Facts (>= 2 Independent Sources)
                                          ──► Discard Low-Trust / SEO-Spam Content

4. EVIDENCE GRAPH SYNTHESIS & REPORTING
   Verified Facts ──► [Synthesizer Node] ──► Structured Report with Clickable Markdown Citations
```

### Core Implementation Guidelines

#### 1. Recursive Query Decomposer (Python / TypeScript)
Break high-level user requests into diverse search vectors targeting technical documentation, GitHub issues, and benchmarks:
```typescript
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

interface ResearchPlan {
  coreObjective: string;
  subQueries: Array<{
    query: string;
    focus: 'architecture' | 'benchmarks' | 'security' | 'pitfalls';
    expectedSourceType: 'docs' | 'github_repo' | 'benchmark_paper';
  }>;
}

export async function decomposeResearchQuery(userPrompt: string): Promise<ResearchPlan> {
  // Invariant: Gemini 4 Argon primary with automatic fallback to Gemini 3.8 Flash
  let modelInstance;
  try {
    modelInstance = google('gemini-4-argon');
  } catch (err) {
    console.warn('[DeepResearch] Gemini 4 Argon unavailable. Falling back to Gemini 3.8 Flash:', err);
    modelInstance = google('gemini-3.8-flash');
  }

  const { object } = await generateObject({
    model: modelInstance,
    schema: z.object({
      coreObjective: z.string(),
      subQueries: z.array(z.object({
        query: z.string().describe('Precise keyword search query with technical operators'),
        focus: z.enum(['architecture', 'benchmarks', 'security', 'pitfalls']),
        expectedSourceType: z.enum(['docs', 'github_repo', 'benchmark_paper']),
      })).min(3).max(6),
    }),
    prompt: `Analyze the following research objective and decompose it into 4-6 targeted, non-overlapping search vectors: "${userPrompt}"`,
  });

  return object;
}
```

#### 2. Python Implementation: Autonomous Extraction
```python
from crawl4ai import AsyncWebCrawler, CrawlerRunConfig, CacheMode
from pydantic import BaseModel, Field
from pydantic_ai import Agent

class ResearchFinding(BaseModel):
    claim: str = Field(description="Technical claim extracted")
    confidence: float = Field(ge=0, le=1, description="Confidence score")
    source_url: str = Field(description="Source URL")
    corroborating_sources: list[str] = Field(default_factory=list)

# Invariant: Try Gemini 4 Argon with graceful fallback to Gemini 3.8 Flash
try:
    research_agent = Agent(
        'google-gla:gemini-4-argon',
        result_type=list[ResearchFinding],
        system_prompt="Extract and verify technical claims with confidence scores."
    )
except Exception:
    research_agent = Agent(
        'google-gla:gemini-3.8-flash',
        result_type=list[ResearchFinding],
        system_prompt="Extract and verify technical claims with confidence scores."
    )

async def deep_research(query: str) -> list[ResearchFinding]:
    config = CrawlerRunConfig(cache_mode=CacheMode.BYPASS)
    async with AsyncWebCrawler() as crawler:
        result = await crawler.arun(url=f"https://search-url/{query}", config=config)
        findings = await research_agent.run(result.markdown)
        return findings.data
```

#### 3. Vector Store Caching for Intermediate Results
Caching intermediate research results in vector stores prevents redundant crawling and accelerates knowledge retrieval:
- **Storage:** Use `pgvector` or local `FAISS` for caching crawled page embeddings.
- **Deduplication:** Deduplicate sources via cosine similarity before processing.
- **Invalidation:** Implement TTL-based cache invalidation for time-sensitive research (e.g., fast-moving API docs).
- **Example Flow:**
  ```python
  # Store page chunks in vector store
  vector_store.add_texts(chunks, metadata=[{"url": url, "timestamp": now}])
  # Retrieve similar past findings
  cached = vector_store.similarity_search(query, k=3, filter={"ttl_valid": True})
  ```

#### 4. Episodic Research Memory
Maintain research memory across sessions to build continuous intelligence:
- **Storage:** Store research dossiers as episodic memories in `session-memory-manager`.
- **Knowledge Graphs:** Build cumulative knowledge graphs from multiple research sessions, linking related concepts over time.
- **Cross-referencing:** Cross-reference past findings with new queries to compound understanding without starting from scratch.

#### 5. Source Credibility & Fact Triangulation Protocol
Never accept a claim from a single unverified blog post. Require citation triangulation:
- **Tier 1 (Highest Confidence):** Official documentation, source code repositories, peer-reviewed benchmarks, RFCs.
- **Tier 2 (Medium Confidence):** Production engineering blogs (Uber, Netflix, Cloudflare), maintainer posts.
- **Tier 3 (Verify Required):** Forum discussions, social threads, unverified community tutorials.
- **Rule of Triangulation:** Any non-trivial technical claim must be confirmed by at least two independent sources or verified against raw benchmark code.

#### 6. Structured Evidence Graph Output
Every research brief produced by this skill must adhere to the following markdown template:
```markdown
# [Topic] — Deep Research & Evidence Dossier

## Executive Summary
- Concise 3-5 bullet takeaway synthesis.

## Evidence Matrix
| Technical Claim | Verified Status | Confidence (0-100%) | Primary Source | Corroborating Source |
|---|---|---|---|---|
| Claim Description | Confirmed / Disputed | 95% | [Source A](url) | [Source B](url) |

## Trade-off Analysis & Key Risks
- Concrete architectural trade-offs, cold-start latencies, memory footprint, or pricing cliff.

## Recommended Architectural Decision
- Prescriptive guidance for implementation swarms with justification.
```

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Multi-Source Fact Triangulation**:
   - High-impact technical claims (latency benchmarks, breaking changes, API limits) MUST be corroborated across at least two independent primary or secondary sources. Single-source claims must be flagged explicitly as `status: 'unverified'`.
2. **Strict Verification of Source URL Citations**:
   - Every citation MUST provide a concrete, accessible URL. Fabricating synthetic markdown links or citations (`[Source](https://example.com/fake)`) is strictly prohibited under Anti-Slop directives.
3. **Prohibition of Eyeballed / Hallucinated Benchmark Numbers**:
   - Performance benchmarks and metrics MUST cite reproducible source runs or official technical publications. Eyeballing synthetic numbers (e.g. "300% faster") without empirical reference is forbidden.
4. **Structured Evidence Dossier Output**:
   - Research briefs MUST format findings in structured tables containing Technical Claim, Verified Status, Confidence Score, Primary Source URL, and Corroborating Source URL.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec deep-research-analyst <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | Fact triangulation rate >= 90% across >= 2 independent sources, 100% clickable markdown source URL citations, zero hallucinated benchmark numbers; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `deep-research-analyst` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
