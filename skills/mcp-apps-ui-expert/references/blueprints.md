# mcp-apps-ui-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Core Blueprint: Registering a `ui://` Resource & Tool Metadata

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
