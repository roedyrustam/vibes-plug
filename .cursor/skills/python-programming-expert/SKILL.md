---
name: python-programming-expert
description: "Python 3.13/3.14+ type safety, FastAPI, Pydantic v2, uv, and pytest / Pemrograman Python modern: FastAPI, Pydantic v2, uv, dan pytest."
author: "Roedy Rustam"
version: "5.2.0"

---

# Python Programming Expert (3.14 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **AI & Agentic Systems**: `pydantic-ai-expert` (type-safe Pydantic agents), `ai-llm-integration-expert` (LangChain/LlamaIndex/LangGraph), `vector-db-rag-expert` (pgvector, Qdrant), `prompt-injection-firewall` (AI defense)
- **API Design & Contracts**: `api-design-expert`, `spec-driven-development-expert` for OpenAPI 3.1 generation, FastAPI schemas, and RFC 9457 Problem Details
- **Database Layer**: `database-orm-expert` for async SQLAlchemy 2.x, SQLModel, Alembic migrations, connection pooling, and pgvector operations
- **Testing & Quality**: `autonomous-tdd-debugger`, `e2e-testing-expert`, `anti-slop` for running `pytest -v`, self-healing test failures, and zero-slop production code
- **Orchestration**: `brainstorming`, `zero-to-prod-orchestrator` (Phase 4: Backend & APIs)
- **Cross-Domain Synergy & Subagent Swarm Integration**: `synthetic-data-finetuning-expert`, `htmx-hypermedia-expert`, `legacy-code-translator`

### Description
Production-grade engineering standard for **Python 3.13 / 3.14+** enterprise applications, AI backends, and microservices. Covers free-threaded (no-GIL) execution (`python3.13t`), Tier-2 JIT compilation, PEP 695/696 generic type systems, structured concurrency with `asyncio.TaskGroup` and `asyncio.timeout`, high-throughput **FastAPI 0.115+**, **Pydantic v2**, async **SQLAlchemy 2.0**, and the Rust-powered **uv** toolchain.

### Trigger Conditions
- Developing Python 3.13+ / 3.14+ backend microservices, async APIs, or AI pipelines.
- Building **FastAPI 0.115+** REST APIs, **Litestar**, or high-performance async web services.
- Managing project environments, dependencies, and lockfiles via **`uv`**.
- Leveraging true multi-threaded CPU parallel execution with Python 3.13 free-threaded mode (no GIL).
- Implementing structured concurrency with `asyncio.TaskGroup` and `asyncio.timeout`.
- Designing strictly typed schemas using **Pydantic v2** (`TypeAdapter`, `@computed_field`, `BaseSettings`).
- Structuring async database persistence with **SQLAlchemy 2.0** and `asyncpg`.
- Running linting, formatting, and tests via **Ruff** and **pytest-asyncio**.

---

### Python Version Matrix (2026)

| Version | Status | Key Innovations |
|---|---|---|
| **Python 3.14** | Latest Release | PEP 696 type defaults, PEP 749 deferred annotation evaluation, Tier-2 JIT optimizations |
| **Python 3.13** | Stable LTS | Free-threaded build (no GIL: `python3.13t`), copy-and-patch JIT, improved interactive REPL |
| **Python 3.12** | Supported | PEP 695 type parameter syntax (`class Foo[T]:`), `type` alias statement |
| **Python 3.11** | Security only | `asyncio.TaskGroup`, `ExceptionGroup`, `asyncio.timeout` |

---

### Modern Python Toolchain: `uv` & Ruff

#### `uv` — Lightning-Fast Package Manager (Written in Rust)
`uv` replaces `pip`, `pip-tools`, `virtualenv`, `pyenv`, and `poetry` with 10-100x faster execution:

> **Code Blueprint #8** (`bash`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

#### `pyproject.toml` — Single Canonical Configuration File
> **Code Blueprint #1** (`toml`, 45 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Python 3.13+ Free-Threaded Mode (No GIL Execution)

Python 3.13 introduces the free-threaded build (`python3.13t`) where the Global Interpreter Lock is disabled. Unlike traditional Python where CPU-bound threads serialize on the GIL, free-threaded Python scales CPU tasks across all CPU cores using native worker threads without inter-process IPC overhead:

> **Code Blueprint #2** (`python`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Type Safety — Modern 2026 Patterns

#### 1. Generic Syntax (PEP 695 & PEP 696)
```python
# Clean generic class declaration without TypeVar boilerplate
class CacheStore[TKey, TValue = dict]:
    def __init__(self) -> None:
        self._storage: dict[TKey, TValue] = {}

    def set(self, key: TKey, value: TValue) -> None:
        self._storage[key] = value

    def get(self, key: TKey) -> TValue | None:
        return self._storage.get(key)

# Generic type alias
type DatabaseRecord[ID: int | str] = dict[str, ID]
```

#### 2. Pydantic v2 Production Patterns
> **Code Blueprint #3** (`python`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### FastAPI 0.115+ Enterprise Architecture

#### Clean Repository & Service Pattern with Async SQLAlchemy 2.0
> **Code Blueprint #4** (`python`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

> **Code Blueprint #5** (`python`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Structured Concurrency (`asyncio.TaskGroup` & `asyncio.timeout`)

Never use unbounded `asyncio.gather()` or obsolete `asyncio.wait_for`. Use `asyncio.TaskGroup` for deterministic failure isolation and `asyncio.timeout` for clean cancel-on-timeout management:

> **Code Blueprint #6** (`python`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

### Atomic SQLAlchemy 2.0 Unit-of-Work & Pessimistic Row Locking (`with_for_update`)

Prevent lost updates on concurrent balance or inventory mutations by executing inside `async with session.begin():` and acquiring a row-level lock via `.with_for_update(nowait=False)`:

> **Code Blueprint #7** (`python`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Hard Guardrails (Declarative Invariants)
- **Pydantic v2 Native APIs Only**: MUST use Pydantic v2 methods (`model_validate`, `model_dump`, `TypeAdapter`, `@field_validator`, `ConfigDict`) and ban deprecated v1 `.dict()`, `.parse_obj()`, and `@validator`.
- **Structured Concurrency Over Unbounded Gather**: MUST use `async with asyncio.TaskGroup()` and `async with asyncio.timeout(...)` instead of bare `asyncio.gather()` so failed child tasks cancel sibling tasks deterministically.
- **Zero Blocking Sync I/O in `async def` Routes**: MUST never call blocking `requests.get()`, `time.sleep()`, or synchronous file/DB drivers inside `async def` FastAPI handlers; use `httpx.AsyncClient`, `asyncio.sleep()`, and `asyncpg`.
- **Canonical Lock Ordering in Transactions**: MUST sort row IDs before `SELECT ... FOR UPDATE` (`with_for_update()`) inside `async with session.begin():` to prevent AB-BA database deadlocks.
- **Reproducible `uv.lock` Toolchain**: MUST manage dependencies and virtual environments via `uv` (`uv sync --frozen`) and lint with `ruff` targeting Python 3.13+.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `python-programming-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `python-programming-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
