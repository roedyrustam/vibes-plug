---
name: rust-programming-expert
description: "Rust 2024 / v1.88+ memory safety, Brown Grounded Ownership & Permissions, async Axum, and zero-cost patterns / Pemrograman Rust modern: sistem izin kepemilikan Brown, async Axum, dan performa tinggi."
author: "Roedy Rustam"
version: "4.8.0"

---

# Rust Programming Expert (2024 Edition / v1.88+)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Systems, Desktop & WASM**: `tauri-expert` (desktop native IPC & asynchronous command handlers), `wasm-edge-computing-expert`, and `ephemeral-wasm-sandbox-executor` for safe in-memory sandboxing and zero-copy linear memory boundaries.
- **Backend & APIs**: `api-design-expert` (Axum 0.8 REST & tonic gRPC), `database-orm-expert` (async SQLx & SeaORM), and `fullstack-expert` for polyglot systems.
- **Quality & Testing**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `e2e-testing-expert`, and `anti-slop` for executing `cargo test`, compile-time SQL verification, and zero-panic error handling (`Result<T, E>` without lazy `.unwrap()`).
- **Formal Verification**: `formal-spec-z3-verifier` and `formal-theorem-verifier-lean4` for proving state invariants, type-state machine completeness, and boundary safety.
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

```
Path (π) Memory Expression Hierarchy:
├── Variable Path:       x
├── Dereference Path:   *ptr
├── Struct Field Path:  record.field
└── Slice/Array Path:   slice[i]

Flow-Sensitive Permissions:
├── Read  (R): Permission to read or copy data from a path
├── Write (W): Permission to mutate data in-place
├── Own   (O): Permission to move data or drop the allocation
└── Flow  (F): Permission to return a reference or pass it out of function scope
```

#### Memory Pointer Topology & Stack/Heap Layout:
```
STACK FRAME (Local Variables)                    HEAP ALLOCATION
┌─────────────────────────────────┐             ┌─────────────────────────┐
│ Path 's': String                │             │ Index: 0  1  2  3  4    │
│ ├── ptr: 0x55aa ───────────────┼────────────►│ Bytes: [h, e, l, l, o]  │
│ ├── len: 5                      │             │ Capacity: 8             │
│ └── cap: 8                      │             └─────────────────────────┘
├─────────────────────────────────┤
│ Path 'r1': &String (Shared)     │
│ └── ptr: points to stack 's'    │ ───► Lender 's' loses {W, O}, retains {R}
└─────────────────────────────────┘
```

#### Permission Transitions Across Lifecycles:
| Operation | Path `x` (Lender) | Reference `y` (Borrower) | Dereference `*y` |
| :--- | :--- | :--- | :--- |
| `let mut x = ...;` | Initialized: `{R, W, O}` | — | — |
| `let y = &x;` (Shared Borrow) | Loses `W, O` ➔ `{R}` | `{R, O}` | `{R}` |
| `let y = &mut x;` (Mutable Borrow) | Loses `R, W, O` ➔ `{}` (Quarantined) | `{R, O}` | `{R, W}` |
| `let z = &mut *y;` (Reborrow) | Remains `{}` | Loses `R, W, O` ➔ `{}` | Loses `{R, W}` ➔ `{}` |
| Last use of `z` / `y` (NLL) | Restores `{R, W, O}` | Dropped | Inactive |

---

### 2. Brown's 4-Way Decision Matrix for Borrow-Checker Diagnostics

When the Rust compiler flags an ownership or borrow conflict, empirical research shows that guessing fixes leads to spaghetti lifetimes or unnecessary heap cloning. Apply this systematic 4-tier decision matrix:

```
                      Borrow Checker Error Detected
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
   Case 1: Quarantined       Case 2: Mutation           Case 3: Disjoint
   Path Access               During Traversal           Path Splitting
   (Accessing x while        (vec.push while            (v[0] & v[1]
    borrowed)                 iterating &vec)            borrow conflict)
          │                         │                         │
          ▼                         ▼                         ▼
   Shorten borrow live       Two-phase execution:       Use slice.split_at_mut
   range or clone if         collect indices/keys       or field-level struct
   independent lifecycle     first, then mutate         destructuring
```

#### Detailed Remediation Strategies:
1. **Case 1: Reading/Writing a Quarantined Path**:
   - *Problem*: Calling a method on `x` while an active borrow `y = &x` or `y = &mut x` is still live.
   - *Fix*: Move the operation on `x` after the last usage of `y` (leveraging Non-Lexical Lifetimes), or clone the needed field before borrowing if concurrent mutation is necessary.
2. **Case 2: Mutating During Collection Traversal (Iterator Invalidation)**:
   - *Problem*: Adding or removing elements from a vector while looping over its references (`for item in &vec { vec.push(...) }`).
   - *Fix*: Decouple into two phases. Phase A: collect indices or filtered values into a local buffer. Phase B: iterate over the buffer to perform modifications, or use `retain()` / `retain_mut()`.
