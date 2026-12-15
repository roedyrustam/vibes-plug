---
name: desktop-electron-expert
description: "Electron 33+ desktop apps, IPC security, multi-window, and packaging / Aplikasi desktop Electron 33+, keamanan IPC, dan multi-window."
author: "Roedy Rustam"
version: "5.2.0"

---

# Desktop Electron Application Expert (Electron 33+ Security Standard)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Production guide for engineering secure, high-performance cross-platform desktop applications using Electron 33+. Covers strictly isolated IPC communication via `contextBridge`, mandatory Context Isolation and Sandbox execution modes, native OS shell integrations (system tray, desktop notifications, global shortcuts), automated delta updates with `electron-updater`, multi-platform packaging via Electron Forge or electron-builder, and zero-trust renderer security policies (CSP, `nodeIntegration: false`).

### Trigger Conditions
- Developing desktop software for macOS, Windows, and Linux using React, Vue, or Next.js static exports.
- Hardening Electron application security to prevent Remote Code Execution (RCE) via IPC or XSS vulnerabilities.
- Configuring automatic background software updates and code-signing pipelines (Apple Notarization & Windows EV Authenticode).
- Implementing multi-window managers and native operating system menus.

### Core Security & Process Isolation Architecture

> **Code Blueprint #2** (`text`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Production Security Configuration (`main.ts`)

> **Code Blueprint #1** (`typescript`, 47 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Type-Safe Preload Script (`preload.ts`)

> **Code Blueprint #3** (`typescript`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

## Orchestration & Integration
- **`design-system-architect`**: Desktop window chrome, custom titlebars, and native OS theming.
- **`ui-ux-pro-max`**: Desktop ergonomics, keyboard accelerators, and system tray popover layouts.
- **`visual-ui-auditor`**: Multimodal vision auditing of desktop application windows.
- **`anti-slop`**: Anti-slop desktop UI craft, zero generic web-looking fake desktop windows.
- **`tauri-expert`**: Provides architectural comparison (Electron's ecosystem matureness vs. Tauri's low memory footprint).
- **`senior-frontend`**: Structures the React 19 UI running inside the sandboxed renderer window.
- **`ci-cd-devops-architect`**: Configures GitHub Actions for macOS notarization and Windows code signing.
- **`error-resilience-expert`**: Catches unhandled exceptions in the Main process and handles renderer crashes gracefully.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `mobile-expo-expert`, `browser-extension-mv3-pro`, `reverse-engineer-anything`, `zero-trust-secret-vault`, `computer-use-os-agent-expert`

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Context Isolation & Sandbox Enforcement**:
   - `webPreferences` MUST explicitly set `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`. Disabling context isolation or enabling `nodeIntegration` in renderer processes is strictly prohibited to prevent RCE vulnerabilities.
2. **Strict IPC Input Validation & Sender Verification**:
   - All `ipcMain.handle` routines MUST validate event senders (`event.senderFrame` URL validation) and schema-validate incoming arguments using Zod. Unconstrained execution of raw input from renderers is strictly prohibited.
3. **Safe External Navigation & Window Open Control**:
   - Handlers for `will-navigate` and `setWindowOpenHandler` MUST be registered to intercept unauthorized navigation. External URLs MUST open exclusively via `shell.openExternal` after protocol allowlist validation (`https:`, `mailto:`), never inside the Electron window.
4. **Code Signing & Hardened Runtime Attestation**:
   - Production desktop application packages MUST enable hardened runtime (`hardenedRuntime: true`) and be cryptographically signed/notarized for macOS and Windows platforms.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `desktop-electron-expert` with `local-slm-edge-ai-expert`, `reactive-sync-engine-expert`, `passkeys-webauthn-identity-expert`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Upgrade standard app scaffolds with offline-first OPFS/SQLite sync, WebAuthn Passkeys, on-device SLM inference readiness, and strict 60/120fps Zero-GC budgets.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `desktop-electron-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
