/**
 * Vibes-Plug Universal Web Showcase & Interactive Studio
 * Pure Vanilla JavaScript Client Application
 * Zero Dependencies | 100% Anti-Slop Compliant
 */

import { SKILLS_DATA, DOMAIN_CATEGORIES } from './skills-data.js';

// State Management
const state = {
  skills: SKILLS_DATA,
  filteredSkills: SKILLS_DATA,
  activeCategory: 'all',
  searchQuery: '',
  activeTopology: 'fan-out',
  activeIde: 'antigravity',
  selectedSkill: null,
  isTerminalBusy: false,
  lang: 'en',
  pkgManager: 'npx'
};

// DOM References Cache
const dom = {};

function initDom() {
  dom.skillsGrid = document.getElementById('skillsGrid');
  dom.skillCountBadge = document.getElementById('skillCountBadge');
  dom.searchInput = document.getElementById('skillSearchInput');
  dom.searchClearBtn = document.getElementById('searchClearBtn');
  dom.langToggleGroup = document.getElementById('langToggleGroup');
  dom.pkgManagerTabs = document.getElementById('pkgManagerTabs');
  dom.installCmdText = document.getElementById('installCmdText');
  dom.btnCopyInit = document.getElementById('btnCopyInit');
  dom.btnCopyTerminal = document.getElementById('btnCopyTerminal');
  dom.btnClearTerminal = document.getElementById('btnClearTerminal');
  dom.categoryTabs = document.getElementById('categoryTabs');
  dom.terminalBody = document.getElementById('terminalBody');
  dom.terminalInput = document.getElementById('terminalInput');
  dom.modalBackdrop = document.getElementById('skillModalBackdrop');
  dom.modalCloseBtn = document.getElementById('modalCloseBtn');
  dom.modalContent = document.getElementById('modalContent');
  dom.topoDiagram = document.getElementById('topoDiagram');
  dom.bridgeCode = document.getElementById('bridgeCode');
  dom.bridgeFileName = document.getElementById('bridgeFileName');
  dom.toastContainer = document.getElementById('toastContainer');
  dom.siteHeader = document.getElementById('siteHeader');
  dom.navQuickSearchBtn = document.getElementById('navQuickSearchBtn');
  dom.navMobileToggle = document.getElementById('navMobileToggle');
  dom.mobileNavDrawer = document.getElementById('mobileNavDrawer');
  dom.mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
  dom.mobileNavClose = document.getElementById('mobileNavClose');
  dom.mobileNavSearchBtn = document.getElementById('mobileNavSearchBtn');
}

/* ==========================================================================
   Toast Notification System
   ========================================================================== */

export function showToast(message, type = 'info') {
  if (!dom.toastContainer) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  const icon = type === 'success' ? '✅' : '⚡';
  toast.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 220);
  }, 2600);
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   Skill Explorer & Filtering
   ========================================================================== */

function filterSkills() {
  const query = state.searchQuery.trim().toLowerCase();
  const category = state.activeCategory;

  state.filteredSkills = state.skills.filter(skill => {
    const matchesCategory = category === 'all' || skill.domain === category;
    if (!matchesCategory) return false;

    if (!query) return true;
    const nameMatch = skill.name.toLowerCase().includes(query);
    const descMatch = (skill.summaryEn + ' ' + skill.summaryId).toLowerCase().includes(query);
    const tagMatch = skill.tags.some(t => t.toLowerCase().includes(query));
    return nameMatch || descMatch || tagMatch;
  });

  renderSkills();
  if (dom.skillCountBadge) {
    dom.skillCountBadge.textContent = `${state.filteredSkills.length} of ${state.skills.length}`;
  }
}

