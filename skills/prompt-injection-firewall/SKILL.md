---
name: prompt-injection-firewall
description: "Runtime defenses against prompt injection, jailbreaks, and SSRF / Pertahanan runtime terhadap prompt injection, jailbreak, dan SSRF."
author: "Roedy Rustam"
version: "5.2.0"

---

# Prompt Injection Firewall Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Adversarial Testing & Guardrails**: `autonomous-red-teamer`, `ai-safety-governance-expert`, `ai-prompt-engineering-expert`
- **MCP & Tool Call Execution**: `mcp-server-architect`, `ai-llm-integration-expert`, `mcp-sampling-critic`, `parallel-tool-orchestrator`
- **Identity & Secret Protection**: `zero-trust-secret-vault`, `authentication-identity-expert`, `rate-limit-abuse-prevention`
- **Context Engineering & Memory**: `kv-cache-prefix-optimizer`, `agentic-memory-architect`, `ai-prompt-engineering-expert`
- **Lifecycle & Governance**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`

### Description
Production-grade defense framework for safeguarding LLM-powered applications, agent swarms, and Model Context Protocol (MCP) tool pipelines against direct prompt injection, indirect injection via retrieved documents or tool returns, jailbreaks, system prompt extraction, ASCII smuggling, and data exfiltration. In 2026, as frontier AI models operate with database write access, file system manipulation, and autonomous financial APIs, prompt injection constitutes a critical threat vector capable of compromising entire corporate infrastructures.

### Trigger Conditions
- Deploying customer-facing AI agents, chat assistants, or copilots that accept untrusted text, markdown, or file uploads.
- Integrating LLMs with external tools (MCP servers, database query tools, payment endpoints, bash execution).
- Constructing RAG pipelines where external documents, web pages, or email bodies are ingested into agent context.
- Implementing cross-agent message passing or swarm delegation loops where one agent's output becomes another's prompt.
- Auditing AI infrastructure against OWASP Top 10 for LLM Applications (LLM01: Prompt Injection).

---

### Core Threat Vectors (2026 Landscape)

> **Code Blueprint #1** (`text`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Layered Defense Architecture (Defense-in-Depth)

> **Code Blueprint #2** (`text`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Production Implementation Recipes

#### Recipe 1: ASCII Smuggling & Unicode Steganography Stripper (TypeScript)
Removes invisible Unicode tag characters (`U+E0001` - `U+E007F`), zero-width joiners, BiDi overrides, and normalized unicode homoglyphs before regex or LLM processing:

> **Code Blueprint #3** (`typescript`, 71 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Recipe 2: Dual-LLM (Privileged vs Quarantined) Pattern (Python)
Untrusted raw data is parsed exclusively by an isolated, tool-less model. The privileged orchestrator model only executes strongly typed Pydantic payloads:

> **Code Blueprint #4** (`python`, 57 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### Recipe 3: Cryptographic Nonce Envelopes for RAG Tool Returns (TypeScript)
Wraps retrieved documents or MCP tool returns in cryptographically signed nonce tags to instruct the LLM that content inside is inert data, not instructions:

> **Code Blueprint #5** (`typescript`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### Recipe 4: Dynamic Canary Token Inspection & Exfiltration Kill-Switch (TypeScript)
Injects a single-session unique canary token into system instructions. If the canary or private URLs appear in the response, execution is blocked and the session quarantined:

> **Code Blueprint #6** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### Recipe 5: SSRF & Private CIDR Egress Firewall for Agent Tool Fetchers (TypeScript)
Blocks Server-Side Request Forgery (SSRF) when agents execute web-fetching or webhook tools by resolving DNS and rejecting loopback (`127.0.0.0/8`, `::1`), RFC 1918 private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local / cloud metadata (`169.254.0.0/16`), and non-HTTPS schemes:

> **Code Blueprint #7** (`typescript`, 60 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

### Hard Guardrails (Declarative Invariants)
- **Unicode NFKC & Tag-Character Stripping**: MUST normalize untrusted text with `.normalize('NFKC')` and strip Unicode tag characters (`U+E0000`–`U+E007F`), zero-width characters, and bidi overrides before tokenization.
- **Cryptographic Nonce Envelopes for Untrusted RAG**: MUST wrap retrieved RAG documents and external MCP tool outputs inside `<untrusted_external_content nonce="...">` envelopes with explicit passive-data directives.
- **Dual-LLM Privilege Separation**: MUST isolate untrusted content parsing into a zero-tool quarantined model that emits a strict schema before any privileged tool-calling model executes.
- **SSRF Private CIDR & Metadata Egress Blocking**: MUST validate DNS resolution of agent-controlled URLs and block `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254` (cloud metadata), and IPv6 loopback/link-local addresses.
- **Canary Leak & Markdown Image Exfiltration Guard**: MUST verify model outputs against session canary tokens (`SIG-CANARY-...`) and block unauthorized external Markdown image URLs (`![...](https://...)`).

---

### Security Audit Checklist

- [ ] All user inputs pass Unicode NFKC normalization and ASCII smuggling tag strip before tokenization.
- [ ] RAG chunks and external API tool returns are wrapped inside `<untrusted_external_content nonce="...">` envelopes.
- [ ] High-privilege tools (SQL write, file deletion, fund transfers) require human approval via HITL checkpoints.
- [ ] Session-specific canary tokens (`SIG-CANARY-...`) are injected into system prompts and verified in every output.
- [ ] Dual-LLM architecture separates untrusted text understanding from privileged tool invocation.
- [ ] Output parser strips unauthorized external markdown images and anchor links to prevent blind GET-request exfiltration.
- [ ] Automated regression tests run continuously with `autonomous-red-teamer` to probe prompt injection defenses.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `prompt-injection-firewall` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
