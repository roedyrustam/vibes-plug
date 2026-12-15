---
name: affective-computing-emotion-ai
description: "Affective computing, emotion AI, and multimodal sentiment analysis / Komputasi afektif, AI emosional, dan analisis sentimen multimodal."
author: "Roedy Rustam"
version: "5.2.0"
---

# Affective Computing & Emotion AI (2026 Sovereign Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Executive Directive & The Empathic Interface Paradigm (2026 Shift)
Traditional software interfaces and chat systems treat human communication as flat, dry text syntax. In doing so, they miss up to 80% of human cognitive communication: **vocal pitch variance, breathiness, speech rate, pause intervals, and facial micro-expressions**. When an agitated user encounters an automated system that replies with cheerful conversational fluff and complex multi-layered cards, user frustration accelerates exponentially.

**Affective Computing & Emotion AI** equips autonomous AI agents and web interfaces with continuous **biometric perception**. By ingesting raw multimodal audio/video streams (Gemini Multimodal Live API, WebRTC bidirectional audio) and mapping real-time features into the continuous **Russell 2D Circumplex Model of Affect (Valence-Arousal space)**, interfaces dynamically modulate their vocal prosody, interaction pacing, and layout density.

---

### Orchestration & Integration
- **Upstream Orchestrators**: Works under `brainstorming` and `zero-to-prod-orchestrator` (Phase 4 - AI Agents & Multimodal Pipelines).
- **Downstream Cooperating Skills**:
  - `voice-ai-realtime-agent` — Bidirectional WebRTC audio transport and low-latency audio capture (<300ms).
  - `ephemeral-generative-ui-architect` — Dynamically re-render UI components according to calculated `AffectVector`.
  - `ui-ux-pro-max` — Ensure affective UI themes adhere to WCAG 2.2 AA contrast ratios.
  - `ai-llm-integration-expert` — Native multimodal token handling via Gemini Multimodal Live API.
  - `session-memory-manager` — Store ultra-compact session handoffs without retaining raw biometric PII.
  - `anti-slop` — Enforces zero robotic apologies and eliminates sycophancy when de-escalating.

---

### Core Architectural Topologies

> **Code Blueprint #4** (`text`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 1. The Russell 2D Circumplex Model of Affect
Affect is mapped to continuous floating-point coordinates $[-1.0, +1.0]$:
- **Valence ($V$)**: Semantic pleasantness (Negative = distressed/angry, Positive = pleased/delighted).
- **Arousal ($A$)**: Neurophysiological activation (Low = sleepy/calm, High = frenetic/alert).

$$\text{Emotion Quadrants}:$$
- **High Arousal, Negative Valence**: Frustrated, Angry, Panic $\to$ Immediate cognitive de-escalation required.
- **Low Arousal, Negative Valence**: Fatigued, Depressed, Bored $\to$ High-contrast clarity and structured guidance.
- **High Arousal, Positive Valence**: Excited, Delighted $\to$ Fluid micro-animations and celebratory feedback.
- **Low Arousal, Positive Valence**: Serene, Focused $\to$ Unobtrusive minimalism.

#### 2. Three Sovereign Laws of Affective Interfaces
1. **Zero-STT Latency Principle**: Affect detection MUST run directly on raw audio waveforms or multimodal token embeddings. Converting audio to text first destroys pitch and breathing telemetry.
2. **Dynamic UI De-escalation**: When $V < -0.3$ and $A > 0.3$, the UI engine MUST suppress popups, banners, and decorative animations, collapsing to a single primary resolution card.
3. **Biometric Privacy Invariant**: Raw audio samples and facial frames must be processed in ephemeral memory and discarded immediately. Only the anonymized `AffectVector` coordinate may be logged.

---

### Hard Guardrails (Declarative Invariants)
- **Raw Audio/Waveform STT Invariant**: Affective feature extraction (pitch, jitter, shimmer, pause ratio) MUST operate directly on raw audio waveforms or multimodal frames; emotion detection must NEVER rely on transcribed text.
- **De-escalation UI Suppression Invariant**: When $V < -0.3$ and $A > 0.3$ (agitated/stressed), the UI engine MUST suppress popups, modals, and decorative animations, collapsing layout to a single primary resolution card.
- **Ephemeral Biometric Privacy Invariant**: Raw audio waveforms and video frames MUST NEVER be persisted to disk or databases; they must be processed in ephemeral RAM and immediately zeroed, logging only anonymized numeric `AffectVector` coordinates.
- **Accessible Contrast & Legibility Contract**: All emotion-adaptive themes and state indicators must maintain WCAG 2.2 AA compliant contrast ratios ($\ge 4.5:1$ text, $\ge 3.0:1$ UI components) across all emotional states.

### Non-Functional Requirements (NFR)
- **Acoustic Processing Latency**: Real-time audio feature extraction $\le 50\text{ms}$.
- **UI Adaptation Refresh**: Dynamic layout and theme reconfiguration $\le 16\text{ms}$ (60fps).
- **Zero PII Storage**: 0 bytes of raw biometric voice/video data written to disk or long-term storage.

### Production Implementation Blueprints

#### Blueprint 1: Multimodal Telemetry & Affective Engine (`engine/affective-engine.ts`)
> **Code Blueprint #1** (`typescript`, 88 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### Blueprint 2: Gemini Multimodal Live Audio Stream Processor (`engine/gemini-live-affect.ts`)
> **Code Blueprint #2** (`typescript`, 42 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### Blueprint 3: Adaptive Generative UI Container (`components/affective/adaptive-container.tsx`)
> **Code Blueprint #3** (`tsx`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `affective-computing-emotion-ai` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
