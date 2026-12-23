// ==========================================
// Live Swarm Event Bus SSE Stream Functions
// ==========================================
let swarmEventSource = null;
let swarmEventsList = [];
let swarmFilter = 'all';
let swarmStreamPaused = false;
let swarmReconnectAttempts = 0;
let swarmReconnectTimer = null;

function setSwarmStatusIndicator(label, colorVar) {
  const statusEl = document.getElementById('swarm-bus-status');
  if (!statusEl) return;
  statusEl.textContent = label;
  statusEl.style.color = colorVar;
  statusEl.style.borderColor = colorVar;
}

function scheduleSwarmReconnect() {
  if (swarmStreamPaused || swarmReconnectTimer) return;
  swarmReconnectAttempts += 1;
  const delayMs = Math.min(15000, 1000 * Math.pow(2, Math.min(swarmReconnectAttempts - 1, 4)));
  const delaySec = Math.round(delayMs / 1000);
  setSwarmStatusIndicator('○ Reconnecting (' + delaySec + 's)...', 'var(--warning)');
  swarmReconnectTimer = setTimeout(function() {
    swarmReconnectTimer = null;
    if (!swarmStreamPaused) initSwarmBusStream(true);
  }, delayMs);
}

function initSwarmBusStream(forceReconnect = false) {
  if (swarmEventSource && !forceReconnect) return;
  if (swarmEventSource && forceReconnect) {
    try { swarmEventSource.close(); } catch { /* ignore close */ }
    swarmEventSource = null;
  }
  const logEl = document.getElementById('swarm-live-log');

  try {
    swarmEventSource = new EventSource('/api/swarm/stream');

    swarmEventSource.onopen = function() {
      swarmReconnectAttempts = 0;
      if (swarmReconnectTimer) {
        clearTimeout(swarmReconnectTimer);
        swarmReconnectTimer = null;
      }
      setSwarmStatusIndicator('● Connected (SSE)', 'var(--success)');
      if (logEl && swarmEventsList.length === 0) {
        logEl.innerHTML = '<div style="color: var(--success);">// Connected to live Swarm Event Bus SSE stream. Waiting for events...</div>';
      }
    };

    swarmEventSource.onmessage = function(e) {
      if (swarmStreamPaused) return;
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'init') {
          if (Array.isArray(data.recentEvents)) {
            swarmEventsList = data.recentEvents.slice(-50);
            renderSwarmEvents();
          }
          return;
        }
        swarmEventsList.unshift(data);
        if (swarmEventsList.length > 100) swarmEventsList.pop();
        applyLiveSwarmTelemetry(data);
        renderSwarmEvents();
      } catch (_err) {
        void _err;
      }
    };

    swarmEventSource.onerror = function() {
      if (swarmEventSource) {
        try { swarmEventSource.close(); } catch { /* ignore close */ }
        swarmEventSource = null;
      }
      if (swarmStreamPaused) {
        setSwarmStatusIndicator('○ Paused (SSE)', 'var(--text-muted)');
        return;
      }
      scheduleSwarmReconnect();
    };
  } catch (err) {
    setSwarmStatusIndicator('● Disconnected (SSE)', 'var(--danger)');
    if (logEl) logEl.textContent = '// SSE connection error: ' + err.message;
  }
}

function toggleSwarmStream() {
  const btn = document.getElementById('btn-toggle-stream');
  swarmStreamPaused = !swarmStreamPaused;
  if (btn) {
    btn.textContent = swarmStreamPaused ? 'Resume Stream' : 'Pause Stream';
    btn.classList.toggle('btn-primary', swarmStreamPaused);
  }
  if (swarmStreamPaused) {
    if (swarmReconnectTimer) {
      clearTimeout(swarmReconnectTimer);
      swarmReconnectTimer = null;
    }
    setSwarmStatusIndicator('○ Paused (SSE)', 'var(--text-muted)');
    showToast('Swarm stream paused', 'warning');
  } else {
    swarmReconnectAttempts = 0;
    initSwarmBusStream(!swarmEventSource);
    showToast('Swarm stream resumed', 'success');
  }
}

function clearSwarmStream() {
  swarmEventsList = [];
  renderSwarmEvents();
  showToast('Swarm event log cleared');
}

