---
name: agentic-coding-workflow-expert
description: "AI coding workflows, multi-agent code swarms, and CI/CD self-healing / Workflow koding AI, swarm multi-agen, dan self-healing CI/CD."
author: "Roedy Rustam"
version: "5.2.0"

---

# Agentic Coding Workflow Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 5 - Core Feature Development & Swarm Execution) to automate agentic coding pipelines.
- **Downstream Cooperating Skills**:
  - `multi-agent-orchestration` — Coordinate multi-agent code swarms and task fan-out/fan-in topologies.
  - `autonomous-tdd-debugger` — Self-healing test runner and automated error resolution.
  - `ai-code-review-autonomous` — AI-powered PR review, automated diff summarization, and interactive feedback.
  - `living-codebase-ast-graph` — AST semantic analysis and cross-module impact radius calculation.
  - `scalability-clean-code` — Architectural compliance, DRY/SOLID enforcement, and code hygiene.
  - `session-memory-manager` — Persist agent learning history, architectural choices, and session memory.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `ai-llm-integration-expert`, `speculative-multi-draft-synthesizer`

### Description
Production-grade framework for AI-assisted coding workflows and agent swarms. Covers autonomous code generation, multi-agent code swarms, self-healing CI/CD pipelines, automated PR reviews, codebase knowledge graphs, and human-in-the-loop approval gates.

---

## 1. Agentic Code Generation Patterns / Pola Generasi Kode Agentic

Implement autonomous code generation workflows.
Implementasikan workflow pembuatan kode otonom.

### Core Patterns / Pola Inti:
1. **Single-file vs Multi-file Generation:**
   - Single-file: Isolate scope, update specific modules.
   - Multi-file: Coordinate state across files, ensure API contract consistency.
2. **Context-Aware Completion:** Query codebase knowledge graph for semantic context before generating.
3. **Ghost Text / Inline Suggestion:** Provide real-time snippet integration paths.
4. **Plan → Implement → Verify → Refine:** Always loop through planning, writing, testing, and iterating.

### Code Example: Multi-file Generation Workflow

> **Code Blueprint #1** (`typescript`, 33 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

## 2. Multi-Agent Code Swarms / Swarm Kode Multi-Agen

Coordinate multiple specialized agents for complex engineering tasks.
Koordinasikan beberapa agen khusus untuk tugas rekayasa yang kompleks.

### Swarm Architecture:
- **Fan-out:** Dispatch tasks to Frontend Agent, Backend Agent, Test Agent, and Review Agent.
- **Shared Workspace:** Utilize branched git worktrees for isolated, parallel development.
- **Director Agent:** Resolve conflicts, validate coherence across boundaries, merge branches.

### Code Example: TypeScript Swarm Orchestration

> **Code Blueprint #2** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Code Example: Python CrewAI Engineering Swarm / Contoh Kode: Tim Rekayasa CrewAI

> **Code Blueprint #3** (`python`, 73 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

## 3. Spec-to-Code Pipeline / Pipeline Spec-to-Code

Transform natural language specifications into tested implementation.
Ubah spesifikasi bahasa alami menjadi implementasi yang teruji.

### Pipeline Steps:
1. **PRD to Test Cases (TDD):** Extract acceptance criteria, generate unit/integration tests first.
2. **Implementation:** Write code to satisfy generated tests.
3. **Validation:** Run tests, enforce coverage thresholds.

### Code Example: Spec-to-Test-to-Code

> **Code Blueprint #5** (`python`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

## 4. Self-Healing CI/CD Pipelines / Pipeline CI/CD Self-Healing

Automate failure recovery in integration pipelines.
Otomatisasi pemulihan kegagalan dalam pipeline integrasi.

### Capabilities:
- **Detection:** Parse terminal output and stack traces from CI runners.
- **Root-Cause Analysis:** Pattern match common failure modes (e.g., missing dependencies, type errors).
- **Auto-Fix Generation:** Propose fixes with confidence scoring.
- **Rollback Safety:** Always create a fix branch; never push directly to `main`.

