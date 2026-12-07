#!/usr/bin/env node

/**
 * Vibes-Plug Headless Concurrent Swarm Dispatcher (2026 Edition)
 * 
 * Coordinates asynchronous, non-blocking multi-agent execution across the skill registry
 * and 9 native specialist subagents. Dispatches parallel workers with concurrency throttling,
 * workspace-grounded AST symbol discovery, Blackboard contract binding, in-memory sandbox
 * verification, Critic-in-the-Loop auditing, and unified result synthesis.
 * 
 * Usage:
 *   node scripts/swarm-dispatcher.mjs "<task>" [--concurrency 3] [--reasoning deep] [--json]
 *   vibes swarm:dispatch "<task>" [--concurrency 3]
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { planSwarm, resolveReasoningProfile } from './swarm-runner.mjs';
import { criticValidate, formatSamplingRequest } from './critic-validator.mjs';
import { executeInSandbox } from './wasm-sandbox.mjs';
import { emitSwarmEvent, swarmBus } from './swarm-bus.mjs';
import { getSkillCompactSlice } from './skill-dispatcher.mjs';
import { hybridSearch } from './graphrag-indexer.mjs';
import { recordFinOpsUsage } from './finops-tracker.mjs';
import { ECOSYSTEM_META } from './lib/metadata.mjs';
import { executeWorkerWithBackend } from './lib/execution-backends.mjs';
import { WorktreeSwarmManager } from './worktree-swarm.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

export function resolveNativeSubagent(skillName = '', domainName = '') {
  const key = `${skillName} ${domainName}`.toLowerCase();
  if (/rea\b|reverse|binary|ghidra|firmware|decompile|sbom|z3/.test(key)) return 'reverse-security-auditor';
  if (/doku|payment|billing|fintech|ledger|m2m/.test(key)) return 'fintech-payment-sentinel';
  if (/mcp|a2a|llm|ai|prompt|cascade|kv-cache|thinking|gemini/.test(key)) return 'ai-mcp-engineer';
  if (/k8s|kubernetes|docker|ci-cd|devops|vault|cloud/.test(key)) return 'cloud-devops-sre';
  if (/database|postgres|orm|rag|vector|olap|sync|rebac/.test(key)) return 'data-rag-architect';
  if (/mobile|expo|flutter|tauri|electron|3d|shader|webxr|spatial/.test(key)) return 'mobile-spatial-craftsman';
  if (/security|red-team|tdd|e2e|slop|invariant|debt/.test(key)) return 'quality-guardian';
  if (/prd|brainstorm|ddd|architect/.test(key)) return 'swarm-architect';
  return 'fullstack-craftsman';
}

/**
 * Assigns an optimal Gemini 4 frontier model tier per swarm worker with availability fallback.
 * @param {Object} workerSpec
 * @param {string} subagentId
 * @param {Object} profile
 * @returns {{ assignedModel: string, fallbackModel: string, modelTier: string }}
 */
