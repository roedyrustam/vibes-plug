# Human Interface Guidelines (Apple HIG 2026 & Material 3) — Full Foundations & Checklist

> Offloaded from `skills/hig/SKILL.md` via Phase-3 Progressive Disclosure (zero content loss).

### Foundations: Color, Materials, Typography & Layout

#### 1. Semantic System Colors & Dark Mode Elevation
Apple HIG relies on semantic color tokens that dynamically adapt between Light Mode and Dark Mode:

```css
/* Apple HIG Semantic System Color Tokens */
:root {
  /* System Text Labels */
  --apple-label-primary: rgba(0, 0, 0, 1.0);           /* #000000 */
  --apple-label-secondary: rgba(60, 60, 67, 0.6);       /* 60% opacity */
  --apple-label-tertiary: rgba(60, 60, 67, 0.3);        /* 30% opacity */
  --apple-label-quaternary: rgba(60, 60, 67, 0.18);     /* 18% opacity */

  /* System Backgrounds (Standard) */
  --apple-bg-primary: #FFFFFF;
  --apple-bg-secondary: #F2F2F7;
  --apple-bg-tertiary: #FFFFFF;

  /* System Backgrounds (Grouped) */
  --apple-grouped-bg-primary: #F2F2F7;
  --apple-grouped-bg-secondary: #FFFFFF;
  --apple-grouped-bg-tertiary: #F2F2F7;

  /* System Fills */
  --apple-fill-primary: rgba(120, 120, 128, 0.2);
  --apple-fill-secondary: rgba(120, 120, 128, 0.16);
  --apple-fill-tertiary: rgba(118, 118, 128, 0.12);
  --apple-fill-quaternary: rgba(116, 116, 128, 0.08);

  /* Separators */
  --apple-separator: rgba(60, 60, 67, 0.29);
  --apple-separator-opaque: #C6C6C8;

  /* System Tints */
  --apple-system-blue: #007AFF;
  --apple-system-green: #34C759;
  --apple-system-indigo: #5856D6;
  --apple-system-orange: #FF9500;
  --apple-system-pink: #FF2D55;
  --apple-system-purple: #AF52DE;
  --apple-system-red: #FF3B30;
  --apple-system-teal: #5AC8FA;
  --apple-system-yellow: #FFCC00;
}

@media (prefers-color-scheme: dark) {
  :root {
    /* System Text Labels (Dark Mode) */
    --apple-label-primary: rgba(255, 255, 255, 1.0);     /* #FFFFFF */
    --apple-label-secondary: rgba(235, 235, 245, 0.6);   /* 60% opacity */
    --apple-label-tertiary: rgba(235, 235, 245, 0.3);    /* 30% opacity */
    --apple-label-quaternary: rgba(235, 235, 245, 0.18); /* 18% opacity */

    /* Elevation-Based Backgrounds: higher Z-axis = lighter surface */
    --apple-bg-primary: #000000;                         /* Base canvas */
    --apple-bg-secondary: #1C1C1E;                       /* Elevated cards/panels */
    --apple-bg-tertiary: #2C2C2E;                        /* Modals and popovers */

    /* Grouped Backgrounds (Dark Mode) */
    --apple-grouped-bg-primary: #000000;
    --apple-grouped-bg-secondary: #1C1C1E;
    --apple-grouped-bg-tertiary: #2C2C2E;

    /* System Fills (Dark Mode) */
    --apple-fill-primary: rgba(120, 120, 128, 0.36);
    --apple-fill-secondary: rgba(120, 120, 128, 0.32);
    --apple-fill-tertiary: rgba(118, 118, 128, 0.24);
    --apple-fill-quaternary: rgba(116, 116, 128, 0.18);

    /* Separators (Dark Mode) */
    --apple-separator: rgba(84, 84, 88, 0.6);
    --apple-separator-opaque: #38383A;

    /* System Tints (Vibrant Dark Mode variants) */
    --apple-system-blue: #0A84FF;
    --apple-system-green: #30D158;
    --apple-system-indigo: #5E5CE6;
    --apple-system-orange: #FF9F0A;
    --apple-system-pink: #FF375F;
    --apple-system-purple: #BF5AF2;
    --apple-system-red: #FF453A;
    --apple-system-teal: #64D2FF;
    --apple-system-yellow: #FFD60A;
  }
}
```

