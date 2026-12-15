---
name: sse-websocket-streaming-expert
description: "Real-time Server-Sent Events (SSE), WebSockets, and data streaming / Server-Sent Events (SSE), WebSockets, dan streaming data real-time."
author: "Roedy Rustam"
version: "5.2.0"

---

# SSE, WebSocket & Streaming Expert (2026 Production Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Backend & Runtimes**: `js-backend-expert` (Hono, Fastify, Express), `bun-runtime-expert` (native `Bun.serve` WebSockets), `cloudflare-workers-expert` (Durable Objects WebSockets), and `go-programming-expert` (goroutine channels).
- **AI Streaming**: `vercel-ai-sdk-expert`, `gemini-agent-booster`, `voice-ai-realtime-agent`, and `chatbot-messaging-expert` for chunk-by-chunk token streaming and bidirectional audio/text.
- **Frontend & Realtime**: `senior-frontend` (`EventSource` & `useChat` hooks), `realtime-collaboration-expert` (CRDTs), `reactive-sync-engine-expert`, and `api-gateway-proxy-expert` (unbuffered SSE reverse proxies).
- **Lifecycle**: `brainstorming` and `zero-to-prod-orchestrator`.

### Description
Production-grade engineering guide for real-time data push and bidirectional streaming architectures. Covers **Server-Sent Events (SSE)** with `Last-Event-ID` cursor replay, **WebSockets** on Hono/Bun and Cloudflare Durable Objects (WebSocket Hibernation API), horizontal scaling with **Redis Streams / Pub-Sub backplanes**, backpressure control via Web Streams (`TransformStream`), and nginx/Cloudflare reverse-proxy buffering configurations.

### Trigger Conditions
- Building live notification feeds, financial order books, telemetry dashboards, or progress trackers.
- Streaming LLM reasoning tokens (`<think>`) and structured tool deltas over HTTP SSE.
- Implementing bidirectional chat, multiplayer rooms, or collaborative presence with WebSockets.
- Scaling stateful WebSocket servers across multiple containers or serverless edge workers.

### Hard Guardrails (Declarative Invariants)
- **Disable Proxy Buffering on SSE Endpoints**: Always set `X-Accel-Buffering: no` and `Cache-Control: no-cache, no-transform` on every SSE response so NGINX, Cloudflare, and ALBs flush chunks immediately.
- **Periodic Keep-Alive Heartbeats (`15-25s`)**: Emit a heartbeat frame (`event: ping`) every 15–25 seconds and clean up `setInterval` timers inside `stream.onAbort()` / `finally` to prevent connection drops and timer leaks.
- **Support `Last-Event-ID` Cursor Replay**: Assign monotonic event IDs (`id:`) to durable SSE events and replay missed events from Redis Streams when a reconnecting client sends `Last-Event-ID`.
- **Enforce WebSocket `maxPayload` & Per-Socket Rate Limits**: Cap incoming WebSocket frame sizes (`maxPayloadLength`) and token-bucket message rates per client to prevent memory exhaustion DoS.
- **Cross-Node Pub/Sub Backplane for Multi-Replica WebSockets**: Synchronize room broadcasts via Redis Pub/Sub, Redis Streams, or Cloudflare Durable Objects so horizontal scaling never strands connected peers.
- **Backpressure-Aware Web Streams (`TransformStream`)**: Use `ReadableStream` / `TransformStream` with bounded high-water marks (`highWaterMark`) when streaming large datasets so slow clients do not bloat server RAM.

---

### Transport Selection Matrix

| Transport | Direction | Protocol | Reconnection | Best Use Cases |
| :--- | :--- | :--- | :--- | :--- |
| **Server-Sent Events (SSE)** | Server $\rightarrow$ Client | Standard HTTP/2 & HTTP/3 | Native (`Last-Event-ID`) | AI token streaming, live notifications, status feeds, tickers |
| **WebSockets** | Bidirectional (Full-Duplex) | `ws://` / `wss://` (TCP Upgrade) | Manual backoff + heartbeat | Chat rooms, multiplayer games, collaborative whiteboards |
| **WebTransport** | Bidirectional (Streams + Datagrams) | HTTP/3 QUIC (`UDP`) | Application-managed | Low-latency game netcode, live media ingest |
| **HTTP Chunked Stream** | Server $\rightarrow$ Client | `Transfer-Encoding: chunked` | Per-request retry | NDJSON bulk exports, React Server Component (RSC) flight streams |

---

### Core Implementation Patterns

#### 1. Production SSE Server with `Last-Event-ID` Replay & Heartbeat (Hono / Next.js)
Intermediate proxies (NGINX, Cloudflare, AWS ALB) drop idle HTTP connections after 60–100 seconds and may buffer chunks unless explicitly disabled:

> **Code Blueprint #1** (`typescript`, 74 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

#### 2. Horizontal WebSocket Scaling with Redis Pub/Sub & Heartbeat (Bun / Node.js)
When scaling horizontally across multiple instances, Client A on Node 1 cannot message Client B on Node 2 without a shared Pub/Sub backplane:

> **Code Blueprint #2** (`typescript`, 46 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

#### 3. Resilient Browser SSE Client with Exponential Backoff (POST Streaming)
Native `EventSource` only supports `GET` requests and cannot send custom `Authorization: Bearer` headers or JSON POST bodies (required for LLM chat streams):

> **Code Blueprint #3** (`typescript`, 51 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 4. Cloudflare Durable Object WebSocket Hibernation Server (TypeScript)
Scale millions of idle WebSocket connections at near-zero memory cost using the Cloudflare Durable Objects WebSocket Hibernation API (`state.acceptWebSocket` and `webSocketMessage`):

> **Code Blueprint #4** (`typescript`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 5. Per-Socket Token-Bucket Rate Limiter & Backpressure Guard (TypeScript)
Drop abusive clients that flood WebSocket frames faster than the allowed burst rate:

> **Code Blueprint #5** (`typescript`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Verification Checklist
- [ ] SSE endpoints set `X-Accel-Buffering: no` and `Cache-Control: no-cache, no-transform` to prevent reverse-proxy buffering.
- [ ] Idle connections emit a periodic `: ping` or `event: ping` frame every 15–25 seconds.
- [ ] Reconnecting clients pass `Last-Event-ID` to resume missed events without data loss.
- [ ] WebSocket servers enforce maximum payload size (`maxPayloadLength`) and rate-limit incoming frames per socket.
- [ ] Multi-instance WebSocket deployments synchronize state via Redis Streams/Pub-Sub or Cloudflare Durable Objects.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `sse-websocket-streaming-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
