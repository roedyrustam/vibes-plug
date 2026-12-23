let allSkills = [];
let currentCategory = 'all';
let searchQuery = '';
let activeModalSkill = null;
const selectedSkills = new Set();
const studioPort = window.__VIBES_STUDIO_PORT__ || Number(location.port) || 3000;
const STUDIO_TOKEN_STORAGE_KEY = 'vibes_studio_token';
let studioReadOnly = false;

function getStudioToken() {
  try {
    return sessionStorage.getItem(STUDIO_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function updateAuthButtonState() {
  const btn = document.getElementById('auth-token-btn');
  if (!btn) return;
  const hasToken = Boolean(getStudioToken());
  btn.classList.toggle('configured', hasToken);
  btn.textContent = hasToken ? 'Token Active' : 'Auth Token';
}

function openAuthModal(message = '', isError = false) {
  const modal = document.getElementById('auth-modal');
  const input = document.getElementById('auth-token-input');
  const status = document.getElementById('auth-status-msg');
  if (!modal) return;
  if (input) input.value = getStudioToken();
  if (status) {
    status.textContent = message || (getStudioToken() ? 'Token aktif di sesi ini.' : 'Belum ada token tersimpan.');
    status.className = 'auth-status-msg' + (isError ? ' error' : (getStudioToken() ? ' success' : ''));
  }
  modal.classList.add('open');
  if (input) setTimeout(() => input.focus(), 50);
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.classList.remove('open');
}

function saveAuthToken() {
  const input = document.getElementById('auth-token-input');
  const status = document.getElementById('auth-status-msg');
  const value = input ? input.value.trim() : '';
  try {
    if (value) sessionStorage.setItem(STUDIO_TOKEN_STORAGE_KEY, value);
    else sessionStorage.removeItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    if (status) {
      status.textContent = 'sessionStorage tidak tersedia di browser ini.';
      status.className = 'auth-status-msg error';
    }
    return;
  }
  updateAuthButtonState();
  closeAuthModal();
  showToast(value ? 'Studio auth token disimpan di sesi ini.' : 'Studio auth token dihapus.');
}

function clearAuthToken() {
  const input = document.getElementById('auth-token-input');
  try {
    sessionStorage.removeItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage
  }
  if (input) input.value = '';
  updateAuthButtonState();
  const status = document.getElementById('auth-status-msg');
  if (status) {
    status.textContent = 'Token dihapus dari sesi ini.';
    status.className = 'auth-status-msg';
  }
  showToast('Studio auth token dihapus.');
}

function setStudioReadOnly(enabled) {
  studioReadOnly = Boolean(enabled);
  const banner = document.getElementById('readonly-banner');
  if (banner) {
    banner.classList.toggle('active', studioReadOnly);
  }
  document.querySelectorAll('[data-mutating="true"]').forEach(el => {
    if (studioReadOnly) {
      if (!el.hasAttribute('data-orig-title')) {
        el.setAttribute('data-orig-title', el.getAttribute('title') || '');
      }
      el.disabled = true;
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('data-readonly-locked', 'true');
      el.setAttribute('title', 'Dinonaktifkan pada mode read-only');
    } else if (el.getAttribute('data-readonly-locked') === 'true') {
      el.disabled = false;
      el.removeAttribute('aria-disabled');
      el.removeAttribute('data-readonly-locked');
      const origTitle = el.getAttribute('data-orig-title');
      if (origTitle) el.setAttribute('title', origTitle);
      else el.removeAttribute('title');
    }
  });
}

// Automatically attach Bearer token to same-origin API/RPC requests and react to 401/READ_ONLY_MODE
const nativeFetch = window.fetch.bind(window);
window.fetch = async function studioAuthenticatedFetch(resource, init = {}) {
  const urlStr = typeof resource === 'string' ? resource : (resource && resource.url) || '';
  const isLocalApi = urlStr.startsWith('/api/') || urlStr.startsWith('/messages');
  let nextInit = init;

  if (isLocalApi) {
    const token = getStudioToken();
    if (token) {
      const headers = new Headers(init.headers || (resource instanceof Request ? resource.headers : undefined));
      if (!headers.has('Authorization')) {
        headers.set('Authorization', 'Bearer ' + token);
      }
      nextInit = Object.assign({}, init, { headers });
    }
  }

  const response = await nativeFetch(resource, nextInit);

  if (isLocalApi) {
    if (response.status === 401) {
      showToast('Token otentikasi Studio diperlukan (401).');
      openAuthModal('Endpoint ini memerlukan token Studio yang valid.', true);
    } else if (response.status === 403) {
      try {
        const cloned = await response.clone().json();
        if (cloned && cloned.error && cloned.error.code === 'READ_ONLY_MODE') {
          setStudioReadOnly(true);
          showToast('Aksi diblokir: server berjalan dalam mode read-only.');
        }
      } catch {
        // Non-JSON 403 response
      }
    }
  }

  return response;
};

updateAuthButtonState();

const authModalEl = document.getElementById('auth-modal');
if (authModalEl) {
  authModalEl.addEventListener('click', (e) => {
    if (e.target === authModalEl) closeAuthModal();
  });
}

let toastTimer = null;

function extractErrorMessage(payload, fallback = 'Request failed') {
  if (!payload) return fallback;
  const err = typeof payload === 'object' && 'error' in payload ? payload.error : payload;
  if (typeof err === 'string' && err.trim()) return err;
  if (err && typeof err === 'object' && typeof err.message === 'string' && err.message.trim()) {
    return err.code ? `[${err.code}] ${err.message}` : err.message;
  }
  return fallback;
}

function inferToastType(message) {
  const lower = String(message || '').toLowerCase();
  if (/(error|failed|gagal|diblokir|required|invalid|tidak valid|diperlukan|\(401\)|\(403\)|\(500\))/.test(lower)) {
    return 'error';
  }
  if (/(warning|peringatan|read-only|dihapus|cleared)/.test(lower)) {
    return 'warning';
  }
  if (/(success|berhasil|disimpan|injected|copied|complete|completed|synchronized|synthesized|recompiled|passed|logged|generated|created|dispatched)/.test(lower)) {
    return 'success';
  }
  return 'info';
}

function showToast(message, type) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toast-message');
  if (!toast || !msgEl) return;
  const resolvedType = type || inferToastType(message);
  toast.className = 'toast toast-' + resolvedType;
  msgEl.textContent = String(message || '');
  toast.style.display = 'flex';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 3800);
}

function closeAllModals() {
  closeModal();
  closeAuthModal();
  document.querySelectorAll('.modal-backdrop.open').forEach(el => {
    el.classList.remove('open');
  });
}

// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const targetId = btn.getAttribute('data-tab');
    document.getElementById(targetId).classList.add('active');
    if (targetId === 'tab-memory') loadMemoryView();
    if (targetId === 'tab-dag') loadDagPreset(currentDagPreset);
    if (targetId === 'tab-engines') { loadCacheStatus(); loadFinOpsStatus(); }
    if (targetId === 'tab-bridge') loadBridgeView();
    if (targetId === 'tab-swarm-bus') initSwarmBusStream();
    if (targetId === 'tab-detector') runStackDetect(false);
  });
});