#### 2. Materials, Translucency & Liquid Glass
Apple interfaces achieve depth via dynamic materials rather than opaque solid fills:
- **Ultra Thin Material**: Ambient overlays, subtle toolbar blurs.
- **Thin Material**: Inactive sheet backdrops, search containers.
- **Regular Material**: Default sheets, floating tab bars, segmented cards.
- **Thick Material**: Control center pods, high-contrast modal backdrops.
- **Ultra Thick Material**: Elevated navigation bars with heavy background content.

```css
/* Apple Liquid Glass / Materials CSS Emulation */
.apple-material-regular {
  background-color: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

@media (prefers-color-scheme: dark) {
  .apple-material-regular {
    background-color: rgba(30, 30, 30, 0.75);
    backdrop-filter: blur(20px) saturate(190%);
    -webkit-backdrop-filter: blur(20px) saturate(190%);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
}
```

#### 3. San Francisco Typography & Apple Dynamic Type Scale
Apple's SF font family utilizes optical sizing: **SF Pro Text** for sizes `< 20pt` (looser tracking, higher x-height) and **SF Pro Display** for sizes `≥ 20pt` (tighter tracking, refined proportions).

| Style | Size (pt) | Leading (pt) | Weight | Tracking (em) | Usage Context |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Large Title** | 34pt | 41pt | Regular / Bold | -0.025em | Collapsible header titles on top views |
| **Title 1** | 28pt | 34pt | Regular / Bold | -0.022em | Section titles, prominent modal headers |
| **Title 2** | 22pt | 28pt | Regular / Bold | -0.018em | Card and group headers |
| **Title 3** | 20pt | 25pt | Regular / Semibold | -0.015em | Sub-group headers |
| **Headline** | 17pt | 22pt | Semibold | -0.012em | Emphasized body text, list cell titles |
| **Body** | 17pt | 22pt | Regular | -0.010em | Standard reading content |
| **Callout** | 16pt | 21pt | Regular | -0.008em | Callout panels, auxiliary instructions |
| **Subheadline** | 15pt | 20pt | Regular | -0.005em | Subtitles, metadata lines |
| **Footnote** | 13pt | 18pt | Regular | 0.000em | Disclaimers, timestamps |
| **Caption 1** | 12pt | 16pt | Regular | +0.005em | Input helper text, badge labels |
| **Caption 2** | 11pt | 13pt | Regular / Medium | +0.010em | Tab bar icon labels, tiny metadata |

> [!IMPORTANT]
> **Tabular Numerals Invariant**: Always enforce `font-variant-numeric: tabular-nums` (SwiftUI `.monospacedDigit()`) on timers, stock prices, counters, table columns, and financial metrics to prevent horizontal layout jank.

#### 4. Touch Targets & Continuous Superellipse Corners
- **Touch Target Invariant**:
  - **iOS / iPadOS**: Minimum **44×44pt** tappable target area (even if visual bounds are smaller, pad the hitbox).
  - **visionOS**: Minimum **60×60pt** interaction area with 44pt visual bounds.
  - **macOS**: Minimum **28×28pt** pointer target (20pt micro-targets in dense toolbars).
  - **watchOS**: Minimum **38×38pt** touch target, typically spanning full row width.
- **Continuous Squircle (Superellipse)**:
  Apple corners use a continuous curvature formula ($n \approx 4$ superellipse) rather than simple circular arcs:
  ```css
  /* Apple Continuous Squircle Approximation */
  .apple-card {
    border-radius: 18px;
    corner-shape: squircle; /* Modern CSS standard */
    border: 1px solid var(--apple-separator);
  }
  ```

---

### Navigation Patterns & Component Architecture

#### 1. Navigation Architecture
- **Hierarchical Navigation (`NavigationStack`)**:
  - Single-column drill-down stack.
  - Top navigation bar with back button automatically populated with the previous screen title.
  - Mandatory edge-swipe-from-left gesture to navigate backward.
- **Flat / Peer Navigation (`TabView`)**:
  - 3 to 5 persistent tabs at the bottom of the viewport.
  - Automatically adapts to a floating glass capsule in iOS 18/visionOS, or morphs into a collapsible sidebar on iPadOS 18 and macOS.