function filterSwarmEvents(type, btn) {
  swarmFilter = type;
  document.querySelectorAll('[data-swarm-filter]').forEach(function(b) { b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
  renderSwarmEvents();
}

function applyLiveSwarmTelemetry(ev) {
  if (!ev || typeof ev !== 'object') return;
  if (ev.type === 'worker:dispatch' && ev.subagent) {
    setSubagentCardState(ev.subagent, 'ACTIVE');
  } else if (ev.type === 'worker:done' && ev.subagent) {
    setSubagentCardState(ev.subagent, 'VERIFIED');
  } else if (ev.type === 'swarm:start' && Array.isArray(ev.activeAgents)) {
    ev.activeAgents.forEach(function(id) { setSubagentCardState(id, 'QUEUED'); });
  } else if (ev.type === 'swarm:complete' && Array.isArray(ev.activeAgents)) {
    ev.activeAgents.forEach(function(id) { setSubagentCardState(id, 'VERIFIED'); });
  }
}

function formatSwarmEventSummary(ev) {
  if (!ev || typeof ev !== 'object') return '{}';
  if (ev.payload && ev.payload.message) return String(ev.payload.message);
  const summary = {};
  const keys = ['task', 'topology', 'domain', 'subagent', 'skill', 'assignedModel', 'anthropicModel', 'status', 'directive', 'message', 'reasoningProfile', 'enabled', 'totalWorkers'];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (ev[k] !== undefined) summary[k] = ev[k];
  }
  if (Object.keys(summary).length > 0) return JSON.stringify(summary);
  return JSON.stringify(ev.payload || {});
}

function renderSwarmEvents() {
  const logEl = document.getElementById('swarm-live-log');
  const countEl = document.getElementById('swarm-event-count');
  if (!logEl) return;

  const filtered = swarmEventsList.filter(function(ev) {
    if (swarmFilter === 'all') return true;
    if (swarmFilter === 'agent') return ev.type && (ev.type.startsWith('agent:') || ev.type.startsWith('swarm:') || ev.type.startsWith('worker:'));
    if (swarmFilter === 'tool') return ev.type && ev.type.startsWith('tool:');
    if (swarmFilter === 'memory') return ev.type && ev.type.startsWith('memory:');
    if (swarmFilter === 'broadcast') return ev.type === 'agent:broadcast';
    return true;
  });

  if (countEl) countEl.textContent = filtered.length + ' events captured';

  if (filtered.length === 0) {
    logEl.innerHTML = '<div style="color: var(--text-muted);">// No events match filter "' + escapeHtml(swarmFilter) + '"</div>';
    return;
  }

  logEl.innerHTML = filtered.map(function(ev) {
    const time = ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString();
    let badgeColor = 'var(--primary)';
    if (ev.type && (ev.type.startsWith('agent:') || ev.type.startsWith('swarm:') || ev.type.startsWith('worker:'))) badgeColor = '#a855f7';
    if (ev.type && ev.type.startsWith('tool:')) badgeColor = '#38bdf8';
    if (ev.type && ev.type.startsWith('memory:')) badgeColor = '#f59e0b';
    if (ev.type === 'agent:broadcast') badgeColor = '#ec4899';
    if ((ev.type && ev.type.includes('fail')) || (ev.type && ev.type.includes('error'))) badgeColor = 'var(--danger)';

    const payloadStr = formatSwarmEventSummary(ev);
    const sourceLabel = ev.subagent || ev.source || 'SWARM';
    const modelTag = ev.assignedModel
      ? '<span style="background: rgba(56,189,248,0.12); color: #38bdf8; border: 1px solid rgba(56,189,248,0.35); padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 600;">' + escapeHtml(ev.assignedModel) + (ev.anthropicModel ? ' | ' + escapeHtml(ev.anthropicModel) : '') + '</span>'
      : '';

    return '<div style="padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.04); display: flex; align-items: flex-start; gap: 10px;">' +
      '<span style="color: var(--text-muted); font-size: 0.72rem; min-width: 65px;">[' + escapeHtml(time) + ']</span>' +
      '<span style="background: rgba(255,255,255,0.06); color: ' + badgeColor + '; border: 1px solid ' + badgeColor + '; padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 600; text-transform: uppercase;">' + escapeHtml(ev.type || 'EVENT') + '</span>' +
      modelTag +
      '<span style="color: var(--text-muted); font-size: 0.75rem;">' + escapeHtml(sourceLabel) + '</span>' +
      '<div style="flex: 1; word-break: break-word;">' +
        '<span style="color: #fff;">' + escapeHtml(payloadStr) + '</span>' +
      '</div>' +
    '</div>';
  }).join('');
}

async function broadcastSwarmFromUi() {
  const input = document.getElementById('swarm-broadcast-input');
  if (!input) return;
  const message = input.value.trim();
  if (!message) {
    showToast('Please enter a message to broadcast');
    return;
  }
  try {
    const res = await fetch('/api/swarm/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message, source: 'STUDIO_COCKPIT' })
    });
    const json = await res.json();
    if (json.success) {
      input.value = '';
      showToast('Broadcast signal emitted across Swarm Bus!');
    }
  } catch (err) {
    showToast('Broadcast error: ' + err.message);
  }
}