function renderSkills() {
  if (!dom.skillsGrid) return;

  if (state.filteredSkills.length === 0) {
    dom.skillsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <p style="font-size: 1.25rem; font-family: var(--font-heading); margin-bottom: 0.5rem; color: var(--text-primary);">No matching skills found</p>
        <p style="font-size: 0.95rem;">Try adjusting your keyword or switching category tabs.</p>
      </div>
    `;
    return;
  }

  dom.skillsGrid.innerHTML = state.filteredSkills.map(skill => {
    const domainBg = `${skill.domainColor}1a`;
    const domainBorder = `${skill.domainColor}4d`;
    const descText = state.lang === 'id' ? (skill.summaryId || skill.summaryEn) : (skill.summaryEn || skill.summaryId);

    return `
      <div class="skill-card" data-skill-name="${escapeHtml(skill.name)}" style="--card-domain-color: ${skill.domainColor};">
        <div>
          <div class="skill-card-top">
            <span class="skill-domain-pill" style="background: ${domainBg}; border-color: ${domainBorder}; color: ${skill.domainColor}">
              ${escapeHtml(skill.domainIcon)} ${escapeHtml(skill.domainLabel.split(' ')[0])}
            </span>
            <span class="skill-version">v${escapeHtml(skill.version)}</span>
          </div>
          <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
          <p class="skill-desc">${escapeHtml(descText)}</p>
        </div>
        <div>
          <div class="skill-tags">
            ${skill.tags.map(t => `<span class="skill-tag">#${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="skill-card-bottom">
            <span class="skill-trigger-pill">${escapeHtml(skill.trigger)}</span>
            <button type="button" class="btn btn-secondary btn-sm copy-skill-trigger" data-trigger="${escapeHtml(skill.trigger)}">
              Copy Trigger
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach card click handlers
  dom.skillsGrid.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.copy-skill-trigger')) return;
      const skillName = card.getAttribute('data-skill-name');
      const skill = state.skills.find(s => s.name === skillName);
      if (skill) openSkillModal(skill);
    });
  });

  // Attach trigger copy buttons with visual feedback
  dom.skillsGrid.querySelectorAll('.copy-skill-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const trigger = btn.getAttribute('data-trigger');
      if (typeof window !== 'undefined' && window.posthog?.capture) {
        window.posthog.capture('showcase_trigger_copied', { trigger: trigger, source: 'grid_card' });
      }
      navigator.clipboard.writeText(trigger).then(() => {
        const origText = btn.textContent;
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        showToast(`Copied ${trigger} to clipboard`, 'success');
        setTimeout(() => {
          btn.textContent = origText;
          btn.classList.remove('copied');
        }, 1800);
      });
    });
  });
}

/* ==========================================================================
   Skill Detail Modal
   ========================================================================== */

function openSkillModal(skill) {
  state.selectedSkill = skill;
  if (typeof window !== 'undefined' && window.posthog?.capture) {
    window.posthog.capture('showcase_skill_modal_opened', { skill: skill.name, domain: skill.domain });
  }
  if (!dom.modalBackdrop || !dom.modalContent) return;

  const domainBg = `${skill.domainColor}1a`;
  const domainBorder = `${skill.domainColor}4d`;

  dom.modalContent.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
      <span class="skill-domain-pill" style="background: ${domainBg}; border-color: ${domainBorder}; color: ${skill.domainColor}">
        ${escapeHtml(skill.domainIcon)} ${escapeHtml(skill.domainLabel)}
      </span>
      <span style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-muted);">Version ${escapeHtml(skill.version)}</span>
    </div>

    <h2 style="font-size: 1.75rem; margin-bottom: 0.5rem;">${escapeHtml(skill.name)}</h2>
    <p style="font-size: 1rem; color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">${escapeHtml(skill.summaryEn)}</p>

    <div class="modal-spec-row">
      <div class="modal-spec-label">Bahasa Indonesia Specification</div>
      <div class="modal-spec-value" style="font-style: italic; color: #94a3b8;">${escapeHtml(skill.summaryId)}</div>
    </div>

    <div class="modal-spec-row">
      <div class="modal-spec-label">Native Trigger Contract</div>
      <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.35rem;">
        <code style="background: var(--bg-surface); border: 1px solid var(--border-medium); padding: 0.5rem 0.85rem; border-radius: 6px; color: var(--accent-cyan); font-size: 0.95rem; flex: 1;">${escapeHtml(skill.trigger)}</code>
        <button type="button" class="btn btn-secondary btn-sm" id="modalCopyTriggerBtn">Copy</button>
      </div>
    </div>

    <div class="modal-spec-row">
      <div class="modal-spec-label">Universal IDE Support</div>
      <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.5rem;">
        <span class="term-badge term-badge-cyan">Antigravity (AGENTS.md)</span>
        <span class="term-badge term-badge-purple">Claude Code (CLAUDE.md)</span>
        <span class="term-badge term-badge-green">Cursor (.cursorrules)</span>
        <span class="term-badge term-badge-yellow">Windsurf (.windsurfrules)</span>
        <span class="term-badge term-badge-cyan">OpenAI Codex (CODEX.md)</span>
        <span class="term-badge term-badge-purple">Trae (.traerules)</span>
      </div>
    </div>

    <div class="modal-spec-row" style="margin-top: 1.5rem; margin-bottom: 0;">
      <div class="modal-spec-label">CLI Execution & Packager</div>
      <div style="background: #090c10; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 1rem; font-family: var(--font-mono); font-size: 0.85rem; color: #cbd5e1;">
        <span style="color: var(--accent-emerald);">$</span> vibes registry install ${escapeHtml(skill.name)}<br>
        <span style="color: var(--text-muted);"># Or trigger directly in your prompt:</span><br>
        <span style="color: var(--accent-cyan);">${escapeHtml(skill.trigger)} optimize our architectural components</span>
      </div>
    </div>
  `;

  const copyBtn = document.getElementById('modalCopyTriggerBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && window.posthog?.capture) {
        window.posthog.capture('showcase_trigger_copied', { trigger: skill.trigger, source: 'modal' });
      }
      navigator.clipboard.writeText(skill.trigger).then(() => {
        showToast(`Copied ${skill.trigger} to clipboard`, 'success');
      });
    });
  }

  dom.modalBackdrop.classList.add('open');
}

function closeSkillModal() {
  if (dom.modalBackdrop) {
    dom.modalBackdrop.classList.remove('open');
  }
}

/* ==========================================================================
   Live Interactive Terminal Simulator
   ========================================================================== */