export function resolveWorkerModelAssignment(workerSpec, subagentId, profile) {
  const budget = Number(workerSpec?.thinkingBudget) || profile?.budgetTokens || 8192;
  const key = `${workerSpec?.skill || ''} ${workerSpec?.name || ''} ${subagentId || ''}`.toLowerCase();

  if (profile?.id === 'speed' || budget <= 2048 || /lint|slop|ast|triage|format/.test(key)) {
    return {
      assignedModel: 'gemini-4-carbon',
      fallbackModel: 'gemini-3.8-flash',
      anthropicModel: 'claude-opus-4-6',
      anthropicFallback: 'claude-opus-4-6',
      modelTier: 'HIGH_FAST'
    };
  }
  if (
    profile?.id === 'deep' ||
    profile?.id === 'exhaustive' ||
    /fintech-payment-sentinel|reverse-security-auditor|quality-guardian/.test(subagentId)
  ) {
    return {
      assignedModel: 'gemini-4-pro',
      fallbackModel: 'gemini-3.8-flash',
      anthropicModel: 'claude-sonnet-5-5-high',
      anthropicFallback: 'claude-opus-4-6',
      modelTier: 'HIGH'
    };
  }
  if (/data-rag-architect|swarm-architect/.test(subagentId) || budget >= 12000 || /rag|olap|graph|monolith/.test(key)) {
    return {
      assignedModel: 'gemini-4-argon-medium',
      fallbackModel: 'gemini-3.8-flash',
      anthropicModel: 'claude-opus-5-5-medium',
      anthropicFallback: 'claude-opus-4-6',
      modelTier: 'MEDIUM'
    };
  }
  if (/ai-mcp-engineer|mobile-spatial-craftsman/.test(subagentId) || /mcp|agent|neon|spatial|3d|ui-ux|generative/.test(key)) {
    return {
      assignedModel: 'gemini-4-neon-medium',
      fallbackModel: 'gemini-3.8-flash',
      anthropicModel: 'claude-opus-5-5-medium',
      anthropicFallback: 'claude-opus-4-6',
      modelTier: 'MEDIUM'
    };
  }
  return {
    assignedModel: 'gemini-4-hydrogen-medium',
    fallbackModel: 'gemini-3.8-flash',
    anthropicModel: 'claude-opus-5-5-medium',
    anthropicFallback: 'claude-opus-4-6',
    modelTier: 'MEDIUM'
  };
}

/**
 * Throttled concurrent execution helper
 * @param {Array<() => Promise<any>>} tasks
 * @param {number} concurrency
 * @returns {Promise<Array<any>>}
 */
