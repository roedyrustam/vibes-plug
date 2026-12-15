---
name: mcp-apps-ui-expert
description: "Interactive MCP Apps & ui:// resources: sandboxed HTML/iframe UIs, host theming, and postMessage bridges / Aplikasi UI interaktif MCP & resource ui://: HTML/iframe sandbox, tema host, dan bridge postMessage."
author: "Roedy Rustam"
version: "5.0.0"
---

# MCP Apps Interactive UI Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Trigger Conditions
- Adding interactive HTML/Canvas/SVG UI views (`ui://...`) to an MCP server tool (`2025-03-26` Streamable HTTP or stdio).
- Rendering inline chat widgets, side-pane dashboards, or live audit inspectors from MCP tool responses.
- Hardening iframe CSP sandboxing, host theme token inheritance, and `postMessage` JSON-RPC tool-invocation bridges.

### Hard Guardrails (Declarative Invariants)
1. **Strict Sandbox & Zero External CDN Invariant**: Every `ui://` resource MUST be self-contained (inline CSS/JS or bundled data URIs) with a strict Content Security Policy (`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:`). Never load untrusted third-party CDN scripts inside an MCP App iframe.
2. **Host Theme Adaptation**: Never hardcode pure black/white surfaces that clash with the host IDE. Use `color-scheme: light dark` and host CSS custom properties with safe fallbacks (`var(--vscode-editor-background, #0b0e14)`).
3. **Structured Text Fallback**: Every MCP tool returning a `_meta.ui.resourceUri` MUST also return a concise, machine-readable `content: [{ type: 'text', text }]` summary so headless/CLI MCP clients and LLMs can reason without rendering HTML.
4. **Origin-Validated Bridge**: Validate `event.source` and JSON-RPC `jsonrpc: "2.0"` schema on every `window.addEventListener('message', ...)` handler; never pass raw tool output into `innerHTML` without escaping.

### Non-Functional Requirements (NFR Contract)
- **Bundle Footprint**: Single `ui://` HTML payload `< 64 KB` uncompressed for instant inline mount (`< 50 ms` first paint).
- **Accessibility**: Keyboard navigable controls, `tabular-nums` for telemetry metrics, WCAG 2.2 AA contrast (`>= 4.5:1`).

### Core Blueprint: Registering a `ui://` Resource & Tool Metadata
```typescript
export const AUDIT_UI_URI = 'ui://vibes/audit-dashboard';

export function buildAuditToolDescriptor() {
  return {
    name: 'vibes_audit_dashboard',
    description: 'Run workspace audit and render interactive findings dashboard.',
    inputSchema: { type: 'object', properties: { target: { type: 'string' } } },
    _meta: {
      ui: {
        resourceUri: AUDIT_UI_URI,
        preferredLayout: 'side-pane'
      }
    }
  };
}

export function renderEscapedHtml(title: string, rows: Array<{ rule: string; status: string }>): string {
  const esc = (v: string) => v.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch));
  const items = rows.map(r => `<tr><td>${esc(r.rule)}</td><td>${esc(r.status)}</td></tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><style>body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:var(--surface,#0f172a);color:var(--fg,#f8fafc)}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}td{padding:8px;border-bottom:1px solid rgba(148,163,184,.25)}</style></head><body><h2>${esc(title)}</h2><table>${items}</table></body></html>`;
}
```

## Orchestration & Integration
- **`mcp-server-architect`**: Wires `resources/list`, `resources/read`, and Streamable HTTP `/mcp` session transport.
- **`ephemeral-generative-ui-architect`**: Shares streaming UI composition patterns for interactive agent outputs.
- **`anti-slop`** & **`visual-ui-auditor`**: Enforces crisp 1px borders, `tabular-nums`, and WCAG contrast inside embedded widgets.
- **`prompt-injection-firewall`**: Sanitizes untrusted external data before rendering in iframe UIs.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Lifecycle integration.

### Executable Verification Script
Audit `ui://` MCP App payloads for `<64KB` size ceiling, zero external CDN scripts, XSS-safe DOM updates, host theme variables, and `postMessage` origin hygiene:
```bash
node skills/mcp-apps-ui-expert/scripts/mcp-app-ui-audit.mjs scripts/lib/mcp-app-ui.mjs
```

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap pembangunan MCP Apps (`ui://`), isolasi CSP iframe, adaptasi tema host, dan pola `postMessage` dalam Bahasa Indonesia tersedia di [references/id.md](references/id.md).