// Category Filter Pills
document.querySelectorAll('.pill-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.getAttribute('data-category');
    renderSkills();
  });
});

// Search input
const searchInput = document.getElementById('skill-search');
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderSkills();
});

window.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchInput && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    closeAllModals();
  }
});

// Modal controls
const modal = document.getElementById('skill-modal');
document.getElementById('modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

function closeModal() {
  modal.classList.remove('open');
  activeModalSkill = null;
}

async function openSkillModal(skillName) {
  try {
    const res = await fetch(`/api/skills/${skillName}`);
    if (!res.ok) throw new Error('Failed to load skill details');
    const data = await res.json();
    activeModalSkill = data;

    document.getElementById('modal-skill-title').textContent = data.name;
    document.getElementById('modal-skill-body').innerHTML = `<pre>${escapeHtml(data.content)}</pre>`;
    
    const injectBtn = document.getElementById('modal-inject-btn');
    if (data.isInstalled) {
      injectBtn.textContent = 'Already Installed Locally';
      injectBtn.style.opacity = '0.7';
      injectBtn.disabled = true;
    } else {
      injectBtn.textContent = 'Inject into Local Project (.agents/skills)';
      injectBtn.style.opacity = '1';
      injectBtn.disabled = false;
    }

    modal.classList.add('open');
  } catch (err) {
    showToast('Error loading skill: ' + err.message);
  }
}

document.getElementById('modal-copy-prompt').addEventListener('click', () => {
  if (!activeModalSkill) return;
  const promptText = `Use the ${activeModalSkill.name} skill to execute this task following standard operating procedures.`;
  navigator.clipboard.writeText(promptText);
  showToast('Copied trigger prompt to clipboard!');
});

document.getElementById('modal-inject-btn').addEventListener('click', async () => {
  if (!activeModalSkill) return;
  try {
    const res = await fetch('/api/inject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill: activeModalSkill.name })
    });
    const result = await res.json();
    if (result.success) {
      showToast(`Injected '${activeModalSkill.name}' successfully!`);
      activeModalSkill.isInstalled = true;
      document.getElementById('modal-inject-btn').textContent = 'Already Installed Locally';
      document.getElementById('modal-inject-btn').disabled = true;
      loadData();
    } else {
      showToast(extractErrorMessage(result, 'Failed to inject'), 'error');
    }
  } catch (err) {
    showToast('Error injecting skill: ' + err.message);
  }
});

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Multi-select Recipe Builder Handlers
function toggleSkillSelection(skillName, e) {
  if (e) e.stopPropagation();
  if (selectedSkills.has(skillName)) {
    selectedSkills.delete(skillName);
  } else {
    selectedSkills.add(skillName);
  }
  updateDrawer();
  renderSkills();
}