3. **Case 3: Disjoint Path Splitting**:
   - *Problem*: The borrow checker tracks struct fields as disjoint paths (`&mut s.field_a` and `&mut s.field_b` are valid simultaneously), but treats collection indexing (`v[0]` and `v[1]`) as the shared root path `v[*]`.
   - *Fix*: Use safe std abstractions: `slice.split_at_mut(mid)`, `chunks_exact_mut(n)`, or temporary value extraction using `std::mem::take(&mut val)` or `Option::take()`.
4. **Case 4: Flow Permissions & Dangling References**:
   - *Problem*: Attempting to return a reference to a local stack-allocated variable (`fn get_data() -> &str`).
   - *Fix*: Return an owned type (`String`, `Vec<T>`) to transfer ownership, or accept an input reference with an explicit lifetime `'a` that outlives the function call.

---

### 3. The 5 Common Rust Misconceptions (Brown Empirical Studies)

1. **Misconception: Lifetimes alter how long values live.**
   - *Reality*: Lifetimes are purely compile-time static type annotations. They inform the compiler of relationship constraints; they never extend or alter when a variable's destructor (`Drop`) runs.
2. **Misconception: Ownership belongs to variable identifiers.**
   - *Reality*: Ownership belongs to *paths* pointing to specific memory allocations. Multiple variables can point to parts of an allocation, but ownership governs the root lifecycle.
3. **Misconception: Mutation requires complete exclusivity across the whole application.**
   - *Reality*: The *Interior Mutability Pattern* allows controlled mutation behind shared `&T` references using runtime checks (`RefCell<T>`) or thread-safe atomic primitives (`Mutex<T>`, `RwLock<T>`).
4. **Misconception: The `unsafe` keyword disables the borrow checker.**
   - *Reality*: `unsafe` only unlocks five specific superpowers (e.g., dereferencing raw pointers, calling foreign C functions). The borrow checker remains fully active for all safe Rust code surrounding the unsafe block.
5. **Misconception: Calling `.clone()` is always bad and must be avoided at all costs.**
   - *Reality*: Fighting the borrow checker with tangled lifetime parameters across dozens of structs creates rigid, unmaintainable architecture. If profiling shows an allocation is negligible, cloning an identifier or handle is often the superior architectural trade-off.

---

### 4. Rust 2024 Edition (v1.88+) Core Idioms & Blueprint (Progressive Disclosure)
- **Zero-Cost Safety**: Enforce Type-State FSMs, `thiserror`/`anyhow` error propagation via `?` (no production `.unwrap()`), `// SAFETY:` proofs above every `unsafe { }`, and Axum 0.8 `{id}` route syntax.
- **Async Discipline**: Never hold a `std::sync::MutexGuard` or call blocking `std::thread::sleep` across `.await`; use bounded `tokio::sync::mpsc` channels + `CancellationToken` for cooperative shutdown.
- **Deep Blueprints**: Complete Type-State FSM, Smart Pointer matrix, Tokio await rules, full Axum 0.8 + SQLx REST service, and bounded backpressure worker pool live in [references/rust-2024-blueprints.md](references/rust-2024-blueprints.md).

```rust
use axum::{extract::Path, routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct ItemResponse { id: String, status: &'static str }

async fn get_item(Path(id): Path<String>) -> Json<ItemResponse> {
    Json(ItemResponse { id, status: "ok" })
}

pub fn build_router() -> Router {
    Router::new().route("/items/{id}", get(get_item))
}
```

### Hard Guardrails (Declarative Invariants)
- **Zero `.unwrap()` / `.expect()` on Fallible Runtime Paths**: MUST propagate errors via `Result<T, E>` with `?`, `thiserror`, or `let-else` guards in production request handlers.
- **No Synchronous `std::sync::MutexGuard` Across `.await`**: MUST drop any `std::sync::MutexGuard` before an `.await` suspension point or use `tokio::sync::Mutex` / `tokio::sync::RwLock`.
- **Mandatory `// SAFETY:` Proof Comments on `unsafe`**: MUST precede every `unsafe {}` block with an explicit `// SAFETY:` comment proving pointer alignment, initialization, aliasing, and lifetime invariants.
- **Bounded Async Channels & Backpressure**: MUST use bounded `tokio::sync::mpsc::channel(capacity)` instead of `mpsc::unbounded_channel()` to prevent OOM under traffic spikes.
- **Axum 0.8 `{param}` Route Syntax & Compile-Time SQLx**: MUST use `{id}` path parameters in Axum 0.8 routers and parameterized `sqlx::query!` / `sqlx::query_as!` macros.

---

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `rust-programming-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-mcp-server`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec rust-programming-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 API Gateway Latency < 65ms, zero unwrap/expect in production paths, compile-time verified SQL queries, explicit Type-State verification, zero AI slop verified via `node scripts/check-anti-slop.js --strict` |

---

---

### Executable Verification Script
Audit Rust crates for undocumented `unsafe` blocks, production `.unwrap()` panics, legacy Axum 0.7 `:param` routes, and blocking `std::thread::sleep` inside `async fn`:
```bash
node skills/rust-programming-expert/scripts/rust-safety-audit.mjs src/
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `rust-programming-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
