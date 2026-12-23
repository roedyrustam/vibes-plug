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
    const res = await fetch(`/api/skills/${encodeURIComponent(skillName)}`);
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
    const safeName = escapeHtml(s.name);
    const safeColor = escapeHtml(s.domainColor || '#3b82f6');
    const safeDomain = escapeHtml(String(s.domainLabel || 'General').split(' ')[0]);
    return `
      <div class="skill-card ${isSelected ? 'selected' : ''}" role="button" tabindex="0" data-skill="${safeName}" onclick="openSkillModal(this.dataset.skill)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openSkillModal(this.dataset.skill)}">
        <div>
          <div class="skill-header">
            <div class="skill-title-group">
              <input type="checkbox" class="skill-select-box" aria-label="Select ${safeName}" data-skill="${safeName}" ${isSelected ? 'checked' : ''} onclick="toggleSkillSelection(this.dataset.skill, event)" />
              <span class="skill-title">${safeName}</span>
            </div>
            <span class="skill-badge" style="background: ${safeColor}22; color: ${safeColor}; border-color: ${safeColor}44;">
              ${safeDomain}
            </span>
          </div>
          <p class="skill-desc">${escapeHtml(s.description)}</p>
        </div>
        <div class="skill-footer">
          <div class="installed-status">
            <span class="status-dot ${s.isInstalled ? 'installed' : 'available'}"></span>
            <span>${s.isInstalled ? 'Installed' : 'Available'}</span>
          </div>
          <button type="button" class="btn-action" data-skill="${safeName}" onclick="event.stopPropagation(); openSkillModal(this.dataset.skill)">View Details</button>
        </div>
      </div>
    `;
  }).join('');
}

// Render Subagents
function renderSubagents(subagents) {
  const container = document.getElementById('subagents-container');
  container.innerHTML = subagents.map(a => {
    const safeId = escapeHtml(a.id);
    return `
    <div class="subagent-card" data-subagent-id="${safeId}">
      <div class="subagent-header">
        <span class="subagent-name">${escapeHtml(a.name)}</span>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="subagent-live-badge" data-subagent-badge="${safeId}">READY</span>
          <span class="subagent-topology">${escapeHtml(a.topology)}</span>
        </div>
      </div>
      <p class="subagent-role">${escapeHtml(a.role)}</p>
      <div>
        <div class="subagent-skills-label">Bound Skills (${a.skills.length}):</div>
        <div class="subagent-skills-list" style="margin-top: 8px;">
          ${a.skills.map(s => {
            const safeSkill = escapeHtml(s);
            return `<span class="subagent-skill-tag" data-skill="${safeSkill}" onclick="openSkillModal(this.dataset.skill)" style="cursor: pointer;">${safeSkill}</span>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
  }).join('');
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
