/**
 * scripts/mcp/handlers/core-tools.mjs
 * Core P1-P6, skill lookup, episodic memory, critic, and sandbox MCP handlers.
 */

import fs from 'node:fs/promises';
import path from 'node:path';

export const MUTATING_MCP_TOOLS = new Set([
  'vibes_tool_profile',
  'vibes_memory',
  'vibes_inject_skill',
  'vibes_compile_cache',
  'vibes_swarm',
  'vibes_swarm_dispatch',
  'vibes_registry_install',
  'vibes_bridge_sync',
  'vibes_learn_skill',
  'vibes_blackboard',
  'vibes_evolve_skill',
  'vibes_git_hooks',
  'vibes_package_extension',
  'vibes_run_benchmark',
  'vibes_detect_stack',
  'vibes_drift_heal',
  'vibes_worktree_swarm',
  'vibes_visual_heal',
  'vibes_audit_tarball',
  'vibes_sentinel_audit',
  'vibes_self_heal',
  'vibes_swarm_bus',
  'vibes_finops_report',
  'vibes_a2a_card'
]);

export const CORE_TOOL_HANDLERS = {
  async vibes_ast_query(args, ctx) {
    const { action, filePath, symbolName } = args || {};
    if (!filePath || typeof filePath !== 'string') {
      throw new Error("Argument 'filePath' is required.");
    }
    const resolvedPath = path.resolve(process.cwd(), filePath);
    const { parseSymbols, extractSymbolCode, calculateBlastRadius } = await ctx.loadEngine('ast-query');

    if (action === 'symbols') {
      return JSON.stringify(await parseSymbols(resolvedPath), null, 2);
    }
    if (action === 'inspect') {
      if (!symbolName) throw new Error("Argument 'symbolName' is required for action 'inspect'.");
      return JSON.stringify(await extractSymbolCode(resolvedPath, symbolName), null, 2);
    }
    if (action === 'blast-radius') {
      return JSON.stringify(await calculateBlastRadius(process.cwd(), resolvedPath, { symbolName }), null, 2);
    }
    throw new Error(`Unknown action: ${action}`);
  },

  async vibes_eval_sql(args, ctx) {
    let sql = args?.sql || '';
    if (args?.filePath) {
      sql = await fs.readFile(path.resolve(process.cwd(), args.filePath), 'utf8');
    }
    const { evaluateSql } = await ctx.loadEngine('eval-migration');
    return JSON.stringify(await evaluateSql(sql), null, 2);
  },

  async vibes_arbitrate_code(args, ctx) {
    const candidates = args?.candidates || [];
    const { arbitrateCandidates } = await ctx.loadEngine('speculative-arbiter');
    return JSON.stringify(arbitrateCandidates(candidates), null, 2);
  },

  async vibes_verify_invariants(args, ctx) {
    const { verifyStateMachine, parseTypeScriptStates } = await ctx.loadEngine('verify-invariants');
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
    return JSON.stringify(verifyStateMachine(spec), null, 2);
  },

  async vibes_compile_cache(_args, ctx) {
    const { compileCache } = await ctx.loadEngine('compile-cache');
    return JSON.stringify(await compileCache({ quiet: true }), null, 2);
  },

  async vibes_memory(args, ctx) {
    const action = args?.action;
    const { recordDecision, queryMemory, pruneExpired, generateCompactCheckpoint, loadMemory } = await ctx.loadEngine('memory-daemon');
    if (action === 'record') {
      if (!args.text) throw new Error("Argument 'text' is required for action 'record'.");
      const item = await recordDecision(args.text, {
        category: args.category || 'Architecture',
        ttlDays: typeof args.ttlDays === 'number' ? args.ttlDays : undefined
      });
      return JSON.stringify({ success: true, item }, null, 2);
    }
    if (action === 'query') {
      if (!args.text) throw new Error("Argument 'text' (search keyword) is required for action 'query'.");
      const matches = await queryMemory(args.text, process.cwd(), {
        minConfidence: typeof args.minConfidence === 'number' ? args.minConfidence : undefined
      });
      return JSON.stringify({ count: matches.length, matches }, null, 2);
    }
    if (action === 'prune') {
      const res = await pruneExpired({
        dryRun: Boolean(args?.dryRun),
        minConfidence: typeof args?.minConfidence === 'number' ? args.minConfidence : 0.2
      });
      return JSON.stringify({ success: true, ...res }, null, 2);
    }
    if (action === 'checkpoint') {
      const res = await generateCompactCheckpoint();
      return JSON.stringify({ success: true, checkpoint: res }, null, 2);
    }
    if (action === 'list') {
      return JSON.stringify(await loadMemory(), null, 2);
    }
    if (action === 'promote-rule') {
      if (!args?.rule) throw new Error("Argument 'rule' object is required for action 'promote-rule'.");
      const { promoteLocalGuardRule } = await import('../../lib/local-guardrails.mjs');
      return JSON.stringify(await promoteLocalGuardRule(args.rule, process.cwd()), null, 2);
    }
    throw new Error(`Unknown memory action: ${action}`);
  },

  async vibes_swarm(args, ctx) {
    const taskDescription = args?.taskDescription;
    if (!taskDescription) throw new Error("Argument 'taskDescription' is required.");
    const { executeSwarm } = await ctx.loadEngine('swarm-runner');
    return JSON.stringify(await executeSwarm(taskDescription, { reasoningProfile: args?.reasoningProfile }), null, 2);
  },

  async vibes_get_skill(args, ctx) {
    const rawSkillName = args?.skillName?.trim();
    if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
      throw new Error("Invalid 'skillName': must be a valid kebab-case skill identifier.");
    }
    const { canonical: skillName, aliased, original } = ctx.resolveSkillAlias(rawSkillName);
    if (args?.tier) {
      const { getSkillShapedPayload } = await ctx.loadEngine('skill-dispatcher');
      const shaped = await getSkillShapedPayload(skillName, { tier: args.tier });
      if (aliased && shaped && typeof shaped === 'object') {
        shaped.resolvedFromAlias = original;
      }
      return JSON.stringify(shaped, null, 2);
    }
    if (args?.mode === 'compact') {
      const { getSkillCompactSlice } = await ctx.loadEngine('skill-dispatcher');
      const slice = await getSkillCompactSlice(skillName);
      if (aliased && slice && typeof slice === 'object') {
        slice.resolvedFromAlias = original;
      }
      return JSON.stringify(slice, null, 2);
    }
    const skillPath = path.resolve(ctx.skillsDir, skillName, 'SKILL.md');
    if (!skillPath.startsWith(ctx.skillsDir + path.sep)) {
      throw new Error('Path traversal is prohibited.');
    }
    const content = await fs.readFile(skillPath, 'utf8');
    const aliasBanner = aliased ? `<!-- Resolved legacy skill alias '${original}' -> canonical skill '${skillName}' -->\n` : '';
    if (args?.lang && args.lang !== 'full') {
      const { extractLanguageSection } = await import('../../skill-rules-engine.mjs');
      return aliasBanner + extractLanguageSection(content, args.lang, { stripBoilerplate: Boolean(args?.stripBoilerplate) });
    }
    return aliasBanner + content;
  },

  async vibes_list_skills(args, ctx) {
    const domainFilter = typeof args?.domain === 'string' ? args.domain.trim().toLowerCase() : '';
    const [dirStat, entries] = await Promise.all([
      fs.stat(ctx.skillsDir),
      fs.readdir(ctx.skillsDir, { withFileTypes: true })
    ]);
    const skillDirs = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
    const cached = ctx.getSkillsCatalogCache();

    let allItems;
    if (cached && cached.mtimeMs === dirStat.mtimeMs && cached.count === skillDirs.length) {
      allItems = cached.items;
    } else {
      const { resolveSkillAdapter } = await ctx.loadEngine('skill-dispatcher');
      allItems = await Promise.all(
        skillDirs.map(async (sName) => {
          const sPath = path.join(ctx.skillsDir, sName, 'SKILL.md');
          const domain = resolveSkillAdapter(sName).domain;
          try {
            const handle = await fs.open(sPath, 'r');
            try {
              const buf = Buffer.alloc(1024);
              const { bytesRead } = await handle.read(buf, 0, 1024, 0);
              const head = buf.toString('utf8', 0, bytesRead);
              const descMatch = head.match(/description:\s*["']?([^"'\r\n]+)["']?/);
              return { name: sName, domain, description: descMatch ? descMatch[1].trim() : 'Specialized AI domain skill' };
            } finally {
              await handle.close();
            }
          } catch {
            return { name: sName, domain, description: 'Specialized AI domain skill' };
          }
        })
      );
      ctx.setSkillsCatalogCache({ mtimeMs: dirStat.mtimeMs, count: skillDirs.length, items: allItems });
    }

    const list = domainFilter
      ? allItems.filter((item) => item.domain.toLowerCase().includes(domainFilter))
      : allItems;
    return JSON.stringify({ total: list.length, ...(domainFilter ? { domain: domainFilter } : {}), skills: list }, null, 2);
  },

  async vibes_inject_skill(args, ctx) {
    const rawSkillName = args?.skillName?.trim();
    if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
      throw new Error("Argument 'skillName' must be a valid kebab-case skill identifier.");
    }
    const { canonical: sName, aliased, original } = ctx.resolveSkillAlias(rawSkillName);
    const sourceDir = path.resolve(ctx.skillsDir, sName);
    if (!sourceDir.startsWith(ctx.skillsDir + path.sep)) {
      throw new Error('Path traversal is prohibited.');
    }
    const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
    const targetDir = path.resolve(targetBaseDir, sName);
    await fs.mkdir(targetBaseDir, { recursive: true });
    await fs.cp(sourceDir, targetDir, { recursive: true });
    return JSON.stringify({
      success: true,
      skill: sName,
      ...(aliased ? { resolvedFromAlias: original } : {}),
      message: `Skill '${sName}' injected successfully into ${targetDir}`
    }, null, 2);
  },

  async vibes_batch(args, ctx) {
    const calls = args?.calls;
    if (!Array.isArray(calls) || calls.length === 0) {
      throw new Error("Argument 'calls' must be a non-empty array of tool invocations.");
    }
    const executeOne = async (c, idx) => {
      if (c.tool === 'vibes_batch') {
        throw new Error("Nested 'vibes_batch' execution is disallowed.");
      }
      const subRes = await ctx.handleRpcRequest({
        jsonrpc: '2.0',
        id: `batch-${idx}`,
        method: 'tools/call',
        params: { name: c.tool, arguments: c.arguments || {} }
      });
      if (subRes.error) {
        throw new Error(subRes.error.message);
      }
      if (subRes.result?.isError) {
        throw new Error(subRes.result.content?.[0]?.text || 'Execution failed');
      }
      const text = subRes.result?.content?.[0]?.text;
      try {
        return { tool: c.tool, success: true, data: JSON.parse(text) };
      } catch {
        return { tool: c.tool, success: true, data: text };
      }
    };

    // State-mutating tools must run sequentially so later calls observe earlier state changes.
    const hasMutatingCall = calls.some((c) => MUTATING_MCP_TOOLS.has(c?.tool));
    let executed;
    if (hasMutatingCall) {
      executed = [];
      for (let idx = 0; idx < calls.length; idx++) {
        try {
          executed.push({ status: 'fulfilled', value: await executeOne(calls[idx], idx) });
        } catch (error) {
          executed.push({ status: 'rejected', reason: error });
        }
      }
    } else {
      executed = await Promise.allSettled(calls.map((c, idx) => executeOne(c, idx)));
    }

    const results = executed.map((res, i) => (
      res.status === 'fulfilled'
        ? res.value
        : { tool: calls[i].tool, success: false, error: res.reason?.message || 'Execution failed' }
    ));
    const successCount = results.filter((r) => r.success).length;
    return JSON.stringify({ batchSize: calls.length, successful: successCount, failed: calls.length - successCount, results }, null, 2);
  },

  async vibes_critic_validate(args, ctx) {
    const target = args?.target;
    if (!target) throw new Error("Argument 'target' is required.");
    const { criticValidate } = await ctx.loadEngine('critic-validator');
    return JSON.stringify(criticValidate(target, { language: args?.language, strictness: args?.strictness }), null, 2);
  },

  async vibes_visual_audit(args, ctx) {
    const target = args?.target;
    if (!target) throw new Error("Argument 'target' is required.");
    const { visualAudit } = await ctx.loadEngine('visual-critic');
    return JSON.stringify(visualAudit(target, { viewport: args?.viewport }), null, 2);
  },

  async vibes_eval_sandbox(args) {
    const code = args?.code;
    const wasmBase64 = args?.wasmBase64;
    if (!code && !wasmBase64) throw new Error("Argument 'code' or 'wasmBase64' is required.");
    if (process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL !== 'true') {
      throw new Error('Sandbox eval is disabled. Set VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL=true to enable.');
    }
    const timeoutMs = args?.timeoutMs;
    const { executeInSandbox, executeWasmModule } = await import('../../wasm-sandbox.mjs');
    const outcome = wasmBase64
      ? executeWasmModule(Buffer.from(wasmBase64, 'base64'), { exportName: args?.exportName, args: args?.args, timeoutMs })
      : executeInSandbox(code, { timeoutMs, language: args?.language });
    return JSON.stringify(outcome, null, 2);
  }
};