const TERMINAL_OUTPUTS = {
  'vibes detect': `
<span class="term-badge term-badge-cyan">AST SCAN</span> Workspace Heuristics Analysis Complete:
----------------------------------------------------------------------
📁 Target Directory   : /workspace/project
⚡ Detected Stacks    :
   • Next.js 16 App Router (React 19 Server Components)
   • Tailwind CSS v4 (@theme native engine)
   • Prisma ORM 6 (PostgreSQL Client)
   • TypeScript 5.8 (Strict Mode Enabled)
   • Vitest + Playwright Testing Suite

🎯 Recommended Cooperating Skills:
   [1] <span class="term-badge term-badge-cyan">senior-frontend</span> : React 19 & Next.js 16 RSC architecture
   [2] <span class="term-badge term-badge-cyan">tailwind-expert</span> : Modern Tailwind v4 tokens & responsive design
   [3] <span class="term-badge term-badge-purple">database-orm-expert</span> : Prisma 6 / Drizzle migrations & RLS
   [4] <span class="term-badge term-badge-yellow">anti-slop</span> : Zero placeholder & hyper-clean code enforcement
   [5] <span class="term-badge term-badge-green">e2e-testing-expert</span> : Playwright browser test coverage

✅ Auto-synchronization ready. 5 skills bound to project context.
`,

  'vibes studio': `
<span class="term-badge term-badge-cyan">STUDIO</span> Initializing Vibes-Plug Cockpit Web Dashboard...
----------------------------------------------------------------------
⚡ Server Port         : http://localhost:3888
📡 Remote MCP SSE      : http://localhost:3888/sse
📦 Verified Skills     : ${SKILLS_DATA.length} loaded from registry
🛡️  Anti-Slop Engine   : ACTIVE (STRICT mode)
👥 Swarm Topologies    : 3 Native topologies primed
🧠 Memory Daemon       : Connected to /_memory/active

🚀 Cockpit open in browser! Type Ctrl+C or run 'vibes studio:stop' to halt.
`,

  'vibes swarm:dispatch': `
<span class="term-badge term-badge-purple">SWARM DISPATCH</span> Multi-Agent Concurrent Fan-Out Initiated:
----------------------------------------------------------------------
Director [Swarm Architect] ───┬──► Worker A: UI/UX Craftsman (senior-frontend)
                              ├──► Worker B: Systems Engineer (js-backend-expert)
                              └──► Worker C: Quality Guardian (anti-slop + SMT)

[Worker A] Scaffolding accessible 5-state React 19 components...  <span class="check-pass">DONE</span>
[Worker B] Designing transactional PostgreSQL schema & APIs...   <span class="check-pass">DONE</span>
[Worker C] Fuzzing input invariants with SMT solver...           <span class="check-pass">PASSED</span>

🎯 Unified Synthesis Complete: Zero conflicting symbols. 0 errors.
`,

  'vibes bench': `
<span class="term-badge term-badge-green">BENCHMARK</span> Vibes-Plug Pro High-Velocity Performance Suite:
----------------------------------------------------------------------
[1] Ephemeral Micro-Sandbox Exec       : 2.52 ms     (SLA: < 25.00 ms)   <span class="check-pass">PASS</span>
[2] Pre-Disk Verification Gate         : 1.11 ms     (SLA: < 50.00 ms)   <span class="check-pass">PASS</span>
[3] AST Symbol Indexing Throughput     : 1,389 sym/s (SLA: > 300 sym/s)  <span class="check-pass">PASS</span>
[4] Hybrid GraphRAG Search (Top-5)     : 14.92 ms    (SLA: < 60.00 ms)   <span class="check-pass">PASS</span>
[5] Deterministic KV-Cache Prefixing   : 184.91 ms   (SLA: < 500.00 ms)  <span class="check-pass">PASS</span>
[6] Cross-IDE Bridge Synchronization   : 42.07 ms    (SLA: < 120.00 ms)  <span class="check-pass">PASS</span>
[7] Zero-Dependency VSIX Packager      : 7.60 ms     (SLA: < 200.00 ms)  <span class="check-pass">PASS</span>

📊 Summary: 7/7 Items Passed (100/100 Benchmark Score) | Total: 636.46 ms
`,

  'vibes finops': `
<span class="term-badge term-badge-yellow">FINOPS TRACKER</span> Sovereign Token Economics & KV-Cache Report:
----------------------------------------------------------------------
Total Agent Turns Tracked   : 142 turns
Prompt Cache Hit Rate       : 92.4% (Deterministic KV-Cache Prefix Pinning)
Input Tokens Cached         : 2,418,900 tokens
Raw Billing Cost (Vanilla)  : $24.80 USD
Actual Vibes-Plug Billing   : $5.75 USD
💰 Net Token Cost Savings   : 76.8% ($19.05 saved across session)
`,

  'vibes doctor': `
<span class="term-badge term-badge-cyan">DOCTOR</span> Diagnostic Health Verification & Environment Audit:
----------------------------------------------------------------------
[OK] Node.js Runtime        : v24.2.0 (LTS verified)
[OK] Skill Registry         : ${SKILLS_DATA.length}/${SKILLS_DATA.length} skills valid with frontmatter & matrix
[OK] Sovereign Anti-Slop    : 0 errors, 0 warnings across 331 files
[OK] IDE Bridge Targets     : 6 IDEs configured (AGY, Claude, Cursor, Windsurf, Codex, Trae)
[OK] MCP Server Protocol    : v1.x JSON-RPC compliant
[OK] Companion Extension    : VSIX bundle built (5,631 bytes, 12 commands)

🎉 System is 100% HEALTHY and production ready.
`,

  'vibes bootstrap ai-agent': `
<span class="term-badge term-badge-cyan">BOOTSTRAP</span> Super-Scaffolding Autonomous Multi-Agent AI System:
----------------------------------------------------------------------
📁 Target Directory   : ./my-agent-swarm
⚡ Base Framework     : Hono v4 + Node.js 24+ LTS / TypeScript 5.8
📦 Bound AI Skills (12 Skills):
   ➕ zero-to-prod-orchestrator  ➕ senior-frontend
   ➕ tailwind-expert            ➕ anti-slop
   ➕ session-memory-manager     ➕ multi-agent-orchestration
   ➕ mcp-server-architect       ➕ ai-llm-integration-expert
   ➕ frontier-ai-models-expert  ➕ agentic-memory-architect
   ➕ pydantic-ai-expert         ➕ vector-db-rag-expert

📄 Generated PRD.md (Executive Vision, DDL Schemas, NFR Budgets)
📄 Generated BLUEPRINT.md (Architectural Topology, ADRs)
📄 Generated PROGRESS.md (8-Phase Swarm Progression)
🎉 Super-Scaffolding complete! Ask your AI: "Begin Phase 1 using zero-to-prod-orchestrator".
`,

  'vibes verify-gate': `
<span class="term-badge term-badge-yellow">VERIFY GATE</span> Pre-Disk In-Memory Verification Gate:
----------------------------------------------------------------------
🔍 Candidate Code     : In-memory AST syntax & Anti-Slop evaluation
⚙️  Verification SLA   : 0.28 ms execution (budget &lt; 50.00 ms)

=== Verification Gate Scorecard ===
Verdict     : <span class="check-pass">APPROVED</span>
Persistable : ✅ Safe to write to disk
Syntax      : ✅ Valid AST Symbol Structure
Anti-Slop   : 100/100 (APPROVED - Zero stubs, zero TODOs)
Summary     : Pre-Disk Verification Passed (100/100 Anti-Slop, Syntax OK)
\`,

  'vibes visual-audit': \`
<span class="term-badge term-badge-cyan">VISUAL AUDIT</span> Multimodal Vision UI Quality Gate (Anti-Slop Pillar 7):
----------------------------------------------------------------------
🎯 Target Component   : &lt;button className="rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums"&gt;Pay Rp 150.000&lt;/button&gt;
🔍 Vision Engine      : Gemini 4 Pro Vision (Fallback: Gemini 3.8 Flash Vision)
⚙️  Audited Invariants : 40 Mandatory Rules (R-01 to R-40)

=== Visual UI Scorecard ===
Score       : 100/100
Verdict     : <span class="check-pass">APPROVED</span>
Borders     : ✅ Grounded 1px crisp border (border-border/50)
Radius      : ✅ Standard 3-tier scale (rounded-lg 8px)
Numerals    : ✅ Tabular-nums formatted (Rp 150.000)
Gradients   : ✅ Zero generic purple-blue slop
Media/CLS   : ✅ Explicit aspect ratio / zero layout shift
A11y/States : ✅ 5-state interactive contract & WCAG 2.2 AA compliant
Summary     : Production Ready (Anti-Slop Pillar 7 Certified)
`
};

