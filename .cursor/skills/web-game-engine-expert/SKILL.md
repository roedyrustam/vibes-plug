---
name: web-game-engine-expert
description: "Modern web game development: Three.js, Babylon.js, ECS, and physics / Pengembangan game web modern: Three.js, Babylon.js, ECS, dan fisika."
author: "Roedy Rustam"
version: "5.2.0"

---

# Web Game Engine Expert (Physics, Architecture & Game Loops)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `web-3d-graphics-expert` — Visual rendering layer (WebGPU, Three.js, Babylon.js, PlayCanvas).
- `glsl-shader-expert` — Custom gameplay shaders, damage flashes, VFX materials.
- `ui-ux-pro-max` — In-game HUD overlays, crosshairs, radial inventory menus, and responsive virtual touch joysticks.
- `design-system-architect` — Consistent game UI tokens, custom bitmap/web fonts, and health/resource bar theming.
- `visual-ui-auditor` — Auditing responsive canvas scaling, DPI-aware pixel ratios (`window.devicePixelRatio`), and HUD contrast against 3D backgrounds.
- `anti-slop` — Enforcing zero placeholder physics, non-jittering deterministic game loops, and complete asset lifecycles.
- `webxr-ar-vr-expert` — Spatial controls and VR/AR controller tracking.
- `realtime-collaboration-expert` — Low-latency multiplayer state synchronization (WebRTC / WebTransport).
- `performance-web-vitals` — Frame budgeting (16.6ms for 60fps, 8.3ms for 120fps) and eliminating Garbage Collection stalls.
- `wasm-edge-computing-expert` — Compiling custom Rust/C++ simulation modules to WASM.

### Description
Production-grade guidance for engineering commercial-quality 2D and 3D web games running at steady 60 to 144+ FPS. Enforces strict game architectural patterns: **Fixed-Timestep Accumulators with render interpolation**, **WebAssembly Physics Engines** (Rapier 3D, Jolt Physics, Havok), **Zero-GC Object Pooling** to eliminate JavaScript garbage collection stutters, **Entity Component System (ECS)** architectures, **Web Audio API 3D Spatial Sound (HRTF)**, and **WebTransport / WebRTC low-latency netcode**.

### Hard Guardrails (Declarative Invariants)
- **Fixed-Timestep Physics Accumulator**: Physics updates must execute within a deterministic fixed-step loop (`accumulateFrameTime` / `FIXED_TIMESTEP`) with render state interpolation (`alpha`); running physics updates directly on variable `requestAnimationFrame` delta times (`physics.step(delta)`) is strictly prohibited.
- **Zero-Allocation Render Tick**: Instantiating heap objects (e.g. `new THREE.Vector3()`, `new Vector3()`, `new Quaternion()`, `new Object3D()`) inside the render or animation tick loop (`requestAnimationFrame`) is strictly prohibited; reusable scratchpools and object pools must be utilized.
- **WASM Physics Memory Boundary**: Physics meshes and colliders allocated in WebAssembly backends (Rapier, Havok, Jolt) must explicitly dispose memory and unregister bodies upon entity deletion to prevent WASM memory leaks.
- **3D Positional Audio Spatialization**: Audio sources placed within 3D game scenes must bind to Web Audio `PannerNode` or Three.js `PositionalAudio` using HRTF panning models rather than flat stereo gain.

### Non-Functional Requirements (NFR Contract)
- **Frame Budget & Pacing**: Steady 60 FPS ($16.6\text{ ms}$ budget) or 120 FPS ($8.3\text{ ms}$) with zero GC pauses exceeding $3\text{ ms}$.
- **Physics Determinism**: 0 physics tunneling or interpenetration at standard collision velocities across variable screen refresh rates.

### Trigger Conditions
Activate this skill when the user is:
- Developing a web-based game or physics simulation (2D or 3D).
- Integrating physics with `@dimforge/rapier3d`, `jolt-physics`, `@babylonjs/havok`, or `@react-three/rapier`.
- Building or refactoring a game loop to fix frame pacing or physics stuttering on 120Hz/144Hz monitors.
- Implementing an Entity Component System (ECS) with `bitECS` or `miniplex`.
- Designing zero-allocation object pools for projectiles, particles, or temporary math vectors.
- Adding Gamepad API, Pointer Lock mouse look, or mobile virtual touch controls.
- Integrating 3D positional audio via the Web Audio API.
- Architecting multiplayer game networking with WebTransport (QUIC datagrams) or WebRTC DataChannels.

---

### Modern Web Game Engine Landscape (2026)

