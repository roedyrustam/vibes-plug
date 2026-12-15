---
name: app-promo-media-expert
description: "App store screenshots, promo graphics, and programmatic video teasers / Media promosi aplikasi, screenshot store, dan video teaser terprogram."
author: "Roedy Rustam"
version: "5.2.0"

---

# App Promotional Media Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **`ai-media-generation-expert`**: Generates AI imagery (Flux 1.1 Pro), video B-roll (Sora, Runway Gen-3), and synthetic voiceover narration (ElevenLabs v3).
- **`svg-animation-motion-expert`**: High-performance SVG animations, Framer Motion transitions, and kinetic typography.
- **`file-upload-media-expert`**: CDN asset distribution, lossy/lossless image compression (Sharp), and video transcoding.
- **`seo`**: Dynamic Open Graph (`og:image`), Twitter Card metadata, and social crawlers previews.
- **`ui-ux-pro-max`**: Design tokens, typography hierarchies, and promotional card layout styling.
- **`visual-ui-auditor`**: Multimodal vision auditing of marketing screenshots, contrast, and device frames.
- **`anti-slop`**: Anti-slop marketing graphics, eliminating generic stock mockups and fake UI artifacts.
- **`senior-frontend` / `tailwind-expert`**: High-fidelity CSS device frames, canvas compositing, and responsive layout styling.
- **`zero-to-prod-orchestrator`**: Coordinates Phase 5 (visual assets & UI branding) and Phase 8 (launch, deployment, marketing assets handover).
- **Cross-Domain Synergy & Subagent Swarm Integration**: `mobile-expo-expert`, `design-system-architect`

### Description
Production-grade engineering guide for creating high-converting application promotional media across visual still graphics (App Store screenshots, social media cards, dynamic OG banners) and dynamic motion media (Remotion programmatic video teasers, kinetic app walkthroughs, and AI-narrated launch demos).

### Trigger Conditions
- Generating promotional screenshots for Apple App Store & Google Play Store with device mockups.
- Creating launch graphics for Product Hunt, Twitter/X banners, LinkedIn showcases, and Instagram/TikTok carousel ads.
- Implementing dynamic Open Graph (OG) social card image generation via Satori / `@vercel/og`.
- Programmatically creating app promo videos, teaser trailers, or product tour videos using Remotion (React-based video).
- Scripting and synthesizing 30-second high-converting app teaser storyboards with AI voiceovers.
- Automating multi-resolution screenshot capture pipelines using headless browser automation (Playwright/Puppeteer).

---

### Core Architecture & Media Production Pillars

> **Code Blueprint #4** (`text`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 1. App Store & Google Play Screenshot Matrix

#### A. Resolution & Specification Standard (2026)

