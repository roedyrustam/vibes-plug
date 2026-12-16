/**
 * scripts/mcp/handlers/workflow-tools.mjs
 * Swarm dispatch, GraphRAG, PR bot, self-heal, worktrees, registry, bridge, and consensus MCP handlers.
 */

import fs from 'node:fs/promises';
import path from 'node:path';

export const WORKFLOW_TOOL_HANDLERS = {
  async vibes_swarm_dispatch(args) {
    const task = args?.task || args?.taskDescription;
    if (!task) throw new Error("Argument 'task' is required.");
    const { dispatchSwarm } = await import('../../swarm-dispatcher.mjs');
    const outcome = await dispatchSwarm(task, {
      concurrency: args?.concurrency,
      reasoning: args?.reasoning || args?.reasoningProfile,
      backend: args?.backend,
      isolateWorktrees: Boolean(args?.isolateWorktrees)
    });
    return JSON.stringify(outcome, null, 2);
  },

  async vibes_finops_report(args) {
    const action = args?.action || 'status';
    const { loadFinOpsData, resetFinOpsData, recordFinOpsUsage } = await import('../../finops-tracker.mjs');
    if (action === 'reset') {
      return JSON.stringify({ success: true, message: 'FinOps telemetry reset to zero', data: await resetFinOpsData() }, null, 2);
    }
    if (action === 'record') {
      return JSON.stringify({ success: true, data: await recordFinOpsUsage(args) }, null, 2);
    }
    return JSON.stringify({ success: true, data: await loadFinOpsData() }, null, 2);
  },

  async vibes_graph_query(args) {
    const symbolName = args?.symbolName || args?.query || args?.symbol;
    if (!symbolName) throw new Error("Argument 'symbolName' is required.");
    const { querySymbolGraph } = await import('../../graphrag-indexer.mjs');
    return JSON.stringify(await querySymbolGraph(symbolName), null, 2);
  },

  async vibes_pr_review(args) {
    const { reviewPullRequest } = await import('../../github-pr-bot.mjs');
    return JSON.stringify(await reviewPullRequest(args?.target || 'HEAD~1', { outputFile: args?.outputFile }), null, 2);
  },

  async vibes_self_heal(args) {
    const command = args?.command || args?.commandOrLog || 'npm test';
    const dryRun = args?.apply === true ? false : (args?.dryRun !== false);
    const { diagnoseAndHeal } = await import('../../self-healer.mjs');
    return JSON.stringify(await diagnoseAndHeal(command, { dryRun }), null, 2);
  },

  async vibes_ci_heal(args) {
    return WORKFLOW_TOOL_HANDLERS.vibes_self_heal(args);
  },

  async vibes_registry_search(args) {
    const query = args?.query;
    if (!query) throw new Error("Argument 'query' is required.");
    const { searchRegistry } = await import('../../registry-manager.mjs');
    const matches = await searchRegistry(query, { category: args?.category });
    return JSON.stringify({ count: matches.length, matches }, null, 2);
  },

  async vibes_registry_install(args) {
    const skillName = args?.skillName;
    if (!skillName) throw new Error("Argument 'skillName' is required.");
    const { installSkill } = await import('../../registry-manager.mjs');
    return JSON.stringify(await installSkill(skillName), null, 2);
  },

  async vibes_bridge_status(args) {
    const { checkBridgeStatus } = await import('../../cross-ide-bridge.mjs');
    return JSON.stringify(await checkBridgeStatus(args?.targetDir || process.cwd()), null, 2);
  },

  async vibes_bridge_sync(args) {
    const { syncBridge } = await import('../../cross-ide-bridge.mjs');
    return JSON.stringify(await syncBridge(args?.targetDir || process.cwd(), { target: args?.target || 'all' }), null, 2);
  },

  async vibes_learn_skill(args) {
    const { name: skillName, fromRepo, category, dest, dryRun } = args || {};
    if (!skillName) throw new Error("Argument 'name' is required.");
    const { synthesizeSkill } = await import('../../skill-synthesizer.mjs');
    return JSON.stringify(await synthesizeSkill({ name: skillName, fromRepo, category, dest, dryRun }), null, 2);
  },

  async vibes_verify_gate(args) {
    const target = args?.code || args?.filePath || args?.target;
    if (!target) throw new Error("Argument 'code' or 'filePath' is required.");
    const { verifyCandidateCode } = await import('../../wasm-sandbox.mjs');
    return JSON.stringify(await verifyCandidateCode(target, { language: args?.language }), null, 2);
  },

  async vibes_swarm_bus(args, ctx) {
    const { action = 'status', type, swarmId, limit = 20, message } = args || {};
    const { swarmBus, emitSwarmEvent } = await ctx.loadEngine('swarm-bus');
    if (action === 'broadcast') {
      const ev = emitSwarmEvent('agent:broadcast', { message: message || 'Broadcast via MCP', source: 'MCP' });
      return JSON.stringify({ success: true, event: ev }, null, 2);
    }
    if (action === 'events') {
      const events = swarmBus.getEvents({ type, swarmId, limit });
      return JSON.stringify({ success: true, count: events.length, events }, null, 2);
    }
    return JSON.stringify({ success: true, activeSwarms: swarmBus.getActiveSwarms(), recentEvents: swarmBus.getEvents({ limit: 10 }) }, null, 2);
  },

  async vibes_graph_search(args) {
    const query = args?.query || args?.target;
    if (!query) throw new Error("Argument 'query' is required.");
    const { hybridSearch } = await import('../../graphrag-indexer.mjs');
    return JSON.stringify(await hybridSearch(query, { topK: Number(args?.topK) || 5 }), null, 2);
  },

  async vibes_package_extension(args) {
    const { packageVsix } = await import('../../package-extension.mjs');
    return JSON.stringify(await packageVsix({ dryRun: args?.dryRun === true }), null, 2);
  },

  async vibes_speculative_consensus(args) {
    const { reconcileSpeculativeDrafts } = await import('../../speculative-consensus.mjs');
    const drafts = Array.isArray(args?.drafts) ? args.drafts : [];
    const spec = args?.spec || 'Optimal, production-ready implementation adhering to Anti-Slop gold standards.';
    return JSON.stringify(await reconcileSpeculativeDrafts(drafts, { spec, verify: Boolean(args?.verify) }), null, 2);
  },

  async vibes_sentinel_audit(args, ctx) {
    const filePath = path.resolve(process.cwd(), args?.filePath || 'index.js');
    const { auditSingleFile } = await ctx.loadEngine('sentinel-watcher');
    return JSON.stringify(auditSingleFile(filePath, { fix: Boolean(args?.fix) }), null, 2);
  },

  async vibes_blackboard(args, ctx) {
    const { action = 'list', key, value, author } = args || {};
    const { swarmBus } = await ctx.loadEngine('swarm-bus');
    if (action === 'set') {
      if (!key) throw new Error("Argument 'key' is required for action 'set'.");
      return JSON.stringify({ success: true, entry: swarmBus.setBlackboard(key, value, author || 'mcp-agent') }, null, 2);
    }
    if (action === 'get') {
      if (!key) throw new Error("Argument 'key' is required for action 'get'.");
      const entry = swarmBus.getBlackboard(key);
      return JSON.stringify({ success: true, found: Boolean(entry), entry }, null, 2);
    }
    const allEntries = swarmBus.listBlackboard();
    return JSON.stringify({ success: true, count: allEntries.length, entries: allEntries }, null, 2);
  },

  async vibes_evolve_skill(args) {
    const { target, fromRepo, category, dryRun = true, generateRules = true } = args || {};
    if (!target) throw new Error("Argument 'target' is required.");
    const { evolveSkill } = await import('../../skill-evolver.mjs');
    return JSON.stringify(await evolveSkill({ name: target, fromRepo, category, dryRun, generateRules }), null, 2);
  },

  async vibes_a2a_card(args) {
    const { generateA2ACard } = await import('../../agent-card-generator.mjs');
    const outcome = await generateA2ACard({ save: Boolean(args?.save), url: args?.url });
    return JSON.stringify(outcome.card, null, 2);
  },

  async vibes_drift_heal(args) {
    let sql = args?.sql || '';
    let ts = args?.ts || '';
    if (args?.sqlFile) sql = await fs.readFile(path.resolve(process.cwd(), args.sqlFile), 'utf8');
    if (args?.tsFile) ts = await fs.readFile(path.resolve(process.cwd(), args.tsFile), 'utf8');
    const { healSchemaDrift } = await import('../../drift-healer.mjs');
    return JSON.stringify(healSchemaDrift({ sql, ts }), null, 2);
  },

  async vibes_worktree_swarm(args) {
    const { action = 'list', workerId, baseRef, commitMessage } = args || {};
    const { worktreeSwarm } = await import('../../worktree-swarm.mjs');
    if (action === 'create') return JSON.stringify(await worktreeSwarm.createWorktree(workerId, baseRef), null, 2);
    if (action === 'merge') return JSON.stringify(await worktreeSwarm.mergeWorktree(workerId, { commitMessage }), null, 2);
    if (action === 'remove') return JSON.stringify(await worktreeSwarm.removeWorktree(workerId), null, 2);
    if (action === 'cleanup') return JSON.stringify(await worktreeSwarm.cleanupAll(), null, 2);
    return JSON.stringify(await worktreeSwarm.listWorktrees(), null, 2);
  },

  async vibes_semantic_search(args) {
    const { localSemanticEngine } = await import('../../semantic-search.mjs');
    return JSON.stringify(await localSemanticEngine.search(args?.query || '', { topK: args?.topK ?? 5, type: args?.type }), null, 2);
  },

  async vibes_micro_tdd(args) {
    const { compileAndVerifyMicroTdd } = await import('../../micro-tdd-compiler.mjs');
    return JSON.stringify(compileAndVerifyMicroTdd(args?.code || '', args?.spec || '', { timeoutMs: args?.timeoutMs }), null, 2);
  },

  async vibes_visual_heal(args) {
    let code = args?.code || '';
    if (!code && args?.targetFile) {
      code = await fs.readFile(path.resolve(process.cwd(), args.targetFile), 'utf8');
    }
    const { auditAndHealVisualUi } = await import('../../visual-ui-healer.mjs');
    const outcome = auditAndHealVisualUi(code, args?.targetFile || 'component.tsx');
    if (args?.apply && args?.targetFile && outcome.fixCount > 0) {
      await fs.writeFile(path.resolve(process.cwd(), args.targetFile), outcome.patchedCode, 'utf8');
    }
    return JSON.stringify(outcome, null, 2);
  }
};
