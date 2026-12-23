// Memory View Handlers
async function loadMemoryView() {
  const term = document.getElementById('memory-log-container');
  const badge = document.getElementById('mem-count-badge');
  try {
    const res = await fetch('/api/memory');
    const data = await res.json();
    if (data.success && data.memory) {
      const decisions = data.memory.decisions || [];
      badge.textContent = `${decisions.length} decisions logged`;
      if (decisions.length === 0) {
        term.textContent = '// No decisions logged yet. Use the form above or "vibes memory record" to persist decisions.';
      } else {
        term.textContent = decisions.map(d => `[${d.timestamp.slice(0, 10)}] (${d.category}) ${d.decision} [Skills: ${d.skillsInvolved.join(', ') || 'core'}]`).join('\n\n');
      }
    }
  } catch (err) {
    term.textContent = '// Error loading memory: ' + err.message;
  }
}

async function recordDecisionFromUi() {
  const decision = document.getElementById('mem-text-input').value.trim();
  const category = document.getElementById('mem-cat-select').value;
  if (!decision) {
    showToast('Decision text is required!');
    return;
  }
  try {
    const res = await fetch('/api/memory/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, category })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Decision logged to episodic memory!');
      document.getElementById('mem-text-input').value = '';
      loadMemoryView();
    }
  } catch (err) {
    showToast('Error: ' + err.message);
  }
}

async function generateCheckpointFromUi() {
  try {
    const res = await fetch('/api/memory/checkpoint', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast(`Generated CHECKPOINT.md (~ ${data.checkpoint.tokensApprox} tokens)`);
    }
  } catch (err) {
    showToast('Error: ' + err.message);
  }
}

// Render Recipes
function renderRecipes(recipes) {
  const container = document.getElementById('recipes-container');
  container.innerHTML = Object.entries(recipes).map(([key, r]) => {
    const safeKey = escapeHtml(key);
    return `
    <div class="recipe-card">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <span class="recipe-title">${escapeHtml(r.title)}</span>
          <span class="stat-chip" style="color: var(--primary);">${r.skills.length} skills</span>
        </div>
        <p class="recipe-desc">${escapeHtml(r.description)}</p>
        <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 6px;">
          ${r.skills.map(s => `<span class="subagent-skill-tag">${escapeHtml(s)}</span>`).join('')}
        </div>
      </div>
      <div style="display: flex; justify-content: flex-end; padding-top: 10px;">
        <button type="button" class="btn-action" data-recipe="${safeKey}" onclick="applyRecipe(this.dataset.recipe)">Apply Recipe via CLI</button>
      </div>
    </div>
  `;
  }).join('');
}

function applyRecipe(key) {
  const cmd = `vibes recipe apply ${key}`;
  navigator.clipboard.writeText(cmd);
  showToast(`Copied command: "${cmd}" to clipboard!`);
}

// Remote MCP Console Handlers
function copyMcpUrl() {
  const url = `http://localhost:${studioPort}/sse`;
  navigator.clipboard.writeText(url);
  showToast('Copied Remote MCP SSE URL to clipboard!');
}

function copyIdeConfig() {
  const cfg = JSON.stringify({
    mcpServers: {
      "vibes-plug": {
        url: `http://localhost:${studioPort}/sse`
      }
    }
  }, null, 2);
  navigator.clipboard.writeText(cfg);
  showToast('Copied IDE configuration to clipboard!');
}

function copyMcpOutput() {
  const out = document.getElementById('mcp-output-terminal').textContent;
  navigator.clipboard.writeText(out);
  showToast('Copied output JSON to clipboard!');
}