- **Split View Navigation (`NavigationSplitView`)**:
  - 2-column (Sidebar + Detail) or 3-column (Sidebar + Content List + Detail).
  - Supports collapsible sidebars with standard system toggle (`sidebar.leading` icon).

#### 2. Modality & Detents
- **Sheets (`.sheet`)**:
  - Non-destructive, context-preserving presentations.
  - Standard detents: `.medium` (half-sheet for quick filters/actions) and `.large` (full sheet).
  - Include an accessible grabber handle and support swipe-down dismissal.
- **Full Screen Covers (`.fullScreenCover`)**:
  - Reserved exclusively for modal flows that require explicit completion or cancellation (e.g., document scanner, camera capture, checkout flow).
- **Confirmation Dialogs / Action Sheets**:
  - Contextual action menus anchored to the trigger point.
  - Destructive options highlighted in system red with mandatory secondary confirmation.
  - Cancel option prominently isolated at the bottom.

#### 3. Dynamic Island Presentation Hierarchy (iOS 18+)
Dynamic Island adapts fluidly across 4 distinct presentation states:
1. **Compact Presentation**:
   - `Leading`: App icon or entity badge (24×24pt).
   - `Trailing`: Real-time metric or animated status indicator (e.g. remaining minutes, waveform).
2. **Minimal Presentation**:
   - Displayed when multiple Live Activities are running concurrently.
   - Detached circular pill adjacent to the primary pill.
3. **Expanded Presentation**:
   - Triggered upon long-press.
   - Four structured regions: `leading`, `trailing`, `center`, and `bottom` action zone.
4. **Lock Screen & StandBy Presentation**:
   - Renders as a rich, glanceable notification banner with high-contrast text.

#### 4. Button Hierarchy & System Roles
Apple defines 4 visual prominence tiers:
- **Filled (`.borderedProminent`)**: Single primary CTA per view (`bg-apple-system-blue text-white`).
- **Tinted (`.bordered`)**: Medium-emphasis secondary action with tinted background and label.
- **Gray (`.bordered` neutral)**: Subdued utility actions, filters, and chips.
- **Plain (`.borderless`)**: Tertiary links, inline table actions, and toolbar icons.
- **Destructive Role**: Red text or filled red background for irreversible operations.

#### 5. SF Symbols 6
Over 6,000 vector symbols with 9 weights and 3 scales:
- **Rendering Modes**:
  - `Monochrome`: Single uniform color tint.
  - `Hierarchical`: Opacity layering with varying luminance levels of one tint.
  - `Palette`: Explicit multi-color assignment per symbol layer.
  - `Multicolor`: Apple-curated semantic colors (e.g. yellow star, red heart, green battery).
- **SF Symbol Animations**:
  - `Bounce`, `Scale`, `Pulse`, `Variable Color`, `Replace`, `Breathe`, `Disappear`.

---

### Platform-Specific Paradigms

| Platform | Primary Input | Ergonomic Sweet Spot | Signature HIG Paradigm |
| :--- | :--- | :--- | :--- |
| **iOS 18+** | Direct Touch & Gestures | Bottom 40% thumb zone | Dynamic Island, Home indicator safe area, Liquid Glass bars, Haptic feedback |
| **iPadOS 18+** | Touch + Trackpad + Apple Pencil | Center canvas + floating sidebar | Cursor morphing to button bounds, Apple Pencil Pro squeeze/barrel roll, Stage Manager |
| **macOS 15** | Keyboard & Precision Pointer | Top-left menu bar + center viewport | Persistent system menu bar, multi-window tiling, Control Center, settings panes |
| **visionOS 2+** | Eye Gaze + Pinch Gesture | Center field-of-view (±30° cone) | Ornaments floating outside window frame, glass material, Dynamic Metric Measurement |
| **watchOS 11** | Quick Glances + Digital Crown | Instant 2-second glance | Pure black `#000000` canvas to merge with OLED bezel, Smart Stack, Double Tap gesture |
| **tvOS 18** | Siri Remote (10-foot UI) | Center screen from 3m distance | Focus Engine with parallax card tilt, oversized typography, high-contrast states |

---

### Apple HIG vs Google Material Design 3 (M3)