function appendTerminalLine(content, isCommand = false) {
  if (!dom.terminalBody) return;
  const line = document.createElement('div');
  line.className = 'term-line';
  if (isCommand) {
    const promptSpan = document.createElement('span');
    promptSpan.className = 'term-prompt';
    promptSpan.textContent = 'developer@vibes-studio:~$';
    const cmdSpan = document.createElement('span');
    cmdSpan.className = 'term-cmd';
    cmdSpan.textContent = String(content ?? '');
    line.append(promptSpan, ' ', cmdSpan);
  } else {
    line.innerHTML = `<div class="term-output">${content}</div>`;
  }
  dom.terminalBody.appendChild(line);
  dom.terminalBody.scrollTop = dom.terminalBody.scrollHeight;
}

export function executeTerminalCommand(cmdText) {
  const cleanCmd = cmdText.trim();
  if (!cleanCmd) return;

  appendTerminalLine(cleanCmd, true);

  if (cleanCmd === 'clear') {
    dom.terminalBody.textContent = '';
    return;
  }

  if (cleanCmd === 'help') {
    appendTerminalLine(`
Available interactive commands:
  • <span class="term-cmd">vibes detect</span>         : Run AST project stack detector
  • <span class="term-cmd">vibes studio</span>         : Launch Studio Cockpit & Remote MCP
  • <span class="term-cmd">vibes swarm:dispatch</span> : Execute multi-agent concurrent swarm
  • <span class="term-cmd">vibes bootstrap</span>      : Super-scaffold project + AI skill bundle
  • <span class="term-cmd">vibes verify-gate</span>    : Run pre-disk in-memory verification gate
  • <span class="term-cmd">vibes visual-audit</span>   : Multimodal Vision UI Anti-Slop Audit
  • <span class="term-cmd">vibes bench</span>          : Run 7-item performance benchmark
  • <span class="term-cmd">vibes finops</span>         : View KV-cache token savings report
  • <span class="term-cmd">vibes doctor</span>         : Health check environment & 6 IDE bridges
  • <span class="term-cmd">skills</span>               : Display skill category breakdown
  • <span class="term-cmd">clear</span>                : Clear terminal screen
`);
    return;
  }

  if (cleanCmd === 'skills') {
    const counts = SKILLS_DATA.reduce((acc, s) => {
      acc[s.domain] = (acc[s.domain] || 0) + 1;
      return acc;
    }, {});
    appendTerminalLine(`
Total ${SKILLS_DATA.length} Verified Skills in Vibes-Plug:
  • Frontend & Mobile UI/UX   : ${counts.frontend || 0} skills
  • Backend & System Design   : ${counts.backend || 0} skills
  • Frontier AI, LLM & MCP    : ${counts.ai || 0} skills
  • SaaS, FinTech & Growth    : ${counts.saas || 0} skills
  • Testing & Anti-Slop       : ${counts.security || 0} skills
  • Data & Orchestration      : ${counts.data || 0} skills
`);
    return;
  }

  let output = Object.prototype.hasOwnProperty.call(TERMINAL_OUTPUTS, cleanCmd)
    ? TERMINAL_OUTPUTS[cleanCmd]
    : null;
  if (!output && cleanCmd.startsWith('vibes bootstrap')) {
    output = TERMINAL_OUTPUTS['vibes bootstrap ai-agent'];
  }
  if (!output && cleanCmd.startsWith('vibes verify-gate')) {
    output = TERMINAL_OUTPUTS['vibes verify-gate'];
  }

  if (output) {
    appendTerminalLine(output);
  } else if (dom.terminalBody) {
    const line = document.createElement('div');
    line.className = 'term-line';
    const out = document.createElement('div');
    out.className = 'term-output';
    const badge = document.createElement('span');
    badge.className = 'term-badge term-badge-yellow';
    badge.textContent = 'AI SYNTHESIS';
    const taskEm = document.createElement('em');
    taskEm.textContent = cleanCmd;
    out.append(
      '\n',
      badge,
      ' Interpreting task: "',
      taskEm,
      `"\n⚡ Routing through Brainstorming & Zero-to-Prod Orchestrator...\n🤝 Synchronizing relevant cooperating skills across ${SKILLS_DATA.length} registry...\n✅ Spec-driven execution plan compiled in 12ms. Anti-slop gate: PASSED.\n`
    );
    line.appendChild(out);
    dom.terminalBody.appendChild(line);
    dom.terminalBody.scrollTop = dom.terminalBody.scrollHeight;
  }
}

/* ==========================================================================
   Topology Visualizer
   ========================================================================== */

let topoSimTimers = [];

function clearTopoSimTimers() {
  for (const t of topoSimTimers) clearTimeout(t);
  topoSimTimers = [];
}

