---
name: api-gateway-proxy-expert
description: "API gateways, reverse proxies, and service mesh (Kong, Traefik, NGINX) / API gateway, reverse proxy, dan service mesh (Kong, Traefik, NGINX)."
author: "Roedy Rustam"
version: "5.2.0"

---

# API Gateway, Reverse Proxy & Service Perimeter Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream Specs & Routing**: `api-design-expert`, `spec-driven-development-expert`
- **Backend Upstreams**: `js-backend-expert`, `python-programming-expert`, `go-programming-expert`, `rust-programming-expert`
- **Streaming & Realtime**: `sse-websocket-streaming-expert`, `voice-ai-realtime-agent`
- **Security & Perimeter**: `rate-limit-abuse-prevention`, `zero-trust-secret-vault`, `autonomous-red-teamer`
- **DevOps & Orchestration**: `ci-cd-devops-architect`, `docker-container-expert`, `zero-to-prod-orchestrator`

### Description
Production architectural guide for API Gateways, Edge Proxies, and perimeter traffic management in modern microservices and serverless topologies. Covers zero-downtime routing, SSL/TLS termination, automatic certificate issuance (Let's Encrypt), rate limiting at L7, Server-Sent Events (SSE) and WebSocket connection proxying, canary traffic splitting, and configuration templates for Caddy, Traefik, and NGINX.

### Trigger Conditions
- Architecting a unified API entry point (Backend-for-Frontend / BFF) in front of multiple microservices.
- Configuring reverse proxies for SSE, WebSockets, or streaming AI model outputs without proxy buffer truncation.
- Implementing edge-level DDoS mitigation, IP allowlisting, or API key validation.
- Configuring automatic SSL/TLS termination with modern HTTP/2 and HTTP/3 (QUIC) support.

### Level 1: Production Caddyfile (Automatic TLS + WebSocket/SSE Proxying)

> **Code Blueprint #1** (`caddyfile`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Level 2: High-Performance NGINX Reverse Proxy for AI Streaming & SSE

> **Code Blueprint #2** (`nginx`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Level 3: Trusted Proxy Hop Extractor & `X-Forwarded-For` Anti-Spoofing Guard (TypeScript)
Never blindly read `req.headers.get('x-forwarded-for')?.split(',')[0]`, which an attacker can trivially spoof to bypass IP rate limits. Traverse right-to-left skipping only trusted proxy CIDR hops:

> **Code Blueprint #4** (`typescript`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Level 4: Declarative Kong Gateway 3.8 L7 Canary & Circuit-Breaker Config (`kong.yaml`)
Use db-less declarative configuration (`_format_version: "3.0"`) for GitOps-verified L7 rate limiting, canary traffic splitting, and upstream health checks:

> **Code Blueprint #3** (`yaml`, 51 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Key Perimeter Architectural Rules
1. **Always Set `proxy_buffering off` for Streaming**: If proxy buffering is enabled, LLM tokens and Server-Sent Events will be delayed and batched until the buffer fills (~4KB-16KB), destroying the perceived TTFT.
2. **Forwarded Header Sanitation**: Strip spoofed incoming `X-Forwarded-For` headers from untrusted clients to prevent security bypasses in IP-based rate limiters.
3. **Health Check Probes**: Always configure active health checks so the proxy immediately drops unhealthy microservice pods without returning 502 Bad Gateway to users.
4. **Enforce Strict TLS 1.2/1.3 & HSTS**: Reject legacy TLS 1.0/1.1 handshakes at the edge and emit `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`.
5. **Bounded Upstream Timeouts & Circuit Breaking**: Configure explicit `connect_timeout` (`<= 3s`) and `max_fails` circuit breakers on every upstream pool to prevent slowloris and thread-pool exhaustion.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `api-gateway-proxy-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
