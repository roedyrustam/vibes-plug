---
name: living-codebase-ast-graph
description: "In-memory AST code knowledge graphs and refactoring blast radius / Graf pengetahuan AST in-memory dan radius dampak refaktor kode."
author: "Roedy Rustam"
version: "5.2.0"
---

# Living Codebase AST Graph (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The AST Knowledge Paradigm (2026 Shift)
Fuzzy text matching (Ripgrep, regex, or basic keyword search) is catastrophic for large-scale autonomous refactoring. Renaming a function like `init()` or `format()` via global search-and-replace corrupts unrelated variables, breaks third-party interfaces, and silently introduces critical bugs.

**The Living Codebase AST Graph** represents a codebase not as flat text files, but as a dynamic, queryable **neural knowledge graph** built from native Abstract Syntax Trees across **TypeScript, Python, Go, and Rust**. It enables autonomous AI swarms to:
1. **Calculate Blast Radius**: Determine every inbound caller, interface consumer, and database dependent before modifying any symbol.
2. **Detect Cycles Mathematically**: Identify circular dependency loops using Tarjan's Strongly Connected Components (SCC) algorithm.
3. **Enforce Topological Generation Order**: Sequence multi-agent code generation so base schemas and types are completed before downstream controllers or UI widgets are constructed.
4. **Persist Across Sessions via XERJ MCP**: Store the graph in unified episodic memory (`xerj_brain_link`, `xerj_memory_store`) for instant context retrieval across agent restarts.

---

### Orchestration & Integration
- **Upstream Swarm Orchestration**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`.
- **AST Mapping & Type Systems**: `typescript-expert`, `python-programming-expert`, `go-programming-expert`, `rust-programming-expert`.
- **Refactoring & Debt Eradication**: `scalability-clean-code`, `legacy-code-translator`, `zero-tech-debt-auditor`, `anti-slop`.
- **Persistent Graph Memory**: `xerj-search-expert`, `vector-db-rag-expert`.

---

### Core Architectural Graph Topologies

> **Code Blueprint #4** (`text`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 1. Blast Radius Risk Categorization
When a symbol $S$ is mutated, its blast radius $B(S)$ is calculated by transitively traversing all inbound dependency edges:
- **Critical Risk (Public Contract)**: Exported API route handlers, shared database DDL schemas, or public SDK interfaces.
- **Moderate Risk (Service Layer)**: Internal business logic interactors and domain services.
- **Low Risk (Leaf Utility)**: Standalone private helper functions with zero external consumers.

#### 2. Tarjan's Strongly Connected Components (Cycle Detection)
Circular dependencies (`A -> B -> C -> A`) cause subtle runtime `undefined` initialization bugs in modern bundlers and runtimes. The living graph continuously runs Tarjan's SCC to isolate cycles and prevent commits until the cycle is untangled.

#### 3. Kahn's Topological Sorter for Swarm Task Distribution
Autonomous subagents must never attempt to write code for a consumer module before the producer module's interface is finalized. Kahn's algorithm groups AST nodes into dependency tiers (Tier 0 to Tier $N$) for parallel multi-agent execution.

---

### Production Implementation Blueprints

#### Blueprint 1: Multi-Language AST Graph & Blast Radius Engine (`engine/codebase-ast-graph.ts`)
> **Code Blueprint #1** (`typescript`, 231 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: Python AST Graph Extractor (`engine/python_ast_extractor.py`)
> **Code Blueprint #2** (`python`, 50 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 3: XERJ MCP Graph Brain Persistence (`engine/xerj-graph-sync.ts`)
> **Code Blueprint #3** (`typescript`, 38 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
- **AST Parser Fidelity Invariant**: Symbol declarations, call sites, and import edges MUST be extracted from native compiler ASTs (TypeScript compiler API, Python `ast`, Go `go/parser`, Rust `syn`)—regex text matching for semantic analysis is strictly forbidden.
- **Tarjan Cycle Prevention Gate**: Circular dependency cycles ($A \to B \to C \to A$) detected via Tarjan's Strongly Connected Components MUST block code generation commits until decoupled into clean DAG structures.
- **Kahn's Topological Task Sequencing**: Swarm subagent tasks for code generation MUST strictly follow Kahn's topological order, generating upstream contracts/schemas (Tier 0) before downstream consumers (Tier $N$).
- **Critical Blast Radius Approval Boundary**: Any refactoring touching symbols classified with Critical Blast Radius ($\ge 5$ inbound dependents or public API route) MUST generate an automated impact manifest and pass verification before application.

### Non-Functional Requirements (NFR)
- **Full Graph Build Overhead**: Entire repository AST graph indexing $\le 250\text{ms}$ on 500+ files.
- **Blast Radius Query Speed**: Inbound dependency traversal and caller analysis $\le 10\text{ms}$.
- **Strict Acyclic Guarantee**: 0 unresolved circular dependency loops across all tracked modules.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `living-codebase-ast-graph` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
