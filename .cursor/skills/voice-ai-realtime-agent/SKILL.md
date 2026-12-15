---
name: voice-ai-realtime-agent
description: "Ultra-low latency conversational voice AI (<300ms) with WebRTC / AI suara percakapan latensi ultra-rendah (<300ms) dengan WebRTC."
author: "Roedy Rustam"
version: "5.2.0"

---

# Voice AI Realtime Agent (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Speech Models & Multimodal Streams**: `ai-llm-integration-expert`, `gemini-agent-booster`, `frontier-ai-models-expert`
- **Realtime Protocols & WebSockets**: `realtime-collaboration-expert`, `sse-websocket-streaming-expert`
- **Client Platforms & Audio Processing**: `senior-frontend`, `mobile-expo-expert`, `apple-ecosystem-expert`
- **Agent Swarms & Tools**: `multi-agent-orchestration`, `parallel-tool-orchestrator`, `chatbot-messaging-expert`
- **Lifecycle & Governance**: `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`
- **Cross-Domain Synergy & Subagent Swarm Integration**: `affective-computing-emotion-ai`, `ai-media-generation-expert`

### Description
Expert guide for building ultra-low-latency (<300ms), bi-directional conversational voice AI applications. Covers WebRTC, full-duplex WebSocket audio streaming (PCM 24kHz), OpenAI Realtime API, Gemini Multimodal Live API, LiveKit Agents SDK, and smart interruption (barge-in) handling.

### Hard Guardrails (Declarative Invariants)
- **Sub-300ms Native Full-Duplex Pipeline**: Sequential STT ➔ LLM ➔ TTS chains with round-trip latency $> 800\text{ ms}$ are strictly prohibited for conversational voice; applications must deploy direct speech-to-speech models or WebRTC full-duplex streaming (PCM 24kHz).
- **Mandatory Interruption (Barge-In) Cancellation**: When Voice Activity Detection (VAD) detects user speech during playback, the agent MUST immediately flush client audio buffers and abort downstream TTS generation within $< 50\text{ ms}$.
- **Streaming Audio Frame Invariant**: Audio chunks must stream directly over WebRTC audio tracks or WebSocket streams; accumulating unbounded raw audio frame arrays and executing synchronous `Buffer.concat` on the main event loop is banned.
- **Hardware Echo Cancellation & Acoustic Safety**: Audio ingress pipelines must activate WebRTC Acoustic Echo Cancellation (AEC), Automatic Gain Control (AGC), and client-side Silero VAD to eliminate acoustic feedback self-triggering.

### Non-Functional Requirements (NFR Contract)
- **Time to First Audio Frame (TTFA)**: Voice turnaround latency from user utterance end to first synthesized audio byte must stay under $< 300\text{ ms}$ (p95).
- **Audio Sample Quality**: Streams must maintain 24kHz 16-bit mono PCM with 0 audible buffer-underrun clicks.

### Trigger Conditions
- Applications requiring sub-second, spoken conversation with an AI agent.
- Voice customer service bots, verbal copilots, language tutors, and interactive voice assistants.
- Implementation of WebRTC audio streaming, full-duplex WebSocket audio (PCM 24kHz), and Silero VAD.
- Setting up OpenAI Realtime API (`gpt-5-realtime-preview` / `gpt-5.6-realtime`) or Gemini Multimodal Live API.

---

## 1. Core Architecture: Full-Duplex Speech-to-Speech

Traditional voice pipelines chain STT ➔ LLM ➔ TTS with cumulative latency exceeding 1,200ms–2,500ms. Modern 2026 voice agents use **native speech-to-speech** or **streamable full-duplex WebRTC pipelines** achieving natural, human-like reaction times (~250–350ms).

```
User Mic ──► [WebRTC / WebSocket] ──► [VAD: Silero / WebRTC VAD]
                                                │
                                                ▼
User Speaks <── [Audio Output] ◄── [Native Audio Stream / Cartesia] ◄── [OpenAI Realtime / Gemini Live]
     │
     └── User Interrupts (Barge-in) ──► Instant Buffer Flush & Cancel Audio Frame Emission
```

---

## 2. Production Recipe: LiveKit Agents + OpenAI Realtime (Python)

> **Code Blueprint #1** (`python`, 54 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

## 3. Production Recipe: Gemini Multimodal Live Audio (TypeScript / Node.js)

> **Code Blueprint #2** (`typescript`, 90 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

## 4. Key 2026 Performance Guardrails

1. **Barge-in Latency Budget (<150ms)**: When the user speaks while the bot is talking, cancel outgoing audio immediately. Do not wait for the LLM to finish streaming its chunk.
2. **Audio Sample Rates**:
   - Mic Input: 16kHz or 24kHz 16-bit Linear PCM Mono.
   - Bot Output: 24kHz PCM for crystal-clear natural prosody.
3. **Turn-Taking Jitter Prevention**: Use minimum silence thresholds between `300ms` and `450ms`. Lower thresholds cause the bot to interrupt users when they pause to think; higher thresholds make the conversation feel robotic.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `voice-ai-realtime-agent` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