async function runStackDetect(apply = false) {
  const dirInput = document.getElementById('detect-dir-input');
  const targetDir = dirInput ? dirInput.value.trim() : '';
  const stacksContainer = document.getElementById('detect-stacks-list');
  const rulesContainer = document.getElementById('detect-rules-list');
  const skillsContainer = document.getElementById('detect-skills-container');
  const stackCountEl = document.getElementById('detect-stack-count');
  const skillCountEl = document.getElementById('detect-skills-count');
  const applyBtn = document.getElementById('btn-detect-apply');

  if (!stacksContainer || !rulesContainer || !skillsContainer) return;

  stacksContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Inspecting workspace files...</div>';
  rulesContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Evaluating heuristic detection rules...</div>';
  skillsContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem;">Synthesizing tailored skill bundle...</div>';

  try {
    const res = await fetch('/api/detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetDir: targetDir || undefined, apply: apply })
    });
    const data = await res.json();
    if (data.error) throw new Error(extractErrorMessage(data));

    if (stackCountEl) stackCountEl.textContent = data.detectedStacks.length + ' Stacks';
    if (data.detectedStacks.length === 0) {
      stacksContainer.innerHTML = '<span class="pill-btn active">Generic Project</span>';
    } else {
      stacksContainer.innerHTML = data.detectedStacks.map(function(s) {
        return '<span style="padding: 4px 10px; background: rgba(56,189,248,0.15); color: #38bdf8; border: 1px solid rgba(56,189,248,0.3); border-radius: 6px; font-size: 0.82rem; font-weight: 600;">' + escapeHtml(s) + '</span>';
      }).join('');
    }

    if (data.matchedRules.length === 0) {
      rulesContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.82rem;">No package.json dependencies matched (standard universal rules applied).</div>';
    } else {
      rulesContainer.innerHTML = data.matchedRules.map(function(r) {
        return '<div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: rgba(255,255,255,0.03); border-radius: 6px; font-size: 0.8rem;">' +
          '<span style="font-family: var(--font-mono); color: var(--primary);">' + escapeHtml(r.source) + '</span>' +
          '<span style="color: var(--text-muted); font-size: 0.75rem;">' + escapeHtml(r.skills.join(', ')) + '</span>' +
        '</div>';
      }).join('');
    }

    if (skillCountEl) skillCountEl.textContent = data.recommendedSkills.length + ' Skills';
    skillsContainer.innerHTML = data.recommendedSkills.map(function(s) {
      return '<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); border-radius: 6px;">' +
        '<div style="display: flex; align-items: center; gap: 8px;">' +
          '<span style="color: #4ade80;">✅</span>' +
          '<strong style="font-family: var(--font-mono); font-size: 0.85rem; color: #fff;">' + escapeHtml(s) + '</strong>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.72rem;" data-skill="' + escapeHtml(s) + '" onclick="openSkillModal(this.dataset.skill)">View Details</button>' +
      '</div>';
    }).join('');

    if (applyBtn) {
      applyBtn.style.display = 'inline-flex';
    }

    if (apply && data.installation) {
      showToast('Successfully installed ' + data.installation.installedCount + ' skills to .agents/skills/!');
    } else {
      showToast('Detected ' + data.detectedStacks.length + ' stacks & ' + data.recommendedSkills.length + ' recommended skills!');
    }
  } catch (err) {
    showToast('Detection error: ' + err.message);
    stacksContainer.innerHTML = '<div style="color: #ef4444; font-size: 0.85rem;">Error: ' + escapeHtml(err.message) + '</div>';
  }
}

// Load initial data
async function loadData() {
  try {
    const [skillsRes, subagentsRes, recipesRes, statusRes] = await Promise.all([
      fetch('/api/skills'),
      fetch('/api/subagents'),
      fetch('/api/recipes'),
      fetch('/api/status')
    ]);

    allSkills = await skillsRes.json();
    const subagents = await subagentsRes.json();
    const recipes = await recipesRes.json();
    const status = await statusRes.json();

    document.getElementById('stat-total-skills').textContent = allSkills.length;
    document.getElementById('stat-installed-skills').textContent = status.installedCount;
    setStudioReadOnly(Boolean(status.readOnly));

    renderSkills();
    renderSubagents(subagents);
    renderRecipes(recipes);
    onMcpToolChange();
    loadCacheStatus();
    loadFinOpsStatus();
  } catch (err) {
    showToast('Failed to load studio data: ' + err.message);
  }
}

loadData();