| Target Platform | Display Size | Native Resolution | Aspect Ratio | Format Requirements |
|---|---|---|---|---|
| **Apple iOS (iPhone 16 Pro Max)** | 6.9" Super Retina | 1320 × 2868 px | 19.5:9 | 24-bit PNG, RGB, no alpha, max 10MB |
| **Apple iOS (iPhone 16 / 15 Pro)** | 6.7" Super Retina | 1290 × 2796 px | 19.5:9 | 24-bit PNG, RGB, no alpha, max 10MB |
| **Apple iPadOS (iPad Pro 13")** | 13.0" Liquid Retina | 2064 × 2752 px | 4:3 | 24-bit PNG, RGB, no alpha |
| **Google Play Phone** | Standard Flagship | 1080 × 2400 px (or 1080 × 1920) | 20:9 / 16:9 | PNG/JPEG, min 1080px on shortest side |
| **Google Play Feature Graphic** | Hero Banner | 1024 × 500 px | ~2:1 | 24-bit PNG/JPEG, no alpha, max 1MB |
| **App Store Promo Video** | Preview Video | 1080 × 1920 px (Portrait) / 1920 × 1080 | 9:16 / 16:9 | MP4/ProRes, max 30s, no fake OS overlays |

#### B. High-Converting Screenshot Composition Formula
Every screenshot in the sequence must follow a 4-part visual hierarchy:
1. **Headline (Punchy Benefit)**: Max 4-6 words. Focus on the transformation, not the technical feature (e.g., *"Automate Bills in 3 Seconds"* vs *"Invoice Generation Form"*).
2. **Subheadline (Contextual Anchor)**: 1 short sentence clarifying the workflow.
3. **Floating UI / Framed Mockup**: High-contrast, pixel-perfect device mockup tilted 5°-12° or front-facing, centered in the lower 65% of the frame.
4. **Ambient Canvas / Gradient**: Subtle OKLCH background gradient matching brand theme with soft radial glows.

---

### 2. Social Launch Graphic Specifications

- **Product Hunt Launch Kit**:
  - Gallery Images: `1270 × 760 px` (5:3 ratio). Showcase top 3 features with crisp typography and real UI screens.
  - Animated Gallery Teaser: `240 × 240 px` GIF or MP4 (under 3MB) for the product card thumbnail.
- **Twitter / X Cards**:
  - In-feed promotional card: `1200 × 675 px` (16:9) or `1200 × 630 px` (1.91:1).
  - Profile Banner: `1500 × 500 px` (3:1 ratio).
- **Instagram & TikTok Posts**:
  - Carousel Feed Slides: `1080 × 1350 px` (4:5 portrait ratio).
  - Story & Vertical Teaser: `1080 × 1920 px` (9:16 ratio).

---

### 3. Dynamic Open Graph (OG) Image Generator

Dynamic OG generation ensures every link share on Twitter/X, Discord, Slack, and WhatsApp renders a custom high-res branded card.

> **Code Blueprint #1** (`tsx`, 106 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### 4. Programmatic Video Creation with Remotion (React)

Remotion allows developers to render MP4 promo videos completely from code, enabling animated UI components, kinetic typography, spring physics, and device rotations.

> **Code Blueprint #2** (`tsx`, 109 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Remotion CLI Rendering Command
```bash
# Render 9:16 vertical promo teaser (Reels / TikTok / Shorts)
npx remotion render src/remotion/index.ts AppPromoTeaser out/promo-teaser.mp4 --props='{"headline":"Ship Apps in Minutes","subheadline":"Autonomous Swarm Intelligence","screenshotUrl":"/assets/screen.png"}'
```

---

### 5. The 30-Second High-Converting Teaser Video Formula

| Timestamp | Phase | Visual Cue | Audio / Narration Guidance |
|---|---|---|---|
| **00:00 - 00:04** | **The Hook** | Rapid zoom into problem (e.g., messy manual spreadsheets or failed builds). Red/Amber warning badges. | *"Still wasting hours manually deploying releases?"* (Punchy, energetic voiceover). |
| **00:04 - 00:12** | **The Reveal** | Seamless 3D device tilt transition. App dashboard appears with glowing interactive accents. | *"Meet [App Name] — your autonomous zero-to-prod engine."* |
| **00:12 - 00:20** | **Key Superpowers** | 3 rapid cuts showcasing core features: 1. One-click setup; 2. Live analytics; 3. Instant sync. | *"One click transforms your workflow, syncs real-time data, and eliminates human error."* |
| **00:20 - 00:26** | **Social Proof** | 5-star badges, G2/Product Hunt badges, floating testimonial avatar pills. | *"Trusted by over 10,000 developers worldwide."* |
| **00:26 - 00:30** | **Call-to-Action** | Big shiny CTA button, App Store & Google Play badges, prominent URL. | *"Download now on the App Store or visit myapp.io to start free today."* |

---

### 6. Automated Multi-Device Screenshot Capture (Playwright)

Run this script to automatically take pixel-perfect screenshot captures formatted for App Store specs:

> **Code Blueprint #3** (`typescript`, 39 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
- **App Store & Play Store Dimension Compliance**: Exported promo screenshot assets MUST match exact native target display resolutions (e.g., 1290x2796 for 6.7" iPhone, 1242x2688 for 6.5" iPhone, 1080x1920/1080x2400 for Google Play) without non-native aspect ratio stretching.
- **Vector & High-DPI Device Frame Invariant**: Device mockup frames MUST utilize vector SVG or 3x retina renders with precise corner radiuses and zero generic Android/iOS hybrid artifacts.
- **Deterministic Remotion Video Composition**: Programmatic video timelines in Remotion MUST be pure functions of input props and frame index (`useCurrentFrame()`), prohibiting nondeterministic runtime dependencies like `Math.random()` or `Date.now()`.
- **Mandatory Dynamic OG Fallback**: Dynamic Open Graph generators (`@vercel/og`) MUST provide a static fallback asset on render timeout or font loading delay $\gt 1,500\text{ms}$.

### Non-Functional Requirements (NFR)
- **OG Card Render Time**: Dynamic image generation $\le 300\text{ms}$.
- **Video Rendering Frame Rate**: Constant 60fps/30fps export with zero dropped frames.
- **Asset Size Ceiling**: Compressed screenshot exports $\le 1.5\text{MB}$ per asset.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `app-promo-media-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
