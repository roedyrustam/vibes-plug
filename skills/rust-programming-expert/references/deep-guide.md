# rust-programming-expert — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### 2. Brown's 4-Way Decision Matrix for Borrow-Checker Diagnostics

When the Rust compiler flags an ownership or borrow conflict, empirical research shows that guessing fixes leads to spaghetti lifetimes or unnecessary heap cloning. Apply this systematic 4-tier decision matrix:

> **Code Blueprint #3** (`text`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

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

> **Code Blueprint #4** (`rust`, 13 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