| Engine / Stack | Dimension | Physics Backend | Key Strengths |
| :--- | :--- | :--- | :--- |
| **PlayCanvas Engine** | 3D | Ammo.js / Rapier WASM | Complete production game engine, tiny runtime (~200KB), mobile-first 60fps, built-in sound & input. |
| **Babylon.js + Havok** | 3D | Havok Physics WASM | AAA physics simulation, native sub-stepping, character controllers, convex decomposition. |
| **Three.js / R3F + Rapier / Jolt** | 3D | Rapier 3D (Rust) / Jolt (C++) | Modular, massive ecosystem, best for React/Vue indie games and procedural worlds. |
| **LittleJS** | 2D | Built-in lightweight physics | Micro-size (<50KB), hyper-fast hybrid WebGL/2D canvas, ideal for 2D platformers & game jams. |
| **PixiJS v8** | 2D | Matter.js / Rapier 2D | Next-gen WebGPU 2D rendering pipeline, thousands of animated sprites at 144 FPS. |
| **Needle Engine** | 3D | PhysX / Rapier | Export directly from Unity/Blender into Three.js with full component lifecycles. |

---

### 1. The Deterministic Game Loop: Fixed-Timestep Accumulator

> **CRITICAL RULE**: Never tie physics updates directly to `requestAnimationFrame` delta time. A variable delta causes non-deterministic physics, tunneling, and jitter on 120Hz/144Hz monitors.
- **Solution:** Accumulate frame time and step physics at a fixed tick rate (e.g., 60Hz). Calculate `alpha` to interpolate render transforms smoothly between the previous and current physics state.

> **Code Blueprint #1** (`typescript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### 2. High-Performance WASM Physics: Rapier & Jolt

#### Option A: Rapier 3D (Rust + WASM + SIMD)
Lightweight, determinism-friendly, native support in React Three Fiber (`@react-three/rapier`):
> **Code Blueprint #5** (`tsx`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### Option B: Jolt Physics WASM (`jolt-physics`)
The AAA open-source physics engine used in titles like *Horizon Forbidden West*. Best for massive simulations (>2,000 rigid bodies) and advanced ragdolls in vanilla Three.js or Babylon.js.

#### Option C: Babylon.js + Havok Physics V2 (`@babylonjs/havok`)
The industry standard AAA physics engine compiled to WebAssembly with SIMD acceleration. Provides native sub-stepping, character controllers, convex hull decomposition, and constraint solvers:

> **Code Blueprint #2** (`typescript`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

> **Physics Best Practice**: ALWAYS use primitive colliders (`Sphere`, `Box`, `Capsule`) for moving dynamic bodies. NEVER use `Trimesh` (triangle mesh) for dynamic objects; `Trimesh` should only be used for static world terrain.

---

### 3. Zero-GC Memory Management & Object Pooling

> **CRITICAL RULE**: In games, memory allocation (`new Vector3()`, `new Bullet()`) inside the tick loop triggers V8 Garbage Collection (GC) pauses every few seconds, dropping frames from 60 to 45 FPS.
- **Scratch Object Reuse:** Create scratch variables once at module level.
  ```typescript
  // BAD: Allocates a new vector every frame
  const dir = new THREE.Vector3().subVectors(target, source).normalize();

  // GOOD: Reuses module-level scratch vector
  const _scratchVec = new THREE.Vector3();
  _scratchVec.subVectors(target, source).normalize();
  ```
- **Generic Object Pool:**
> **Code Blueprint #6** (`typescript`, 21 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

---

### 4. Input Management: Pointer Lock & Gamepad API

> **Code Blueprint #3** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 5. 3D Spatial Positional Audio (Web Audio API)

> **Code Blueprint #4** (`typescript`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 6. Modern Multiplayer Networking: WebTransport vs WebRTC

For fast-paced real-time action games:
- **Avoid WebSockets for player movement:** WebSockets use TCP. When a packet is lost, TCP pauses delivery of all subsequent packets (Head-of-Line blocking), causing massive lag spikes.
- **Use WebTransport (QUIC) or WebRTC DataChannels:**
  - Unreliable, unordered datagrams for continuous movement updates (`x, y, z, vx, vy, vz`).
  - Reliable streams for critical state transitions (damage, weapon fire, chat, player joined).
- **Client-Side Prediction & Reconciliation:**
  1. Client immediately simulates movement locally upon keypress and stores input history with tick numbers.
  2. Server processes input at fixed 20Hz-60Hz and replies with authoritative position.
  3. Client reconciles authoritative state and replays unacknowledged inputs to avoid input lag.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `web-game-engine-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
