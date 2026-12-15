# data-visualization-expert — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

### Core Patterns

#### 1. Recharts (React Standard)

> **Code Blueprint #3** (`tsx`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 2. Tremor Dashboard Components

> **Code Blueprint #1** (`tsx`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 3. Real-Time Chart Updates

> **Code Blueprint #4** (`tsx`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 4. Large Dataset Optimization
- Use **Canvas** rendering (ECharts, Chart.js) for >5K data points.
- Implement **data aggregation** on the server (downsample to 500-1000 points for display).
- Use **windowed rendering** — only render visible data points.
- Apply **debounced zoom/pan** to prevent excessive re-renders.

#### 5. 3D Spatial Visualization & Scientific Grounded Truth
For volumetric, anatomical, geospatial, or scientific datasets, escalate to `web-3d-graphics-expert`:
- **Grounded Truth Protocol**: Verify the chain: **Scientific Claim → Mathematical Model → Rendered Result**. An aesthetic 3D mesh does not certify a scientific claim.
- **Explicit Units & Scale**: Never leave scale ambiguous; render interactive 3D scale bars or known spatial benchmarks.
- **Truthful Controls**: Sliders and toggle states must alter physical parameters in the model, not just trigger decorative visual noise.

#### 6. Interactive Isometric Technical Explainers & Machine Anatomy (The Anatomy Protocol)
When explaining technical concepts, systems, protocols, or algorithms (e.g. rate limiters, cache eviction, concurrency locks, GPU pipelines, or distributed sync), reject generic flowchart boxes and arrows. Enforce the **Physical Isometric Anatomy Protocol** ("The Object Is The Explanation"): invent a physical, tangible, highly crafted mechanical instrument whose physical operation *is* the computational concept.

##### The Concept-to-Object Mapping Matrix
| Technical Concept | Physical Mechanical Metaphor | Working Parts & Motion |
|---|---|---|
| **Token-Bucket Rate Limiter** | Brass-and-Glass Fluid Test Rig | Float valve reservoir, calibrated needle valve orifice, spring plunger |
| **Cache Key / Memoization** | Pin-Tumbler Mechanical Lock | Cylinder plug rotates only when every tumbler pin aligns with hash teeth |
| **Shared GPU Context Multiplexer** | Gantry Plotter with Traveling Toolhead | Single motorized print head visiting multiple ink wells along dual rails |
| **Separable Convolution Filter** | Dual-Axis Orthogonal Comb Stamping Rig | Bed-of-nails stamp array pairing with two directional sliding comb blades |
| **Reactive Sync / Event Ledger** | Multi-Cam Mechanical Engine Shaft | Profiled eccentric cams actuating spring rocker arms and contact points |

##### 5 Craft Commandments for Isometric Anatomy Figures
1. **Solids, Not Wireframes (Four-Tone Shading)**:
   - Use standard 30° elevation isometric projection (azimuth 45° default, 35–60° for elongated bodies).
   - Solid opaque parts painted back-to-front, bottom-to-top (strict painter's order).
   - Four-tone lighting: `lo` (undersides, feet, dark recesses), `mid` (vertical structural posts, side panels), `hi` (top horizontal faces, front bezels), and exactly ONE `lit` focal accent (white in dark theme, pure black in light theme) highlighting the moving needle, contact pin, or active valve.
2. **The 40+ Parts Rule**:
   - Every figure must feature at least 40 physical, purposeful parts divided into 5 groups: **Base** (bedplate, leveling feet, corner cap screws, engraved label plate, etched tick ruler), **Structure** (linear rails, upright columns, collar stops, tie rods), **Mechanism** (carriage, bushings, coil springs, rack-and-pinion, dial gauge), **Controls** (knurled knob, thumb screws, toggle lever), and **Subject** (the lit, moving core).
3. **The "Lines Resolve" Invariant**:
   - Every stroke, seam, ruler tick, and wire must terminate on another line, an outline, or a terminal solder/screw dot. Floating leader lines and unanchored text labels are strictly banned.
4. **The Framed Card Contract**:
   - Enclose the instrument within an elevated card: `Fig n` (top left, monospace), short Title (top right, bold), Interaction Hint (bottom left, muted), and Live Readout with tabular numerals (`tabular-nums`) tracking the numerical state (bottom right).
5. **Calm Eased Motion & Hybrid WebGL Layers**:
   - Parts move via damped harmonic oscillator springs or exponential follow; idle tour loops when untouched; respect `prefers-reduced-motion`.
   - Complex phenomena that vector strokes cannot cleanly express (flowing fluid, fire, exhaust, caustics, lamp glow) use an integrated WebGL canvas sandwiched between a Back SVG and Front SVG in the exact same isometric world-space camera.

> **Code Blueprint #2** (`tsx`, 165 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