const TOOL_SAMPLES = {
  vibes_list_skills: '{}',
  vibes_get_skill: '{\n  "skillName": "senior-frontend"\n}',
  vibes_ast_query: '{\n  "action": "symbols",\n  "filePath": "cli/vibes.mjs"\n}',
  vibes_eval_sql: '{\n  "sql": "CREATE TABLE users (id UUID PRIMARY KEY, email TEXT NOT NULL);"\n}',
  vibes_arbitrate_code: '{\n  "candidates": [\n    { "id": "A", "label": "Draft A", "code": "export const add = (a: number, b: number): number => a + b;" }\n  ]\n}',
  vibes_verify_invariants: '{\n  "typeScriptCode": "type Status = \"idle\" | \"running\" | \"done\";"\n}',
  vibes_compile_cache: '{}',
  vibes_memory: '{\n  "action": "query",\n  "text": "Architecture"\n}',
  vibes_swarm: '{\n  "taskDescription": "Build a secure webhook handler for DOKU SNAP BI",\n  "reasoningProfile": "deep"\n}',
  vibes_batch: '{\n  "calls": [\n    { "tool": "vibes_list_skills", "arguments": {} },\n    { "tool": "vibes_memory", "arguments": { "action": "checkpoint" } }\n  ]\n}',
  vibes_critic_validate: '{\n  "target": "function saveUser(user: any) {\n  return db.query(\"SELECT * FROM users WHERE id = \" + user.id);\n}",\n  "language": "typescript",\n  "strictness": "standard"\n}',
  vibes_visual_audit: '{\n  "target": "<button className=\"rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums\">Pay Rp 150.000</button>",\n  "viewport": "desktop"\n}',
  vibes_eval_sandbox: '{\n  "code": "const arr = [1, 2, 3]; arr.map(x => x * 10);",\n  "timeoutMs": 500\n}',
  vibes_swarm_dispatch: '{\n  "task": "Build DOKU payment integration with Postgres RLS",\n  "concurrency": 2,\n  "reasoning": "deep"\n}',
  vibes_finops_report: '{\n  "action": "status"\n}',
  vibes_graph_query: '{\n  "symbolName": "startStudioServer"\n}',
  vibes_pr_review: '{\n  "target": "HEAD~1"\n}',
  vibes_self_heal: '{\n  "command": "npm test",\n  "dryRun": true\n}',
  vibes_registry_search: '{\n  "query": "payment"\n}',
  vibes_registry_install: '{\n  "skillName": "spec-driven-development-expert"\n}'
};

function onMcpToolChange() {
  const select = document.getElementById('mcp-tool-select');
  const tool = select.value;
  const input = document.getElementById('mcp-payload-input');
  input.value = TOOL_SAMPLES[tool] || '{}';
}

async function executeMcpTool() {
  const tool = document.getElementById('mcp-tool-select').value;
  const payloadStr = document.getElementById('mcp-payload-input').value;
  const term = document.getElementById('mcp-output-terminal');
  const elapsedEl = document.getElementById('mcp-elapsed');
  const execBtn = document.getElementById('mcp-exec-btn');

  let args = {};
  try {
    args = JSON.parse(payloadStr);
  } catch (err) {
    showToast('Invalid JSON in arguments: ' + err.message);
    return;
  }

  term.textContent = '// Executing ' + tool + ' via Remote MCP...';
  execBtn.disabled = true;
  execBtn.textContent = 'Executing...';

  try {
    const start = performance.now();
    const res = await fetch('/api/mcp/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, arguments: args })
    });
    const data = await res.json();
    const elapsed = Math.round(performance.now() - start);
    elapsedEl.textContent = `Latency: ${elapsed}ms`;
    term.textContent = JSON.stringify(data, null, 2);
    showToast(`Executed ${tool} successfully (${elapsed}ms)`);
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
    showToast('Execution error: ' + err.message);
  } finally {
    execBtn.disabled = false;
    execBtn.textContent = 'Execute Tool';
  }
}

async function recompileCacheFromUi() {
  const btn = document.getElementById('btn-recompile-cache');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Recompiling...';
  }
  try {
    const res = await fetch('/api/cache/compile', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      showToast('Prompt cache prefix recompiled and locked!');
      await loadCacheStatus();
    }
  } catch (err) {
    showToast('Recompile error: ' + err.message);
  } finally {
    if (btn) {
      if (!studioReadOnly) btn.disabled = false;
      btn.textContent = 'Recompile Prefix';
    }
  }
}

