// ==========================================
// Cross-IDE Bridge Functions
// ==========================================
async function loadBridgeView() {
  const cardsEl = document.getElementById('bridge-platform-cards');
  const termEl = document.getElementById('bridge-terminal');
  const policyStatusEl = document.getElementById('bridge-policy-status');
  const policySummaryEl = document.getElementById('bridge-policy-summary');
  if (!cardsEl) return;
  try {
    const res = await fetch('/api/bridge/status');
    const json = await res.json();
    if (!json.success || !json.report) {
      if (termEl) termEl.textContent = '// Failed to load bridge status: ' + extractErrorMessage(json, 'Unknown error');
      return;
    }
    const rep = json.report;
    if (termEl) termEl.textContent = JSON.stringify(rep, null, 2);

    const pMap = rep.platforms || {};
    const platforms = [
      { id: 'antigravity', name: 'Google Antigravity IDE', icon: '🌌', dir: '.agents/', fallbackFile: 'AGENTS.md' },
      { id: 'claude', name: 'Anthropic Claude Code', icon: '🤖', dir: '.claude/', fallbackFile: 'CLAUDE.md' },
      { id: 'cursor', name: 'Cursor AI IDE', icon: '⚡', dir: '.cursor/', fallbackFile: '.cursorrules' },
      { id: 'codex', name: 'OpenAI Codex IDE', icon: '🧠', dir: '.codex/', fallbackFile: 'CODEX.md' }
    ];

    cardsEl.innerHTML = platforms.map(function(p) {
      const info = pMap[p.id] || {};
      const isConfigured = Boolean(info.configured);
      const color = isConfigured ? 'var(--success)' : 'var(--warning)';
      const badgeText = isConfigured ? 'SYNCHRONIZED' : 'UNINITIALIZED';
      const filesLabel = Array.isArray(info.filesPresent) && info.filesPresent.length > 0
        ? info.filesPresent.join(', ')
        : p.fallbackFile + ' (missing)';
      const antiSlopStatus = info.hasAntiSlop ? '✓ Active' : '— Missing';
      const skillStatus = info.hasCurrentSkills ? '✓ Synced' : '— Pending';

      return '<div class="panel-box" style="margin-bottom: 0; border-left: 3px solid ' + color + ';">' +
        '<div style="display: flex; justify-content: space-between; align-items: flex-start;">' +
          '<div>' +
            '<div style="font-weight: 700; color: #fff; font-size: 1rem; display: flex; align-items: center; gap: 8px;">' +
              '<span>' + escapeHtml(p.icon) + '</span> <span>' + escapeHtml(p.name) + '</span>' +
            '</div>' +
            '<div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">Config: ' + escapeHtml(filesLabel) + ' | Base: ' + escapeHtml(p.dir) + '</div>' +
          '</div>' +
          '<span class="stat-chip" style="color: ' + color + '; border: 1px solid ' + color + '; font-size: 0.7rem;">' + badgeText + '</span>' +
        '</div>' +
        '<div style="display: flex; gap: 12px; margin-top: 14px; font-size: 0.8rem; color: var(--text-muted);">' +
          '<span>Anti-Slop: ' + escapeHtml(antiSlopStatus) + '</span>' +
          '<span>Skills: ' + escapeHtml(skillStatus) + '</span>' +
        '</div>' +
      '</div>';
    }).join('');

    const parity = rep.policyParity;
    if (policyStatusEl && policySummaryEl && parity && !parity.error) {
      const pColor = parity.inSync ? 'var(--success)' : 'var(--warning)';
      policyStatusEl.textContent = parity.inSync ? 'IN SYNC (' + parity.policyHash + ')' : 'DRIFT (' + parity.policyHash + ')';
      policyStatusEl.style.color = pColor;
      policyStatusEl.style.borderColor = pColor;
      const sum = parity.summary || {};
      const targetRows = (parity.targets || []).map(function(t) {
        const badge = t.status === 'in_sync' ? 'var(--success)' : (t.status === 'drifted' ? 'var(--danger)' : 'var(--warning)');
        return '<div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: rgba(255,255,255,0.03); border-radius: 6px; font-family: var(--font-mono); font-size: 0.76rem;">' +
          '<span>' + escapeHtml(t.relPath) + '</span>' +
          '<span style="color: ' + badge + ';">' + escapeHtml(t.status.toUpperCase()) + (t.foundHash ? ' (' + escapeHtml(t.foundHash) + ')' : '') + '</span>' +
        '</div>';
      }).join('');
      policySummaryEl.innerHTML =
        '<div style="margin-bottom: 10px;">Active Skills: <strong style="color:#fff;">' + escapeHtml(sum.activeSkillsCount || 0) + '</strong> | Local Rules: <strong style="color:#fff;">' + escapeHtml(sum.localRulesCount || 0) + '</strong> | Profile: <strong style="color:#fff;">' + escapeHtml(sum.toolProfile || 'core') + '</strong> | Tier: <strong style="color:#fff;">' + escapeHtml(sum.modelTier || 'balanced') + '</strong></div>' +
        '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px;">' + targetRows + '</div>';
    }
  } catch (err) {
    if (termEl) termEl.textContent = '// Bridge view load error: ' + err.message;
  }
}

