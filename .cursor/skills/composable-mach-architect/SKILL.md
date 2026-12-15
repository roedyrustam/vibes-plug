---
name: composable-mach-architect
description: "Composable MACH architecture: microservices, API mesh, and headless / Arsitektur MACH komposabel: microservices, API mesh, dan headless."
author: "Roedy Rustam"
version: "5.2.0"

---

# Composable MACH Architecture / Arsitektur MACH Komposabel

## English

## 1. MACH Alliance Principles / Prinsip-prinsip Aliansi MACH

MACH architecture is a set of technology principles emphasizing best-of-breed, composable enterprise technology ecosystems.
- **Microservices**: Independently deployable, single-responsibility services. Decoupled and scalable.
- **API-first**: Every capability is exposed via versioned APIs (REST/GraphQL/gRPC). The API is the primary interface, not an afterthought.
- **Cloud-native**: SaaS-first, leveraging auto-scaling, multi-region deployment, and edge computing for resilience and global performance.
- **Headless**: Total separation of the presentation layer (frontend) from the business logic layer (backend).
- **Decision Matrix**: 
  - *MACH*: Large scale, highly customizable, best-of-breed requirement, multiple frontends.
  - *Modular Monolith*: Medium scale, unified team, standard requirements, lower operational complexity.
  - *Monolith*: Small scale, rapid MVP, single deployment unit.

## 2. Dynamic UI Composition / Komposisi UI Dinamis

Dynamic UI composition allows building runtime-composed dashboards and applications from independent micro-frontends. Use Module Federation v2 (Webpack/Vite) for dynamic remote loading and Server-Driven UI (SDUI) where the backend defines the layout payload. The Shell application acts as the host for remote modules.

> **Code Blueprint #1** (`javascript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

## 3. Federated API Layer / Lapisan API Federasi

Apollo Federation v2 allows composing distributed GraphQL schemas into a single unified supergraph. This creates an API mesh for service-to-service communication. Gateways (e.g., Kong, Traefik, Cloudflare) manage routing. Federation differs from schema stitching by pushing composition logic to the subgraphs via directives.

> **Code Blueprint #2** (`javascript`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

## 4. Backend-for-Frontend (BFF) Pattern / Pola Backend-for-Frontend

BFFs aggregate, transform, and optimize data for specific client types (Web, Mobile, Admin). This reduces payload size and over-fetching. Deploy Edge BFFs using Cloudflare Workers or Vercel Edge Middleware for lowest latency.

> **Code Blueprint #3** (`javascript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

## 5. Headless Commerce & CMS Stack / Stack Headless Commerce & CMS

Leverage platforms like commercetools, Medusa.js, or Saleor for headless commerce. Combine with composable content platforms (Sanity, Contentful). Orchestrate integrations using webhooks, event buses, and CDC to maintain synchronization across best-of-breed tools.

> **Code Blueprint #7** (`javascript`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

## 6. Plugin & Extension Architecture / Arsitektur Plugin & Ekstensi

Design extensible systems using plugin registries. The lifecycle involves discover → load → initialize → execute → teardown. Secure execution by sandboxing (iframe or Web Worker). Provide hook/event systems for integration points.

> **Code Blueprint #4** (`typescript`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

## 7. Event-Driven Composition / Komposisi Event-Driven

Achieve loose coupling via async event buses (Redis Streams, Kafka). Use Change Data Capture (CDC) like Debezium for real-time data sync. Understand choreography (decentralized) vs orchestration (centralized) and employ eventual consistency and saga patterns for distributed transactions.

> **Code Blueprint #5** (`javascript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

## 8. Composable AI Routing / Routing AI Komposabel

Implement dynamic AI model routing based on request context (complexity, cost, latency). Chain specialized models for complex tasks. Build fallback chains (Primary → Secondary → Local SLM: e.g., Gemini 4 -> Gemini 3.8 Flash, Claude Opus 5.5 -> Claude Opus 4.6) for resilience. Manage model rollouts with feature flags.

> **Code Blueprint #6** (`javascript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

## Orchestration & Integration

- **Upstream & System Architecture**: `zero-to-prod-orchestrator` (Phase 1 discovery & Phase 3 architecture), `brainstorming`, `saas-architect`.
- **Frontend & Composition**: `micro-frontend-architect` (runtime module federation & SDUI), `headless-cms-expert` (content APIs), `ecommerce-expert` (composable checkout).
- **APIs, Gateways & BFF**: `api-design-expert` (OpenAPI contracts), `api-gateway-proxy-expert` (federated mesh & proxies), `event-driven-architect` (Kafka/RabbitMQ event choreography).
- **Cloud Runtime & AI Routing**: `cloud-hosting-expert` (multi-region edge deployment), `llm-finops-router` (composable AI model routing).

### Hard Guardrails (Declarative Invariants)
1. **Strict Database-Per-Service Isolation**:
   - Each microservice within the MACH topology MUST own its private datastore. Direct foreign database table joins or shared transactional database states across microservices are strictly prohibited; cross-domain communication must traverse versioned APIs or event choreography.
2. **Decoupled Headless Presentation Invariant**:
   - Presentation layers (web, mobile, edge frontends) MUST consume backend capabilities exclusively via typed API contracts or BFF (Backend-For-Frontend) layers. Direct backend ORM invocation from frontend components is strictly prohibited.
3. **Federated Supergraph Composition Invariant**:
   - Composable GraphQL or OpenAPI subgraphs MUST declare explicit entity keys (`@key(fields: "id")`) and pass compositional validation prior to supergraph schema deployment.
4. **Contract-Versioned Microservice Endpoints**:
   - All inter-service communications MUST be versioned semantically (e.g., `/api/v1/`) and adhere to strict backwards-compatibility contracts, ensuring zero breaking changes for downstream headless consumers.

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `composable-mach-architect` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
