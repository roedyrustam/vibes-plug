/**
 * scripts/mcp/handlers/platform-tools.mjs
 * Profile management, SaaT dispatch, stack detection, audits, budgets, and telemetry MCP handlers.
 */

import path from 'node:path';

export const PLATFORM_TOOL_HANDLERS = {
  async vibes_detect_stack(args) {
    const targetDir = args?.targetDir || process.cwd();
    const apply = Boolean(args?.apply);
    const { detectProjectStack, applyDetectedSkills } = await import('../../project-detector.mjs');
    const outcome = await detectProjectStack(targetDir);
    if (apply) {
      outcome.installation = await applyDetectedSkills(targetDir, outcome.recommendedSkills);
    }
    if (args?.writeProfile) {
      const { generateWorkspaceProfile, writeWorkspaceProfile } = await import('../../lib/workspace-profile.mjs');
      const profile = await generateWorkspaceProfile(targetDir, { tier: args?.tier });
      const rcPath = await writeWorkspaceProfile(targetDir, profile);
      outcome.workspaceProfile = { written: true, path: rcPath, profile };
    }
    return JSON.stringify(outcome, null, 2);
  },

  async vibes_skill_dispatch(args, ctx) {
    const { dispatchSkillAction, dispatchSkillChain } = await ctx.loadEngine('skill-dispatcher');
    if (args?.action === 'chain') {
      const chainRes = await dispatchSkillChain(args?.skill || 'saas-launch-gate', args?.payload || {});
      return JSON.stringify(chainRes, null, 2);
    }
    const outcome = await dispatchSkillAction({
      skill: args?.skill,
      action: args?.action || 'blueprint',
      payload: args?.payload || {}
    });
    return JSON.stringify(outcome, null, 2);
  },

  async vibes_tool_profile(args, ctx) {
    const { action, profile } = args || {};
    const activeProfile = ctx.getActiveProfile();
    if (action === 'status') {
      const active = ctx.toolProfiles[activeProfile];
      const activeTools = ctx.getFilteredTools();
      return JSON.stringify({
        success: true,
        activeProfile,
        name: active.name,
        description: active.description,
        activeToolCount: activeTools.length,
        totalAvailableTools: ctx.tools.length,
        activeTools: activeTools.map((t) => t.name)
      }, null, 2);
    }
    if (action === 'list') {
      const list = Object.entries(ctx.toolProfiles).map(([k, v]) => ({
        id: k,
        name: v.name,
        description: v.description,
        toolCount: v.tools ? v.tools.length : ctx.tools.length,
        tools: v.tools || `All ${ctx.tools.length} tools`
      }));
      return JSON.stringify({ success: true, activeProfile, profiles: list }, null, 2);
    }
    if (action === 'set') {
      if (!profile) {
        throw new Error("Parameter 'profile' is required for action 'set'. Valid: " + Object.keys(ctx.toolProfiles).join(', '));
      }
      const prevProfile = activeProfile;
      const res = ctx.setActiveProfile(profile);
      if (!res.success) throw new Error(res.error);
      const profileChanged = prevProfile !== res.profile;
      if (profileChanged) ctx.emitNotification(ctx.createToolsListChangedNotification());
      return JSON.stringify({
        success: true,
        message: `Activated MCP tool profile '${res.profile}' (${res.profileInfo.name}). Context masking is now active.`,
        previousProfile: prevProfile,
        activeProfile: res.profile,
        profileChanged,
        notificationEmitted: profileChanged,
        toolCount: ctx.getFilteredTools(res.profile).length,
        tools: ctx.getFilteredTools(res.profile).map((t) => t.name)
      }, null, 2);
    }
    if (action === 'auto') {
      const rec = ctx.recommendToolProfileForContext({ filePath: args?.filePath, prompt: args?.prompt, code: args?.code });
      const prevProfile = activeProfile;
      const shouldApply = args?.apply !== false;
      let profileChanged = false;
      if (shouldApply && rec.profile !== prevProfile) {
        ctx.setActiveProfile(rec.profile);
        profileChanged = true;
        ctx.emitNotification(ctx.createToolsListChangedNotification());
      }
      const current = ctx.getActiveProfile();
      return JSON.stringify({
        success: true,
        recommendedProfile: rec.profile,
        reason: rec.reason,
        previousProfile: prevProfile,
        activeProfile: current,
        applied: shouldApply,
        profileChanged,
        notificationEmitted: profileChanged,
        toolCount: ctx.getFilteredTools(current).length,
        tools: ctx.getFilteredTools(current).map((t) => t.name)
      }, null, 2);
    }
    throw new Error(`Unknown action '${action}'. Valid: status, list, set, auto`);
  },

  async vibes_gemini_cache(args, ctx) {
    const targetDir = args?.targetDir || process.cwd();
    const ttlSeconds = Number(args?.ttlSeconds) || 7200;
    const { prepareGeminiCachePayload } = await ctx.loadEngine('gemini-runtime');
    return JSON.stringify(await prepareGeminiCachePayload({ rootDir: targetDir, ttlSeconds }), null, 2);
  },

  async vibes_gemini_budget(args, ctx) {
    const task = args?.task || 'System architecture audit';
    const { getGeminiThinkingConfig } = await ctx.loadEngine('gemini-runtime');
    return JSON.stringify(await getGeminiThinkingConfig(task), null, 2);
  },

  async vibes_run_benchmark(args) {
    const save = args?.save !== false;
    const { runBenchmarkSuite } = await import('../../benchmark-suite.mjs');
    return JSON.stringify(await runBenchmarkSuite({ json: true, quiet: true, save }), null, 2);
  },

  async vibes_git_hooks(args) {
    const action = args?.action || 'status';
    const targetDir = args?.targetDir || process.cwd();
    const { installGitHook, removeGitHook, checkHookStatus } = await import('../../git-hook-installer.mjs');
    if (action === 'install') return JSON.stringify(await installGitHook(targetDir), null, 2);
    if (action === 'remove') return JSON.stringify(await removeGitHook(targetDir), null, 2);
    return JSON.stringify(await checkHookStatus(targetDir), null, 2);
  },

  async vibes_optimize_budget(args) {
    const task = args?.task || args?.input || args?.prompt;
    if (!task) throw new Error("Argument 'task' is required.");
    const { optimizeThinkingBudget } = await import('../../token-budget-optimizer.mjs');
    return JSON.stringify(await optimizeThinkingBudget(task), null, 2);
  },

  async vibes_skill_drift(args) {
    const skillName = args?.skillName || args?.skill;
    const { auditEcosystem } = await import('../../skill-drift-monitor.mjs');
    const ecosystem = await auditEcosystem();
    if (skillName) {
      const single = ecosystem.skills.find((s) => s.skillName === skillName);
      if (!single) throw new Error(`Skill '${skillName}' not found in catalog.`);
      return JSON.stringify(single, null, 2);
    }
    return JSON.stringify(ecosystem, null, 2);
  },

  async vibes_terminal_monitor() {
    const { loadMonitorSnapshot } = await import('../../terminal-monitor.mjs');
    return JSON.stringify(await loadMonitorSnapshot(), null, 2);
  },

  async vibes_audit_tarball(args, ctx) {
    const fs = await import('node:fs/promises');
    const { auditTarball, generateIntegrityManifest, verifyIntegrityManifest } = await import('../../audit-tarball.mjs');
    const report = await auditTarball({ rootDir: ctx.pluginRoot });
    const manifestPath = path.join(ctx.pluginRoot, '.agents', 'security', 'integrity-manifest.json');
    if (args?.writeManifest) {
      const manifest = await generateIntegrityManifest(ctx.pluginRoot);
      await fs.mkdir(path.dirname(manifestPath), { recursive: true });
      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      report.manifestWritten = { path: manifestPath, fileCount: manifest.fileCount };
    }
    if (args?.verifyManifest) {
      report.integrityVerification = await verifyIntegrityManifest(manifestPath, ctx.pluginRoot);
      if (!report.integrityVerification.passed) report.passed = false;
    }
    return JSON.stringify(report, null, 2);
  },

  async vibes_audit_bloat(args, ctx) {
    const { auditSkillBloat } = await import('../../audit-skill-bloat.mjs');
    const report = await auditSkillBloat({
      skillsDir: ctx.skillsDir,
      maxTokens: args?.maxTokens,
      overlapThreshold: args?.overlapThreshold,
      top: args?.top
    });
    return JSON.stringify(report, null, 2);
  },

  async vibes_eval_skills(_args, ctx) {
    const { runSkillEval } = await import('../../eval-skills.mjs');
    return JSON.stringify(await runSkillEval({ rootDir: ctx.pluginRoot }), null, 2);
  }
};