async function compileBridgePolicyFromUi() {
  const btn = document.getElementById('btn-compile-policy');
  const term = document.getElementById('bridge-terminal');
  if (btn) { btn.disabled = true; btn.textContent = 'Compiling...'; }
  try {
    const res = await fetch('/api/bridge/policy/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const json = await res.json();
    if (term) term.textContent = JSON.stringify(json, null, 2);
    if (!json.success) {
      showToast('Policy compile failed: ' + extractErrorMessage(json, 'Error'), 'error');
      return;
    }
    showToast('Cross-IDE policy compiled (hash: ' + json.policyHash + ')!', 'success');
    await loadBridgeView();
  } catch (err) {
    showToast('Policy compile error: ' + err.message, 'error');
    if (term) term.textContent = '// Policy compile error: ' + err.message;
  } finally {
    if (btn) {
      if (!studioReadOnly) btn.disabled = false;
      btn.textContent = 'Compile Policy';
    }
  }
}

async function syncBridgeFromUi() {
  const btn = document.getElementById('btn-sync-bridge');
  const select = document.getElementById('bridge-target-select');
  const term = document.getElementById('bridge-terminal');
  const target = select ? select.value : 'all';
  if (btn) { btn.disabled = true; btn.textContent = 'Syncing...'; }
  try {
    const res = await fetch('/api/bridge/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: target })
    });
    const json = await res.json();
    if (term) term.textContent = JSON.stringify(json, null, 2);
    showToast('Universal Bridge synchronized for target: ' + target);
    await loadBridgeView();
  } catch (err) {
    showToast('Sync error: ' + err.message);
    if (term) term.textContent = '// Sync error: ' + err.message;
  } finally {
    if (btn) {
      if (!studioReadOnly) btn.disabled = false;
      btn.textContent = '⚡ Sync Universal Bridge';
    }
  }
}

function downloadBridgeBundle() {
  window.open('/api/bridge/bundle', '_blank');
}

// ==========================================
// Hybrid GraphRAG Search Functions
// ==========================================
function setGraphSearchPreset(q) {
  const input = document.getElementById('graph-search-input');
  if (input) {
    input.value = q;
    runGraphSearchFromUi();
  }
}