function updateDrawer() {
  const drawer = document.getElementById('recipe-builder-drawer');
  const countEl = document.getElementById('drawer-selected-count');
  countEl.textContent = selectedSkills.size;
  drawer.style.display = selectedSkills.size > 0 ? 'flex' : 'none';
}

function clearSelectedSkills() {
  selectedSkills.clear();
  updateDrawer();
  renderSkills();
}

async function injectSelectedSkills() {
  if (selectedSkills.size === 0) return;
  try {
    const res = await fetch('/api/recipes/inject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills: Array.from(selectedSkills) })
    });
    const result = await res.json();
    if (result.success) {
      showToast(`Successfully injected ${result.count} skills into .agents/skills/`);
      clearSelectedSkills();
      loadData();
    } else {
      showToast('Injection failed: ' + extractErrorMessage(result), 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message);
  }
}

function exportSelectedJson() {
  const payload = {
    name: 'custom-bundle',
    version: '1.0.0',
    skills: Array.from(selectedSkills)
  };
  const jsonStr = JSON.stringify(payload, null, 2);
  navigator.clipboard.writeText(jsonStr);
  showToast('Copied recipe JSON bundle to clipboard!');
}

function copySelectedCli() {
  const skillList = Array.from(selectedSkills).join(' ');
  const cmd = `vibes add ${skillList}`;
  navigator.clipboard.writeText(cmd);
  showToast(`Copied CLI command: "${cmd}"`);
}

