import fs from 'node:fs/promises';
import path from 'node:path';
import { SKILLS_DIR, invalidateSkillsCatalogCache } from '../catalog-data.mjs';
import { isValidSkillSlug, resolveSafeWorkspacePath, readJsonBody } from '../http-utils.mjs';

export async function handleQualityBridgeRoutes({
  req,
  res,
  pathname,
  searchParams,
  sendJson, sendError,
  requireAuth
}) {
  if (req.method === 'POST' && pathname === '/api/critic/validate') {
    try {
      const { target, language, strictness } = await readJsonBody(req);
      if (!target) {
        sendError(400, 'Target code or text is required');
        return true;
      }
      const { criticValidate } = await import('../../critic-validator.mjs');
      const report = criticValidate(target, { language, strictness });
      sendJson({ success: true, report });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/visual-audit') {
    try {
      const { target, viewport } = await readJsonBody(req);
      if (!target) {
        sendError(400, 'Target code or file path is required');
        return true;
      }
      const { visualAudit } = await import('../../visual-critic.mjs');
      const report = visualAudit(target, { viewport });
      sendJson({ success: true, report });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/sandbox/eval') {
    if (!requireAuth()) return true;
    try {
      const { code, timeoutMs } = await readJsonBody(req);
      const { executeInSandbox } = await import('../../wasm-sandbox.mjs');
      const result = executeInSandbox(code, { timeoutMs });
      sendJson(result);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/sandbox/verify') {
    if (!requireAuth()) return true;
    try {
      const { code, target, language } = await readJsonBody(req);
      const toVerify = code || target;
      if (!toVerify) {
        sendError(400, 'Code or target is required');
        return true;
      }
      const { verifyCandidateCode } = await import('../../wasm-sandbox.mjs');
      const outcome = await verifyCandidateCode(toVerify, { language });
      sendJson({ success: true, ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/graph/query') {
    try {
      const parsed = await readJsonBody(req);
      const querySym = parsed.symbolName || parsed.query || parsed.symbol;
      if (!querySym) {
        sendError(400, 'Symbol name or query is required');
        return true;
      }
      const { querySymbolGraph } = await import('../../graphrag-indexer.mjs');
      const outcome = await querySymbolGraph(querySym);
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/graph/search') {
    try {
      const parsed = await readJsonBody(req);
      const searchQuery = parsed.query || parsed.search || parsed.target;
      if (!searchQuery) {
        sendError(400, 'Search query is required');
        return true;
      }
      const topK = Number(parsed.topK) || 5;
      const { hybridSearch } = await import('../../graphrag-indexer.mjs');
      const outcome = await hybridSearch(searchQuery, { topK });
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/extension/package') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const dryRun = parsed.dryRun === true;
      const { packageVsix } = await import('../../package-extension.mjs');
      const outcome = await packageVsix({ dryRun });
      sendJson({ success: true, ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/pr/review') {
    try {
      const parsed = await readJsonBody(req);
      const target = parsed.target || parsed.file || parsed.range || 'HEAD~1';
      const { reviewPullRequest } = await import('../../github-pr-bot.mjs');
      const outcome = await reviewPullRequest(target);
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/heal/diagnose') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const command = parsed.command || parsed.cmd || 'npm test';
      const dryRun = parsed.dryRun !== false;
      const { diagnoseAndHeal, validateTestCommand } = await import('../../self-healer.mjs');
      const validation = validateTestCommand(command);
      if (!validation.valid) {
        sendError(400, validation.error, 'INVALID_COMMAND', { status: 'REJECTED', passed: false });
        return true;
      }
      const outcome = await diagnoseAndHeal(validation.command, { dryRun });
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/registry/list') {
    try {
      const category = searchParams.get('category');
      const { listRegistrySkills } = await import('../../registry-manager.mjs');
      const skills = await listRegistrySkills({ category });
      sendJson({ success: true, count: skills.length, skills });
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/registry/search') {
    try {
      const { query: searchQuery, category } = await readJsonBody(req);
      if (!searchQuery) {
        sendError(400, 'Search query is required');
        return true;
      }
      const { searchRegistry } = await import('../../registry-manager.mjs');
      const matches = await searchRegistry(searchQuery, { category });
      sendJson({ success: true, count: matches.length, matches });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/registry/install') {
    if (!requireAuth()) return true;
    try {
      const { skillName } = await readJsonBody(req);
      if (!skillName || !isValidSkillSlug(skillName)) {
        sendError(400, 'Valid kebab-case skill name is required');
        return true;
      }
      const { installSkill } = await import('../../registry-manager.mjs');
      const outcome = await installSkill(skillName);
      invalidateSkillsCatalogCache();
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/bridge/status') {
    try {
      const targetDir = resolveSafeWorkspacePath(searchParams.get('dir'));
      const { checkBridgeStatus } = await import('../../cross-ide-bridge.mjs');
      const report = await checkBridgeStatus(targetDir);
      sendJson({ success: true, report });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/bridge/sync') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const targetDir = resolveSafeWorkspacePath(parsed.dir || parsed.targetDir);
      const target = parsed.target || 'all';
      const { syncBridge } = await import('../../cross-ide-bridge.mjs');
      const outcome = await syncBridge(targetDir, { target });
      sendJson({ success: true, ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/bridge/policy') {
    try {
      const targetDir = resolveSafeWorkspacePath(searchParams.get('dir'));
      const { verifyPolicyParity } = await import('../../lib/policy-compiler.mjs');
      const parity = await verifyPolicyParity(targetDir);
      sendJson({ success: true, parity });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/bridge/policy/compile') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const targetDir = resolveSafeWorkspacePath(parsed.dir || parsed.targetDir);
      const { writeCompiledPolicy, verifyPolicyParity } = await import('../../lib/policy-compiler.mjs');
      const outcome = await writeCompiledPolicy(targetDir, {
        dryRun: Boolean(parsed.dryRun),
        platforms: Array.isArray(parsed.platforms) ? parsed.platforms : undefined
      });
      const parity = await verifyPolicyParity(targetDir);
      sendJson({ success: true, ...outcome, parity });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/bridge/bundle') {
    try {
      const targetDir = resolveSafeWorkspacePath(searchParams.get('dir'));
      const { generateContextBundle } = await import('../../cross-ide-bridge.mjs');
      const bundle = await generateContextBundle(targetDir);
      res.writeHead(200, {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': 'attachment; filename="CONTEXT_BUNDLE.md"'
      });
      res.end(bundle);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/skill/learn') {
    if (!requireAuth()) return true;
    try {
      const parsed = await readJsonBody(req);
      const skillName = parsed.name || parsed.skillName;
      if (!skillName || !isValidSkillSlug(skillName)) {
        sendError(400, 'Valid kebab-case skill name is required');
        return true;
      }
      const { synthesizeSkill } = await import('../../skill-synthesizer.mjs');
      const outcome = await synthesizeSkill({
        name: skillName,
        fromRepo: parsed.fromRepo,
        category: parsed.category,
        dest: parsed.dest || 'project',
        dryRun: parsed.dryRun === true
      });
      invalidateSkillsCatalogCache();
      sendJson({ success: true, ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/inject') {
    if (!requireAuth()) return true;
    try {
      const { skill } = await readJsonBody(req);
      if (!skill || !isValidSkillSlug(skill)) {
        sendError(400, 'Valid kebab-case skill name is required');
        return true;
      }
      const sourceDir = path.resolve(SKILLS_DIR, skill.trim());
      if (!sourceDir.startsWith(SKILLS_DIR + path.sep)) {
        sendError(400, 'Path traversal blocked');
        return true;
      }
      const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
      const targetDir = path.resolve(targetBaseDir, skill.trim());

      await fs.mkdir(targetBaseDir, { recursive: true });
      await fs.cp(sourceDir, targetDir, { recursive: true });
      invalidateSkillsCatalogCache();
      sendJson({ success: true, message: `Skill ${skill} injected successfully` });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/recipes/inject') {
    if (!requireAuth()) return true;
    try {
      const { skills } = await readJsonBody(req);
      if (!Array.isArray(skills) || skills.length === 0) {
        sendError(400, 'Array of skill names is required');
        return true;
      }
      const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
      await fs.mkdir(targetBaseDir, { recursive: true });
      const injected = [];
      for (const sName of skills) {
        if (!isValidSkillSlug(sName)) continue;
        const sourceDir = path.resolve(SKILLS_DIR, sName.trim());
        if (!sourceDir.startsWith(SKILLS_DIR + path.sep)) continue;
        const targetDir = path.resolve(targetBaseDir, sName.trim());
        try {
          await fs.cp(sourceDir, targetDir, { recursive: true });
          injected.push(sName.trim());
        } catch {
          // skip missing skill directories
        }
      }
      if (injected.length > 0) invalidateSkillsCatalogCache();
      sendJson({ success: true, count: injected.length, injected });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/budget/analyze') {
    try {
      const body = await readJsonBody(req);
      const task = body.task || body.input || body.prompt;
      if (!task || typeof task !== 'string') {
        sendError(400, 'Valid task description or code string is required');
        return true;
      }
      const { optimizeThinkingBudget } = await import('../../token-budget-optimizer.mjs');
      const outcome = await optimizeThinkingBudget(task);
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'GET' && (pathname === '/api/drift' || pathname.startsWith('/api/drift/'))) {
    try {
      const { auditEcosystem } = await import('../../skill-drift-monitor.mjs');
      const ecosystem = await auditEcosystem();
      const skillName = pathname.startsWith('/api/drift/') ? pathname.replace('/api/drift/', '').trim() : null;
      if (skillName) {
        const single = ecosystem.skills.find(s => s.skillName === skillName);
        if (!single) {
          sendError(404, `Skill '${skillName}' not found in catalog`);
          return true;
        }
        sendJson(single);
      } else {
        sendJson(ecosystem);
      }
    } catch (err) {
      sendError(500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/consensus') {
    try {
      const body = await readJsonBody(req);
      const drafts = Array.isArray(body?.drafts) ? body.drafts : [];
      if (drafts.length === 0) {
        sendError(400, 'At least one candidate draft is required in drafts array');
        return true;
      }
      const { reconcileSpeculativeDrafts } = await import('../../speculative-consensus.mjs');
      const spec = body?.spec || 'Optimal, production-ready implementation adhering to Anti-Slop gold standards.';
      const verify = Boolean(body?.verify);
      const result = await reconcileSpeculativeDrafts(drafts, { spec, verify });
      sendJson(result);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/detect') {
    try {
      const body = await readJsonBody(req);
      const apply = Boolean(body?.apply);
      if (apply && !requireAuth()) return true;
      const targetDir = resolveSafeWorkspacePath(body?.targetDir);
      const { detectProjectStack, applyDetectedSkills } = await import('../../project-detector.mjs');
      const outcome = await detectProjectStack(targetDir);
      if (apply) {
        outcome.installation = await applyDetectedSkills(targetDir, outcome.recommendedSkills);
        invalidateSkillsCatalogCache();
      }
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/visual/audit-and-fix') {
    try {
      const body = await readJsonBody(req);
      const { target, filePath, code, apply } = body || {};
      if (apply && !requireAuth()) return true;
      const safeFilePath = filePath ? resolveSafeWorkspacePath(filePath) : null;
      const inputTarget = code || safeFilePath || target;
      if (!inputTarget) throw new Error("Field 'code' or 'filePath' is required.");
      const { visualAudit, synthesizeVisualFixes } = await import('../../visual-critic.mjs');
      const audit = visualAudit(inputTarget);
      let fixResult = { fixCount: 0, patchedCode: code || '' };
      if (code || audit.targetFile) {
        const safeAuditFile = audit.targetFile ? resolveSafeWorkspacePath(audit.targetFile) : null;
        const rawCode = code || (await fs.readFile(safeAuditFile, 'utf8'));
        fixResult = synthesizeVisualFixes(rawCode, audit.findings);
        if (apply && safeAuditFile && fixResult.fixCount > 0) {
          await fs.writeFile(safeAuditFile, fixResult.patchedCode, 'utf8');
        }
      }
      sendJson({
        success: true,
        audit,
        fixResult,
        applied: Boolean(apply && fixResult.fixCount > 0)
      });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/evolve') {
    if (!requireAuth()) return true;
    try {
      const body = await readJsonBody(req);
      const { target, name, fromRepo, category, dryRun = true, generateRules = true } = body || {};
      const skillTarget = name || target;
      if (!skillTarget) throw new Error("Field 'name' or 'target' is required.");
      const { evolveSkill } = await import('../../skill-evolver.mjs');
      const outcome = await evolveSkill({ name: skillTarget, fromRepo, category, dryRun, generateRules });
      sendJson(outcome);
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/search/semantic') {
    try {
      const body = await readJsonBody(req);
      const { query, topK, type } = body || {};
      if (!query) throw new Error("Field 'query' is required.");
      const { localSemanticEngine } = await import('../../semantic-search.mjs');
      const results = await localSemanticEngine.search(query, { topK, type });
      sendJson({ success: true, count: results.length, results });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/tdd/micro') {
    try {
      const body = await readJsonBody(req);
      const { code, spec, timeoutMs } = body || {};
      if (!code) throw new Error("Field 'code' is required.");
      const { compileAndVerifyMicroTdd } = await import('../../micro-tdd-compiler.mjs');
      const outcome = compileAndVerifyMicroTdd(code, spec, { timeoutMs });
      sendJson({ success: true, ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/visual/heal') {
    try {
      const body = await readJsonBody(req);
      const { code, targetFile, apply } = body || {};
      if (apply && !requireAuth()) return true;
      const safeTargetFile = targetFile ? resolveSafeWorkspacePath(targetFile) : null;
      let sourceCode = code;
      if (!sourceCode && safeTargetFile) {
        sourceCode = await fs.readFile(safeTargetFile, 'utf8');
      }
      if (!sourceCode) throw new Error("Field 'code' or 'targetFile' is required.");
      const { auditAndHealVisualUi } = await import('../../visual-ui-healer.mjs');
      const outcome = auditAndHealVisualUi(sourceCode, targetFile || 'component.tsx');
      if (apply && safeTargetFile && outcome.fixCount > 0) {
        await fs.writeFile(safeTargetFile, outcome.patchedCode, 'utf8');
      }
      sendJson({ success: true, applied: Boolean(apply && outcome.fixCount > 0), ...outcome });
    } catch (err) {
      sendError(err.statusCode || 500, err);
    }
    return true;
  }

  return false;
}
