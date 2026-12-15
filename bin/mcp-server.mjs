#!/usr/bin/env node

/**
 * Vibes-Plug Native MCP Server (Model Context Protocol v1.x)
 * 
 * Exposes the P1–P5 Superintelligence engines directly to AI agents:
 * - vibes_ast_query (P3: Symbols, Surgical Code Inspection, Blast Radius)
 * - vibes_eval_sql (P2: In-Memory SQL DDL & RLS Security Evaluator)
 * - vibes_arbitrate_code (P4: Process Reward Model Multi-Draft Arbiter)
 * - vibes_verify_invariants (P5: Neuro-Symbolic Invariant Verifier & SMT Generator)
 * - vibes_compile_cache (P1: Canonical Deterministic KV-Cache Prefix Compiler)
 * - vibes_get_skill (Registry: Instant access to any registered skill)
 * - vibes_list_skills (Registry: Discover all registered skills with domains and summaries)
 * - vibes_inject_skill (Registry: Direct 1-click project skill injection)
 * - vibes_memory (Episodic Project Memory & ultra-compact checkpoints)
 * - vibes_swarm (Autonomous Multi-Agent Swarm Orchestrator)
 */

import fs from 'fs/promises';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

import { ECOSYSTEM_META } from '../scripts/lib/metadata.mjs';
import { resolveSkillAlias } from '../scripts/lib/domain-catalog.mjs';
import { loadEngine, getLoadedEngines, resetLoadedEnginesForTest } from '../scripts/mcp/lazy-engines.mjs';
import {
  TOOLS,
  TOOL_PROFILES,
  MCP_RESOURCES,
  getActiveProfile,
  setActiveProfile,
  getFilteredTools,
  recommendToolProfileForContext
} from '../scripts/mcp/tool-registry.mjs';
import {
  isLoopbackHost,
  isAllowedHostHeader,
  isAuthorizedBearer,
  createSlidingWindowRateLimiter,
  createSseServer
} from '../scripts/mcp/transport-http.mjs';

export function createToolsListChangedNotification() {
  return {
    jsonrpc: '2.0',
    method: 'notifications/tools/list_changed'
  };
}