async function runGraphSearchFromUi() {
  const input = document.getElementById('graph-search-input');
  const select = document.getElementById('graph-topk-select');
  const container = document.getElementById('graph-results-container');
  const btn = document.getElementById('btn-graph-search');
  if (!input || !container) return;

  const query = input.value.trim();
  if (!query) {
    showToast('Please enter a search query');
    return;
  }

  const topK = select ? parseInt(select.value, 10) : 5;
  if (btn) { btn.disabled = true; btn.textContent = 'Searching...'; }
  container.innerHTML = '<div class="result-terminal">// Performing Hybrid BM25 + Vector + AST search...</div>';

  try {
    const res = await fetch('/api/graph/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query, topK: topK })
    });
    const json = await res.json();
    if (!json.success || !json.results) {
      container.innerHTML = '<div class="result-terminal">// No matches or error: ' + escapeHtml(extractErrorMessage(json, 'Unknown error')) + '</div>';
      return;
    }

    if (json.results.length === 0) {
      container.innerHTML = '<div class="result-terminal">// 0 matches found for "' + escapeHtml(query) + '". Try a different keyword or symbol.</div>';
      return;
    }

    const headerHtml = '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">' +
      '<span style="font-size: 0.85rem; color: var(--text-muted);">' +
        'Found <strong style="color: #fff;">' + escapeHtml(json.count) + '</strong> matches across <strong style="color: #fff;">' + escapeHtml(json.totalSymbolsIndexed || 249) + '</strong> indexed symbols in <strong style="color: var(--primary);">' + escapeHtml(json.searchTimeMs || '<1') + 'ms</strong>' +
      '</span>' +
      '<span class="stat-chip" style="color: var(--success); border: 1px solid var(--success);">HYBRID BM25+VECTOR ACTIVE</span>' +
    '</div>';

    const cardsHtml = json.results.map(function(r) {
      const bm25Percent = Math.min(100, Math.round((r.bm25Score || 0) * 100));
      const vecPercent = Math.min(100, Math.round((r.vectorScore || 0) * 100));
      const kindBadgeColor = r.kind === 'function' ? '#38bdf8' : r.kind === 'class' ? '#a855f7' : '#f59e0b';
      const astBadge = r.astBoosted ? '<span style="font-size: 0.7rem; background: rgba(16,185,129,0.15); color: #10b981; padding: 2px 6px; border-radius: 4px; border: 1px solid #10b981;">AST +20%</span>' : '';
      const snippetHtml = r.snippet ? ('<pre style="background: rgba(0,0,0,0.4); padding: 10px; border-radius: 6px; font-family: var(--font-mono); font-size: 0.76rem; color: #a5f3fc; margin-top: 12px; max-height: 120px; overflow-y: auto;">' + escapeHtml(r.snippet) + '</pre>') : '';

      return '<div class="panel-box" style="margin-bottom: 0; padding: 16px;">' +
        '<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">' +
          '<div>' +
            '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">' +
              '<span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; font-weight: 600; text-transform: uppercase; background: rgba(255,255,255,0.08); color: ' + kindBadgeColor + ';">' + escapeHtml(r.kind || 'symbol') + '</span>' +
              '<strong style="font-family: var(--font-mono); font-size: 1rem; color: #fff;">' + escapeHtml(r.symbolName) + '</strong>' +
              '<span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">' + escapeHtml(r.file) + ':' + (Number(r.startLine) || 1) + '</span>' +
              astBadge +
            '</div>' +
            '<div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 6px;">' + escapeHtml(r.description || ('Codebase symbol in ' + r.file)) + '</div>' +
          '</div>' +
          '<div style="text-align: right; min-width: 120px;">' +
            '<div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: var(--primary); font-variant-numeric: tabular-nums;">' + (Number(r.score) || 0).toFixed(3) + '</div>' +
            '<div style="font-size: 0.7rem; color: var(--text-muted);">Hybrid Score</div>' +
          '</div>' +
        '</div>' +
        '<div style="display: flex; gap: 16px; margin-top: 12px; font-size: 0.75rem; color: var(--text-muted);">' +
          '<div style="flex: 1;">' +
            '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
              '<span>BM25 Lexical</span>' +
              '<span style="font-family: var(--font-mono);">' + (Number(r.bm25Score) || 0).toFixed(2) + '</span>' +
            '</div>' +
            '<div style="height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">' +
              '<div style="width: ' + bm25Percent + '%; height: 100%; background: #06b6d4;"></div>' +
            '</div>' +
          '</div>' +
          '<div style="flex: 1;">' +
            '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
              '<span>TF-IDF Vector</span>' +
              '<span style="font-family: var(--font-mono);">' + (Number(r.vectorScore) || 0).toFixed(2) + '</span>' +
            '</div>' +
            '<div style="height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">' +
              '<div style="width: ' + vecPercent + '%; height: 100%; background: #a855f7;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        snippetHtml +
      '</div>';
    }).join('');

    container.innerHTML = headerHtml + cardsHtml;
  } catch (err) {
    container.innerHTML = '<div class="result-terminal">// Search error: ' + escapeHtml(err.message) + '</div>';
    showToast('Search error: ' + err.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔍 Search Graph'; }
  }
}