// Render Skills Grid
function renderSkills() {
  const container = document.getElementById('skills-container');
  const filtered = allSkills.filter(s => {
    const matchesCategory = (currentCategory === 'all' || s.domain === currentCategory);
    const matchesQuery = !searchQuery || s.name.toLowerCase().includes(searchQuery) || s.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--text-muted);">
      No skills found matching your filter criteria.
    </div>`;
    return;
  }

  container.innerHTML = filtered.map(s => {
    const isSelected = selectedSkills.has(s.name);
    return `
      <div class="skill-card ${isSelected ? 'selected' : ''}" role="button" tabindex="0" onclick="openSkillModal('${s.name}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSkillModal('${s.name}')}">
        <div>
          <div class="skill-header">
            <div class="skill-title-group">
              <input type="checkbox" class="skill-select-box" aria-label="Select ${s.name}" ${isSelected ? 'checked' : ''} onclick="toggleSkillSelection('${s.name}', event)" />
              <span class="skill-title">${s.name}</span>
            </div>
            <span class="skill-badge" style="background: ${s.domainColor}22; color: ${s.domainColor}; border-color: ${s.domainColor}44;">
              ${s.domainLabel.split(' ')[0]}
            </span>
          </div>
          <p class="skill-desc">${escapeHtml(s.description)}</p>
        </div>
        <div class="skill-footer">
          <div class="installed-status">
            <span class="status-dot ${s.isInstalled ? 'installed' : 'available'}"></span>
            <span>${s.isInstalled ? 'Installed' : 'Available'}</span>
          </div>
          <button type="button" class="btn-action" onclick="event.stopPropagation(); openSkillModal('${s.name}')">View Details</button>
        </div>
      </div>
    `;
  }).join('');
}

// Render Subagents
function renderSubagents(subagents) {
  const container = document.getElementById('subagents-container');
  container.innerHTML = subagents.map(a => `
    <div class="subagent-card" data-subagent-id="${a.id}">
      <div class="subagent-header">
        <span class="subagent-name">${a.name}</span>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="subagent-live-badge" data-subagent-badge="${a.id}">READY</span>
          <span class="subagent-topology">${a.topology}</span>
        </div>
      </div>
      <p class="subagent-role">${a.role}</p>
      <div>
        <div class="subagent-skills-label">Bound Skills (${a.skills.length}):</div>
        <div class="subagent-skills-list" style="margin-top: 8px;">
          ${a.skills.map(s => `<span class="subagent-skill-tag" onclick="openSkillModal('${s}')" style="cursor: pointer;">${s}</span>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

// Swarm Planner & Simulator Handlers
function setSwarmPreset(type) {
  const input = document.getElementById('swarm-task-input');
  const reasoningSelect = document.getElementById('swarm-reasoning-select');
  if (type === 'saas') {
    input.value = 'Build a multi-tenant SaaS with DOKU QRIS billing, Next.js 16 UI, and Supabase RLS';
    if (reasoningSelect) reasoningSelect.value = 'deep';
  } else if (type === 'api') {
    input.value = 'Design a spec-driven contract API with TypeSpec, OpenAPI 3.1, and BDD contract testing';
    if (reasoningSelect) reasoningSelect.value = 'balanced';
  } else if (type === 'audit') {
    input.value = 'Perform strict security audit and formal verification of billing state machines';
    if (reasoningSelect) reasoningSelect.value = 'exhaustive';
  }
  runSwarmPlan();
}

function clearSwarmStageTimers() {
  if (Array.isArray(window.__swarmStageTimers)) {
    for (const t of window.__swarmStageTimers) clearTimeout(t);
  }
  window.__swarmStageTimers = [];
}

function setSubagentCardState(agentId, state) {
  if (!agentId) return;
  const cards = document.querySelectorAll('.subagent-card[data-subagent-id]');
  cards.forEach(function(card) {
    if (agentId !== '*' && card.getAttribute('data-subagent-id') !== agentId) return;
    const badge = card.querySelector('[data-subagent-badge]');
    card.classList.remove('agent-active', 'agent-done');
    if (badge) badge.classList.remove('is-active', 'is-done');
    if (state === 'ACTIVE') {
      card.classList.add('agent-active');
      if (badge) {
        badge.classList.add('is-active');
        badge.textContent = 'ACTIVE';
      }
    } else if (state === 'VERIFIED') {
      card.classList.add('agent-done');
      if (badge) {
        badge.classList.add('is-done');
        badge.textContent = 'VERIFIED';
      }
    } else if (badge) {
      badge.textContent = state || 'READY';
    }
  });
}

function renderSwarmTopologyStage(plan, animateWorkers) {
  const stage = document.getElementById('swarm-live-stage');
  if (!stage || !plan) return;
  clearSwarmStageTimers();

  const workers = Array.isArray(plan.subagents) ? plan.subagents : [];
  const rowCount = Math.max(workers.length, 1);
  const svgH = Math.max(180, 44 + rowCount * 48);
  const midY = svgH / 2;

  let edgesIn = '';
  let edgesOut = '';
  let workerNodes = '';
  for (let i = 0; i < workers.length; i++) {
    const w = workers[i];
    const y = 36 + i * 48;
    const pIn = 'M 178 ' + midY + ' C 235 ' + midY + ', 235 ' + y + ', 290 ' + y;
    const pOut = 'M 490 ' + y + ' C 545 ' + y + ', 545 ' + midY + ', 600 ' + midY;
    const edgeCls = animateWorkers ? 'swarm-topo-edge' : 'swarm-topo-edge done';
    const nodeCls = animateWorkers ? 'swarm-topo-node' : 'swarm-topo-node done';
    edgesIn += '<path id="st-in-' + i + '" class="' + edgeCls + '" d="' + pIn + '" />';
    edgesOut += '<path id="st-out-' + i + '" class="' + edgeCls + '" d="' + pOut + '" />';
    if (animateWorkers) {
      edgesIn += '<circle id="st-pkt-' + i + '" r="3.5" fill="#10b981" opacity="0.9"><animateMotion dur="' + (0.9 + (i % 3) * 0.25).toFixed(2) + 's" repeatCount="indefinite" path="' + pIn + '" /></circle>';
    }
    const label = escapeHtml(String(w.name || w.subagent || w.skill || 'Worker')).slice(0, 24);
    const skillTag = escapeHtml(String(w.subagent || w.skill || 'agent')).slice(0, 24);
    workerNodes += '<rect id="st-node-' + i + '" class="' + nodeCls + '" x="290" y="' + (y - 18) + '" width="200" height="36" rx="7" />' +
      '<text x="390" y="' + (y - 2) + '" text-anchor="middle" fill="#e2e8f0" font-size="11" font-family="monospace">' + label + '</text>' +
      '<text x="390" y="' + (y + 11) + '" text-anchor="middle" fill="#22d3ee" font-size="9.5" font-family="monospace">@' + skillTag + '</text>';
  }

  const topoLabel = escapeHtml(String(plan.topology || 'fan-out')).toUpperCase();
  const budgetLabel = escapeHtml(String(plan.reasoningProfile || 'balanced')).toUpperCase();
  const statusText = animateWorkers ? 'EXECUTING (' + workers.length + ' WORKERS)' : 'TOPOLOGY READY (' + workers.length + ' WORKERS)';
  const statusColor = animateWorkers ? '#10b981' : '#22d3ee';

  stage.style.display = 'flex';
  stage.innerHTML =
    '<div class="swarm-topo-stage-head">' +
      '<span>SWARM TOPOLOGY: <strong style="color:#22d3ee;">' + topoLabel + '</strong> | THINKING: <strong>' + budgetLabel + '</strong></span>' +
      '<span id="swarm-stage-status" style="color:' + statusColor + ';">' + statusText + '</span>' +
    '</div>' +
    '<svg viewBox="0 0 780 ' + svgH + '" style="width:100%;height:' + svgH + 'px;display:block;">' +
      edgesIn +
      edgesOut +
      '<rect class="swarm-topo-node ' + (animateWorkers ? 'active' : 'done') + '" x="18" y="' + (midY - 24) + '" width="160" height="48" rx="8" />' +
      '<text x="98" y="' + (midY - 3) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold" font-family="monospace">DIRECTOR</text>' +
      '<text x="98" y="' + (midY + 12) + '" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="monospace">' + topoLabel + '</text>' +
      workerNodes +
      '<rect id="st-synth" class="swarm-topo-node" x="600" y="' + (midY - 24) + '" width="162" height="48" rx="8" />' +
      '<text x="681" y="' + (midY - 3) + '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="bold" font-family="monospace">SYNTHESIS</text>' +
      '<text x="681" y="' + (midY + 12) + '" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="monospace">ANTI-SLOP GATE</text>' +
    '</svg>';

  setSubagentCardState('*', 'READY');
  for (let i = 0; i < workers.length; i++) {
    const agentId = workers[i].subagent;
    if (animateWorkers) {
      setSubagentCardState(agentId, 'QUEUED');
      const tStart = setTimeout(function() {
        const eIn = document.getElementById('st-in-' + i);
        const node = document.getElementById('st-node-' + i);
        if (eIn) eIn.classList.add('active');
        if (node) node.classList.add('active');
        setSubagentCardState(agentId, 'ACTIVE');
      }, i * 260);
      const tDone = setTimeout(function() {
        const eIn = document.getElementById('st-in-' + i);
        const eOut = document.getElementById('st-out-' + i);
        const node = document.getElementById('st-node-' + i);
        if (eIn) { eIn.classList.remove('active'); eIn.classList.add('done'); }
        if (eOut) eOut.classList.add('active');
        if (node) { node.classList.remove('active'); node.classList.add('done'); }
        setSubagentCardState(agentId, 'VERIFIED');
      }, i * 260 + 620);
      window.__swarmStageTimers.push(tStart, tDone);
    } else {
      setSubagentCardState(agentId, 'QUEUED');
    }
  }

  if (animateWorkers && workers.length > 0) {
    const totalMs = (workers.length - 1) * 260 + 950;
    const tFinish = setTimeout(function() {
      for (let i = 0; i < workers.length; i++) {
        const eOut = document.getElementById('st-out-' + i);
        if (eOut) { eOut.classList.remove('active'); eOut.classList.add('done'); }
      }
      const synth = document.getElementById('st-synth');
      const stText = document.getElementById('swarm-stage-status');
      if (synth) synth.classList.add('done');
      if (stText) {
        stText.style.color = '#22d3ee';
        stText.textContent = 'VERIFIED (' + workers.length + '/' + workers.length + ' COMPLETE)';
      }
    }, totalMs);
    window.__swarmStageTimers.push(tFinish);
  }
}

async function runSwarmPlan() {
  const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
  const reasoningSelect = document.getElementById('swarm-reasoning-select');
  const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
  const term = document.getElementById('swarm-plan-output');
  term.textContent = '// Synthesizing Swarm Topology for: ' + task + ' [' + reasoning + ']...';

  try {
    const res = await fetch('/api/swarm/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, reasoning })
    });
    const data = await res.json();
    if (data.success) {
      term.textContent = JSON.stringify(data.plan, null, 2);
      renderSwarmTopologyStage(data.plan, false);
      showToast('Topology: ' + data.plan.topology.toUpperCase() + ' | Budget: ' + data.plan.reasoningProfile.toUpperCase());
    }
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
  }
}

async function runSwarmExecute() {
  const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
  const reasoningSelect = document.getElementById('swarm-reasoning-select');
  const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
  const term = document.getElementById('swarm-plan-output');
  term.textContent = '// Running Autonomous Swarm simulation with ' + reasoning + ' budget...';

  try {
    const res = await fetch('/api/swarm/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, reasoning })
    });
    const data = await res.json();
    if (data.success) {
      term.textContent = data.logs.join('\n');
      if (data.plan) renderSwarmTopologyStage(data.plan, true);
      showToast('Swarm simulation complete (' + (data.plan?.reasoningProfile || 'balanced').toUpperCase() + ')');
    }
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
  }
}

async function runSwarmDispatch() {
  const task = document.getElementById('swarm-task-input').value.trim() || 'Build a scalable fullstack web application';
  const reasoningSelect = document.getElementById('swarm-reasoning-select');
  const reasoning = reasoningSelect ? reasoningSelect.value : 'auto';
  const term = document.getElementById('swarm-plan-output');
  term.textContent = '// Dispatching Native Swarm Workers onto Event Bus...';

  try {
    const res = await fetch('/api/swarm/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, reasoning })
    });
    const data = await res.json();
    if (data.success) {
      term.textContent = Array.isArray(data.traceLogs) ? data.traceLogs.join('\n') : JSON.stringify(data, null, 2);
      if (data.plan) renderSwarmTopologyStage(data.plan, true);
      showToast('Dispatched ' + (data.workers ? data.workers.length : 0) + ' native workers');
    }
  } catch (err) {
    term.textContent = '// Error: ' + err.message;
  }
}

// Custom Agent Creator Handler
async function createCustomAgentFromUi() {
  const name = document.getElementById('agent-name-input').value.trim();
  const description = document.getElementById('agent-desc-input').value.trim();
  const platform = document.getElementById('agent-platform-select').value;
  const skillsRaw = document.getElementById('agent-skills-input').value.trim();

  if (!name) {
    showToast('Agent name is required!');
    return;
  }

  const skills = skillsRaw ? skillsRaw.split(',').map(s => s.trim()).filter(Boolean) : ['senior-frontend', 'anti-slop'];

  try {
    const res = await fetch('/api/agents/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, platform, skills })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Custom agent '${name}' created successfully across platforms!`);
      document.getElementById('agent-name-input').value = '';
      document.getElementById('agent-desc-input').value = '';
      document.getElementById('agent-skills-input').value = '';
    } else {
      showToast('Failed to create agent: ' + extractErrorMessage(data), 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message);
  }
}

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
  container.innerHTML = Object.entries(recipes).map(([key, r]) => `
    <div class="recipe-card">
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
          <span class="recipe-title">${r.title}</span>
          <span class="stat-chip" style="color: var(--primary);">${r.skills.length} skills</span>
        </div>
        <p class="recipe-desc">${r.description}</p>
        <div style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 6px;">
          ${r.skills.map(s => `<span class="subagent-skill-tag">${s}</span>`).join('')}
        </div>
      </div>
      <div style="display: flex; justify-content: flex-end; padding-top: 10px;">
        <button type="button" class="btn-action" onclick="applyRecipe('${key}')">Apply Recipe via CLI</button>
      </div>
    </div>
  `).join('');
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
  vibes_ast_query: '{\n  "action": "symbols",\n  "filePath": "bin/vibes.mjs"\n}',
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
        statsEl.innerHTML = 'Prefix Size: ~' + data.estimatedTokens + ' tokens (' + data.byteSize + ' bytes)<br>TTFT Speedup: ' + data.economics.estimatedTtfSpeedup + '<br>Status: Locked (.cache-prefix.json)';
      }
      if (savingsEl) {
        savingsEl.innerHTML = 'Anthropic Claude (90% off) : Save $' + data.economics.claudeSavingsPer1k + ' / 1k reqs<br>Google Gemini (75% off)    : Save $' + data.economics.geminiSavingsPer1k + ' / 1k reqs<br>OpenAI o3/GPT-5 (50% off)  : Save $' + data.economics.openAiSavingsPer1k + ' / 1k reqs';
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
        realizedEl.innerHTML = 'Realized Savings: $' + (d.economics.primaryEstSavedUsd || '0.000') + ' USD<br>' +
          'Cached Tokens: ' + (d.tokens.cachedTotal || 0).toLocaleString() + ' / ' + (d.tokens.inputTotal || 0).toLocaleString() + ' (' + (d.economics.cacheHitRatio || '0.0%') + ' hit ratio)<br>' +
          'Total Turns Tracked: ' + (d.totalRequests || 0);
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
    return '<div class="dag-node" id="node-' + node.id + '">' +
      '<div class="dag-node-header">' +
        '<span>' + node.label + '</span>' +
        '<span class="dag-node-budget">' + node.budget + '</span>' +
      '</div>' +
      '<div class="dag-node-skill">@' + node.skill + '</div>' +
      '<div style="font-size: 0.68rem; color: var(--text-muted); margin-top: 4px;">Role: ' + node.domain.toUpperCase() + '</div>' +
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
            document.querySelectorAll('.dag-edge-path[data-to="' + nodeId + '"]').forEach(function(edgeEl) {
              edgeEl.classList.remove('edge-done');
              edgeEl.classList.add('edge-active');
            });
            setTimeout(() => {
              el.classList.remove('active-step');
              el.classList.add('done-step');
              document.querySelectorAll('.dag-edge-path[data-to="' + nodeId + '"]').forEach(function(edgeEl) {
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

// ==========================================
// Cross-IDE Bridge Functions
// ==========================================
async function loadBridgeView() {
  const cardsEl = document.getElementById('bridge-platform-cards');
  const termEl = document.getElementById('bridge-terminal');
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

    const platforms = [
      { id: 'antigravity', name: 'Google Antigravity IDE', icon: '🌌', dir: '.agents/', file: rep.antigravity ? 'AGENTS.md' : 'Missing', status: rep.antigravity },
      { id: 'claude', name: 'Anthropic Claude Code', icon: '🤖', dir: '.claude/', file: rep.claude ? 'CLAUDE.md' : 'Missing', status: rep.claude },
      { id: 'cursor', name: 'Cursor AI IDE', icon: '⚡', dir: '.cursor/', file: rep.cursor ? '.cursorrules' : 'Missing', status: rep.cursor },
      { id: 'codex', name: 'OpenAI Codex IDE', icon: '🧠', dir: '.codex/', file: rep.codex ? 'CODEX.md' : 'Missing', status: rep.codex }
    ];

    cardsEl.innerHTML = platforms.map(function(p) {
      const color = p.status ? 'var(--success)' : 'var(--warning)';
      const badgeText = p.status ? 'SYNCHRONIZED' : 'UNINITIALIZED';
      const ruleStatus = (rep.rules && rep.rules[p.id]) ? '✓ Valid' : '— Missing';
      const symlinkStatus = (rep.symlinks && rep.symlinks[p.id]) ? '✓ Active' : '— Standard';

      return '<div class="panel-box" style="margin-bottom: 0; border-left: 3px solid ' + color + ';">' +
        '<div style="display: flex; justify-content: space-between; align-items: flex-start;">' +
          '<div>' +
            '<div style="font-weight: 700; color: #fff; font-size: 1rem; display: flex; align-items: center; gap: 8px;">' +
              '<span>' + p.icon + '</span> <span>' + p.name + '</span>' +
            '</div>' +
            '<div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">Config: ' + p.file + ' | Base: ' + p.dir + '</div>' +
          '</div>' +
          '<span class="stat-chip" style="color: ' + color + '; border: 1px solid ' + color + '; font-size: 0.7rem;">' + badgeText + '</span>' +
        '</div>' +
        '<div style="display: flex; gap: 12px; margin-top: 14px; font-size: 0.8rem; color: var(--text-muted);">' +
          '<span>Rules: ' + ruleStatus + '</span>' +
          '<span>Symlinks: ' + symlinkStatus + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  } catch (err) {
    if (termEl) termEl.textContent = '// Bridge view load error: ' + err.message;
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
    if (btn) { btn.disabled = false; btn.textContent = '⚡ Sync Universal Bridge'; }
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
        'Found <strong style="color: #fff;">' + json.count + '</strong> matches across <strong style="color: #fff;">' + (json.totalSymbolsIndexed || 249) + '</strong> indexed symbols in <strong style="color: var(--primary);">' + (json.searchTimeMs || '<1') + 'ms</strong>' +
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
              '<span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; font-weight: 600; text-transform: uppercase; background: rgba(255,255,255,0.08); color: ' + kindBadgeColor + ';">' + (r.kind || 'symbol') + '</span>' +
              '<strong style="font-family: var(--font-mono); font-size: 1rem; color: #fff;">' + escapeHtml(r.symbolName) + '</strong>' +
              '<span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">' + escapeHtml(r.file) + ':' + (r.startLine || 1) + '</span>' +
              astBadge +
            '</div>' +
            '<div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 6px;">' + escapeHtml(r.description || ('Codebase symbol in ' + r.file)) + '</div>' +
          '</div>' +
          '<div style="text-align: right; min-width: 120px;">' +
            '<div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: var(--primary); font-variant-numeric: tabular-nums;">' + (r.score || 0).toFixed(3) + '</div>' +
            '<div style="font-size: 0.7rem; color: var(--text-muted);">Hybrid Score</div>' +
          '</div>' +
        '</div>' +
        '<div style="display: flex; gap: 16px; margin-top: 12px; font-size: 0.75rem; color: var(--text-muted);">' +
          '<div style="flex: 1;">' +
            '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
              '<span>BM25 Lexical</span>' +
              '<span style="font-family: var(--font-mono);">' + (r.bm25Score || 0).toFixed(2) + '</span>' +
            '</div>' +
            '<div style="height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">' +
              '<div style="width: ' + bm25Percent + '%; height: 100%; background: #06b6d4;"></div>' +
            '</div>' +
          '</div>' +
          '<div style="flex: 1;">' +
            '<div style="display: flex; justify-content: space-between; margin-bottom: 3px;">' +
              '<span>TF-IDF Vector</span>' +
              '<span style="font-family: var(--font-mono);">' + (r.vectorScore || 0).toFixed(2) + '</span>' +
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
    container.innerHTML = '<div class="result-terminal">// Search error: ' + err.message + '</div>';
    showToast('Search error: ' + err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '🔍 Search Graph'; }
  }
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
      await loadSkillsCatalog();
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

// ==========================================
// Live Swarm Event Bus SSE Stream Functions
// ==========================================
let swarmEventSource = null;
let swarmEventsList = [];
let swarmFilter = 'all';
let swarmStreamPaused = false;

function initSwarmBusStream() {
  if (swarmEventSource) return;
  const logEl = document.getElementById('swarm-live-log');
  const statusEl = document.getElementById('swarm-bus-status');

  try {
    swarmEventSource = new EventSource('/api/swarm/stream');

    swarmEventSource.onopen = function() {
      if (statusEl) {
        statusEl.textContent = '● Connected (SSE)';
        statusEl.style.color = 'var(--success)';
        statusEl.style.borderColor = 'var(--success)';
      }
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
      if (statusEl) {
        statusEl.textContent = '○ Reconnecting (SSE)';
        statusEl.style.color = 'var(--warning)';
        statusEl.style.borderColor = 'var(--warning)';
      }
    };
  } catch (err) {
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
  showToast(swarmStreamPaused ? 'Swarm stream paused' : 'Swarm stream resumed');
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
    logEl.innerHTML = '<div style="color: var(--text-muted);">// No events match filter "' + swarmFilter + '"</div>';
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
      '<span style="color: var(--text-muted); font-size: 0.72rem; min-width: 65px;">[' + time + ']</span>' +
      '<span style="background: rgba(255,255,255,0.06); color: ' + badgeColor + '; border: 1px solid ' + badgeColor + '; padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; font-weight: 600; text-transform: uppercase;">' + (ev.type || 'EVENT') + '</span>' +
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
        '<button type="button" class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.72rem;" data-skill="' + escapeHtml(s) + '" onclick="openSkillModal(this.getAttribute(&quot;data-skill&quot;))">View Details</button>' +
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

loadData();