export {
  TOOLS,
  TOOL_PROFILES,
  MCP_RESOURCES,
  getActiveProfile,
  setActiveProfile,
  getFilteredTools,
  recommendToolProfileForContext,
  isLoopbackHost,
  isAllowedHostHeader,
  isAuthorizedBearer,
  createSlidingWindowRateLimiter,
  getLoadedEngines,
  resetLoadedEnginesForTest
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

let skillsCatalogCache = null;

// JSON-RPC Transport Handler over stdio, Streamable HTTP (/mcp), or SSE
export async function handleRpcRequest(request, options = {}) {
  const { id, method, params } = request;
  const emitNotification = (notification) => {
    if (typeof options?.onNotification === 'function') {
      options.onNotification(notification);
    }
  };

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: {
          tools: { listChanged: true },
          resources: { subscribe: false }
        },
        serverInfo: {
          name: 'vibes-plug-mcp',
          version: ECOSYSTEM_META.version
        }
      }
    };
  }

  if (method === 'notifications/initialized') {
    return null; // Notification, no response
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { resources: MCP_RESOURCES }
    };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    if (!uri) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: "Missing 'uri' parameter" }
      };
    }

    let textContent = '';
    if (uri === 'vibes://schemas/swarm-plan') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'SwarmPlanOutput',
        type: 'object',
        properties: {
          topology: { type: 'string', enum: ['fan_out_fan_in', 'pipeline_saga', 'critic_validator'] },
          reasoningProfile: { type: 'string', enum: ['speed', 'balanced', 'deep', 'exhaustive'] },
          thinkingBudgetTokens: { type: 'number' },
          targetModelTier: { type: 'string' },
          totalWorkers: { type: 'number' },
          subagents: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                skill: { type: 'string' },
                focus: { type: 'string' },
                thinkingBudget: { type: 'string' }
              },
              required: ['name', 'skill', 'focus']
            }
          }
        },
        required: ['topology', 'reasoningProfile', 'subagents', 'totalWorkers']
      }, null, 2);
    } else if (uri === 'vibes://schemas/memory-checkpoint') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'MemoryCheckpointOutput',
        type: 'object',
        properties: {
          schema: { type: 'string' },
          generatedAt: { type: 'string' },
          tokensApprox: { type: 'number' },
          invariants: { type: 'array', items: { type: 'string' } },
          decisions: { type: 'array', items: { type: 'object' } }
        },
        required: ['schema', 'invariants', 'decisions']
      }, null, 2);
    } else if (uri === 'vibes://schemas/anti-slop-contract') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'AntiSlopContract',
        type: 'object',
        properties: {
          strictMode: { type: 'boolean' },
          interactiveContract: { type: 'string', const: '5-state (default, hover, focus-visible, active, disabled)' },
          prohibitedPatterns: {
            type: 'array',
            items: { type: 'string' },
            default: ['// TODO', '// ...', 'empty catch blocks', 'rounded-full on rectangular buttons', 'dangerouslySetInnerHTML']
          }
        }
      }, null, 2);
    } else if (uri === 'vibes://cache/prefix') {
      const cachePath = path.join(PLUGIN_ROOT, '.cache-prefix.json');
      try {
        textContent = await fs.readFile(cachePath, 'utf8');
      } catch {
        textContent = JSON.stringify({ error: 'Cache prefix not compiled. Run vibes_compile_cache first.' });
      }
    } else if (uri === 'vibes://memory/active') {
      const { loadMemory } = await loadEngine('memory-daemon');
      const mem = await loadMemory();
      textContent = JSON.stringify(mem, null, 2);
    } else if (uri === 'ui://vibes/cockpit') {
      const { swarmBus } = await loadEngine('swarm-bus');
      const { renderMcpAppCockpitHtml } = await loadEngine('mcp-app-ui');
      const activeSwarms = swarmBus.listActiveSwarms ? swarmBus.listActiveSwarms() : {};
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'text/html',
              text: renderMcpAppCockpitHtml({
                activeProfile: getActiveProfile(),
                toolsCount: TOOLS.length,
                activeSwarms
              })
            }
          ]
        }
      };
    } else if (uri === 'ui://vibes/audit-report') {
      const { renderMcpAppAuditHtml } = await loadEngine('mcp-app-ui');
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'text/html',
              text: renderMcpAppAuditHtml({ score: 100, violations: [] })
            }
          ]
        }
      };
    } else {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Resource '${uri}' not found` }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: textContent
          }
        ]
      }
    };
  }

  if (method === 'tools/list') {
    const activeProfile = getActiveProfile();
    const reqProfile = params?.profile || activeProfile;
    const tools = getFilteredTools(reqProfile);
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools,
        _meta: {
          activeProfile,
          returnedTools: tools.length,
          totalTools: TOOLS.length,
          availableProfiles: Object.keys(TOOL_PROFILES)
        }
      }
    };
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params || {};
    try {
      let contentText = '';

      if (name === 'vibes_ast_query') {
        const { action, filePath, symbolName } = args || {};
        if (!filePath || typeof filePath !== 'string') {
          throw new Error("Argument 'filePath' is required.");
        }
        const resolvedPath = path.resolve(process.cwd(), filePath);
        const { parseSymbols, extractSymbolCode, calculateBlastRadius } = await loadEngine('ast-query');

        if (action === 'symbols') {
          const res = await parseSymbols(resolvedPath);
          contentText = JSON.stringify(res, null, 2);
        } else if (action === 'inspect') {
          if (!symbolName) throw new Error("Argument 'symbolName' is required for action 'inspect'.");
          const res = await extractSymbolCode(resolvedPath, symbolName);
          contentText = JSON.stringify(res, null, 2);
        } else if (action === 'blast-radius') {
          const res = await calculateBlastRadius(process.cwd(), resolvedPath, { symbolName });
          contentText = JSON.stringify(res, null, 2);
        } else {
          throw new Error(`Unknown action: ${action}`);
        }
      } else if (name === 'vibes_eval_sql') {
        let sql = args?.sql || '';
        if (args?.filePath) {
          sql = await fs.readFile(path.resolve(process.cwd(), args.filePath), 'utf8');
        }
        const { evaluateSql } = await loadEngine('eval-migration');
        const res = await evaluateSql(sql);
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_arbitrate_code') {
        const candidates = args?.candidates || [];
        const { arbitrateCandidates } = await loadEngine('speculative-arbiter');
        const res = arbitrateCandidates(candidates);
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_verify_invariants') {
        const { verifyStateMachine, parseTypeScriptStates } = await loadEngine('verify-invariants');
        let spec = args?.stateMachine;
        if (args?.typeScriptCode) {
          const states = parseTypeScriptStates(args.typeScriptCode);
          if (states) {
            spec = {
              name: 'Extracted_TS_State_Machine',
              states,
              initial: states[0],
              terminal: [states[states.length - 1]],
              transitions: states.slice(0, -1).map((s, idx) => ({ from: s, to: states[idx + 1] }))
            };
          }
        }
        if (!spec) throw new Error('Either stateMachine or typeScriptCode with state union is required.');
        const res = verifyStateMachine(spec);
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_compile_cache') {
        const { compileCache } = await loadEngine('compile-cache');
        const res = await compileCache({ quiet: true });
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_memory') {
        const action = args?.action;
        const { recordDecision, queryMemory, pruneExpired, generateCompactCheckpoint, loadMemory } = await loadEngine('memory-daemon');
        if (action === 'record') {
          if (!args.text) throw new Error("Argument 'text' is required for action 'record'.");
          const item = await recordDecision(args.text, {
            category: args.category || 'Architecture',
            ttlDays: typeof args.ttlDays === 'number' ? args.ttlDays : undefined
          });
          contentText = JSON.stringify({ success: true, item }, null, 2);
        } else if (action === 'query') {
          if (!args.text) throw new Error("Argument 'text' (search keyword) is required for action 'query'.");
          const matches = await queryMemory(args.text, process.cwd(), {
            minConfidence: typeof args.minConfidence === 'number' ? args.minConfidence : undefined
          });
          contentText = JSON.stringify({ count: matches.length, matches }, null, 2);
        } else if (action === 'prune') {
          const res = await pruneExpired({
            dryRun: Boolean(args?.dryRun),
            minConfidence: typeof args?.minConfidence === 'number' ? args.minConfidence : 0.2
          });
          contentText = JSON.stringify({ success: true, ...res }, null, 2);
        } else if (action === 'checkpoint') {
          const res = await generateCompactCheckpoint();
          contentText = JSON.stringify({ success: true, checkpoint: res }, null, 2);
        } else if (action === 'list') {
          const mem = await loadMemory();
          contentText = JSON.stringify(mem, null, 2);
        } else if (action === 'promote-rule') {
          if (!args?.rule) throw new Error("Argument 'rule' object is required for action 'promote-rule'.");
          const { promoteLocalGuardRule } = await import('../scripts/lib/local-guardrails.mjs');
          const res = await promoteLocalGuardRule(args.rule, process.cwd());
          contentText = JSON.stringify(res, null, 2);
        } else {
          throw new Error(`Unknown memory action: ${action}`);
        }
      } else if (name === 'vibes_swarm') {
        const taskDescription = args?.taskDescription;
        if (!taskDescription) throw new Error("Argument 'taskDescription' is required.");
        const reasoningProfile = args?.reasoningProfile;
        const { executeSwarm } = await loadEngine('swarm-runner');
        const res = await executeSwarm(taskDescription, { reasoningProfile });
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_get_skill') {
        const rawSkillName = args?.skillName?.trim();
        if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
          throw new Error("Invalid 'skillName': must be a valid kebab-case skill identifier.");
        }
        const { canonical: skillName, aliased, original } = resolveSkillAlias(rawSkillName);
        if (args?.tier) {
          const { getSkillShapedPayload } = await loadEngine('skill-dispatcher');
          const shaped = await getSkillShapedPayload(skillName, { tier: args.tier });
          if (aliased && shaped && typeof shaped === 'object') {
            shaped.resolvedFromAlias = original;
          }
          contentText = JSON.stringify(shaped, null, 2);
        } else if (args?.mode === 'compact') {
          const { getSkillCompactSlice } = await loadEngine('skill-dispatcher');
          const slice = await getSkillCompactSlice(skillName);
          if (aliased && slice && typeof slice === 'object') {
            slice.resolvedFromAlias = original;
          }
          contentText = JSON.stringify(slice, null, 2);
        } else {
          const skillPath = path.resolve(SKILLS_DIR, skillName, 'SKILL.md');
          if (!skillPath.startsWith(SKILLS_DIR + path.sep)) {
            throw new Error('Path traversal is prohibited.');
          }
          const content = await fs.readFile(skillPath, 'utf8');
          const aliasBanner = aliased ? `<!-- Resolved legacy skill alias '${original}' -> canonical skill '${skillName}' -->\n` : '';
          if (args?.lang && args.lang !== 'full') {
            const { extractLanguageSection } = await import('../scripts/skill-rules-engine.mjs');
            contentText = aliasBanner + extractLanguageSection(content, args.lang, {
              stripBoilerplate: Boolean(args?.stripBoilerplate)
            });
          } else {
            contentText = aliasBanner + content;
          }
        }
      } else if (name === 'vibes_list_skills') {
        const domainFilter = typeof args?.domain === 'string' ? args.domain.trim().toLowerCase() : '';
        const [dirStat, entries] = await Promise.all([
          fs.stat(SKILLS_DIR),
          fs.readdir(SKILLS_DIR, { withFileTypes: true })
        ]);
        const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name).sort();

        let allItems;
        if (
          skillsCatalogCache &&
          skillsCatalogCache.mtimeMs === dirStat.mtimeMs &&
          skillsCatalogCache.count === skillDirs.length
        ) {
          allItems = skillsCatalogCache.items;
        } else {
          const { resolveSkillAdapter } = await loadEngine('skill-dispatcher');
          allItems = await Promise.all(
            skillDirs.map(async (sName) => {
              const sPath = path.join(SKILLS_DIR, sName, 'SKILL.md');
              const domain = resolveSkillAdapter(sName).domain;
              try {
                const handle = await fs.open(sPath, 'r');
                try {
                  const buf = Buffer.alloc(1024);
                  const { bytesRead } = await handle.read(buf, 0, 1024, 0);
                  const head = buf.toString('utf8', 0, bytesRead);
                  const descMatch = head.match(/description:\s*["']?([^"'\r\n]+)["']?/);
                  return {
                    name: sName,
                    domain,
                    description: descMatch ? descMatch[1].trim() : 'Specialized AI domain skill'
                  };
                } finally {
                  await handle.close();
                }
              } catch {
                return { name: sName, domain, description: 'Specialized AI domain skill' };
              }
            })
          );
          skillsCatalogCache = {
            mtimeMs: dirStat.mtimeMs,
            count: skillDirs.length,
            items: allItems
          };
        }

        const list = domainFilter
          ? allItems.filter(item => item.domain.toLowerCase().includes(domainFilter))
          : allItems;
        contentText = JSON.stringify({ total: list.length, ...(domainFilter ? { domain: domainFilter } : {}), skills: list }, null, 2);
      } else if (name === 'vibes_inject_skill') {
        const rawSkillName = args?.skillName?.trim();
        if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
          throw new Error("Argument 'skillName' must be a valid kebab-case skill identifier.");
        }
        const { canonical: sName, aliased, original } = resolveSkillAlias(rawSkillName);
        const sourceDir = path.resolve(SKILLS_DIR, sName);
        if (!sourceDir.startsWith(SKILLS_DIR + path.sep)) {
          throw new Error('Path traversal is prohibited.');
        }
        const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
        const targetDir = path.resolve(targetBaseDir, sName);
        await fs.mkdir(targetBaseDir, { recursive: true });
        await fs.cp(sourceDir, targetDir, { recursive: true });
        contentText = JSON.stringify({
          success: true,
          skill: sName,
          ...(aliased ? { resolvedFromAlias: original } : {}),
          message: `Skill '${sName}' injected successfully into ${targetDir}`
        }, null, 2);
      } else if (name === 'vibes_batch') {
        const calls = args?.calls;
        if (!Array.isArray(calls) || calls.length === 0) {
          throw new Error("Argument 'calls' must be a non-empty array of tool invocations.");
        }
        const executed = await Promise.allSettled(
          calls.map(async (c, idx) => {
            if (c.tool === 'vibes_batch') {
              throw new Error("Nested 'vibes_batch' execution is disallowed.");
            }
            const subRes = await handleRpcRequest({
              jsonrpc: '2.0',
              id: `batch-${idx}`,
              method: 'tools/call',
              params: { name: c.tool, arguments: c.arguments || {} }
            });
            if (subRes.error) {
              throw new Error(subRes.error.message);
            }
            const text = subRes.result?.content?.[0]?.text;
            try {
              return { tool: c.tool, success: true, data: JSON.parse(text) };
            } catch {
              return { tool: c.tool, success: true, data: text };
            }
          })
        );

        const results = executed.map((res, i) => {
          if (res.status === 'fulfilled') {
            return res.value;
          }
          return { tool: calls[i].tool, success: false, error: res.reason?.message || 'Execution failed' };
        });

        const successCount = results.filter(r => r.success).length;
        contentText = JSON.stringify({
          batchSize: calls.length,
          successful: successCount,
          failed: calls.length - successCount,
          results
        }, null, 2);
      } else if (name === 'vibes_critic_validate') {
        const target = args?.target;
        if (!target) throw new Error("Argument 'target' is required.");
        const language = args?.language;
        const strictness = args?.strictness;
        const { criticValidate } = await loadEngine('critic-validator');
        const report = criticValidate(target, { language, strictness });
        contentText = JSON.stringify(report, null, 2);
      } else if (name === 'vibes_visual_audit') {
        const target = args?.target;
        if (!target) throw new Error("Argument 'target' is required.");
        const viewport = args?.viewport;
        const { visualAudit } = await loadEngine('visual-critic');
        const report = visualAudit(target, { viewport });
        contentText = JSON.stringify(report, null, 2);
      } else if (name === 'vibes_eval_sandbox') {
        const code = args?.code;
        const wasmBase64 = args?.wasmBase64;
        if (!code && !wasmBase64) throw new Error("Argument 'code' or 'wasmBase64' is required.");
        if (process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL !== 'true') {
          throw new Error("Sandbox eval is disabled. Set VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL=true to enable.");
        }
        const timeoutMs = args?.timeoutMs;
        const { executeInSandbox, executeWasmModule } = await import('../scripts/wasm-sandbox.mjs');
        const outcome = wasmBase64
          ? executeWasmModule(Buffer.from(wasmBase64, 'base64'), { exportName: args?.exportName, args: args?.args, timeoutMs })
          : executeInSandbox(code, { timeoutMs, language: args?.language });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_swarm_dispatch') {
        const task = args?.task || args?.taskDescription;
        if (!task) throw new Error("Argument 'task' is required.");
        const concurrency = args?.concurrency;
        const reasoning = args?.reasoning || args?.reasoningProfile;
        const { dispatchSwarm } = await import('../scripts/swarm-dispatcher.mjs');
        const outcome = await dispatchSwarm(task, {
          concurrency,
          reasoning,
          backend: args?.backend,
          isolateWorktrees: Boolean(args?.isolateWorktrees)
        });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_finops_report') {
        const action = args?.action || 'status';
        const { loadFinOpsData, resetFinOpsData, recordFinOpsUsage } = await import('../scripts/finops-tracker.mjs');
        if (action === 'reset') {
          const fresh = await resetFinOpsData();
          contentText = JSON.stringify({ success: true, message: 'FinOps telemetry reset to zero', data: fresh }, null, 2);
        } else if (action === 'record') {
          const updated = await recordFinOpsUsage(args);
          contentText = JSON.stringify({ success: true, data: updated }, null, 2);
        } else {
          const current = await loadFinOpsData();
          contentText = JSON.stringify({ success: true, data: current }, null, 2);
        }
      } else if (name === 'vibes_graph_query') {
        const symbolName = args?.symbolName || args?.query || args?.symbol;
        if (!symbolName) throw new Error("Argument 'symbolName' is required.");
        const { querySymbolGraph } = await import('../scripts/graphrag-indexer.mjs');
        const outcome = await querySymbolGraph(symbolName);
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_pr_review') {
        const target = args?.target || 'HEAD~1';
        const outputFile = args?.outputFile;
        const { reviewPullRequest } = await import('../scripts/github-pr-bot.mjs');
        const outcome = await reviewPullRequest(target, { outputFile });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_self_heal' || name === 'vibes_ci_heal') {
        const command = args?.command || args?.commandOrLog || 'npm test';
        const dryRun = args?.apply === true ? false : (args?.dryRun !== false);
        const { diagnoseAndHeal } = await import('../scripts/self-healer.mjs');
        const outcome = await diagnoseAndHeal(command, { dryRun });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_registry_search') {
        const query = args?.query;
        if (!query) throw new Error("Argument 'query' is required.");
        const category = args?.category;
        const { searchRegistry } = await import('../scripts/registry-manager.mjs');
        const matches = await searchRegistry(query, { category });
        contentText = JSON.stringify({ count: matches.length, matches }, null, 2);
      } else if (name === 'vibes_registry_install') {
        const skillName = args?.skillName;
        if (!skillName) throw new Error("Argument 'skillName' is required.");
        const { installSkill } = await import('../scripts/registry-manager.mjs');
        const outcome = await installSkill(skillName);
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_bridge_status') {
        const targetDir = args?.targetDir || process.cwd();
        const { checkBridgeStatus } = await import('../scripts/cross-ide-bridge.mjs');
        const outcome = await checkBridgeStatus(targetDir);
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_bridge_sync') {
        const targetDir = args?.targetDir || process.cwd();
        const target = args?.target || 'all';
        const { syncBridge } = await import('../scripts/cross-ide-bridge.mjs');
        const outcome = await syncBridge(targetDir, { target });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_learn_skill') {
        const { name: skillName, fromRepo, category, dest, dryRun } = args || {};
        if (!skillName) throw new Error("Argument 'name' is required.");
        const { synthesizeSkill } = await import('../scripts/skill-synthesizer.mjs');
        const outcome = await synthesizeSkill({ name: skillName, fromRepo, category, dest, dryRun });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_verify_gate') {
        const target = args?.code || args?.filePath || args?.target;
        if (!target) throw new Error("Argument 'code' or 'filePath' is required.");
        const { verifyCandidateCode } = await import('../scripts/wasm-sandbox.mjs');
        const outcome = await verifyCandidateCode(target, { language: args?.language });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_swarm_bus') {
        const { action = 'status', type, swarmId, limit = 20, message } = args || {};
        const { swarmBus, emitSwarmEvent } = await loadEngine('swarm-bus');
        if (action === 'broadcast') {
          const ev = emitSwarmEvent('agent:broadcast', { message: message || 'Broadcast via MCP', source: 'MCP' });
          contentText = JSON.stringify({ success: true, event: ev }, null, 2);
        } else if (action === 'events') {
          const events = swarmBus.getEvents({ type, swarmId, limit });
          contentText = JSON.stringify({ success: true, count: events.length, events }, null, 2);
        } else {
          const active = swarmBus.getActiveSwarms();
          const events = swarmBus.getEvents({ limit: 10 });
          contentText = JSON.stringify({ success: true, activeSwarms: active, recentEvents: events }, null, 2);
        }
      } else if (name === 'vibes_graph_search') {
        const query = args?.query || args?.target;
        if (!query) throw new Error("Argument 'query' is required.");
        const topK = Number(args?.topK) || 5;
        const { hybridSearch } = await import('../scripts/graphrag-indexer.mjs');
        const outcome = await hybridSearch(query, { topK });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_package_extension') {
        const dryRun = args?.dryRun === true;
        const { packageVsix } = await import('../scripts/package-extension.mjs');
        const outcome = await packageVsix({ dryRun });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_run_benchmark') {
        const save = args?.save !== false;
        const { runBenchmarkSuite } = await import('../scripts/benchmark-suite.mjs');
        const outcome = await runBenchmarkSuite({ json: true, quiet: true, save });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_git_hooks') {
        const action = args?.action || 'status';
        const targetDir = args?.targetDir || process.cwd();
        const { installGitHook, removeGitHook, checkHookStatus } = await import('../scripts/git-hook-installer.mjs');
        let outcome;
        if (action === 'install') {
          outcome = await installGitHook(targetDir);
        } else if (action === 'remove') {
          outcome = await removeGitHook(targetDir);
        } else {
          outcome = await checkHookStatus(targetDir);
        }
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_optimize_budget') {
        const task = args?.task || args?.input || args?.prompt;
        if (!task) throw new Error("Argument 'task' is required.");
        const { optimizeThinkingBudget } = await import('../scripts/token-budget-optimizer.mjs');
        const outcome = await optimizeThinkingBudget(task);
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_skill_drift') {
        const skillName = args?.skillName || args?.skill;
        const { auditEcosystem } = await import('../scripts/skill-drift-monitor.mjs');
        const ecosystem = await auditEcosystem();
        if (skillName) {
          const single = ecosystem.skills.find(s => s.skillName === skillName);
          if (!single) throw new Error(`Skill '${skillName}' not found in catalog.`);
          contentText = JSON.stringify(single, null, 2);
        } else {
          contentText = JSON.stringify(ecosystem, null, 2);
        }
      } else if (name === 'vibes_terminal_monitor') {
        const { loadMonitorSnapshot } = await import('../scripts/terminal-monitor.mjs');
        const snapshot = await loadMonitorSnapshot();
        contentText = JSON.stringify(snapshot, null, 2);
      } else if (name === 'vibes_speculative_consensus') {
        const { reconcileSpeculativeDrafts } = await import('../scripts/speculative-consensus.mjs');
        const drafts = Array.isArray(args?.drafts) ? args.drafts : [];
        const spec = args?.spec || 'Optimal, production-ready implementation adhering to Anti-Slop gold standards.';
        const verify = Boolean(args?.verify);
        const result = await reconcileSpeculativeDrafts(drafts, { spec, verify });
        contentText = JSON.stringify(result, null, 2);
      } else if (name === 'vibes_detect_stack') {
        const targetDir = args?.targetDir || process.cwd();
        const apply = Boolean(args?.apply);
        const { detectProjectStack, applyDetectedSkills } = await import('../scripts/project-detector.mjs');
        const outcome = await detectProjectStack(targetDir);
        if (apply) {
          outcome.installation = await applyDetectedSkills(targetDir, outcome.recommendedSkills);
        }
        if (args?.writeProfile) {
          const { generateWorkspaceProfile, writeWorkspaceProfile } = await import('../scripts/lib/workspace-profile.mjs');
          const profile = await generateWorkspaceProfile(targetDir, { tier: args?.tier });
          const rcPath = await writeWorkspaceProfile(targetDir, profile);
          outcome.workspaceProfile = { written: true, path: rcPath, profile };
        }
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_skill_dispatch') {
        const { dispatchSkillAction, dispatchSkillChain } = await loadEngine('skill-dispatcher');
        if (args?.action === 'chain') {
          const chainRes = await dispatchSkillChain(args?.skill || 'saas-launch-gate', args?.payload || {});
          contentText = JSON.stringify(chainRes, null, 2);
        } else {
          const outcome = await dispatchSkillAction({
            skill: args?.skill,
            action: args?.action || 'blueprint',
            payload: args?.payload || {}
          });
          contentText = JSON.stringify(outcome, null, 2);
        }
      } else if (name === 'vibes_tool_profile') {
        const { action, profile } = args || {};
        const activeProfile = getActiveProfile();
        if (action === 'status') {
          const active = TOOL_PROFILES[activeProfile];
          const activeTools = getFilteredTools();
          contentText = JSON.stringify({
            success: true,
            activeProfile,
            name: active.name,
            description: active.description,
            activeToolCount: activeTools.length,
            totalAvailableTools: TOOLS.length,
            activeTools: activeTools.map(t => t.name)
          }, null, 2);
        } else if (action === 'list') {
          const list = Object.entries(TOOL_PROFILES).map(([k, v]) => ({
            id: k,
            name: v.name,
            description: v.description,
            toolCount: v.tools ? v.tools.length : TOOLS.length,
            tools: v.tools || `All ${TOOLS.length} tools`
          }));
          contentText = JSON.stringify({
            success: true,
            activeProfile,
            profiles: list
          }, null, 2);
        } else if (action === 'set') {
          if (!profile) {
            throw new Error("Parameter 'profile' is required for action 'set'. Valid: " + Object.keys(TOOL_PROFILES).join(', '));
          }
          const prevProfile = getActiveProfile();
          const res = setActiveProfile(profile);
          if (!res.success) {
            throw new Error(res.error);
          }
          const profileChanged = prevProfile !== res.profile;
          if (profileChanged) {
            emitNotification(createToolsListChangedNotification());
          }
          contentText = JSON.stringify({
            success: true,
            message: `Activated MCP tool profile '${res.profile}' (${res.profileInfo.name}). Context masking is now active.`,
            previousProfile: prevProfile,
            activeProfile: res.profile,
            profileChanged,
            notificationEmitted: profileChanged,
            toolCount: getFilteredTools(res.profile).length,
            tools: getFilteredTools(res.profile).map(t => t.name)
          }, null, 2);
        } else if (action === 'auto') {
          const rec = recommendToolProfileForContext({
            filePath: args?.filePath,
            prompt: args?.prompt,
            code: args?.code
          });
          const prevProfile = getActiveProfile();
          const shouldApply = args?.apply !== false;
          let profileChanged = false;
          if (shouldApply && rec.profile !== prevProfile) {
            setActiveProfile(rec.profile);
            profileChanged = true;
            emitNotification(createToolsListChangedNotification());
          }
          const current = getActiveProfile();
          contentText = JSON.stringify({
            success: true,
            recommendedProfile: rec.profile,
            reason: rec.reason,
            previousProfile: prevProfile,
            activeProfile: current,
            applied: shouldApply,
            profileChanged,
            notificationEmitted: profileChanged,
            toolCount: getFilteredTools(current).length,
            tools: getFilteredTools(current).map(t => t.name)
          }, null, 2);
        } else {
          throw new Error(`Unknown action '${action}'. Valid: status, list, set, auto`);
        }
      } else if (name === 'vibes_gemini_cache') {
        const targetDir = args?.targetDir || process.cwd();
        const ttlSeconds = Number(args?.ttlSeconds) || 7200;
        const { prepareGeminiCachePayload } = await loadEngine('gemini-runtime');
        const res = await prepareGeminiCachePayload({ rootDir: targetDir, ttlSeconds });
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_gemini_budget') {
        const task = args?.task || 'System architecture audit';
        const { getGeminiThinkingConfig } = await loadEngine('gemini-runtime');
        const res = await getGeminiThinkingConfig(task);
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_sentinel_audit') {
        const filePath = path.resolve(process.cwd(), args?.filePath || 'index.js');
        const fix = Boolean(args?.fix);
        const { auditSingleFile } = await loadEngine('sentinel-watcher');
        const res = auditSingleFile(filePath, { fix });
        contentText = JSON.stringify(res, null, 2);
      } else if (name === 'vibes_blackboard') {
        const { action = 'list', key, value, author } = args || {};
        const { swarmBus } = await loadEngine('swarm-bus');
        if (action === 'set') {
          if (!key) throw new Error("Argument 'key' is required for action 'set'.");
          const entry = swarmBus.setBlackboard(key, value, author || 'mcp-agent');
          contentText = JSON.stringify({ success: true, entry }, null, 2);
        } else if (action === 'get') {
          if (!key) throw new Error("Argument 'key' is required for action 'get'.");
          const entry = swarmBus.getBlackboard(key);
          contentText = JSON.stringify({ success: true, found: Boolean(entry), entry }, null, 2);
        } else {
          const allEntries = swarmBus.listBlackboard();
          contentText = JSON.stringify({ success: true, count: allEntries.length, entries: allEntries }, null, 2);
        }
      } else if (name === 'vibes_evolve_skill') {
        const { target, fromRepo, category, dryRun = true, generateRules = true } = args || {};
        if (!target) throw new Error("Argument 'target' is required.");
        const { evolveSkill } = await import('../scripts/skill-evolver.mjs');
        const outcome = await evolveSkill({ name: target, fromRepo, category, dryRun, generateRules });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_a2a_card') {
        const { save = false, url } = args || {};
        const { generateA2ACard } = await import('../scripts/agent-card-generator.mjs');
        const outcome = await generateA2ACard({ save, url });
        contentText = JSON.stringify(outcome.card, null, 2);
      } else if (name === 'vibes_drift_heal') {
        let sql = args?.sql || '';
        let ts = args?.ts || '';
        if (args?.sqlFile) sql = await fs.readFile(path.resolve(process.cwd(), args.sqlFile), 'utf8');
        if (args?.tsFile) ts = await fs.readFile(path.resolve(process.cwd(), args.tsFile), 'utf8');
        const { healSchemaDrift } = await import('../scripts/drift-healer.mjs');
        const outcome = healSchemaDrift({ sql, ts });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_worktree_swarm') {
        const { action = 'list', workerId, baseRef, commitMessage } = args || {};
        const { worktreeSwarm } = await import('../scripts/worktree-swarm.mjs');
        let outcome;
        if (action === 'create') outcome = await worktreeSwarm.createWorktree(workerId, baseRef);
        else if (action === 'merge') outcome = await worktreeSwarm.mergeWorktree(workerId, { commitMessage });
        else if (action === 'remove') outcome = await worktreeSwarm.removeWorktree(workerId);
        else if (action === 'cleanup') outcome = await worktreeSwarm.cleanupAll();
        else outcome = await worktreeSwarm.listWorktrees();
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_semantic_search') {
        const { query = '', topK = 5, type } = args || {};
        const { localSemanticEngine } = await import('../scripts/semantic-search.mjs');
        const outcome = await localSemanticEngine.search(query, { topK, type });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_micro_tdd') {
        const { code = '', spec = '', timeoutMs } = args || {};
        const { compileAndVerifyMicroTdd } = await import('../scripts/micro-tdd-compiler.mjs');
        const outcome = compileAndVerifyMicroTdd(code, spec, { timeoutMs });
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_visual_heal') {
        let code = args?.code || '';
        if (!code && args?.targetFile) {
          code = await fs.readFile(path.resolve(process.cwd(), args.targetFile), 'utf8');
        }
        const { auditAndHealVisualUi } = await import('../scripts/visual-ui-healer.mjs');
        const outcome = auditAndHealVisualUi(code, args?.targetFile || 'component.tsx');
        if (args?.apply && args?.targetFile && outcome.fixCount > 0) {
          await fs.writeFile(path.resolve(process.cwd(), args.targetFile), outcome.patchedCode, 'utf8');
        }
        contentText = JSON.stringify(outcome, null, 2);
      } else if (name === 'vibes_audit_tarball') {
        const { auditTarball, generateIntegrityManifest, verifyIntegrityManifest } = await import('../scripts/audit-tarball.mjs');
        const report = await auditTarball({ rootDir: PLUGIN_ROOT });
        const manifestPath = path.join(PLUGIN_ROOT, '.agents', 'security', 'integrity-manifest.json');
        if (args?.writeManifest) {
          const manifest = await generateIntegrityManifest(PLUGIN_ROOT);
          await fs.mkdir(path.dirname(manifestPath), { recursive: true });
          await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
          report.manifestWritten = { path: manifestPath, fileCount: manifest.fileCount };
        }
        if (args?.verifyManifest) {
          report.integrityVerification = await verifyIntegrityManifest(manifestPath, PLUGIN_ROOT);
          if (!report.integrityVerification.passed) report.passed = false;
        }
        contentText = JSON.stringify(report, null, 2);
      } else if (name === 'vibes_audit_bloat') {
        const { auditSkillBloat } = await import('../scripts/audit-skill-bloat.mjs');
        const report = await auditSkillBloat({
          skillsDir: SKILLS_DIR,
          maxTokens: args?.maxTokens,
          overlapThreshold: args?.overlapThreshold,
          top: args?.top
        });
        contentText = JSON.stringify(report, null, 2);
      } else if (name === 'vibes_eval_skills') {
        const { runSkillEval } = await import('../scripts/eval-skills.mjs');
        const report = await runSkillEval({ rootDir: PLUGIN_ROOT });
        contentText = JSON.stringify(report, null, 2);
      } else {
        throw new Error(`Tool '${name}' not found.`);
      }

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: contentText }]
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32000, message: err.message }
      };
    }
  }

  // Unsupported method
  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method '${method}' not implemented.` }
  };
}

