---
name: wasm-edge-computing-expert
description: "WebAssembly (WASM), WASI Preview 2, Cloudflare edge computing, and ephemeral WASM sandboxes for untrusted code / WebAssembly (WASM), WASI Preview 2, edge computing, dan sandbox WASM efemeral untuk eksekusi kode aman."
author: "Roedy Rustam"
version: "5.2.0"

---

# WASM & Edge Computing Expert (2026 WASI 0.2 Component Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Languages & Toolchains**: `rust-programming-expert`, `go-programming-expert`, `bun-runtime-expert`
- **Edge Deployment Targets**: `cloudflare-workers-expert`, `cloud-hosting-expert`, `api-gateway-proxy-expert`
- **Sandbox & Execution**: `ai-cloud-sandbox-expert`, `local-slm-edge-ai-expert`
- **Client Performance**: `performance-web-vitals`, `web-3d-graphics-expert`, `anti-slop`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `web-game-engine-expert`

### Description
Specialized engineering guide for writing, compiling, and deploying **WebAssembly (WASM)** components across Edge runtimes and browser worker threads. Covers the **WASI 0.2 (Preview 2) Component Model** (`WIT` interface types, `cargo-component`), sub-millisecond serverless execution (**Cloudflare Workers WASM**, **Fermyon Spin**, **Fastly Compute**), zero-copy linear memory transfers between JavaScript and Rust (`wasm-bindgen`), and multi-threaded `SharedArrayBuffer` compute pools.

### Trigger Conditions
- Offloading CPU-intensive workloads (cryptographic hashing, image/PDF rasterization, AST parsing, physics simulation, vector quantization) from JavaScript to Rust/Go WASM.
- Deploying sub-millisecond cold-start edge functions using WASI 0.2 components.
- Designing capability-based isolated plugin systems using Wasmtime or Extism.
- Optimizing browser main-thread responsiveness (INP < 50ms) by running WASM inside dedicated Web Workers.

---

### Toolchain & Target Selection Matrix

| Target Environment | Recommended Toolchain | Interface Standard | Typical Cold Start | Binary Budget |
| :--- | :--- | :--- | :---: | :---: |
| **Browser / Web Worker** | Rust + `wasm-pack` (`wasm32-unknown-unknown`) | `wasm-bindgen` | ~2–5 ms | < 300 KB (Brotli) |
| **Cloudflare Workers** | Rust `workers-rs` or imported `.wasm` | JS Host Bindings | < 1 ms | < 10 MB |
| **Fermyon Spin / Wasmtime** | Rust `cargo component` (`wasm32-wasip2`) | WASI 0.2 (`wasi:http/proxy`) | < 0.5 ms | < 2 MB |
| **Polyglot Host Plugins** | Rust / Go / Zig + **Extism** | Host PDK /Shared Linear Memory | < 1 ms | < 1 MB |

---

### Core Implementation Patterns

#### 1. WASI 0.2 Component Model (`WIT` Interface Contract)
WASI 0.2 replaces raw pointer ABI hacks with strongly-typed **WebAssembly Interface Types (WIT)**:

> **Code Blueprint #4** (`wit`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 2. High-Performance Rust WASM Module with Zero-Copy Slice Access
Minimize boundary crossings between JS and WASM. Allocate buffers once or pass `Uint8Array` views directly into linear memory, and optimize binary size with `lto = true` and `opt-level = "z"`:

> **Code Blueprint #5** (`toml`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

> **Code Blueprint #1** (`rust`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 3. Non-Blocking Browser Web Worker WASM Bridge (TypeScript)
Never execute heavy synchronous WASM compute on the main UI thread; always wrap WASM initialization inside a dedicated Web Worker with `WebAssembly.instantiateStreaming`:

> **Code Blueprint #2** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Memory-Bounded WASM Host Sandbox & `FinalizationRegistry` Leak Guard (TypeScript)
Cap linear memory growth explicitly via `new WebAssembly.Memory({ initial, maximum })` (64 KiB pages) and register `wasm-bindgen` handles with `FinalizationRegistry` as a defense-in-depth safety net alongside deterministic `.free()` calls:

> **Code Blueprint #3** (`typescript`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
- **Zero Main-Thread Blocking WASM Execution**: MUST execute CPU-heavy WASM kernels inside a dedicated Web Worker or Edge Isolate using `WebAssembly.instantiateStreaming`, never synchronously on the browser UI thread.
- **Explicit `.free()` on `wasm-bindgen` Heap Handles**: MUST call `.free()` inside a `try / finally` block on every Rust struct returned across the `wasm-bindgen` boundary to prevent linear memory leaks.
- **Hard Linear Memory Ceilings**: MUST bound `WebAssembly.Memory` with an explicit `maximum` page count (`1 page = 64 KiB`) when instantiating untrusted or multi-tenant WASM modules.
- **Bulk Slice Transfers Over Per-Element FFI Calls**: MUST pass contiguous `Uint8Array` / `Float32Array` slices across the JS-WASM boundary in a single call rather than invoking FFI functions inside tight loops.
- **COOP/COEP Isolation for `SharedArrayBuffer`**: MUST serve `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers whenever multi-threaded WASM (`SharedArrayBuffer`) is enabled.

---

### Verification Checklist
- [ ] `Cargo.toml` release profile enables `lto = true`, `panic = "abort"`, and `wasm-opt -Oz` post-processing.
- [ ] Heavy WASM functions execute inside Web Workers or Edge isolates, never blocking the browser main UI thread.
- [ ] Explicitly call `.free()` on heap-allocated `wasm-bindgen` structs in JavaScript or use `FinalizationRegistry` to prevent linear memory leaks.
- [ ] Multi-threaded `SharedArrayBuffer` deployments configure `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.


---
### Consolidated Ephemeral WASM Sandboxing
Includes fuel/memory-capped WASM micro-sandboxes for untrusted AI-generated code and deterministic verification gates — see [references/ephemeral-wasm-sandbox-executor.md](references/ephemeral-wasm-sandbox-executor.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `wasm-edge-computing-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