async function loadCacheStatus() {
  try {
    const res = await fetch('/api/cache/status');
    const data = await res.json();
    if (data.success) {
      const statsEl = document.getElementById('cache-stats-text');
      const savingsEl = document.getElementById('cache-savings-text');
      if (statsEl) {
        statsEl.innerHTML = 'Prefix Size: ~' + escapeHtml(data.estimatedTokens) + ' tokens (' + escapeHtml(data.byteSize) + ' bytes)<br>TTFT Speedup: ' + escapeHtml(data.economics.estimatedTtfSpeedup) + '<br>Status: Locked (.cache-prefix.json)';
      }
      if (savingsEl) {
        savingsEl.innerHTML = 'Anthropic Claude (90% off) : Save $' + escapeHtml(data.economics.claudeSavingsPer1k) + ' / 1k reqs<br>Google Gemini (75% off)    : Save $' + escapeHtml(data.economics.geminiSavingsPer1k) + ' / 1k reqs<br>OpenAI o3/GPT-5 (50% off)  : Save $' + escapeHtml(data.economics.openAiSavingsPer1k) + ' / 1k reqs';
      }
    }
  } catch {
    // Fallback
  }
}

async function loadFinOpsStatus() {
  try {
    const res = await fetch('/api/finops');
    const json = await res.json();
    if (json.success && json.data) {
      const d = json.data;
      const savedEl = document.getElementById('stat-finops-saved');
      if (savedEl) {
        savedEl.textContent = '$' + (d.economics.primaryEstSavedUsd || '0.000');
      }
      const realizedEl = document.getElementById('finops-realized-text');
      if (realizedEl) {
        realizedEl.innerHTML = 'Realized Savings: $' + escapeHtml(d.economics.primaryEstSavedUsd || '0.000') + ' USD<br>' +
          'Cached Tokens: ' + escapeHtml((d.tokens.cachedTotal || 0).toLocaleString()) + ' / ' + escapeHtml((d.tokens.inputTotal || 0).toLocaleString()) + ' (' + escapeHtml(d.economics.cacheHitRatio || '0.0%') + ' hit ratio)<br>' +
          'Total Turns Tracked: ' + escapeHtml(d.totalRequests || 0);
      }
    }
  } catch {
    // Fallback
  }
}

async function resetFinOpsFromUi() {
  try {
    const res = await fetch('/api/finops/reset', { method: 'POST' });
    const json = await res.json();
    if (json.success) {
      showToast('FinOps telemetry reset successfully');
      await loadFinOpsStatus();
    }
  } catch (err) {
    showToast('Reset error: ' + err.message);
  }
}

async function autoConfigureMcpFromUi(client) {
  try {
    showToast('Configuring MCP for ' + client + '...');
    const res = await fetch('/api/mcp/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client })
    });
    const json = await res.json();
    if (json.success && json.results) {
      const summary = json.results.map(r => r.client + ': ' + r.status).join(', ');
      showToast('MCP Setup: ' + summary);
    } else {
      showToast('Setup error: ' + extractErrorMessage(json, 'Failed'), 'error');
    }
  } catch (err) {
    showToast('Setup error: ' + err.message);
  }
}

async function evalSandboxFromUi() {
  const btn = document.getElementById('btn-eval-sandbox');
  const codeInput = document.getElementById('sandbox-code-input');
  const term = document.getElementById('sandbox-output-terminal');
  if (!codeInput || !term) return;

  const code = codeInput.value;
  if (!code.trim()) {
    showToast('Please enter code to evaluate in sandbox');
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Running...';
  }
  term.textContent = '// Executing isolated micro-sandbox evaluation...';

  try {
    const res = await fetch('/api/sandbox/eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, timeoutMs: 1000 })
    });
    const data = await res.json();
    term.textContent = JSON.stringify(data, null, 2);
    if (data.success) {
      showToast('Sandbox execution completed (' + data.executionTimeMs + 'ms)');
    } else {
      showToast('Sandbox execution error: ' + extractErrorMessage(data, 'Failed'), 'error');
    }
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
    showToast('Sandbox error: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '▶ Run in Sandbox';
    }
  }
}

let currentDagPreset = 'zero-to-prod';
let dagPresetsData = null;

async function loadDagPreset(presetId) {
  currentDagPreset = presetId || 'zero-to-prod';
  const select = document.getElementById('dag-preset-select');
  if (select) select.value = currentDagPreset;

  if (!dagPresetsData) {
    try {
      const res = await fetch('/api/dag/presets');
      dagPresetsData = await res.json();
    } catch {
      return;
    }
  }

  const preset = dagPresetsData[currentDagPreset];
  if (!preset) return;

  renderDagGraph(preset);
}