export function startStdioServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });

  process.stderr.write(`⚡ [Vibes-Plug MCP Server v${ECOSYSTEM_META.version}] Listening on stdio (profile: ${getActiveProfile()})...\n`);

  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    try {
      const request = JSON.parse(trimmed);
      const pendingNotifications = [];
      const response = await handleRpcRequest(request, {
        onNotification: (n) => pendingNotifications.push(n)
      });
      if (response) {
        process.stdout.write(JSON.stringify(response) + '\n');
      }
      for (const notif of pendingNotifications) {
        process.stdout.write(JSON.stringify(notif) + '\n');
      }
    } catch (e) {
      process.stderr.write(`[MCP Error] Failed to parse input: ${e.message}\n`);
    }
  });

  process.on('SIGINT', () => process.exit(0));
  process.on('SIGTERM', () => process.exit(0));
}

export function startSseServer(port = 3333, host = process.env.VIBES_HOST || '127.0.0.1', options = {}) {
  return createSseServer({
    port,
    host,
    options,
    handleRpcRequest,
    getActiveProfile,
    getFilteredTools,
    getTotalToolsCount: () => TOOLS.length
  });
}

export function startServer(options = {}) {
  const profileArgIdx = process.argv.indexOf('--profile');
  if (profileArgIdx !== -1 && process.argv[profileArgIdx + 1]) {
    setActiveProfile(process.argv[profileArgIdx + 1]);
  } else if (options.profile) {
    setActiveProfile(options.profile);
  }
  const transport = options.transport || (process.argv.includes('--transport') ? process.argv[process.argv.indexOf('--transport') + 1] : 'stdio');
  const portArgIdx = process.argv.indexOf('--port');
  const port = options.port !== undefined ? options.port : (portArgIdx !== -1 ? parseInt(process.argv[portArgIdx + 1], 10) : 3333);
  const host = options.host || (process.argv.includes('--host') ? process.argv[process.argv.indexOf('--host') + 1] : (process.env.VIBES_HOST || '127.0.0.1'));
  const tokenArgIdx = process.argv.indexOf('--token');
  const token = options.token || (tokenArgIdx !== -1 ? process.argv[tokenArgIdx + 1] : undefined);

  if (transport === 'sse') {
    return startSseServer(port, host, { token });
  }

  return startStdioServer();
}

// Standalone execution check
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  startServer();
}
