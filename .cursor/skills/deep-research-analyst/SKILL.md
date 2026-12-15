---
name: deep-research-analyst
description: "Autonomous deep research, evidence graph synthesis, citation checks / Riset mendalam otonom, sintesis bukti, dan verifikasi sitasi."
author: "Roedy Rustam"
version: "5.2.0"

---

# Deep Research Analyst (2026 Autonomous Research Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 1 - Product Discovery, PRD & Architecture Selection) to resolve critical technical unknowns.
- **Downstream Cooperating Skills**:
  - `browser-automation-expert` — Multi-strategy web content extraction and anti-bot bypass.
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

> **Code Blueprint #3** (`text`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Core Implementation Guidelines

#### 1. Recursive Query Decomposer (Python / TypeScript)
Break high-level user requests into diverse search vectors targeting technical documentation, GitHub issues, and benchmarks:
> **Code Blueprint #1** (`typescript`, 38 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Python Implementation: Autonomous Extraction
> **Code Blueprint #2** (`python`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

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
> **Code Blueprint #4** (`markdown`, 15 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Multi-Source Fact Triangulation**:
   - High-impact technical claims (latency benchmarks, breaking changes, API limits) MUST be corroborated across at least two independent primary or secondary sources. Single-source claims must be flagged explicitly as `status: 'unverified'`.
2. **Strict Verification of Source URL Citations**:
   - Every citation MUST provide a concrete, accessible URL. Fabricating synthetic markdown links or citations (`[Source](https://example.com/fake)`) is strictly prohibited under Anti-Slop directives.
3. **Prohibition of Eyeballed / Hallucinated Benchmark Numbers**:
   - Performance benchmarks and metrics MUST cite reproducible source runs or official technical publications. Eyeballing synthetic numbers (e.g. "300% faster") without empirical reference is forbidden.
4. **Structured Evidence Dossier Output**:
   - Research briefs MUST format findings in structured tables containing Technical Claim, Verified Status, Confidence Score, Primary Source URL, and Corroborating Source URL.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `deep-research-analyst` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
