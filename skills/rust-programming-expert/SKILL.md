---
name: rust-programming-expert
description: "Rust 2024 / v1.88+ memory safety, Brown Grounded Ownership & Permissions, async Axum, and zero-cost patterns / Pemrograman Rust modern: sistem izin kepemilikan Brown, async Axum, dan performa tinggi."
author: "Roedy Rustam"
version: "5.2.0"

---

# Rust Programming Expert (2024 Edition / v1.88+)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English


### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Systems, Desktop & WASM**: `tauri-expert` (desktop native IPC & asynchronous command handlers), `wasm-edge-computing-expert`, and  for safe in-memory sandboxing and zero-copy linear memory boundaries.
- **Backend & APIs**: `api-design-expert` (Axum 0.8 REST & tonic gRPC), `database-orm-expert` (async SQLx & SeaORM), and `fullstack-expert` for polyglot systems.
- **Quality & Testing**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `e2e-testing-expert`, and `anti-slop` for executing `cargo test`, compile-time SQL verification, and zero-panic error handling (`Result<T, E>` without lazy `.unwrap()`).
- **Formal Verification**: `formal-spec-z3-verifier` and  for proving state invariants, type-state machine completeness, and boundary safety.
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` (Phase 4: Backend & APIs).


### Description
Expert-level Rust development for building memory-safe, ultra-high-performance systems, CLI tools, async microservices, and WebAssembly modules. Synthesizes the complete canonical foundation of **The Rust Programming Language (The Book)** with the empirical cognitive research of the **Brown University Interactive Rust Book (Grounded Conceptual Model of Ownership & Flow-Sensitive Permissions)**, the **Rust 2024 Edition (v1.88+)**, the **Tokio async runtime**, the **Axum 0.8 web framework**, and compile-time verified **SQLx**.


### Trigger Conditions
- Writing systems-level or network services requiring memory safety and zero-cost abstractions.
- Diagnosing and resolving borrow-checker, lifetime, or aliasing conflicts using Brown University's flow-sensitive permission model.
- Implementing compile-time verified state transitions using the **Type-State Pattern**.
- Building high-performance, asynchronous REST or WebSocket HTTP services with **Axum 0.8**.
- Architecting async multithreaded pipelines with the **Tokio** runtime without deadlocks.
- Designing type-safe database access layers with compile-time verified SQL using **SQLx**.
- Developing production CLI utilities using declarative derive macros in **Clap v4**.
- Writing native desktop backend commands for **Tauri v2** or compiling portable modules to **WebAssembly (WASM)**.

---


### 1. The Grounded Ownership & Permissions Model (Brown University Framework)

Based on empirical cognitive research by Brown University's Cognitive Engineering Lab (*OOPSLA: "A Grounded Conceptual Model for Ownership Types in Rust"*), Rust's borrow checker evaluates programs through **flow-sensitive permissions on paths ($\pi$)**:

> **Code Blueprint #1** (`text`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Memory Pointer Topology & Stack/Heap Layout:
> **Code Blueprint #2** (`text`, 10 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Permission Transitions Across Lifecycles:
| Operation | Path `x` (Lender) | Reference `y` (Borrower) | Dereference `*y` |
| :--- | :--- | :--- | :--- |
| `let mut x = ...;` | Initialized: `{R, W, O}` | — | — |
| `let y = &x;` (Shared Borrow) | Loses `W, O` ➔ `{R}` | `{R, O}` | `{R}` |
| `let y = &mut x;` (Mutable Borrow) | Loses `R, W, O` ➔ `{}` (Quarantined) | `{R, O}` | `{R, W}` |
| `let z = &mut *y;` (Reborrow) | Remains `{}` | Loses `R, W, O` ➔ `{}` | Loses `{R, W}` ➔ `{}` |
| Last use of `z` / `y` (NLL) | Restores `{R, W, O}` | Dropped | Inactive |

---


### Deep Patterns, Recipes & Checklists (Progressive Disclosure)
Complete multi-section architecture guides, extended tables, and verification checklists live in [references/deep-guide.md](references/deep-guide.md) (and runnable templates in [references/blueprints.md](references/blueprints.md)).

### Hard Guardrails (Declarative Invariants)
- **Zero `.unwrap()` / `.expect()` on Fallible Runtime Paths**: MUST propagate errors via `Result<T, E>` with `?`, `thiserror`, or `let-else` guards in production request handlers.
- **No Synchronous `std::sync::MutexGuard` Across `.await`**: MUST drop any `std::sync::MutexGuard` before an `.await` suspension point or use `tokio::sync::Mutex` / `tokio::sync::RwLock`.
- **Mandatory `// SAFETY:` Proof Comments on `unsafe`**: MUST precede every `unsafe {}` block with an explicit `// SAFETY:` comment proving pointer alignment, initialization, aliasing, and lifetime invariants.
- **Bounded Async Channels & Backpressure**: MUST use bounded `tokio::sync::mpsc::channel(capacity)` instead of `mpsc::unbounded_channel()` to prevent OOM under traffic spikes.
- **Axum 0.8 `{param}` Route Syntax & Compile-Time SQLx**: MUST use `{id}` path parameters in Axum 0.8 routers and parameterized `sqlx::query!` / `sqlx::query_as!` macros.

---


### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `rust-programming-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
### Executable Verification Script
Audit Rust crates for undocumented `unsafe` blocks, production `.unwrap()` panics, legacy Axum 0.7 `:param` routes, and blocking `std::thread::sleep` inside `async fn`:
```bash
node skills/rust-programming-expert/scripts/rust-safety-audit.mjs src/
```
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `rust-programming-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