function renderDagGraph(preset) {
  const container = document.getElementById('dag-nodes-container');
  if (!container) return;

  container.innerHTML = preset.nodes.map(function(node) {
    return '<div class="dag-node" id="node-' + escapeHtml(node.id) + '">' +
      '<div class="dag-node-header">' +
        '<span>' + escapeHtml(node.label) + '</span>' +
        '<span class="dag-node-budget">' + escapeHtml(node.budget) + '</span>' +
      '</div>' +
      '<div class="dag-node-skill">@' + escapeHtml(node.skill) + '</div>' +
      '<div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 4px;">Role: ' + escapeHtml(String(node.domain || '').toUpperCase()) + '</div>' +
    '</div>';
  }).join('');

  setTimeout(() => {
    drawDagEdges(preset);
  }, 50);
}

function drawDagEdges(preset) {
  const svg = document.getElementById('dag-svg');
  const container = document.getElementById('dag-canvas-container');
  if (!svg || !container) return;

  const containerRect = container.getBoundingClientRect();
  svg.setAttribute('width', containerRect.width);
  svg.setAttribute('height', containerRect.height);

  let paths = '';
  for (const edge of preset.edges) {
    const fromEl = document.getElementById('node-' + edge.from);
    const toEl = document.getElementById('node-' + edge.to);
    if (!fromEl || !toEl) continue;

    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();

    const x1 = (fromRect.right - containerRect.left);
    const y1 = (fromRect.top + fromRect.height / 2 - containerRect.top);
    const x2 = (toRect.left - containerRect.left);
    const y2 = (toRect.top + toRect.height / 2 - containerRect.top);

    const dx = (x2 - x1) / 2;
    const d = 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + dx) + ' ' + y1 + ', ' + (x2 - dx) + ' ' + y2 + ', ' + x2 + ' ' + y2;
    paths += '<path class="dag-edge-path" data-from="' + escapeHtml(edge.from) + '" data-to="' + escapeHtml(edge.to) + '" d="' + d + '" fill="none" stroke="rgba(6, 182, 212, 0.45)" stroke-width="2.5" stroke-dasharray="4 4" />';
  }
  svg.innerHTML = paths;
}

async function simulateDagExecution() {
  const traceBox = document.getElementById('dag-trace-box');
  const traceOutput = document.getElementById('dag-trace-output');
  traceBox.style.display = 'block';
  traceOutput.textContent = '⚡ Running DAG Topological Simulation...';

  document.querySelectorAll('.dag-edge-path').forEach(function(edgeEl) {
    edgeEl.classList.remove('edge-active', 'edge-done');
  });
  document.querySelectorAll('.dag-node').forEach(function(nodeEl) {
    nodeEl.classList.remove('active-step', 'done-step');
  });

  try {
    const res = await fetch('/api/dag/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ presetId: currentDagPreset })
    });
    const data = await res.json();
    if (data.success) {
      traceOutput.textContent = data.traceLogs.join('\n');
      showToast('DAG Execution simulated: ' + data.stepsCompleted + ' nodes executed successfully!');

      const nodes = data.preset.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const nodeId = nodes[i].id;
        const el = document.getElementById('node-' + nodeId);
        if (el) {
          setTimeout(() => {
            el.classList.add('active-step');
            document.querySelectorAll('.dag-edge-path').forEach(function(edgeEl) {
              if (edgeEl.getAttribute('data-to') !== nodeId) return;
              edgeEl.classList.remove('edge-done');
              edgeEl.classList.add('edge-active');
            });
            setTimeout(() => {
              el.classList.remove('active-step');
              el.classList.add('done-step');
              document.querySelectorAll('.dag-edge-path').forEach(function(edgeEl) {
                if (edgeEl.getAttribute('data-to') !== nodeId) return;
                edgeEl.classList.remove('edge-active');
                edgeEl.classList.add('edge-done');
              });
            }, 900);
          }, i * 350);
        }
      }
    }
  } catch (err) {
    traceOutput.textContent = 'Simulation failed: ' + err.message;
  }
}