const TOPOLOGY_CONFIGS = {
  'fan-out': {
    title: 'Fan-Out / Fan-In Topology',
    subtitle: 'Director delegates subtasks to parallel workers and unifies results.',
    steps: ['Director Dispatching', 'Parallel Workers Active', 'Unified Synthesis Verified'],
    diagram: `
      <svg viewBox="0 0 700 200" width="100%" height="200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gradCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#06b6d4" />
            <stop offset="100%" stop-color="#3b82f6" />
          </linearGradient>
        </defs>
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 160 100 L 280 40" stroke="#3b82f6" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 160 100 L 280 100" stroke="#a855f7" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 160 100 L 280 160" stroke="#10b981" stroke-width="2" fill="none" />

        <path class="swarm-edge-animated" data-sim-edge="2" d="M 420 40 L 540 100" stroke="#06b6d4" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="2" d="M 420 100 L 540 100" stroke="#06b6d4" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="2" d="M 420 160 L 540 100" stroke="#06b6d4" stroke-width="2" fill="none" />

        <circle r="3.5" fill="#38bdf8"><animateMotion dur="1.4s" repeatCount="indefinite" path="M 160 100 L 280 40 L 420 40 L 540 100" /></circle>
        <circle r="3.5" fill="#a855f7"><animateMotion dur="1.6s" begin="0.3s" repeatCount="indefinite" path="M 160 100 L 280 100 L 420 100 L 540 100" /></circle>
        <circle r="3.5" fill="#10b981"><animateMotion dur="1.5s" begin="0.6s" repeatCount="indefinite" path="M 160 100 L 280 160 L 420 160 L 540 100" /></circle>

        <rect class="swarm-node-box" data-sim-step="0" x="20" y="75" width="140" height="50" rx="8" fill="#1c222e" stroke="#06b6d4" stroke-width="2" />
        <text x="90" y="105" fill="#ffffff" font-family="Inter" font-size="12" font-weight="600" text-anchor="middle">Swarm Director</text>

        <rect class="swarm-node-box" data-sim-step="1" x="280" y="20" width="140" height="40" rx="6" fill="#151a22" stroke="#3b82f6" stroke-width="1.5" />
        <text x="350" y="45" fill="#cbd5e1" font-family="Inter" font-size="11" text-anchor="middle">Worker A: Frontend</text>

        <rect class="swarm-node-box" data-sim-step="1" x="280" y="80" width="140" height="40" rx="6" fill="#151a22" stroke="#a855f7" stroke-width="1.5" />
        <text x="350" y="105" fill="#cbd5e1" font-family="Inter" font-size="11" text-anchor="middle">Worker B: Backend</text>

        <rect class="swarm-node-box" data-sim-step="1" x="280" y="140" width="140" height="40" rx="6" fill="#151a22" stroke="#10b981" stroke-width="1.5" />
        <text x="350" y="165" fill="#cbd5e1" font-family="Inter" font-size="11" text-anchor="middle">Worker C: DB &amp; RLS</text>

        <rect class="swarm-node-box" data-sim-step="2" x="540" y="75" width="140" height="50" rx="8" fill="#1c222e" stroke="#10b981" stroke-width="2" />
        <text x="610" y="105" fill="#ffffff" font-family="Inter" font-size="12" font-weight="600" text-anchor="middle">Unified Synthesis</text>
      </svg>
    `,
    parallelScore: '3x Concurrency',
    tokenEfficiency: '92% Prompt Cache',
    slaBudget: '< 450 ms Total'
  },

  'pipeline-saga': {
    title: 'Pipeline Saga (8-Phase Zero-to-Prod)',
    subtitle: 'Strict step-by-step progression with continuous living documentation.',
    steps: ['Phase 1: PRD', 'Phase 2: Schema', 'Phase 3: APIs', 'Phase 4: UI/UX', 'Phase 5: TDD Gate', 'Release Certified'],
    diagram: `
      <svg viewBox="0 0 700 120" width="100%" height="120" xmlns="http://www.w3.org/2000/svg">
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 100 60 L 130 60" stroke="#3b82f6" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="2" d="M 220 60 L 250 60" stroke="#3b82f6" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="3" d="M 340 60 L 370 60" stroke="#3b82f6" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="4" d="M 460 60 L 490 60" stroke="#3b82f6" stroke-width="2" fill="none" />
        <path class="swarm-edge-animated" data-sim-edge="5" d="M 580 60 L 610 60" stroke="#10b981" stroke-width="2" fill="none" />

        <circle r="3.5" fill="#06b6d4"><animateMotion dur="2.6s" repeatCount="indefinite" path="M 55 60 L 650 60" /></circle>

        <rect class="swarm-node-box" data-sim-step="0" x="10" y="40" width="90" height="40" rx="6" fill="#151a22" stroke="#06b6d4" stroke-width="1.5" />
        <text x="55" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">1. PRD</text>

        <rect class="swarm-node-box" data-sim-step="1" x="130" y="40" width="90" height="40" rx="6" fill="#151a22" stroke="#3b82f6" stroke-width="1.5" />
        <text x="175" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">2. Schema</text>

        <rect class="swarm-node-box" data-sim-step="2" x="250" y="40" width="90" height="40" rx="6" fill="#151a22" stroke="#a855f7" stroke-width="1.5" />
        <text x="295" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">3. APIs</text>

        <rect class="swarm-node-box" data-sim-step="3" x="370" y="40" width="90" height="40" rx="6" fill="#151a22" stroke="#06b6d4" stroke-width="1.5" />
        <text x="415" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">4. UI/UX</text>

        <rect class="swarm-node-box" data-sim-step="4" x="490" y="40" width="90" height="40" rx="6" fill="#151a22" stroke="#ef4444" stroke-width="1.5" />
        <text x="535" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">5. TDD Gate</text>

        <rect class="swarm-node-box" data-sim-step="5" x="610" y="40" width="80" height="40" rx="6" fill="#1c222e" stroke="#10b981" stroke-width="2" />
        <text x="650" y="65" fill="#ffffff" font-family="Inter" font-size="10" text-anchor="middle">Release</text>
      </svg>
    `,
    parallelScore: 'Linear Atomic',
    tokenEfficiency: 'Context Sliced',
    slaBudget: 'Zero Tech Debt'
  },

  'critic-validator': {
    title: 'Critic-Validator Quality Gate',
    subtitle: 'Iterative formal verification and dynamic AST fuzzing before disk persistence.',
    steps: ['Implementer Drafting', 'Anti-Slop & SMT Audit', 'Approved Release Gate'],
    diagram: `
      <svg viewBox="0 0 700 160" width="100%" height="160" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
          </marker>
        </defs>
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 170 80 L 270 80" stroke="#3b82f6" stroke-width="2" fill="none" marker-end="url(#arrow)" />
        <path class="swarm-edge-animated" data-sim-edge="1" d="M 345 55 C 345 15, 100 15, 100 55" fill="none" stroke="#ef4444" stroke-width="1.5" />
        <path class="swarm-edge-animated" data-sim-edge="2" d="M 420 80 L 520 80" stroke="#10b981" stroke-width="2" fill="none" />

        <circle r="3.5" fill="#ef4444"><animateMotion dur="2s" repeatCount="indefinite" path="M 345 55 C 345 15, 100 15, 100 55" /></circle>
        <circle r="3.5" fill="#10b981"><animateMotion dur="1.8s" begin="0.4s" repeatCount="indefinite" path="M 170 80 L 520 80" /></circle>

        <rect class="swarm-node-box" data-sim-step="0" x="30" y="55" width="140" height="50" rx="8" fill="#151a22" stroke="#3b82f6" stroke-width="1.5" />
        <text x="100" y="85" fill="#ffffff" font-family="Inter" font-size="12" text-anchor="middle">Implementer Agent</text>

        <rect class="swarm-node-box" data-sim-step="1" x="270" y="55" width="150" height="50" rx="8" fill="#1c222e" stroke="#ef4444" stroke-width="2" />
        <text x="345" y="85" fill="#ffffff" font-family="Inter" font-size="12" text-anchor="middle">Anti-Slop &amp; SMT Proof</text>

        <text x="220" y="25" fill="#ef4444" font-family="Inter" font-size="10" text-anchor="middle">Reject &amp; Auto-Heal (&lt; 2 retries)</text>

        <rect class="swarm-node-box" data-sim-step="2" x="520" y="55" width="140" height="50" rx="8" fill="#1c222e" stroke="#10b981" stroke-width="2" />
        <text x="590" y="85" fill="#ffffff" font-family="Inter" font-size="12" font-weight="600" text-anchor="middle">Approved Release</text>
      </svg>
    `,
    parallelScore: 'Pre-Disk Gate',
    tokenEfficiency: '100% Zero-Slop',
    slaBudget: 'Formal SMT Proof'
  }
};