### Code Example: CI Failure Analyzer

> **Code Blueprint #6** (`bash`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

## 5. Agentic Code Review / Review Kode Agentic

Perform deep, context-aware automated code reviews.
Lakukan review kode otomatis yang mendalam dan peka konteks.

### Review Dimensions:
- **Impact Analysis:** Summarize PRs and map cross-module impact.
- **Security:** Scan for CVEs, audit dependencies, flag unsafe patterns.
- **Performance:** Detect regressions in bundle size or runtime complexity (Big-O).
- **Style:** Enforce project-specific conventions.

### Code Example: Automated Review Checklist

```yaml
# review-rules.yml
rules:
  security:
    - detect_sql_injection
    - audit_package_json
  performance:
    - max_bundle_size_kb: 500
    - flag_nested_loops: true
  style:
    - enforce_strict_types
```

## 6. Codebase Knowledge Graph / Knowledge Graph Codebase

Build semantic graphs for contextual intelligence.
Bangun grafik semantik untuk kecerdasan kontekstual.

### Graph Components:
- **AST Parsing:** Extract nodes and relationships using tree-sitter.
- **Graph Topology:** Function call graphs, import trees, type hierarchies.
- **Semantic Search:** Embed codebase snippets for retrieval-augmented generation (RAG).
- **Incremental Updates:** Update graph only on changed files.

### Code Example: Building Graph with Tree-Sitter

> **Code Blueprint #4** (`javascript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

## 7. Code Agent Memory & Learning / Memori & Pembelajaran Agen Kode

Persist context and learn from interactions.
Pertahankan konteks dan belajar dari interaksi.

### Memory Mechanics:
- **Per-Project Context:** Store conventions, architectural decisions, and patterns.
- **Correction Learning:** Log past mistakes and explicitly avoid them in future generation.
- **Session Persistence:** Utilize `session-memory-manager` to maintain state across agent runs.
- **Convention Extraction:** Automatically derive team style guidelines from existing codebase.

## 8. Human-in-the-Loop Code Gates / Gate Kode Human-in-the-Loop

Ensure safety with human oversight.
Pastikan keamanan dengan pengawasan manusia.

### Gate Mechanisms:
- **Confidence Threshold:** High confidence -> auto-apply. Low confidence -> request approval.
- **Diff Preview:** Present clear, annotated diffs with risk assessments.
- **Destructive Approvals:** Mandate human sign-off for DB migrations or breaking API changes.
- **Escalation:** Alert human developers when agent loop is stuck or oscillating.

### Hard Guardrails (Declarative Invariants)
1. **Isolated Branch & Git Worktree Execution**:
   - Coding agents and multi-agent swarms MUST execute modifications within dedicated feature branches or isolated git worktrees. Unchecked direct mutations or direct pushes to production/main branches are strictly prohibited.
2. **Mandatory Pre-Commit Anti-Slop & Syntax Gates**:
   - Autonomous code generation pipelines MUST verify syntactic validity and run anti-slop checks (`node scripts/check-anti-slop.js --strict`) before committing or proposing diffs. Committing placeholder tokens (`TODO`, `...rest of code`) is strictly prohibited.
3. **Bounded Self-Healing Loop Limits**:
   - CI/CD self-healing and test-fix loops MUST enforce a strict maximum ceiling of 2 iterative repair attempts (`maxRetries <= 2`). Unbounded recursive retry loops that consume unlimited reasoning tokens are forbidden.
4. **Mandatory Human-in-the-Loop Escalation on High-Impact Operations**:
   - Any agentic workflow involving schema drop operations (`DROP TABLE`, `DROP COLUMN`), credential changes, or breaking API contract mutations MUST halt and require explicit human confirmation.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `agentic-coding-workflow-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
