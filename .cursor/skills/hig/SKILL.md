---
name: hig
description: "Human Interface Guidelines (HIG): Hierarchy, Harmony, Consistency, Apple HIG 2026 & Material 3 / Panduan Desain Human Interface: Hierarki, Harmoni, Konsistensi, Apple HIG 2026 & Material 3."
author: "Roedy Rustam"
version: "4.8.0"
---

# Human Interface Guidelines (HIG) Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with relevant domain skills:
- **`modern-web-guidance`**: Enforces standardized accessible navigation, native form controls, and input paradigms.
- **`apple-ecosystem-expert`**: Direct iOS 18+, iPadOS 18+, macOS 15 Sequoia, Dynamic Island, and Safari WebKit implementation.
- **`visual-ui-auditor`**: Audits rendered visual hierarchies against HIG principles, optical letter-spacing, and 1px borders.
- **`design-system-architect`**: Implements Apple continuous squircle scales, surface materials, and semantic typography tokens.
- **`tailwind-expert`**: Maps HIG optical letter-spacing, dynamic type scales, and safe areas to Tailwind v4 utilities.
- **`ui-ux-pro-max`**: Design intelligence across F/Z reading patterns, 60-30-10 color distribution, and touch target rules.
- **`anti-slop`**: Eliminates fake avatars, generic blue-purple gradients, and non-semantic button div-soups.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Continuous lifecycle orchestration.

### Description
Authoritative, deep engineering and design reference for **Apple's Human Interface Guidelines (HIG)** (`https://developer.apple.com/design/human-interface-guidelines`) across iOS 18+, iPadOS 18+, macOS 15 Sequoia, visionOS 2+, watchOS 11+, and tvOS 18+. Covers the core triad (Hierarchy, Harmony, Consistency), Apple's 3 Design Themes (Clarity, Deference, Depth), the 6 Foundational Design Principles, Semantic Color & Dark Mode elevation, Materials & Liquid Glass, SF Typography & Dynamic Type, Navigation & Modality, SF Symbols 6, and a cross-platform synthesis with Google Material Design 3 (M3).

### Trigger Conditions
- Reviewing or critiquing a UI design for Apple HIG or Material 3 violations.
- Making architectural decisions about typography scale, semantic color usage, or layout hierarchy.
- Designing cross-platform applications (iOS, iPadOS, macOS, visionOS, Android, web) preserving native platform conventions.
- Implementing Dynamic Island presentations, Live Activities, or floating glass toolbars.
- Evaluating whether a UI feels "premium native" or "generic amateur".
- Enforcing touch target minimums (44×44pt on iOS, 60×60pt on visionOS, 28×28pt on macOS).

---

### The 3 Core Apple HIG Design Themes

Apple's design language is rooted in three overarching themes that inform every interaction:

#### 1. Clarity (Kejelasan)
- **Legibility**: Text is legible at every size with appropriate optical leading and tracking.
- **Lucid Icons**: Icons and symbols are precise, recognizable, and visually balanced.
- **Purposeful Adornments**: Enhancements and decorations are subtle and strictly functional.
- **Function-Driven**: Negative space, typography, color, and controls subtly emphasize content and convey state.

#### 2. Deference (Penghormatan pada Konten)
- **Content is Paramount**: The interface never competes with user content. Fluid motion and crisp visual architecture help people understand and interact with content seamlessly.
- **Airy & Light Canvas**: Content fills the screen edge-to-edge. Translucency and subtle blur hint at additional context without obscuring content.
- **Minimal Bezels & Heavy Shadows**: Eliminate intrusive borders, harsh drop shadows, and gaudy gradients.

#### 3. Depth (Kedalaman Visual & Spasial)
- **Visual Layers**: Layered surfaces and realistic physical motion impart vitality, delight, and hierarchy.
- **Tactile & Spatial Cues**: Touch, pointer hover, and spatial convergence establish an intuitive physical model.
- **Materials with Context**: Translucency, vibrancy, and specular glass materials convey location within the navigational hierarchy.

---

### The 6 Foundational Design Principles