// ==========================================
// Skill Synthesizer & Gate Functions
// ==========================================
async function synthesizeSkillFromUi() {
  const nameInput = document.getElementById('synth-name-input');
  const catSelect = document.getElementById('synth-cat-select');
  const destSelect = document.getElementById('synth-dest-select');
  const repoInput = document.getElementById('synth-repo-input');
  const dryRunCheckbox = document.getElementById('synth-dry-run');
  const btn = document.getElementById('btn-synthesize-skill');
  const term = document.getElementById('synth-output-terminal');
  if (!nameInput || !term) return;

  const name = nameInput.value.trim();
  if (!name) {
    showToast('Please enter a skill name');
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Synthesizing...'; }
  term.textContent = '// Synthesizing skill ' + name + '...';

  try {
    const res = await fetch('/api/skill/learn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        category: catSelect ? catSelect.value : 'backend',
        dest: destSelect ? destSelect.value : 'project',
        fromRepo: repoInput ? repoInput.value.trim() : undefined,
        dryRun: dryRunCheckbox ? dryRunCheckbox.checked : false
      })
    });
    const json = await res.json();
    term.textContent = JSON.stringify(json, null, 2);
    if (json.success) {
      showToast('Skill ' + name + ' synthesized successfully!');
      if (typeof loadData === 'function') await loadData();
    } else {
      showToast('Synthesizer error: ' + extractErrorMessage(json, 'Failed'), 'error');
    }
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
    showToast('Synthesizer error: ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '⚡ Synthesize Skill'; }
  }
}

const GATE_PRESETS = {
  valid: 'export function calculateTax(amount, rate = 0.11) {\n  if (typeof amount !== "number" || amount < 0) {\n    throw new TypeError("Amount must be a non-negative number");\n  }\n  return Number((amount * rate).toFixed(2));\n}',
  'catch-slop': 'function badWorker() {\n  try {\n    doRiskyThing();\n  } catch {\n    // silent catch violation of anti-slop\n  }\n}',
  'infinite-loop': 'function lockup() {\n  while (true) {\n    // will be killed by sandbox watchdog\n  }\n}',
  'syntax-error': 'const invalid = { missingClosingBrace:'
};

function setGatePreset(key) {
  const ta = document.getElementById('gate-code-input');
  if (ta && GATE_PRESETS[key]) {
    ta.value = GATE_PRESETS[key];
    verifyGateCandidateFromUi();
  }
}

async function verifyGateCandidateFromUi() {
  const codeInput = document.getElementById('gate-code-input');
  const langSelect = document.getElementById('gate-lang-select');
  const badge = document.getElementById('gate-status-badge');
  const term = document.getElementById('gate-output-terminal');
  const btn = document.getElementById('btn-verify-gate');
  if (!codeInput || !term) return;

  const code = codeInput.value;
  if (!code.trim()) {
    showToast('Please enter candidate code to verify');
    return;
  }

  const language = langSelect ? langSelect.value : 'javascript';
  if (btn) { btn.disabled = true; btn.textContent = 'Verifying...'; }
  term.textContent = '// Running candidate code through Pre-Disk Verification Gate...';

  try {
    const res = await fetch('/api/sandbox/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, language: language })
    });
    const json = await res.json();
    term.textContent = JSON.stringify(json, null, 2);

    if (json.passed) {
      if (badge) {
        badge.textContent = 'Status: PASSED (Verified ' + (json.verificationTimeMs || 1) + 'ms)';
        badge.style.color = 'var(--success)';
      }
      showToast('Candidate passed Pre-Disk Verification Gate!');
    } else {
      if (badge) {
        badge.textContent = 'Status: REJECTED (' + (json.error ? extractErrorMessage(json, 'Failed') : (json.reason || 'Failed')) + ')';
        badge.style.color = 'var(--danger)';
      }
      showToast('Candidate rejected by Verification Gate');
    }
  } catch (err) {
    term.textContent = '// Verification error: ' + err.message;
    if (badge) { badge.textContent = 'Status: ERROR'; badge.style.color = 'var(--danger)'; }
    showToast('Gate error: ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🛡️ Verify Candidate'; }
  }
}
