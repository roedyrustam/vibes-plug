/**
 * Vibes-Plug Native MCP App UI Renderer (Zero-Dependency Interactive HTML + MCP Apps Bridge)
 * Produces interactive HTML views for MCP `ui://vibes/*` resources rendered inside
 * Antigravity, Claude Desktop, and Cursor inline/side-pane MCP App hosts.
 */

import { ECOSYSTEM_META } from './metadata.mjs';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const MCP_BRIDGE_CLIENT_SCRIPT = `<script>
(() => {
  let rpcId = 1;
  const pending = new Map();
  const outputEl = document.getElementById('mcp-action-output');
  const setOutput = (text) => {
    if (outputEl) outputEl.textContent = typeof text === 'string' ? text : JSON.stringify(text, null, 2);
  };

  window.addEventListener('message', (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return;
    if (msg.id && pending.has(msg.id)) {
      const resolve = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg);
    }
  });

  function postToHost(method, params) {
    const id = rpcId++;
    const payload = { jsonrpc: '2.0', id, method, params };
    if (window.parent && window.parent !== window) {
      return new Promise((resolve) => {
        pending.set(id, resolve);
        window.parent.postMessage(payload, '*');
        setTimeout(() => {
          if (pending.has(id)) {
            pending.delete(id);
            resolve({ result: { dispatchedToHost: true, method, params } });
          }
        }, 1200);
      });
    }
    return fetch('/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then((r) => r.json()).catch((err) => ({ error: { message: err.message } }));
  }

  window.vibesMcpBridge = {
    initialize() {
      return postToHost('ui/initialize', { clientInfo: { name: 'vibes-cockpit-ui', version: '${ECOSYSTEM_META.version}' } });
    },
    callTool(name, args) {
      setOutput('Executing ' + name + '...');
      return postToHost('tools/call', { name, arguments: args || {} }).then((res) => {
        setOutput(res);
        return res;
      });
    }
  };

  window.vibesMcpBridge.initialize();
})();
</script>`;

export function renderMcpAppCockpitHtml(state = {}) {
  const activeProfile = escapeHtml(state.activeProfile || 'core');
  const toolsCount = Number(state.toolsCount) || 51;
  const activeSwarms = state.activeSwarms || {};
  const swarmEntries = Object.entries(activeSwarms);
  const profiles = ['core', 'frontend', 'backend', 'security', 'ai-mcp', 'full'];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Vibes-Plug Swarm Cockpit v${escapeHtml(ECOSYSTEM_META.version)}</title>
<style>
  :root {
    --bg: #0b0d12; --card: #121620; --border: #232a3a;
    --text: #e6ebf5; --muted: #8b95a7; --accent: #06b6d4; --ok: #10b981;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 16px; line-height: 1.5; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding-bottom: 12px; margin-bottom: 16px; }
  .title { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  .badge { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--accent); font-variant-numeric: tabular-nums; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 14px; }
  .kpi { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px; }
  .kpi-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; }
  .kpi-val { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 4px; }
  .panel { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 12px; }
  .panel h2 { font-size: 12px; font-weight: 600; margin-bottom: 8px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
  .row { display: flex; justify-content: space-between; padding: 6px 0; border-top: 1px solid var(--border); font-size: 13px; }
  .row:first-of-type { border-top: none; }
  .ok { color: var(--ok); font-weight: 600; }
  .btn-group { display: flex; flex-wrap: wrap; gap: 6px; }
  button { cursor: pointer; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; font-size: 12px; font-weight: 500; transition: border-color 120ms ease, background-color 120ms ease; }
  button:hover { border-color: var(--accent); background: #172030; }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  button:active { transform: scale(0.98); }
  button[aria-pressed="true"] { border-color: var(--accent); color: var(--accent); background: rgba(6, 182, 212, 0.12); }
  pre { margin-top: 10px; padding: 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--muted); font-size: 11px; overflow-x: auto; max-height: 160px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="header">
    <div class="title">Vibes-Plug Swarm Cockpit</div>
    <span class="badge" id="active-profile-badge">v${escapeHtml(ECOSYSTEM_META.version)} • Profile: ${activeProfile}</span>
  </div>
  <div class="grid">
    <div class="kpi"><div class="kpi-label">Skills</div><div class="kpi-val">${ECOSYSTEM_META.skillCount}</div></div>
    <div class="kpi"><div class="kpi-label">Subagents</div><div class="kpi-val">${ECOSYSTEM_META.subagentCount}</div></div>
    <div class="kpi"><div class="kpi-label">MCP Tools</div><div class="kpi-val">${toolsCount}</div></div>
    <div class="kpi"><div class="kpi-label">Active Swarms</div><div class="kpi-val">${swarmEntries.length}</div></div>
  </div>
  <div class="panel">
    <h2>MCP Tool Profile Switcher</h2>
    <div class="btn-group">
      ${profiles.map((p) => `<button type="button" data-profile="${p}" aria-pressed="${p === state.activeProfile ? 'true' : 'false'}" onclick="window.selectMcpProfile('${p}')">${p}</button>`).join('')}
    </div>
  </div>
  <div class="panel">
    <h2>Live Host Actions (MCP tools/call)</h2>
    <div class="btn-group">
      <button type="button" onclick="window.vibesMcpBridge.callTool('vibes_detect_stack', {})">Detect Stack</button>
      <button type="button" onclick="window.vibesMcpBridge.callTool('vibes_eval_skills', {})">Run Skill Eval</button>
      <button type="button" onclick="window.vibesMcpBridge.callTool('vibes_swarm_bus', { action: 'status' })">Refresh Bus</button>
    </div>
    <pre id="mcp-action-output">Ready for interactive MCP host actions.</pre>
  </div>
  <div class="panel">
    <h2>Swarm Bus &amp; Runtime Status</h2>
    ${swarmEntries.length === 0
      ? '<div class="row"><span>Swarm Director</span><span class="ok">READY (Idle)</span></div>'
      : swarmEntries.map(([id, s]) => `<div class="row"><span>${escapeHtml(id)}</span><span class="ok">${escapeHtml(s?.status || 'RUNNING')}</span></div>`).join('')}
  </div>
  ${MCP_BRIDGE_CLIENT_SCRIPT}
  <script>
    window.selectMcpProfile = function(profile) {
      document.querySelectorAll('[data-profile]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-profile') === profile ? 'true' : 'false');
      });
      const badge = document.getElementById('active-profile-badge');
      if (badge) badge.textContent = 'v${escapeHtml(ECOSYSTEM_META.version)} • Profile: ' + profile;
      window.vibesMcpBridge.callTool('vibes_tool_profile', { action: 'set', profile: profile });
    };
  </script>