1. **Aesthetic Integrity**: Visual appearance and behavior integrate seamlessly with function. Productivity tools prioritize clean, unobtrusive controls so users stay focused on tasks; creative and media tools invite immersive exploration.
2. **Consistency**: Adherence to system standards, familiar icons, standard typography styles, and predictable component behaviors. Users transfer existing platform knowledge effortlessly.
3. **Direct Manipulation**: Directly interacting with onscreen content (pinching to zoom, dragging lists, rotating items, or eye gaze + pinch in visionOS) rather than manipulating separate disjointed controls.
4. **Feedback**: Immediate, subtle acknowledgement of user input through micro-animations, system sound, and sensory haptics (impact, notification, selection).
5. **Metaphors**: Leveraging familiar real-world physical concepts (sheets, cards, pages, desktop windows, spatial audio anchors) to make digital behavior intuitive.
6. **User Control**: The user — never the system or automated AI — maintains ultimate authority. Keep choices reversible, provide clear cancellation paths, and prevent unexpected destructive surprises.

---

### Core HIG Foundations & Token Summary (Progressive Disclosure)
- **Semantic Surfaces & Liquid Glass**: Use system semantic tokens (`--surface-primary`, `--label-primary`, `--separator`) with adaptive Light/Dark elevation and translucent vibrancy layers rather than hardcoded hex colors.
- **Typography & Hitboxes**: Respect Dynamic Type scaling, enforce `>= 44x44pt` (`min-h-[44px] min-w-[44px]`) touch targets, continuous superellipse corners, and `100dvh` viewport shells on iOS/iPadOS.
- **Cross-Platform Navigation**: Pair iOS tab bars/sheets/Dynamic Island with macOS split views/command palettes and Material Design 3 adaptive navigation rails.
- **Full Playbook**: Complete semantic color tables, SF Typography scale, Dynamic Island hierarchy, HIG vs M3 comparison, and 20-Point Compliance Checklist live in [references/apple-hig-playbook.md](references/apple-hig-playbook.md).

```css
:root {
  color-scheme: light dark;
  --hig-touch-floor: 44px;
  --hig-separator: light-dark(rgba(60, 60, 67, 0.22), rgba(84, 84, 88, 0.45));
}
.hig-control {
  min-width: var(--hig-touch-floor);
  min-height: var(--hig-touch-floor);
  border: 1px solid var(--hig-separator);
  font-variant-numeric: tabular-nums;
}
```

### Hard Guardrails (Declarative Invariants)
- **Single Primary Action Rule**: Exactly ONE filled/prominent primary CTA button allowed per screen/view; all secondary actions MUST use tinted, gray, or plain borderless button styles.
- **Ergonomic Touch & Hitbox Floor**: Interactive touch targets MUST meet minimum dimensions: $\ge 44\times 44\text{pt}$ on iOS/iPadOS, $\ge 60\times 60\text{pt}$ on visionOS, and $\ge 28\times 28\text{pt}$ on macOS.
- **Tabular Numeral Invariant**: All numerical metrics, prices, timers, coordinate displays, and counters MUST explicitly enforce `font-variant-numeric: tabular-nums` (SwiftUI `.monospacedDigit()`).
- **Dark Mode Surface Elevation & Fluid Spring Physics**: Surfaces in dark mode MUST brighten along the Z-axis (`#000000` $\to$ `#1C1C1E` $\to$ `#2C2C2E`), and all transitions MUST utilize interruptible natural spring curves with reduced-motion accommodations.

### Non-Functional Requirements (NFR)
- **Fluid Animation Frame Rate**: Target constant 60fps/120fps ProMotion motion fluidity.
- **WCAG 2.2 AA Contrast**: Minimum 4.5:1 text contrast and 3:1 graphical control contrast.
- **Zero Antipattern Invariant**: 0 generic non-Apple UI anomalies (no pill buttons on rectangular cards, no unstyled alerts).

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec hig <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | Minimum 44×44pt touch targets, 1px crisp borders, continuous squircle radii, `tabular-nums`, 5-state interactive contract; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---

---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `hig` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