| Dimension | Apple Human Interface Guidelines (HIG) | Google Material Design 3 (M3) |
| :--- | :--- | :--- |
| **Core Philosophy** | Content-First, Deference, Clarity, Depth | Expressive, Adaptive, Personalization (Material You) |
| **Elevation & Depth** | Translucent Materials, Liquid Glass, Z-axis surface lightening | Algorithmic Surface Container Tonal Tiers (Lowest to Highest) |
| **Color System** | Semantic System Color pairs (Light / Dark) + System Tints | Perceptual HCT (Hue, Chroma, Tone) dynamic algorithmic palettes |
| **Typography** | SF Pro (Display & Text optical sizing) + New York | Roboto & Roboto Flex (Variable axes: weight, width, optical size) |
| **Iconography** | SF Symbols 6 (Hierarchical, Palette, Variable animations) | Material Symbols (Variable axes: Weight, Fill, Grade, Optical Size) |
| **Minimum Touch Target** | 44×44pt (iOS) / 60×60pt (visionOS) / 28×28pt (macOS) | 48×48dp recommended (24×24dp physical floor) |
| **Corner Curvature** | Continuous Squircle / Superellipse ($n \approx 4$) | Explicit geometric radius scale (0, 4, 8, 12, 16, 28, 9999px) |
| **Primary Navigation** | Bottom Tab Bar (iOS) / Morphing Sidebar (iPadOS) | Navigation Bar (Bottom 80dp) / Navigation Rail (Side 80dp) |

---

### Apple HIG 20-Point Compliance Checklist

- [ ] 1. **Single Primary CTA Law**: Exactly one filled primary button per screen. Secondary actions use tinted, gray, or plain styles.
- [ ] 2. **Touch Target Dimensions**: Every tappable control has a minimum hit target of `44×44pt` on iOS/iPadOS and `28×28pt` on macOS.
- [ ] 3. **Dynamic Type Compliance**: Text elements respect system text scale adjustments without truncating or overlapping.
- [ ] 4. **Tabular Numerals**: All metrics, financial amounts, counters, and timers enforce `font-variant-numeric: tabular-nums`.
- [ ] 5. **Safe Area Inset Protection**: Top headers and bottom bars integrate `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- [ ] 6. **Dark Mode Surface Elevation**: Higher Z-axis surfaces become lighter in Dark Mode (`#000000` -> `#1C1C1E` -> `#2C2C2E`).
- [ ] 7. **Contrast Ratio Compliance**: Body text satisfies WCAG AA (≥ 4.5:1); large titles and interactive controls satisfy ≥ 3.0:1.
- [ ] 8. **Differentiate Without Color**: States, errors, and badges do not rely solely on color; include an icon or textual label.
- [ ] 9. **Interactive Spring Curves**: Animations use interruptible physics-based springs (`response: 0.35s`, `dampingRatio: 0.82`).
- [ ] 10. **Reduce Motion Alternative**: Interfaces respect `prefers-reduced-motion` by replacing spatial slides with subtle opacity cross-fades.
- [ ] 11. **Liquid Glass & Materials**: Translucent floating bars use `backdrop-filter: blur(20px) saturate(180%)` to preserve underlying context.
- [ ] 12. **Continuous Corner Radius**: Cards, sheets, and buttons use superellipse/squircle corner curves.
- [ ] 13. **Hierarchical Navigation Gestures**: Interactive left-edge swipe gesture is never blocked or hijacked.
- [ ] 14. **Sheet Detents & Grabber**: Bottom sheets provide `.medium` and `.large` detents with an accessible grabber handle.
- [ ] 15. **Sensory Haptic Feedback**: Critical actions trigger appropriate haptic patterns (impact for taps, notification for outcomes).
- [ ] 16. **Dynamic Island Ergonomics**: Live Activities supply compact leading/trailing, minimal, and expanded layouts.
- [ ] 17. **iPadOS Pointer Adaptation**: Interactive controls react to pointer hover with subtle background highlight or magnetic snap.
- [ ] 18. **SF Symbols Integration**: Icons utilize SF Symbols with consistent weight, scale, and semantic rendering modes.
- [ ] 19. **Destructive Action Safety**: Irreversible actions are styled in system red and require secondary confirmation dialogs.
- [ ] 20. **Zero-Slop UI Craft**: Zero generic purple-cyan AI gradients, zero unstyled pill buttons, and complete 5-state interactive contracts.

---