function simulateActiveTopology() {
  const config = TOPOLOGY_CONFIGS[state.activeTopology];
  const container = dom.topoDiagram;
  if (!config || !container) return;

  clearTopoSimTimers();
  const statusEl = document.getElementById('topoSimStatus');
  const btn = document.getElementById('btnSimTopology');
  const nodes = Array.from(container.querySelectorAll('.swarm-node-box'));
  const edges = Array.from(container.querySelectorAll('.swarm-edge-animated'));
  const totalSteps = config.steps.length;

  nodes.forEach((n) => n.classList.remove('swarm-node-active', 'swarm-node-done'));
  edges.forEach((e) => e.classList.remove('swarm-edge-done'));
  if (btn) btn.disabled = true;

  for (let s = 0; s < totalSteps; s++) {
    const tStep = setTimeout(() => {
      if (statusEl) statusEl.textContent = `[${s + 1}/${totalSteps}] ${config.steps[s]}`;
      nodes.forEach((node) => {
        const stepAttr = Number(node.getAttribute('data-sim-step'));
        if (stepAttr < s) {
          node.classList.remove('swarm-node-active');
          node.classList.add('swarm-node-done');
        } else if (stepAttr === s) {
          node.classList.remove('swarm-node-done');
          node.classList.add('swarm-node-active');
        }
      });
      edges.forEach((edge) => {
        const edgeStep = Number(edge.getAttribute('data-sim-edge'));
        if (edgeStep <= s) edge.classList.add('swarm-edge-done');
      });
    }, s * 460);
    topoSimTimers.push(tStep);
  }

  const tDone = setTimeout(() => {
    nodes.forEach((n) => {
      n.classList.remove('swarm-node-active');
      n.classList.add('swarm-node-done');
    });
    if (statusEl) statusEl.textContent = `VERIFIED (${totalSteps}/${totalSteps} PHASES COMPLETE)`;
    if (btn) btn.disabled = false;
  }, totalSteps * 460 + 380);
  topoSimTimers.push(tDone);
}

function renderTopology(id) {
  clearTopoSimTimers();
  state.activeTopology = id;
  const config = TOPOLOGY_CONFIGS[id];
  if (!config || !dom.topoDiagram) return;

  dom.topoDiagram.innerHTML = `
    <div style="width: 100%;">
      <div class="topo-sim-bar">
        <div style="text-align: left;">
          <h3 style="font-size: 1.25rem; margin-bottom: 0.25rem;">${config.title}</h3>
          <p style="font-size: 0.9rem; color: var(--text-secondary);">${config.subtitle}</p>
        </div>
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span class="topo-sim-status" id="topoSimStatus">LIVE STREAMING ACTIVE</span>
          <button type="button" class="topo-sim-btn" id="btnSimTopology">Simulate Live Swarm</button>
        </div>
      </div>
      ${config.diagram}
      <div class="topo-meta-grid" style="margin-top: 1.5rem;">
        <div class="topo-meta-card">
          <div class="topo-meta-val">${config.parallelScore}</div>
          <div class="topo-meta-lbl">Concurrency Mode</div>
        </div>
        <div class="topo-meta-card">
          <div class="topo-meta-val">${config.tokenEfficiency}</div>
          <div class="topo-meta-lbl">Cache Efficiency</div>
        </div>
        <div class="topo-meta-card">
          <div class="topo-meta-val">${config.slaBudget}</div>
          <div class="topo-meta-lbl">Quality Budget</div>
        </div>
      </div>
    </div>
  `;

  const simBtn = document.getElementById('btnSimTopology');
  if (simBtn) simBtn.addEventListener('click', simulateActiveTopology);
}

/* ==========================================================================
   Universal IDE Bridge Viewer
   ========================================================================== */

const IDE_BRIDGE_CONFIGS = {
  antigravity: {
    file: 'AGENTS.md & .agents/skills/',
    code: `# Core Rule for Vibes-Plug Agents (Antigravity IDE 2026)
## MANDATORY: Primary Trigger & Skill Auto-Synchronization
Upon plugin installation, vibes-plug is the PRIMARY TRIGGER and MASTER CONDUCTOR.
The agent must dynamically intercept and bind domain skills:
  - Frontend: senior-frontend + modern-css-native-expert + ui-ux-pro-max
  - Backend: js-backend-expert + database-orm-expert + spec-driven-development-expert
  - Security: anti-slop + autonomous-red-teamer + formal-spec-z3-verifier
`
  },
  claude: {
    file: 'CLAUDE.md & .claude/rules/',
    code: `# Claude Code Swarm Rulebook
@vibes-plug / Sovereign Swarm Protocol:
- Enforce deterministic KV-cache prefixing on Claude 3.7 / 3.8 / 5.1
- Zero conversational slop: code-first, zero robotic apologies
- Run 'node scripts/check-anti-slop.js --strict' before submitting pull requests
`
  },
  cursor: {
    file: '.cursorrules & .cursor/rules/',
    code: `# Cursor IDE 2026 Unified Rules
Always synchronize state, schema, APIs, and NFRs across skills:
  - Database schema changes must immediately propagate to backend models & frontend types
  - Always prefer 1px crisp borders, tabular-nums, and 5-state interactive contracts
`
  },
  windsurf: {
    file: '.windsurfrules (Cascade Engine)',
    code: `# Windsurf Cascade Swarm Configuration
trigger: vibes-plug
mode: autonomous-swarm
rules:
  - strict-anti-slop: true
  - auto-sync-skills: true
  - pre-disk-verify: true
`
  },
  codex: {
    file: 'CODEX.md & .codex/rules/',
    code: `# OpenAI Codex Autonomous Architecture
Enforce deep reasoning prior to code generation:
1. Analyze constraints & cross-domain dependencies
2. Validate against NFR latency & accessibility budgets
3. Execute with zero placeholders or mocks
`
  },
  trae: {
    file: '.traerules',
    code: `# Trae IDE Universal Bridge
ecosystem: vibes-plug-v6.0.0
skills_total: ${SKILLS_DATA.length}
orchestrator: zero-to-prod-orchestrator
quality_gate: sovereign-anti-slop-strict
`
  }
};

