---
name: browser-extension-mv3-pro
description: "Manifest V3 browser extensions, SidePanel API, and service workers / Pengembangan ekstensi browser Manifest V3, SidePanel, dan workers."
author: "Roedy Rustam"
version: "5.2.0"

---

# 🧩 Browser Extension Manifest V3 Pro Guide (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with `modern-web-guidance`, `design-system-architect`, `ui-ux-pro-max`, `visual-ui-auditor`, `senior-frontend`, `tailwind-expert`, `pwa-offline-first-expert`, `ai-llm-integration-expert`, `vercel-ai-sdk-expert`, `mcp-server-architect`, `authentication-identity-expert`, `zero-trust-secret-vault`, and `anti-slop`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `browser-automation-expert`, `computer-use-os-agent-expert`, `desktop-electron-expert`, `typescript-expert`

### Description
Expert guide for engineering high-performance, secure, and cross-browser extensions using **Chrome Manifest V3 (MV3)**, Firefox WebExtensions MV3, and Safari Web Extensions. Manifest V3 fundamentally modernizes browser extension development by replacing persistent background pages with ephemeral service workers, enforcing strict declarative network rules, mandating modern native side panels, and providing offscreen sandboxes for complex computational workloads.

### Architecture & Manifest V3 Invariants

1. **Ephemeral Background Service Workers**:
   - Background service workers terminate after ~30 seconds of inactivity.
   - Never store long-lived state in global JavaScript memory. Use `chrome.storage.session` for transient in-memory state and `chrome.storage.local` for persistent storage.
   - Use `chrome.alarms` instead of `setInterval` / `setTimeout` for recurring operations.

2. **SidePanel API (`chrome.sidePanel`)**:
   - The native 2026 standard for AI copilots, page analyzers, and context tools.
   - Replaces disruptive modal popups and injected DOM overlays with a native, non-intrusive browser panel.

3. **Offscreen Documents API (`chrome.offscreen`)**:
   - Service workers lack DOM access, canvas, audio playback, and `window`.
   - Offscreen documents provide a secure sandboxed DOM environment for WebAssembly (WASM), audio decoding, and clipboard access.

4. **Declarative Net Request (`chrome.declarativeNetRequest`)**:
   - Replaces blocking `webRequest` API for high-speed, privacy-first network modifications and header manipulation.

---

### Production Manifest V3 Contract (`manifest.json`)

> **Code Blueprint #1** (`json`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

### Background Service Worker (`background/service-worker.ts`)

> **Code Blueprint #2** (`typescript`, 131 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### Offscreen Document Sandbox (`offscreen/sandbox.ts`)

> **Code Blueprint #3** (`typescript`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
1. **Zero Global In-Memory State in Service Workers**:
   - Manifest V3 background service workers terminate after ~30s of inactivity. Long-term state MUST be persisted in `chrome.storage.session` or `chrome.storage.local`. Never store mutable session state in global JS variables.
2. **Strict Manifest V3 Content Security Policy (Zero Remote Scripting)**:
   - Dynamic code execution via `eval()`, `new Function()`, or unvetted remote CDN scripts is strictly prohibited. All scripts and WASM assets MUST be packaged locally within the extension archive.
3. **Dedicated Offscreen Documents for DOM / WASM Dependencies**:
   - Any routine requiring DOM APIs, audio decoding, canvas manipulation, or WASM compilation MUST execute inside a dedicated `chrome.offscreen` document rather than attempting DOM access from background workers.
4. **Asynchronous Listener Channel Retention (`return true;`)**:
   - Message listeners (`chrome.runtime.onMessage`) that handle asynchronous promises MUST explicitly return `true;` to prevent premature port closure by the browser.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `browser-extension-mv3-pro` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
