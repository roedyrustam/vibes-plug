---
name: web-3d-graphics-expert
description: "WebGPU & WebGL 3D graphics in browser with Three.js, Babylon, and R3F / Grafis 3D WebGPU & WebGL di browser dengan Three.js, Babylon, dan R3F."
author: "Roedy Rustam"
version: "5.2.0"

---

# Web 3D Graphics & Spatial Reasoning Expert (WebGPU, Three.js, Babylon.js & 3Dviz)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- `senior-frontend` — Integrating React Three Fiber (R3F) in React 19 / Next.js 16.
- `vue-frontend-expert` — Integrating TresJS in Vue 3.5+ / Nuxt 4+.
- `svelte-sveltekit-expert` — Integrating Threlte in Svelte 5 (Runes).
- `web-game-engine-expert` — Physics simulations (Rapier, Jolt, Havok), game loops, and ECS.
- `glsl-shader-expert` — Shading languages, WGSL compute shaders, and TSL nodes.
- `webxr-ar-vr-expert` — WebXR immersive VR/AR experiences.
- `data-visualization-expert` — 3D scientific data visualization and spatial explainers.
- `ui-ux-pro-max` — Spatial UI design systems, canvas viewport ergonomics, and HUD controls.
- `visual-ui-auditor` — Multimodal vision auditing of 3D canvases, frame rates, and lighting fidelity.
- `anti-slop` — 3D visual anti-slop, eliminating generic glowing orbs and proxy meshes.
- `performance-web-vitals` — Minimizing Total Blocking Time (TBT), asset streaming, and bundle sizing.

### Description
Production-grade guidance for architecting high-fidelity, high-framerate 3D experiences in the browser combined with grounded spatial reasoning (3Dviz Protocol). Covers the modern **WebGPU-first** paradigm with automatic WebGL2 fallbacks, **Three.js (r170+) WebGPURenderer** and **TSL (Three Shading Language)**, **Babylon.js WebGPUEngine** with Snapshot Rendering, **PlayCanvas Engine** for ultra-lightweight mobile delivery, and rigorous **object craft across 3 scales** (silhouette, construction, surface).

### Trigger Conditions
Activate this skill when:
- Initializing a WebGPU or WebGL 3D scene, explainer, or interactive model.
- Using `three` (`three/webgpu`), `@react-three/fiber`, `@babylonjs/core`, `playcanvas`, `@tresjs/core`, or `@threlte/core`.
- Designing expressive 3D models, scientific visualizations, or spatial puzzles from scratch.
- Authoring custom geometry, shaders in TSL/WGSL, or procedural meshes.
- Diagnosing object craft weaknesses: accidental seams, pinching highlights, floating geometry, or proxy meshes disguised with high-res textures.
- Implementing physical collision bounds, fixed-timestep physics, or continuous collision detection.
- Compressing 3D assets (`.glb`) with KTX2 Basis Universal and Meshopt.
- Eliminating draw call bottlenecks, FPS drops, or VRAM memory leaks.

---

### Core WebGPU & 3D Craft Summary (Progressive Disclosure)
- **10-Step Spatial Workflow**: Lock camera/composition, silhouette proportions, join continuity, and PBR material response before writing scene code.
- **Engine Standard (2026)**: Use `Three.js WebGPURenderer` + TSL (`three/tsl`), React Three Fiber (React 19), or Babylon.js `WebGPUEngine` (3D Gaussian Splatting & CSG 2.0) with fixed-timestep physics and zero-GC render loops.
- **GPU Memory Discipline**: Dispose every geometry/material/texture on unmount, use KTX2/Basis textures + Meshopt/Draco compression, and batch repeating props with `InstancedMesh`.
- **Deep Playbooks**: Full 10-step spatial reasoning workflow, isometric 3-layer sandwich architecture, 16-point visual quality checklist, and OGL `data-gl` DOM-synced planes live in [references/spatial-playbook.md](references/spatial-playbook.md) and [references/blueprints.md](references/blueprints.md).

> **Code Blueprint #4** (`typescript`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **Zero Per-Frame Object Allocations in Render Loops**: MUST pre-allocate reusable scratch `THREE.Vector3`, `THREE.Matrix4`, `THREE.Quaternion`, and `THREE.Color` instances outside `setAnimationLoop` / `useFrame` to prevent GC frame stutters.
- **Bounded Device Pixel Ratio (`dpr <= 2`)**: MUST cap pixel ratio via `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` or `<Canvas dpr={[1, 2]}>` so 3x/4x mobile screens do not exhaust fill-rate and VRAM.
- **Explicit GPU Resource Disposal on Unmount**: MUST traverse unmounted scene subtrees and call `.dispose()` on every `BufferGeometry`, `Material`, `Texture`, and `RenderTarget`.
- **Fixed-Timestep Physics Decoupling**: MUST advance physics simulations using a fixed-timestep accumulator (`1 / 60` s with clamped `Math.min(frameDelta, 0.1)`) rather than passing raw variable `frameDelta` directly to `physicsWorld.step()`.
- **Single Shared WebGL/WebGPU Context per Page**: MUST reuse a single `<canvas>` context across DOM-synced viewports (`data-gl` / `View`scissor) and respect `prefers-reduced-motion: reduce`.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `web-3d-graphics-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