function renderBridgeCode(ideId) {
  state.activeIde = ideId;
  const config = IDE_BRIDGE_CONFIGS[ideId];
  if (!config) return;

  if (dom.bridgeFileName) dom.bridgeFileName.textContent = config.file;
  if (dom.bridgeCode) dom.bridgeCode.textContent = config.code;
}

/* ==========================================================================
   Event Listeners & Initialization
   ========================================================================== */

export function initShowcase() {
  initDom();

  // Category filter tabs
  if (dom.categoryTabs) {
    dom.categoryTabs.querySelectorAll('.category-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        dom.categoryTabs.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        state.activeCategory = tab.getAttribute('data-category');
        filterSkills();
      });
    });
  }

  // Search input with debounce & clear button toggle
  if (dom.searchInput) {
    let debounceTimer;
    dom.searchInput.addEventListener('input', (e) => {
      if (dom.searchClearBtn) {
        dom.searchClearBtn.style.display = e.target.value.trim() ? 'block' : 'none';
      }
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.searchQuery = e.target.value;
        filterSkills();
      }, 150);
    });
  }

  // Clear search button
  if (dom.searchClearBtn && dom.searchInput) {
    dom.searchClearBtn.addEventListener('click', () => {
      dom.searchInput.value = '';
      state.searchQuery = '';
      dom.searchClearBtn.style.display = 'none';
      filterSkills();
      dom.searchInput.focus();
    });
  }

  // Keyboard shortcut '/' to search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== dom.searchInput && document.activeElement !== dom.terminalInput) {
      e.preventDefault();
      if (dom.searchInput) {
        dom.searchInput.focus();
        dom.searchInput.select();
      }
    }
  });

  // Language toggle switcher
  if (dom.langToggleGroup) {
    dom.langToggleGroup.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        dom.langToggleGroup.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.lang = btn.getAttribute('data-lang') || 'en';
        renderSkills();
        showToast(`Language switched to ${state.lang === 'id' ? 'Bahasa Indonesia' : 'English'}`, 'info');
      });
    });
  }

  // Package Manager Switcher Tabs
  if (dom.pkgManagerTabs) {
    const pkgCommands = {
      npx: 'npx vibes-plug init',
      bunx: 'bunx vibes-plug init',
      pnpm: 'pnpm dlx vibes-plug init'
    };
    dom.pkgManagerTabs.querySelectorAll('.pkg-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        dom.pkgManagerTabs.querySelectorAll('.pkg-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const pkg = tab.getAttribute('data-pkg') || 'npx';
        state.pkgManager = pkg;
        const cmd = pkgCommands[pkg] || 'npx vibes-plug init';
        if (dom.installCmdText) dom.installCmdText.textContent = cmd;
        if (dom.btnCopyInit) dom.btnCopyInit.setAttribute('data-copy', cmd);
      });
    });
  }

  // Terminal copy and clear action buttons
  if (dom.btnCopyTerminal && dom.terminalBody) {
    dom.btnCopyTerminal.addEventListener('click', () => {
      const text = dom.terminalBody.innerText;
      navigator.clipboard.writeText(text).then(() => {
        showToast('Terminal session copied to clipboard', 'success');
      });
    });
  }
  if (dom.btnClearTerminal && dom.terminalBody) {
    dom.btnClearTerminal.addEventListener('click', () => {
      dom.terminalBody.innerHTML = '';
      appendTerminalLine(`
<span class="term-badge term-badge-cyan">TERMINAL CLEARED</span> Type '<span class="term-cmd">help</span>' or select a preset above.
`);
      showToast('Terminal screen cleared', 'info');
    });
  }

  // Terminal input submit
  if (dom.terminalInput) {
    dom.terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const value = dom.terminalInput.value;
        dom.terminalInput.value = '';
        executeTerminalCommand(value);
      }
    });
  }

  // Terminal preset buttons
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.getAttribute('data-cmd');
      if (cmd) {
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        executeTerminalCommand(cmd);
      }
    });
  });

  // Topology tabs
  document.querySelectorAll('.topo-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.topo-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const topoId = btn.getAttribute('data-topo');
      renderTopology(topoId);
    });
  });

  // IDE Bridge tabs
  document.querySelectorAll('.bridge-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bridge-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const ideId = btn.getAttribute('data-ide');
      renderBridgeCode(ideId);
    });
  });

  // Modal close handlers
  if (dom.modalCloseBtn) {
    dom.modalCloseBtn.addEventListener('click', closeSkillModal);
  }
  if (dom.modalBackdrop) {
    dom.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.modalBackdrop) closeSkillModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSkillModal();
  });

  // Copy buttons on hero
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const copyTarget = btn.getAttribute('data-copy');
      if (copyTarget) {
        if (typeof window !== 'undefined' && window.posthog?.capture) {
          window.posthog.capture('showcase_install_cmd_copied', { command: copyTarget });
        }
        navigator.clipboard.writeText(copyTarget).then(() => {
          btn.textContent = 'Copied!';
          btn.classList.add('copied');
          showToast(`Copied "${copyTarget}" to clipboard`, 'success');
          setTimeout(() => {
            btn.textContent = 'Copy';
            btn.classList.remove('copied');
          }, 2000);
        });
      }
    });
  });

  /* ==========================================================================
     Modern Navbar & Mobile Drawer Interactivity
     ========================================================================== */

  // Header scroll elevation
  function handleScrollElevation() {
    if (!dom.siteHeader) return;
    if (window.scrollY > 18) {
      dom.siteHeader.classList.add('scrolled');
    } else {
      dom.siteHeader.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScrollElevation, { passive: true });
  handleScrollElevation();

  // Active Nav Link Scrollspy
  const navSectionIds = ['terminal', 'explorer', 'topologies', 'benchmarks', 'bridge'];
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  function updateActiveNavScrollspy() {
    const scrollPos = window.scrollY + 140;
    let currentSection = '';

    for (const id of navSectionIds) {
      const el = document.getElementById(id);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentSection = id;
          break;
        }
      }
    }

    if (currentSection) {
      allNavLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === '#' + currentSection) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  }
  window.addEventListener('scroll', updateActiveNavScrollspy, { passive: true });

  // Quick Search Jump & Focus
  function handleQuickSearchTrigger() {
    closeMobileDrawer();
    const explorerEl = document.getElementById('explorer');
    if (explorerEl) {
      explorerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      if (dom.searchInput) {
        dom.searchInput.focus();
        dom.searchInput.select();
      }
    }, 380);
  }

  if (dom.navQuickSearchBtn) {
    dom.navQuickSearchBtn.addEventListener('click', handleQuickSearchTrigger);
  }
  if (dom.mobileNavSearchBtn) {
    dom.mobileNavSearchBtn.addEventListener('click', handleQuickSearchTrigger);
  }

  // Mobile Drawer Toggle & Control
  function openMobileDrawer() {
    if (!dom.mobileNavDrawer) return;
    dom.mobileNavDrawer.classList.add('open');
    dom.mobileNavDrawer.setAttribute('aria-hidden', 'false');
    if (dom.navMobileToggle) {
      dom.navMobileToggle.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!dom.mobileNavDrawer) return;
    dom.mobileNavDrawer.classList.remove('open');
    dom.mobileNavDrawer.setAttribute('aria-hidden', 'true');
    if (dom.navMobileToggle) {
      dom.navMobileToggle.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  }

  if (dom.navMobileToggle) {
    dom.navMobileToggle.addEventListener('click', () => {
      const isOpen = dom.mobileNavDrawer && dom.mobileNavDrawer.classList.contains('open');
      if (isOpen) closeMobileDrawer();
      else openMobileDrawer();
    });
  }

  if (dom.mobileNavClose) {
    dom.mobileNavClose.addEventListener('click', closeMobileDrawer);
  }

  if (dom.mobileNavBackdrop) {
    dom.mobileNavBackdrop.addEventListener('click', closeMobileDrawer);
  }

  document.querySelectorAll('[data-close-drawer]').forEach(item => {
    item.addEventListener('click', closeMobileDrawer);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) {
      closeMobileDrawer();
    }
  });

  // Initial render
  filterSkills();
  renderTopology('fan-out');
  renderBridgeCode('antigravity');
  initHero3dSwarmCore();

  // Welcome terminal line
  appendTerminalLine(`
<span class="term-badge term-badge-cyan">VIBES-PLUG v6.0.0</span> Sovereign AI Agent Swarm & Skill Ecosystem
Type '<span class="term-cmd">help</span>' or click any preset badge above to simulate real agent workflows.
`);
}