async function runWithConcurrency(tasks, concurrency = 3) {
  const results = new Array(tasks.length);
  let currentIndex = 0;

  async function worker() {
    while (currentIndex < tasks.length) {
      const idx = currentIndex++;
      try {
        results[idx] = await tasks[idx]();
      } catch (err) {
        results[idx] = { error: err.message, status: 'FAILED' };
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

/**
 * Reads skill metadata and core instructions from SKILL.md
 * @param {string} skillName 
 * @returns {Promise<{ name: string, description: string, version: string, instructionsSnippet: string }>}
 */
async function loadWorkerSkillContext(skillName) {
  const skillFile = path.join(SKILLS_DIR, skillName, 'SKILL.md');
  try {
    const raw = await fs.readFile(skillFile, 'utf8');
    const descMatch = raw.match(/description:\s*["']?([^"'\r\n]+)["']?/);
    const verMatch = raw.match(/version:\s*["']?([^"'\r\n]+)["']?/);
    
    const bodyMatch = raw.replace(/---[\s\S]*?---/, '').trim();
    const instructionsSnippet = bodyMatch.slice(0, 400).replace(/[\r\n]+/g, ' ');

    return {
      name: skillName,
      description: descMatch ? descMatch[1].trim() : 'Specialized domain skill',
      version: verMatch ? verMatch[1].trim() : ECOSYSTEM_META.version,
      instructionsSnippet
    };
  } catch (loadErr) {
    void loadErr;
    return {
      name: skillName,
      description: 'Dynamic fallback skill context',
      version: ECOSYSTEM_META.version,
      instructionsSnippet: 'Execute domain task conforming to Anti-Slop Directive.'
    };
  }
}

/**
 * Discovers relevant workspace files and symbols for a worker task via Hybrid GraphRAG
 */
async function discoverWorkspaceTargets(taskDescription, workerSpec) {
  try {
    const query = `${taskDescription} ${workerSpec.skill} ${workerSpec.focus}`;
    const searchRes = await hybridSearch(query, { topK: 3 });
    if (searchRes && Array.isArray(searchRes.results)) {
      return searchRes.results.map(r => ({
        file: r.file,
        symbol: r.name,
        line: r.line,
        type: r.type,
        score: r.score
      }));
    }
  } catch {
    // Fallback if graph is unavailable
  }
  return [];
}

/**
 * Executes a single subagent worker task
 * @param {Object} workerSpec
 * @param {string} taskDescription
 * @param {Object} profile
 * @param {string} swarmId
 * @returns {Promise<Object>}
 */
async function executeWorkerTask(workerSpec, taskDescription, profile, swarmId, options = {}) {
  const startTime = Date.now();
  const workerId = `worker-${workerSpec.skill}`;
  const subagentId = workerSpec.subagent || resolveNativeSubagent(workerSpec.skill, workerSpec.name);
  const modelAssignment = resolveWorkerModelAssignment(workerSpec, subagentId, profile);

  emitSwarmEvent('worker:dispatch', {
    swarmId,
    workerId,
    subagent: subagentId,
    domain: workerSpec.name,
    skill: workerSpec.skill,
    focus: workerSpec.focus,
    assignedModel: modelAssignment.assignedModel,
    fallbackModel: modelAssignment.fallbackModel,
    anthropicModel: modelAssignment.anthropicModel
  });

  const [skillContext, compactSlice, workspaceTargets] = await Promise.all([
    loadWorkerSkillContext(workerSpec.skill),
    getSkillCompactSlice(workerSpec.skill),
    discoverWorkspaceTargets(taskDescription, workerSpec)
  ]);

  const blackboardContracts = swarmBus.listBlackboard().slice(-5).map(e => ({
    key: e.key,
    version: e.version,
    authorAgent: e.authorAgent
  }));

  const subagentResolved = subagentId || resolveNativeSubagent(workerSpec.skill, workerSpec.name);
  const targetFilesSummary = workspaceTargets.length > 0
    ? `\nWorkspace Targets: ${workspaceTargets.map(t => `${t.file}:${t.line} (${t.symbol})`).join(', ')}`
    : '';
  const workerPrompt = `[${workerSpec.name} | @${workerSpec.skill}] Task: ${taskDescription}\nFocus: ${workerSpec.focus}${targetFilesSummary}\nEnforce Anti-Slop 7 Pillars & ${profile.id} thinking budget (${profile.budgetTokens} tokens).`;

  // Optional isolated Git Worktree allocation per worker
  let worktreeInfo = { isolated: false };
  let wtManager = null;
  const wtWorkerKey = `${swarmId.slice(0, 8)}-${workerSpec.skill}`;
  if (options.isolateWorktrees) {
    wtManager = new WorktreeSwarmManager(options.cwd || process.cwd());
    if (await wtManager.isGitRepo()) {
      const wt = await wtManager.createWorktree(wtWorkerKey, options.baseRef || 'HEAD');
      worktreeInfo = { isolated: true, branch: wt.branch, worktreeDir: wt.worktreeDir, workerId: wt.workerId };
    }
  }

  let execRes;
  let criticReport;
  let sandboxVerification = null;

  try {
    execRes = await executeWorkerWithBackend({
      workerSpec,
      taskDescription,
      profile,
      modelAssignment,
      prompt: workerPrompt,
      options
    });

    const codeDraft = execRes.codeDraft;
    const language = execRes.language;

    if (worktreeInfo.isolated && options.writeArtifacts) {
      const extMap = { tsx: 'tsx', sql: 'sql', typescript: 'ts', python: 'py', go: 'go', rust: 'rs' };
      const ext = extMap[language] || 'mjs';
      const artifactDir = path.join(worktreeInfo.worktreeDir, '.agents', 'artifacts');
      await fs.mkdir(artifactDir, { recursive: true });
      await fs.writeFile(path.join(artifactDir, `${workerSpec.skill}.${ext}`), codeDraft, 'utf8');
    }

    // Audit code draft with Critic Validator
    criticReport = criticValidate(codeDraft, { strictness: 'high', language });

    // If JavaScript snippet, verify in Ephemeral Micro-Sandbox
    if (language === 'javascript') {
      sandboxVerification = executeInSandbox(`(${codeDraft.replace(/^export\s+/, '')})({}, {});`, { timeoutMs: 150 });
    }
  } finally {
    if (worktreeInfo.isolated && wtManager && options.cleanupWorktrees !== false) {
      await wtManager.removeWorktree(wtWorkerKey).catch((cleanupErr) => {
        process.stderr.write(`[Swarm Dispatcher] Worktree cleanup warning (${wtWorkerKey}): ${cleanupErr.message}\n`);
      });
    }
  }

  const subagentInvocation = {
    subagent: subagentResolved,
    role: workerSpec.name,
    skill: workerSpec.skill,
    thinkingBudget: workerSpec.thinkingBudget,
    targetModelTier: profile.tier,
    assignedModel: execRes.modelUsed || modelAssignment.assignedModel,
    fallbackModel: modelAssignment.fallbackModel,
    anthropicModel: modelAssignment.anthropicModel,
    anthropicFallback: modelAssignment.anthropicFallback,
    modelTier: modelAssignment.modelTier,
    workspaceTargets,
    sharedContracts: blackboardContracts,
    slice: {
      domain: compactSlice?.domain || 'general',
      adapter: compactSlice?.adapter || 'api',
      tokenEstimate: compactSlice?.tokenEstimate || 120,
      rules: Array.isArray(compactSlice?.rules) ? compactSlice.rules.slice(0, 4) : []
    },
    prompt: workerPrompt
  };

  const mcpSamplingRequest = formatSamplingRequest(execRes.codeDraft, {
    language: execRes.language,
    prompt: `Audit worker [${workerId}] output for task "${taskDescription}" (@${workerSpec.skill}):`
  });

  const durationMs = Date.now() - startTime;
  const executionMode = execRes.backendUsed !== 'heuristic'
    ? execRes.backendUsed
    : (profile?.execCli ? 'headless-cli' : 'sampling-manifest');
  const outcome = {
    workerId,
    executionMode,
    executionBackend: execRes.backendUsed,
    modelUsed: execRes.modelUsed || modelAssignment.assignedModel,
    fallbackTriggered: Boolean(execRes.fallbackTriggered),
    worktree: worktreeInfo,
    domain: workerSpec.name,
    skill: workerSpec.skill,
    subagent: subagentResolved,
    focus: workerSpec.focus,
    thinkingBudget: workerSpec.thinkingBudget,
    targetModelTier: profile.tier,
    assignedModel: execRes.modelUsed || modelAssignment.assignedModel,
    fallbackModel: modelAssignment.fallbackModel,
    anthropicModel: modelAssignment.anthropicModel,
    anthropicFallback: modelAssignment.anthropicFallback,
    modelTier: modelAssignment.modelTier,
    status: criticReport.verdict === 'APPROVED' ? 'COMPLETED' : 'FLAGGED',
    criticScore: criticReport.score,
    criticVerdict: criticReport.verdict,
    sandboxVerified: sandboxVerification ? sandboxVerification.success : true,
    durationMs,
    workspaceTargets,
    sharedContracts: blackboardContracts,
    contractSummary: `Bound skill instructions from @${workerSpec.skill} v${skillContext.version}. Enforced ${profile.id} thinking depth (${profile.budgetTokens.toLocaleString()} tokens).`,
    subagentInvocation,
    mcpSamplingRequest
  };

  emitSwarmEvent('worker:done', {
    swarmId,
    workerId,
    subagent: subagentResolved,
    domain: workerSpec.name,
    skill: workerSpec.skill,
    assignedModel: outcome.assignedModel,
    fallbackModel: modelAssignment.fallbackModel,
    executionBackend: execRes.backendUsed,
    status: outcome.status,
    criticScore: outcome.criticScore,
    sandboxVerified: outcome.sandboxVerified,
    durationMs
  });

  return outcome;
}

const DISPATCH_SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

async function animateDispatchProgress(workersList) {
  if ((!process.stdout.isTTY && !process.env.VIBES_FORCE_ANIMATE) || process.env.NODE_TEST_CONTEXT) return;
  const total = Math.max(1, workersList.length);
  for (let i = 0; i < workersList.length; i++) {
    const pct = Math.round(((i + 1) / total) * 100);
    const barW = 20;
    const filled = Math.round((pct / 100) * barW);
    const bar = '█'.repeat(filled) + '░'.repeat(barW - filled);
    for (let f = 0; f < 3; f++) {
      const spin = DISPATCH_SPINNER[(i * 3 + f) % DISPATCH_SPINNER.length];
      process.stdout.write(`\r\x1b[K\x1b[36m${spin}\x1b[0m Dispatching [${workersList[i].domain}] -> @${workersList[i].subagent} [\x1b[32m${bar}\x1b[0m] ${pct}%`);
      await new Promise(resolve => setTimeout(resolve, 45));
    }
  }
  process.stdout.write('\r\x1b[K');
}

/**
 * Dispatches headless swarm tasks concurrently
 * @param {string} taskDescription 
 * @param {Object} options 
 * @returns {Promise<Object>}
 */
export async function dispatchSwarm(taskDescription, options = {}) {
  const startTime = Date.now();
  const swarmId = options.swarmId || crypto.randomUUID();
  const concurrency = Number(options.concurrency) || 3;
  const requestedProfile = options.reasoning || options.reasoningProfile;
  const profile = resolveReasoningProfile(taskDescription, requestedProfile);
  const plan = planSwarm(taskDescription, { reasoning: profile.id });
  const plannedSubagents = plan.subagents.map(s => s.subagent || resolveNativeSubagent(s.skill, s.name));

  emitSwarmEvent('swarm:start', {
    swarmId,
    task: taskDescription,
    topology: plan.topology,
    reasoningProfile: profile.id,
    thinkingBudgetTokens: profile.budgetTokens,
    totalWorkers: plan.subagents.length,
    activeAgents: plannedSubagents,
    concurrency
  });

  swarmBus.setBlackboard('swarm:active_state', {
    status: 'RUNNING',
    swarmId,
    task: taskDescription,
    topology: plan.topology,
    activeAgents: plannedSubagents,
    progress: 25,
    updatedAt: new Date().toISOString()
  }, 'swarm-dispatcher');

  const traceLogs = [];
  traceLogs.push(`🚀 [Swarm Dispatcher] Dispatching task: "${taskDescription}"`);
  traceLogs.push(`📐 Topology: ${plan.topology.toUpperCase()} | Concurrency Cap: ${concurrency} parallel workers`);
  traceLogs.push(`🧠 Reasoning Depth: ${profile.name} (${profile.budgetTokens.toLocaleString()} tokens/worker, Tier: ${profile.tier})`);
  traceLogs.push(`👥 Workers: ${plan.subagents.map(s => `${s.name} [@${s.skill}]`).join(', ')}`);

  // Build task closures
  const workerTasks = plan.subagents.map(subagent => {
    return () => executeWorkerTask(subagent, taskDescription, profile, swarmId, options);
  });

  traceLogs.push(`⚡ Discarding sequential bottleneck; executing ${workerTasks.length} workers with concurrency ${concurrency}...`);

  const workerResults = await runWithConcurrency(workerTasks, concurrency);

  if (options.animate || (process.stdout.isTTY && !options.json && !process.env.NODE_TEST_CONTEXT)) {
    await animateDispatchProgress(workerResults);
  }

  const totalDurationMs = Date.now() - startTime;
  const allApproved = workerResults.every(r => r.status === 'COMPLETED' && r.sandboxVerified !== false);
  const modelCascadeSummary = workerResults.reduce((acc, r) => {
    acc[r.assignedModel] = (acc[r.assignedModel] || 0) + 1;
    return acc;
  }, {});

  if (options.recordTelemetry !== false) {
    for (const res of workerResults) {
      const sliceTokens = res.subagentInvocation?.slice?.tokenEstimate || 250;
      await recordFinOpsUsage({
        model: res.assignedModel,
        inputTokens: sliceTokens,
        outputTokens: Math.max(120, Math.round(sliceTokens * 0.6)),
        cachedTokens: Math.max(800, 1750 - sliceTokens),
        task: `Swarm:${res.skill}`
      }).catch(() => null);
    }
  }

  traceLogs.push(`🔄 Synthesizing worker outputs and assembling cross-domain contracts...`);
  for (const res of workerResults) {
    traceLogs.push(`  • [${res.domain}] -> @${res.skill} (${res.subagent}, Model: ${res.assignedModel}, Score: ${res.criticScore}/100, Targets: ${res.workspaceTargets.length}, Latency: ${res.durationMs}ms)`);
  }

  traceLogs.push(`✅ Swarm Dispatch Completed in ${totalDurationMs}ms. Overall Status: ${allApproved ? 'SUCCESS' : 'WARNING'}`);

  emitSwarmEvent('swarm:complete', {
    swarmId,
    task: taskDescription,
    success: allApproved,
    totalDurationMs,
    totalWorkers: plan.subagents.length
  });

  swarmBus.setBlackboard('swarm:active_state', {
    status: 'IDLE',
    lastSwarmId: swarmId,
    lastTask: taskDescription,
    topology: plan.topology,
    activeAgents: [],
    progress: 100,
    completedAt: new Date().toISOString()
  }, 'swarm-dispatcher');

  return {
    swarmId,
    success: allApproved,
    executionTier: options.executionTier || 'hybrid-ready',
    executionBackend: workerResults[0]?.executionBackend || 'heuristic',
    worktreeIsolation: Boolean(options.isolateWorktrees),
    taskDescription,
    topology: plan.topology,
    reasoningProfile: profile.id,
    thinkingBudgetTokens: profile.budgetTokens,
    totalWorkers: plan.subagents.length,
    concurrency,
    totalDurationMs,
    traceLogs,
    workers: workerResults,
    subagentManifest: workerResults.map(w => w.subagentInvocation),
    mcpSamplingManifest: workerResults.map(w => w.mcpSamplingRequest),
    modelCascadeSummary: {
      distribution: modelCascadeSummary,
      fallbackModel: 'gemini-3.8-flash'
    },
    synthesis: {
      harmonized: allApproved,
      contractsEnforced: workerResults.length,
      zeroSlopVerified: allApproved
    }
  };
}

async function main() {
  const args = process.argv.slice(2);
  let concurrency = 3;
  let reasoning = null;
  let jsonOutput = false;
  let animateFlag = false;
  const filteredWords = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--concurrency' && args[i + 1]) {
      concurrency = parseInt(args[i + 1], 10) || 3;
      i++;
    } else if (arg.startsWith('--concurrency=')) {
      concurrency = parseInt(arg.split('=')[1], 10) || 3;
    } else if (arg === '--reasoning' && args[i + 1]) {
      reasoning = args[i + 1];
      i++;
    } else if (arg.startsWith('--reasoning=')) {
      reasoning = arg.split('=')[1];
    } else if (arg === '--json') {
      jsonOutput = true;
    } else if (arg === '--animate') {
      animateFlag = true;
    } else {
      filteredWords.push(arg);
    }
  }

  const task = filteredWords.join(' ') || 'Build a multi-tenant SaaS with DOKU payment integration and Postgres RLS';

  const result = await dispatchSwarm(task, { concurrency, reasoning, json: jsonOutput, animate: animateFlag });

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`
╔══════════════════════════════════════════════════════════╗
║   Vibes-Plug Headless Concurrent Swarm Dispatcher        ║
╚══════════════════════════════════════════════════════════╝
`);
  result.traceLogs.forEach(line => console.log(line));
  console.log('');
  console.log(`📊 Summary: ${result.totalWorkers} workers dispatched concurrently (${result.totalDurationMs}ms). Verdict: ${result.success ? 'APPROVED ✅' : 'FLAGGED ⚠️'}`);
}

if (process.argv[1] && process.argv[1].endsWith('swarm-dispatcher.mjs')) {
  main().catch(err => {
    console.error(`\n❌ Swarm Dispatcher Error: ${err.message}`);
    process.exit(1);
  });
}