</body>
</html>`;
}

export function renderMcpAppAuditHtml(summary = {}) {
  const score = Number.isFinite(Number(summary.score)) ? Number(summary.score) : 100;
  const violations = Array.isArray(summary.violations) ? summary.violations : [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Vibes-Plug Verification Gate Report</title>
<style>
  :root { --bg: #0b0d12; --card: #121620; --border: #232a3a; --text: #e6ebf5; --muted: #8b95a7; --accent: #06b6d4; --ok: #10b981; --warn: #f59e0b; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 16px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 14px; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .score { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; color: ${violations.length === 0 ? 'var(--ok)' : 'var(--warn)'}; }
  .sub { font-size: 12px; color: var(--muted); margin-top: 2px; margin-bottom: 12px; }
  .controls { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
  button { cursor: pointer; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 6px; padding: 5px 10px; font-size: 12px; }
  button:hover { border-color: var(--accent); }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  ul { list-style: none; border-top: 1px solid var(--border); padding-top: 10px; }
  li { font-size: 13px; padding: 4px 0; }
  pre { margin-top: 10px; padding: 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--muted); font-size: 11px; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div class="score">${score}/100</div>
      <button type="button" onclick="window.vibesMcpBridge.callTool('vibes_verify_gate', { target: 'index.js' })">Re-run Verify Gate</button>
    </div>
    <div class="sub">Vibes-Plug v${escapeHtml(ECOSYSTEM_META.version)} • Anti-Slop &amp; Guardrail Report</div>
    <div class="controls">
      <button type="button" onclick="window.filterAuditItems('all')">All (${violations.length})</button>
      <button type="button" onclick="window.filterAuditItems('error')">Errors</button>
      <button type="button" onclick="window.filterAuditItems('warn')">Warnings</button>
    </div>
    <ul id="audit-list">
      ${violations.length === 0
        ? '<li data-severity="info">No violations detected. All invariants passed.</li>'
        : violations.map((v) => {
            const raw = String(v);
            const sev = /warn/i.test(raw) ? 'warn' : 'error';
            return `<li data-severity="${sev}">${escapeHtml(raw)}</li>`;
          }).join('')}
    </ul>
    <pre id="mcp-action-output">Interactive gate ready.</pre>
  </div>
  ${MCP_BRIDGE_CLIENT_SCRIPT}
  <script>
    window.filterAuditItems = function(level) {
      document.querySelectorAll('#audit-list li').forEach((item) => {
        const sev = item.getAttribute('data-severity');
        item.style.display = (level === 'all' || sev === level || sev === 'info') ? 'list-item' : 'none';
      });
    };
  </script>
</body>
</html>`;
}
