import fs from 'node:fs/promises';
import path from 'node:path';
import { TOOLS as MCP_TOOLS, getActiveProfile, TOOL_PROFILES } from '../../../cli/mcp-server.mjs';
import { planSwarm, executeSwarm } from '../../swarm-runner.mjs';
import { PLUGIN_ROOT, DAG_PRESETS } from '../catalog-data.mjs';
import { readJsonBody } from '../http-utils.mjs';

export async function handleSwarmRoutes({
  req,
  res,
  pathname,
  searchParams,
  host,
  port,
  sendJson, sendError,
  requireAuth
}) {
  if (req.method === 'POST' && pathname === '/api/swarm/plan') {
    try {
      const { task, reasoning } = await readJsonBody(req);
      if (!task) {
        sendError(400, 'Task description is required');
        return true;
      }
      const plan = planSwarm(task, { reasoning: reasoning === 'auto' ? null : reasoning });
      sendJson({ success: true, plan });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/swarm/execute') {
    if (!requireAuth()) return true;
    try {
      const { task, reasoning } = await readJsonBody(req);
      if (!task) {
        sendError(400, 'Task description is required');
        return true;
      }
      const result = await executeSwarm(task, { reasoning: reasoning === 'auto' ? null : reasoning });
      sendJson({ success: true, ...result });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/dag/simulate') {
    try {
      const { presetId, task } = await readJsonBody(req);
      const preset = DAG_PRESETS[presetId] || DAG_PRESETS['zero-to-prod'];
      const traceLogs = [];
      traceLogs.push(`🚀 Initiating Topological DAG Execution for "${preset.name}"...`);
      traceLogs.push(`📋 Target Goal: "${task || preset.description}"`);
      traceLogs.push(`📊 DAG Graph: ${preset.nodes.length} Specialized Nodes, ${preset.edges.length} Directed Dependencies`);

      let step = 1;
      for (const node of preset.nodes) {
        traceLogs.push(`  • Step ${step}/${preset.nodes.length}: Node [${node.label}] -> Skill @${node.skill} (Budget: ${node.budget}) [PASSED]`);
        step++;
      }
      traceLogs.push(`✅ DAG Pipeline execution completed successfully with 0 invariant violations.`);

      sendJson({
        success: true,
        preset,
        traceLogs,
        stepsCompleted: preset.nodes.length
      });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/swarm/stream') {
    const { swarmBus } = await import('../../swarm-bus.mjs');
    swarmBus.attachSseStream(res);
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/swarm/events') {
    try {
      const type = searchParams.get('type') || undefined;
      const swarmId = searchParams.get('swarmId') || undefined;
      const limit = parseInt(searchParams.get('limit') || '50', 10);
      const { swarmBus } = await import('../../swarm-bus.mjs');
      const events = swarmBus.getEvents({ type, swarmId, limit });
      const activeSwarms = swarmBus.getActiveSwarms();
      sendJson({ success: true, count: events.length, activeSwarms, events });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/swarm/broadcast') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const message = parsed.message || 'Inter-agent broadcast signal';
      const { emitSwarmEvent } = await import('../../swarm-bus.mjs');
      const event = emitSwarmEvent('agent:broadcast', { message, source: parsed.source || 'STUDIO' });
      sendJson({ success: true, event });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/finops') {
    try {
      const { loadFinOpsData } = await import('../../finops-tracker.mjs');
      const data = await loadFinOpsData();
      sendJson({ success: true, data });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/finops/record') {
    if (!requireAuth()) return true;
    try {
      const entry = await readJsonBody(req);
      const { recordFinOpsUsage } = await import('../../finops-tracker.mjs');
      const updated = await recordFinOpsUsage(entry);
      sendJson({ success: true, data: updated });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/finops/reset') {
    if (!requireAuth()) return true;
    try {
      const { resetFinOpsData } = await import('../../finops-tracker.mjs');
      const fresh = await resetFinOpsData();
      sendJson({ success: true, data: fresh });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/finops/export') {
    try {
      const { exportFinOpsReport } = await import('../../finops-tracker.mjs');
      const format = searchParams.get('format') || 'markdown';
      const report = await exportFinOpsReport(format);
      const contentType = format === 'csv' ? 'text/csv' : format === 'json' ? 'application/json' : 'text/markdown';
      res.writeHead(200, {
        'Content-Type': `${contentType}; charset=utf-8`,
        'Content-Disposition': `attachment; filename="finops-report.${format === 'json' ? 'json' : format === 'csv' ? 'csv' : 'md'}"`
      });
      res.end(report);
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/swarm/dispatch') {
    if (!requireAuth()) return true;
    try {
      const { task, concurrency, reasoning } = await readJsonBody(req);
      if (!task) {
        sendError(400, 'Task description is required');
        return true;
      }
      const { dispatchSwarm } = await import('../../swarm-dispatcher.mjs');
      const outcome = await dispatchSwarm(task, { concurrency, reasoning });
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/telemetry/live') {
    try {
      const { swarmBus } = await import('../../swarm-bus.mjs');
      const { loadFinOpsData } = await import('../../finops-tracker.mjs');
      const activeProfile = getActiveProfile();
      const profileSpec = TOOL_PROFILES[activeProfile] || TOOL_PROFILES.full;
      const finops = await loadFinOpsData();
      let graphMeta = { version: '2.0.0', totalFiles: 0, totalSymbols: 0 };
      try {
        const rawGraph = await fs.readFile(path.join(PLUGIN_ROOT, '.agents', 'graph', 'symbol_graph.json'), 'utf8');
        const parsedGraph = JSON.parse(rawGraph);
        graphMeta = {
          version: parsedGraph.version || '2.0.0',
          generatedAt: parsedGraph.generatedAt,
          totalFiles: parsedGraph.totalFiles || 0,
          totalSymbols: parsedGraph.totalSymbols || 0
        };
      } catch {
        // Graph not yet built
      }
      sendJson({
        success: true,
        timestamp: new Date().toISOString(),
        mcpProfile: {
          activeProfile,
          description: profileSpec.description,
          activeToolCount: profileSpec.tools ? profileSpec.tools.length : MCP_TOOLS.length,
          totalToolCount: MCP_TOOLS.length
        },
        symbolGraph: graphMeta,
        swarmBus: {
          activeSwarmsCount: swarmBus.getActiveSwarms().length,
          bufferedEventsCount: swarmBus.getEvents({ limit: 150 }).length
        },
        finops: {
          totalRequests: finops.totalRequests || 0,
          estimatedSavingsUsd: finops.estimatedSavingsUsd || 0
        },
        liveWatcher: {
          active: true,
          watchedDir: 'skills/'
        }
      });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/blackboard') {
    try {
      const { swarmBus } = await import('../../swarm-bus.mjs');
      const entries = swarmBus.listBlackboard();
      sendJson({ success: true, count: entries.length, entries });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/blackboard') {
    if (!requireAuth()) return true;
    try {
      const body = await readJsonBody(req);
      const { key, value, author } = body || {};
      if (!key) throw new Error("Field 'key' is required.");
      const { swarmBus } = await import('../../swarm-bus.mjs');
      const entry = swarmBus.setBlackboard(key, value, { author });
      sendJson({ success: true, entry });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && (pathname === '/.well-known/agent.json' || pathname === '/api/a2a/card')) {
    try {
      const { generateA2ACard } = await import('../../agent-card-generator.mjs');
      const hostUrl = `http://${req.headers.host || `${host}:${port}`}`;
      const outcome = await generateA2ACard({ url: hostUrl, save: false });
      sendJson(outcome.card);
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/worktrees') {
    try {
      const { worktreeSwarm } = await import('../../worktree-swarm.mjs');
      const worktrees = await worktreeSwarm.listWorktrees();
      sendJson({ success: true, count: worktrees.length, worktrees });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/worktrees') {
    try {
      const body = await readJsonBody(req);
      const { action = 'list', workerId, baseRef, options: wtOpts } = body || {};
      if (action !== 'list' && !requireAuth()) return true;
      const { worktreeSwarm } = await import('../../worktree-swarm.mjs');

      if (action === 'create') {
        if (!workerId) throw new Error("Field 'workerId' is required.");
        const created = await worktreeSwarm.createWorktree(workerId, baseRef);
        sendJson(created);
      } else if (action === 'merge') {
        if (!workerId) throw new Error("Field 'workerId' is required.");
        const merged = await worktreeSwarm.mergeWorktree(workerId, wtOpts);
        sendJson(merged);
      } else if (action === 'remove') {
        if (!workerId) throw new Error("Field 'workerId' is required.");
        const removed = await worktreeSwarm.removeWorktree(workerId);
        sendJson(removed);
      } else if (action === 'cleanup') {
        const cleaned = await worktreeSwarm.cleanupAll();
        sendJson({ success: true, ...cleaned });
      } else {
        const worktrees = await worktreeSwarm.listWorktrees();
        sendJson({ success: true, count: worktrees.length, worktrees });
      }
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/swarm/steer') {
    if (!requireAuth()) return true;
    try {
      const body = await readJsonBody(req);
      const { directive, constraint, author = 'HUMAN_STEER' } = body || {};
      const message = directive || constraint;
      if (!message) throw new Error("Field 'directive' or 'constraint' is required.");
      const { swarmBus } = await import('../../swarm-bus.mjs');
      const entry = swarmBus.setBlackboard('swarm:steering:constraint', { message, timestamp: new Date().toISOString() }, author);
      const event = swarmBus.publish('agent:steer', { directive: message, author });
      sendJson({ success: true, entry, event });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  return false;
}