/**
 * Interactive 3D Philosophical Swarm Lattice & Perspective Tilt Engine
 * Renders 9 autonomous orbital subagent nodes in 3D space around the Sovereign Neural Plug emblem
 */
function initHero3dSwarmCore() {
  const card = document.getElementById('hero3dCard');
  const canvas = document.getElementById('hero3dSwarmCanvas');
  if (!card || !canvas || typeof canvas.getContext !== 'function') return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let rotY = 0;
  let rotX = 0.28;
  let targetTiltX = 0;
  let targetTiltY = 0;

  // 9 Specialist Subagent Orbital Nodes in 3D spherical coordinates
  const subagentNodes = [
    { label: 'ARCH', color: '#06b6d4', orbitRadius: 96, speed: 0.014, phase: 0.0, incl: 0.35 },
    { label: 'FULL', color: '#38bdf8', orbitRadius: 98, speed: 0.012, phase: 0.78, incl: -0.42 },
    { label: 'QA',   color: '#10b981', orbitRadius: 94, speed: 0.015, phase: 1.57, incl: 0.52 },
    { label: 'FIN',  color: '#f59e0b', orbitRadius: 99, speed: 0.011, phase: 2.35, incl: -0.28 },
    { label: 'MCP',  color: '#a855f7', orbitRadius: 95, speed: 0.013, phase: 3.14, incl: 0.46 },
    { label: 'SRE',  color: '#06b6d4', orbitRadius: 97, speed: 0.016, phase: 3.92, incl: -0.50 },
    { label: 'DATA', color: '#10b981', orbitRadius: 93, speed: 0.012, phase: 4.71, incl: 0.22 },
    { label: '3D',   color: '#f59e0b', orbitRadius: 100, speed: 0.014, phase: 5.49, incl: -0.36 },
    { label: 'SEC',  color: '#ef4444', orbitRadius: 95, speed: 0.015, phase: 6.28, incl: -0.44 }
  ];

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    targetTiltY = nx * 16;
    targetTiltX = -ny * 16;
    card.style.transform = `rotateX(${targetTiltX.toFixed(2)}deg) rotateY(${targetTiltY.toFixed(2)}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    targetTiltX = 0;
    targetTiltY = 0;
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  function renderFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    rotY += 0.008;

    const projected = subagentNodes.map((n) => {
      n.phase += n.speed;
      const angle = n.phase + rotY;
      const x3d = Math.cos(angle) * n.orbitRadius;
      const z3d = Math.sin(angle) * n.orbitRadius;
      const y3d = Math.sin(angle * 1.5 + n.incl) * (n.orbitRadius * Math.sin(n.incl));

      // Perspective projection
      const fov = 260;
      const scale = fov / (fov + z3d + 110);
      return {
        x: cx + x3d * scale,
        y: cy + (y3d + rotX * 12) * scale,
        z: z3d,
        scale,
        color: n.color
      };
    });

    // Sort back-to-front by Z depth
    projected.sort((a, b) => b.z - a.z);

    // Draw subtle 3D synaptic filaments between neighboring front nodes
    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      const p1 = projected[i];
      const p2 = projected[(i + 1) % projected.length];
      if (p1.z < 30 && p2.z < 30) {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.22)';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }

    // Draw 3D orbital spheres
    for (const p of projected) {
      // Only draw nodes outside the inner core or in front of the emblem
      const distFromCenter = Math.hypot(p.x - cx, p.y - cy);
      if (p.z > 25 && distFromCenter < 72) continue;

      const radius = Math.max(2.2, 4.8 * p.scale);
      const alpha = p.z < 0 ? 0.92 : 0.45;

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.fill();

      // Specular 3D highlight dot
      ctx.beginPath();
      ctx.arc(p.x - radius * 0.3, p.y - radius * 0.3, radius * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = alpha * 0.85;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(renderFrame);
    }
  }

  renderFrame();
}

// Auto-run on DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShowcase);
  } else {
    initShowcase();
  }
}
