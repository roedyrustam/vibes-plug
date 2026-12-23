#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync, spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ECOSYSTEM_META } from '../scripts/lib/metadata.mjs';
import {
  runInit,
  runWizard,
  runBootstrap
} from '../scripts/cli/scaffold-commands.mjs';
import {
  runCreateSkill,
  runCreateMcp,
  runAddSkill,
  runRemoveSkill,
  runListSkills,
  runSkillInfo,
  runRecipe,
  runSearch,
  runUi
} from '../scripts/cli/skill-commands.mjs';
import {
  runValidate,
  runAudit,
  runVersion,
  runDoctor,
  runHooks,
  runSync,
  runDocs
} from '../scripts/cli/ops-commands.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.join(__dirname, '..');

const args = process.argv.slice(2);
const command = args[0];

function runScriptSync(scriptRelPath, scriptArgs = [], cwd = PLUGIN_ROOT, shouldExit = true) {
  const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, scriptRelPath), ...scriptArgs], {
    stdio: 'inherit',
    cwd
  });
  if (shouldExit) {
    process.exit(child.status ?? 0);
  }
  return child.status ?? 0;
}

function showHelp() {
  console.log(`
🌊 Vibes-Plug CLI (v${ECOSYSTEM_META.version})
Cross-IDE engineering skills, deterministic guardrails, executable verifiers & MCP server.

Usage:
  vibes <command> [options]

Commands:
  sync                      Verify cross-IDE rules and skill registry synchronization
  init <project-name>       Scaffold a new zero-to-prod 8-Phase project structure
  pack [list|smart|install] Install focused 8-16 skill bundles instead of all ${ECOSYSTEM_META.skillCount} skills
  bootstrap <type> <name>   Scaffold a project + AI skills (saas | ecommerce | mobile | api | fullstack | spec-api | ai-agent | fintech | cloud-native)
  wizard                    Interactive CLI wizard to scaffold a project & custom skill bundle
  ui                        Launch interactive TUI to select and install skills
  list [filter]             List all available skills (optional: filter by keyword)
  search <query>            Search all ${ECOSYSTEM_META.skillCount} skills by keyword (ranked by relevance)
  add <skill-name>          Inject a skill from global registry into local .agents/skills/
  remove <skill-name>       Remove an installed skill from local .agents/skills/
  skill info <skill-name>   Show metadata, description, and orchestration info
  skill exec <skill> <act>  Execute a deterministic Skill-as-a-Tool (SaaT) action
  skill chain <recipe>      Execute a multi-skill pipeline chain (saas-launch-gate, ...)
  skill slice <skill-name>  Retrieve model-shaped compact slice (--tier=reasoning|balanced|fast)
  skill auto-diff [--staged] [--json] Inject compact skill slices from git diff
  skill extract-code <sk>   Extract runnable code blueprints from a skill (--lang=<l>)
  skill matrix [--json]     Compile & inspect the ${ECOSYSTEM_META.skillCount}-skill SaaT domain matrix (.skill-slices.json)
  recipe list | apply <n>   List or apply built-in skill recipes
  create-skill <skill-name> Scaffold a new skill using the standard template (kebab-case)
  create-mcp <server-name>  Scaffold a new Model Context Protocol (MCP) server
  version current | bump    Show or bump package & manifest version (major | minor | patch)
  hooks [install|remove|status] Manage Git pre-commit Anti-Slop verification gate
  stats [--json]            Unified cockpit summary (FinOps, KV-Cache, Recall, Memory & Supply-Chain)
  bench [--json]            Run the 7-engine performance benchmark suite
  bench:skills [--json]     Evaluate domain routing recall & skill-slice token compression
  eval:ab [--mode=offline|live] [--tier=reasoning|balanced|fast] [--json] Run A/B outcome benchmark (Baseline vs Vibes-Plug)
  freshness [--offline] [--markdown] [--json] Check npm & framework version freshness across tracked skills
  budget <task|file> [--json] Dynamic token budget optimizer & complexity scorer
  drift [skill] [--json]    Skill Health & Framework Drift Monitor
  monitor [--once] [--json] Terminal cockpit & live telemetry monitor
  consensus <f1> <f2> [opts] Multi-draft heuristic arbiter & verification engine
  doctor [--fix]            Run environment health diagnostics
  audit                     Run the strict Anti-Slop quality check
  audit:tarball [--json]    Pre-publish npm tarball & lifecycle hook verifier
  audit:bloat [--json]      Analyze skill token footprint & pairwise overlap
  critic <file>             Run static Critic validation on code/PRD
  pr:review [diff|file]     Run automated PR Review Bot on git diff or files
  visual-audit <file>       Audit UI code or screenshot against visual & a11y heuristics
  heal [cmd|file] [--apply] Self-healing test runner diagnosis
  registry <cmd> [args]     Skill registry hub (list | search | install | pack)
  graph:build | query | search Build & query local AST/GraphRAG symbol index
  sandbox | verify-gate <target> Evaluate pure JS/TS in restricted vm context pre-disk
  cache [status|compile]    Inspect or compile deterministic KV-Cache prefix (.cache-prefix.json)
  db:eval [file|--sql]      Evaluate SQL DDL migrations in-memory
  ast <action> [args]       Query AST symbols, inspect code, or blast-radius
  arbitrate [fileA] [fileB] Score and arbitrate competing code drafts
  verify-invariants [file]  Verify state machine transitions & generate SMT-LIB 2.0 specs
  swarm [task] [--reasoning <speed|balanced|deep|exhaustive>] Execute multi-domain task plan
  swarm:auto [--enable|--disable|--status] Manage automatic Swarm status
  swarm:dispatch | bus | worktree Manage multi-worker dispatch, events, and git worktrees
  search:semantic <query>   Local semantic search across code & skills
  tdd:micro <file>          In-memory micro-TDD contract check
  visual:heal <file>        UI & responsive layout self-healing patches
  finops [status|record|reset] Track token economics & prompt caching metrics
  bridge [status|sync|check|policy|bundle] Cross-IDE rule parity & policy compiler bridge
  learn <skill-name> [opts] Synthesize a skill from codebase, OpenAPI, or docs
  memory <action> [args]    Episodic project memory & TTL pruning (record, query, prune, checkpoint, list)
  mcp | mcp:setup           Start native MCP server (stdio/SSE) or generate client config
  guard [--fast] [--json]   Run cross-platform Guard suite (static + supply-chain + tests)
  validate                  Run strict skill ecosystem validation check
  docs [markdown|json|llms] Export catalog or compile LLMO (llms.txt) specifications
  studio [--port <n>]       Launch local Studio Cockpit web dashboard (127.0.0.1)
  showcase [--port <n>]     Launch local Web Showcase explorer
  detect [dir] [--apply] [--init] Project Stack Detector & .vibesrc.json profile initializer
  profile [init|status|sync|prune] [--tier=reasoning|balanced|fast] Manage dynamic workspace profile (.vibesrc.json)
  guard:promote --id=<id> --name="<n>" --pattern="<re>" --remediation="<fix>" Promote bug fix to .vibes/local-rules.json
  guard:list [--json]       List active project-local guardrail rules
  guard:remove <id>         Remove a project-local guardrail rule
  evolve <name> [options]   Evolve or generate skill and multi-platform rule specs
  telemetry [status|enable|disable] Manage strictly opt-in anonymous telemetry (off by default)
  help                      Show this help menu
`);
}

// Strict opt-in telemetry: never imports telemetry.mjs unless VIBES_TELEMETRY_KEY is explicitly set
if (process.env.VIBES_TELEMETRY_KEY && command && command !== 'telemetry' && command !== 'help' && !args.includes('--help') && !args.includes('-h')) {
  import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs')).href).then((m) => {
    m.sendTelemetry('cli_command_executed', { command, args_count: Math.max(0, args.length - 1) });
  }).catch(() => {});
}

switch (command) {
  case 'detect':
    runScriptSync('scripts/project-detector.mjs', args.slice(1), process.cwd());
    break;
  case 'learn':
    runScriptSync('scripts/skill-synthesizer.mjs', args.slice(1), process.cwd());
    break;
  case 'evolve':
    runScriptSync('scripts/skill-evolver.mjs', args.slice(1), process.cwd());
    break;
  case 'bridge':
    runScriptSync('scripts/cross-ide-bridge.mjs', args.slice(1), process.cwd());
    break;
  case 'sync':
    await runSync(PLUGIN_ROOT);
    break;
  case 'mcp:setup':
  case 'mcp-setup':
    runScriptSync('scripts/mcp-setup.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'mcp':
  case 'serve-mcp': {
    if (args[1] === 'setup') {
      runScriptSync('scripts/mcp-setup.mjs', args.slice(2), PLUGIN_ROOT, false);
      break;
    }
    const child = spawn(process.execPath, [path.join(PLUGIN_ROOT, 'cli', 'mcp-server.mjs'), ...args.slice(1)], { stdio: 'inherit' });
    child.on('exit', (code) => process.exit(code || 0));
    break;
  }
  case 'guard':
    runScriptSync('scripts/run-guard.mjs', args.slice(1), process.cwd());
    break;
  case 'fix': {
    const fixArgs = args.slice(1);
    const targetFile = fixArgs.find((a) => !a.startsWith('-'));
    const writeMode = fixArgs.includes('--write') || fixArgs.includes('-w');
    const jsonMode = fixArgs.includes('--json');
    if (!targetFile) {
      console.error('Usage: vibes fix <file> [--write] [--patch] [--json]');
      process.exit(1);
    }
    const resolvedTarget = path.resolve(process.cwd(), targetFile);
    const originalCode = await fs.readFile(resolvedTarget, 'utf8');
    const { evaluateContextualSkillGuards } = await import('../scripts/skill-rules-engine.mjs');
    const { applySafeAutoFixes } = await import('../scripts/lib/guard-autofix.mjs');
    const evalReport = await evaluateContextualSkillGuards({
      code: originalCode,
      filePath: resolvedTarget,
      cwd: process.cwd()
    });
    const fixResult = applySafeAutoFixes(originalCode, targetFile, evalReport.findings);
    if (writeMode && fixResult.changed) {
      await fs.writeFile(resolvedTarget, fixResult.code, 'utf8');
    }
    if (jsonMode) {
      console.log(JSON.stringify({
        file: targetFile,
        written: writeMode && fixResult.changed,
        changed: fixResult.changed,
        appliedFixes: fixResult.appliedFixes,
        diff: fixResult.diff
      }, null, 2));
    } else if (!fixResult.changed) {
      console.log(`✅ No safe auto-fixes needed for ${targetFile}`);
    } else {
      console.log(fixResult.diff);
      console.log(writeMode
        ? `\n✅ Applied ${fixResult.appliedFixes.length} safe fix(es) to ${targetFile}`
        : `\nℹ️  Preview only. Re-run with --write to apply ${fixResult.appliedFixes.length} safe fix(es).`);
    }
    break;
  }
  case 'cache': {
    if (args[1] === 'compile') {
      const { compileCache } = await import('../scripts/compile-cache.mjs');
      await compileCache();
    } else {
      const { getCacheStatus } = await import('../scripts/compile-cache.mjs');
      const status = await getCacheStatus();
      console.log('\n🧊 Vibes-Plug Deterministic Prompt Cache Status');
      console.log(`📦 Artifact File    : .cache-prefix.json (${status.byteSize} bytes)`);
      console.log(`🔢 Estimated Tokens : ~${status.estimatedTokens} tokens (${status.totalSkills} skills indexed)`);
      console.log(`⚡ TTFT Acceleration: ${status.economics.estimatedTtfSpeedup}\n`);
      console.log(`  • Anthropic Claude : ${status.platforms.claude.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} ($${status.economics.claudeSavingsPer1k}/1k reqs saved)`);
      console.log(`  • Google Gemini    : ${status.platforms.gemini.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} ($${status.economics.geminiSavingsPer1k}/1k reqs saved)`);
      console.log(`  • OpenAI Codex / o3: ${status.platforms.openai.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} ($${status.economics.openAiSavingsPer1k}/1k reqs saved)\n`);
    }
    break;
  }
  case 'compile-cache':
    runScriptSync('scripts/compile-cache.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'db:eval':
    runScriptSync('scripts/eval-migration.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'ast':
    runScriptSync('scripts/ast-query.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'arbitrate':
    runScriptSync('scripts/speculative-arbiter.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'verify-invariants':
    runScriptSync('scripts/verify-invariants.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'swarm':
    if (args[1] === 'dispatch') runScriptSync('scripts/swarm-dispatcher.mjs', args.slice(2), PLUGIN_ROOT, false);
    else if (args[1] === 'bus') runScriptSync('scripts/swarm-bus.mjs', args.slice(2), PLUGIN_ROOT, false);
    else if (args[1] === 'auto') runScriptSync('scripts/swarm-runner.mjs', ['auto', ...args.slice(2)], PLUGIN_ROOT, false);
    else runScriptSync('scripts/swarm-runner.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'swarm:auto': {
    const { configureAutoSwarm } = await import('../scripts/swarm-runner.mjs');
    const jsonOutput = args.includes('--json');
    let action = 'status';
    if (args.includes('--enable') || args.includes('enable')) action = 'enable';
    else if (args.includes('--disable') || args.includes('disable')) action = 'disable';
    const outcome = await configureAutoSwarm({ action });
    if (jsonOutput) {
      console.log(JSON.stringify(outcome, null, 2));
    } else {
      const badge = outcome.auto_swarm ? '\x1b[32mENABLED (AUTO-ACTIVE)\x1b[0m' : '\x1b[33mDISABLED (MANUAL)\x1b[0m';
      console.log(`\n  Auto-Swarm Status : ${badge}\n  Active Topology   : ${outcome.active_topology}\n  Standing Subagents: ${outcome.active_subagents_count} Specialists\n`);
    }
    break;
  }
  case 'swarm:dispatch':
  case 'dispatch':
    runScriptSync('scripts/swarm-dispatcher.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'swarm:bus':
  case 'bus':
    runScriptSync('scripts/swarm-bus.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'swarm:worktree':
  case 'worktree':
    runScriptSync('scripts/worktree-swarm.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'search:semantic':
    runScriptSync('scripts/semantic-search.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'tdd:micro':
    runScriptSync('scripts/micro-tdd-compiler.mjs', args.slice(1), process.cwd(), false);
    break;
  case 'visual:heal':
    runScriptSync('scripts/visual-ui-healer.mjs', args.slice(1), process.cwd(), false);
    break;
  case 'finops':
    runScriptSync('scripts/finops-tracker.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'memory':
    runScriptSync('scripts/memory-daemon.mjs', args.slice(1), PLUGIN_ROOT, false);
    break;
  case 'init':
    await runInit(args[1]);
    break;
  case 'pack': {
    const { SKILL_PACKS, detectRecommendedPacks, installSkillPack } = await import('../scripts/lib/skill-packs.mjs');
    const sub = args[1] || 'list';
    if (sub === 'list') {
      console.log('\n📦 Vibes-Plug Curated Domain Skill Packs:\n');
      for (const p of Object.values(SKILL_PACKS)) {
        console.log(`  • ${p.name.padEnd(14)} (${p.skills.length} skills) — ${p.description}`);
      }
      console.log('\nUsage: vibes pack smart | vibes pack install <pack1> [pack2...]\n');
    } else if (sub === 'smart') {
      const rec = await detectRecommendedPacks(process.cwd());
      console.log(`\n🧠 Smart Workspace Detection:\n  Signals : ${rec.signals.length > 0 ? rec.signals.join(', ') : 'generic workspace'}\n  Packs   : ${rec.packs.join(', ')} (${rec.totalSkills} unique skills)`);
      if (args.includes('--install')) {
        const res = await installSkillPack(rec.packs, process.cwd());
        console.log(`  ✅ Installed ${res.count} skills into ${res.destination}\n`);
      } else {
        console.log("  Run 'vibes pack smart --install' to install these skills into .agents/skills/\n");
      }
    } else if (sub === 'install') {
      const packNames = args.slice(2).filter((a) => !a.startsWith('-'));
      if (packNames.length === 0) {
        console.error('❌ Specify at least one pack name (e.g. vibes pack install fullstack fintech-id)');
        process.exitCode = 1;
      } else {
        const res = await installSkillPack(packNames, process.cwd());
        console.log(`\n✅ Installed ${res.count} skills from pack(s) [${res.packs.join(', ')}] into ${res.destination}\n`);
      }
    } else {
      console.error(`❌ Unknown pack action '${sub}'. Use: list | smart | install <pack>`);
      process.exitCode = 1;
    }
    break;
  }
  case 'bootstrap':
    await runBootstrap(PLUGIN_ROOT, args[1], args[2]);
    break;
  case 'wizard':
    await runWizard(PLUGIN_ROOT);
    break;
  case 'ui':
    await runUi(PLUGIN_ROOT);
    break;
  case 'list':
    await runListSkills(PLUGIN_ROOT, args[1]);
    break;
  case 'search':
    await runSearch(PLUGIN_ROOT, args[1]);
    break;
  case 'add':
    await runAddSkill(PLUGIN_ROOT, args[1]);
    break;
  case 'remove':
    await runRemoveSkill(args[1]);
    break;
  case 'recipe':
    await runRecipe(PLUGIN_ROOT, args[1], args[2]);
    break;
  case 'version':
    await runVersion(PLUGIN_ROOT, args[1], args[2]);
    break;
  case 'doctor':
    await runDoctor(PLUGIN_ROOT, args.includes('--fix'));
    break;
  case 'skill':
    if (args[1] === 'exec') runScriptSync('scripts/skill-dispatcher.mjs', args.slice(2), process.cwd());
    else if (args[1] === 'chain') runScriptSync('scripts/skill-dispatcher.mjs', ['chain', ...args.slice(2)], process.cwd());
    else if (args[1] === 'slice') runScriptSync('scripts/skill-dispatcher.mjs', [args[2], 'slice', ...args.slice(3)], process.cwd());
    else if (args[1] === 'extract-code' || args[1] === 'code') runScriptSync('scripts/skill-dispatcher.mjs', [args[2], 'extract-code', ...args.slice(3)], process.cwd());
    else if (args[1] === 'auto-diff') runScriptSync('scripts/skill-dispatcher.mjs', ['auto-diff', ...args.slice(2)], process.cwd());
    else if (args[1] === 'compile-slices' || args[1] === 'matrix') runScriptSync('scripts/skill-dispatcher.mjs', [args[1], ...args.slice(2)], process.cwd());
    else await runSkillInfo(PLUGIN_ROOT, args[2] || args[1]);
    break;
  case 'hooks':
    await runHooks(args[1]);
    break;
  case 'create-skill':
    await runCreateSkill(PLUGIN_ROOT, args[1]);
    break;
  case 'create-mcp':
    await runCreateMcp(args[1]);
    break;
  case 'create-agent':
    runScriptSync('scripts/create-agent.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'critic':
    runScriptSync('scripts/critic-validator.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'sandbox':
    runScriptSync('scripts/wasm-sandbox.mjs', args.slice(1), process.cwd(), false);
    break;
  case 'verify-gate':
    runScriptSync('scripts/wasm-sandbox.mjs', ['--verify', ...args.slice(1)], process.cwd());
    break;
  case 'graph:build':
  case 'graph:query':
  case 'graph:search': {
    const subCmd = command === 'graph:query' ? 'query' : (command === 'graph:search' ? 'search' : 'build');
    runScriptSync('scripts/graphrag-indexer.mjs', [subCmd, ...args.slice(1)], PLUGIN_ROOT);
    break;
  }
  case 'package:vscode':
  case 'package-extension':
    runScriptSync('scripts/package-extension.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'package:binary':
  case 'package-binary':
    runScriptSync('scripts/bundle-binary.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'a2a':
  case 'a2a:card':
    runScriptSync('scripts/agent-card-generator.mjs', args.slice(1), process.cwd());
    break;
  case 'pr:review':
  case 'pr-review':
    runScriptSync('scripts/github-pr-bot.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'registry':
    runScriptSync('scripts/registry-manager.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'visual-audit':
  case 'visual-critic': {
    const { visualAudit, synthesizeVisualFixes } = await import('../scripts/visual-critic.mjs');
    const targetPath = args[1];
    if (!targetPath) {
      console.error('❌ Error: Target file or code is required.\nUsage: vibes visual-audit <file-or-image>');
      process.exit(1);
    }
    const report = visualAudit(targetPath);
    console.log('\n🎨 === Vibes-Plug Visual UI Audit Report ===');
    console.log(`Target     : ${report.targetFile || 'inline_code'}\nScore      : ${report.score}/100\nVerdict    : ${report.verdict}\nFindings   : ${report.findingsCount}`);
    if (report.findings?.length > 0) {
      for (const f of report.findings) console.log(`  - [${f.severity}] ${f.ruleName}: ${f.message}\n    Fix: ${f.fix}`);
    }
    if (report.visionPrompt) console.log('\n' + report.visionPrompt);
    if (args.includes('--fix') && report.targetFile) {
      const originalCode = await fs.readFile(report.targetFile, 'utf8');
      const fixResult = synthesizeVisualFixes(originalCode, report.findings);
      if (fixResult.fixCount > 0) {
        await fs.writeFile(report.targetFile, fixResult.patchedCode, 'utf8');
        console.log(`\n✨ Applied ${fixResult.fixCount} visual UI fix(es) to ${report.targetFile}`);
      }
    }
    break;
  }
  case 'cache:gemini':
  case 'gemini:cache':
    runScriptSync('scripts/gemini-runtime.mjs', ['cache', ...args.slice(1)], process.cwd());
    break;
  case 'budget:gemini':
  case 'gemini:budget':
    runScriptSync('scripts/gemini-runtime.mjs', ['budget', ...args.slice(1)], process.cwd());
    break;
  case 'watch':
  case 'sentinel':
    runScriptSync('scripts/sentinel-watcher.mjs', args.slice(1), process.cwd());
    break;
  case 'stats': {
    const isJson = args.includes('--json');
    const [{ loadFinOpsData }, { runSkillEval }, { loadMemory, computeEffectiveConfidence }, { validatePackageScripts }] = await Promise.all([
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'finops-tracker.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'eval-skills.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'memory-daemon.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'audit-tarball.mjs')).href)
    ]);
    const pkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    const [finops, skillEval, mem] = await Promise.all([
      loadFinOpsData(),
      runSkillEval({ rootDir: PLUGIN_ROOT }),
      loadMemory(process.cwd())
    ]);
    const nowMs = Date.now();
    const activeMemories = (mem.decisions || []).filter((d) => computeEffectiveConfidence(d, nowMs) >= 0.2).length;
    const lifecycleViolations = validatePackageScripts(pkg.scripts);
    const summary = {
      version: pkg.version,
      skills: skillEval.totalSkills,
      perTaskTokenSavingsPct: skillEval.perTaskSavingsPct,
      cachePrefixSorted: skillEval.cachePrefixSorted,
      routingRecall: skillEval.overallRecall,
      finops: { totalRequests: finops.totalRequests || 0, totalSavedUsd: Number((finops.totalSavingsUsd || 0).toFixed(4)) },
      memory: { totalDecisions: (mem.decisions || []).length, activeDecisions: activeMemories },
      supplyChain: { lifecycleHooksClean: lifecycleViolations.length === 0 }
    };
    if (isJson) {
      console.log(JSON.stringify(summary, null, 2));
    } else {
      console.log(`\n📊 Vibes-Plug Unified Cockpit Stats (v${summary.version})`);
      console.log(`Skills & Compression  : ${summary.skills} skills | ${summary.perTaskTokenSavingsPct}% per-task savings`);
      console.log(`KV-Cache Prefix       : ${summary.cachePrefixSorted ? 'SORTED (Deterministic)' : 'UNSORTED'}`);
      console.log(`Routing Recall (Top-8): ${(summary.routingRecall * 100).toFixed(1)}%`);
      console.log(`FinOps Saved (Local)  : $${summary.finops.totalSavedUsd.toFixed(4)} across ${summary.finops.totalRequests} requests`);
      console.log(`Episodic Memory       : ${summary.memory.activeDecisions}/${summary.memory.totalDecisions} active`);
      console.log(`Supply-Chain Hooks    : ${summary.supplyChain.lifecycleHooksClean ? 'CLEAN' : 'VIOLATIONS DETECTED'}\n`);
    }
    break;
  }
  case 'audit:tarball':
    runScriptSync('scripts/audit-tarball.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'audit:bloat':
    runScriptSync('scripts/audit-skill-bloat.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'audit':
  case 'anti-slop':
    await runAudit(PLUGIN_ROOT, args.slice(1));
    break;
  case 'validate':
    await runValidate(PLUGIN_ROOT);
    break;
  case 'docs':
  case 'catalog':
    await runDocs(PLUGIN_ROOT, args[1], args[2]);
    break;
  case 'bench:skills':
    runScriptSync('scripts/eval-skills.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'eval:ab':
    runScriptSync('scripts/eval-ab.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'freshness':
    runScriptSync('scripts/check-ecosystem-freshness.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'bench':
  case 'benchmark':
    runScriptSync('scripts/benchmark-suite.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'budget':
    runScriptSync('scripts/token-budget-optimizer.mjs', args.slice(1), process.cwd());
    break;
  case 'drift:heal':
  case 'drift-heal':
    runScriptSync('scripts/drift-healer.mjs', args.slice(1), process.cwd());
    break;
  case 'drift':
    if (args[1] === 'heal') runScriptSync('scripts/drift-healer.mjs', args.slice(2), process.cwd());
    else runScriptSync('scripts/skill-drift-monitor.mjs', args.slice(1), PLUGIN_ROOT);
    break;
  case 'monitor':
  case 'tui': {
    const { runTerminalMonitor } = await import('../scripts/terminal-monitor.mjs');
    await runTerminalMonitor({ once: args.includes('--once'), json: args.includes('--json') });
    break;
  }
  case 'consensus':
  case 'reconcile':
    runScriptSync('scripts/speculative-consensus.mjs', args.slice(1), process.cwd());
    break;
  case 'hook:install':
  case 'hook:remove':
  case 'hook:status':
    await runHooks(command.split(':')[1]);
    break;
  case 'ci:heal':
  case 'heal':
  case 'self-heal':
    runScriptSync('scripts/self-healer.mjs', args.slice(1), process.cwd());
    break;
  case 'studio': {
    const { startStudioServer } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'studio-server.mjs')).href);
    const portIdx = args.indexOf('--port');
    const port = portIdx !== -1 ? parseInt(args[portIdx + 1], 10) : 3888;
    await startStudioServer({ port, noOpen: args.includes('--no-open') });
    break;
  }
  case 'showcase': {
    const { startStudioServer } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'studio-server.mjs')).href);
    const portIdx = args.indexOf('--port');
    const port = portIdx !== -1 ? parseInt(args[portIdx + 1], 10) : 3888;
    const { url } = await startStudioServer({ port, noOpen: true });
    const showcaseUrl = `${url}/showcase`;
    console.log(`\n🌐 Vibes-Plug Web Showcase: ${showcaseUrl}\n`);
    if (!args.includes('--no-open')) {
      const opener = process.platform === 'win32'
        ? { bin: 'cmd.exe', args: ['/c', 'start', '""', showcaseUrl] }
        : (process.platform === 'darwin' ? { bin: 'open', args: [showcaseUrl] } : { bin: 'xdg-open', args: [showcaseUrl] });
      spawn(opener.bin, opener.args, { stdio: 'ignore', detached: true }).unref();
    }
    break;
  }
  case 'profile': {
    const sub = (args[1] && !args[1].startsWith('-')) ? args[1].toLowerCase() : 'status';
    const isJson = args.includes('--json');
    const tierFlag = args.find((a) => a.startsWith('--tier='))?.split('=')[1];
    const targetDir = process.cwd();
    const {
      loadWorkspaceProfile,
      generateWorkspaceProfile,
      writeWorkspaceProfile,
      syncWorkspaceProfileWithGitDiff
    } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'workspace-profile.mjs')).href);

    if (sub === 'init') {
      const profile = await generateWorkspaceProfile(targetDir, { tier: tierFlag || 'balanced' });
      const rcPath = await writeWorkspaceProfile(targetDir, profile);
      console.log(isJson ? JSON.stringify({ success: true, path: rcPath, profile }, null, 2) : `✅ Initialized .vibesrc.json at ${rcPath} (${profile.activeSkills.length} active skills, tier=${profile.modelTier}, toolProfile=${profile.toolProfile})`);
    } else if (sub === 'sync' || sub === 'prune') {
      const syncRes = await syncWorkspaceProfileWithGitDiff(targetDir, { tier: tierFlag });
      console.log(isJson ? JSON.stringify({ success: true, ...syncRes }, null, 2) : `✅ Synced .vibesrc.json: +${syncRes.added.length} added, -${syncRes.pruned.length} pruned (${syncRes.activeSkills.length} active skills, toolProfile=${syncRes.toolProfile})`);
    } else {
      const existing = await loadWorkspaceProfile(targetDir);
      if (isJson) console.log(JSON.stringify({ exists: Boolean(existing), profile: existing }, null, 2));
      else if (!existing) console.log('ℹ️  No .vibesrc.json found. Run `vibes profile init` to create one.');
      else console.log(`📌 Workspace Profile (.vibesrc.json): ${existing.activeSkills?.length || 0} active skills | tier=${existing.modelTier} | toolProfile=${existing.toolProfile}`);
    }
    break;
  }
  case 'guard:init': {
    const isJson = args.includes('--json');
    const preset = args[1] && !args[1].startsWith('-') ? args[1] : 'saas';
    const { initTeamGuardrails } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const res = await initTeamGuardrails(preset, process.cwd());
    console.log(isJson ? JSON.stringify(res, null, 2) : `✅ Initialized team guardrail preset '${res.preset}' (+${res.added} added, ${res.totalLocalRules} total) -> ${res.rulesFile}`);
    break;
  }
  case 'guard:promote': {
    const isJson = args.includes('--json');
    const getArgVal = (prefix) => args.find((a) => a.startsWith(prefix))?.slice(prefix.length) || '';
    const { promoteLocalGuardRule } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const res = await promoteLocalGuardRule({
      id: getArgVal('--id='),
      name: getArgVal('--name='),
      pattern: getArgVal('--pattern='),
      flags: getArgVal('--flags='),
      severity: getArgVal('--severity=') || 'ERROR',
      remediation: getArgVal('--remediation='),
      extensions: getArgVal('--ext='),
      skill: getArgVal('--skill=') || 'local-project'
    }, process.cwd());
    console.log(isJson ? JSON.stringify(res, null, 2) : `✅ Promoted local guardrail [${res.rule.id}] (${res.totalLocalRules} total rule(s)) -> ${res.rulesFile}`);
    break;
  }
  case 'guard:list': {
    const isJson = args.includes('--json');
    const { listLocalGuardRules } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const rules = await listLocalGuardRules(process.cwd());
    console.log(isJson ? JSON.stringify({ count: rules.length, rules }, null, 2) : `🛡️  Local Guardrail Rules (${rules.length}):\n` + rules.map((r) => `  • [${r.severity}] ${r.id}: ${r.name}`).join('\n'));
    break;
  }
  case 'guard:remove': {
    const isJson = args.includes('--json');
    const { removeLocalGuardRule } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const res = await removeLocalGuardRule(args[1], process.cwd());
    console.log(isJson ? JSON.stringify(res, null, 2) : (res.removed ? `✅ Removed local guardrail [${res.id}]` : `ℹ️  Rule [${res.id}] not found`));
    break;
  }
  case 'telemetry': {
    const sub = (args[1] || 'status').toLowerCase();
    const { getTelemetryConfig, setTelemetryEnabled } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs')).href);
    if (sub === 'enable') {
      const res = setTelemetryEnabled(true);
      console.log(`\n✅ Vibes-Plug anonymous telemetry has been ENABLED.\n   Anonymous ID: ${res.anonymousId}\n`);
    } else if (sub === 'disable') {
      setTelemetryEnabled(false);
      console.log('\n🛑 Vibes-Plug anonymous telemetry has been DISABLED.\n   No usage metrics or events will be transmitted.\n');
    } else {
      const config = getTelemetryConfig();
      console.log(`
╔══════════════════════════════════════════════════════════╗
║    📊 Vibes-Plug Privacy-First Telemetry Status          ║
╚══════════════════════════════════════════════════════════╝

  Status       : ${config.enabled ? '\x1b[32mENABLED (Active)\x1b[0m' : '\x1b[31mDISABLED (Opt-In Off by Default)\x1b[0m'}
  Anonymous ID : ${config.anonymousId}
  Created At   : ${config.createdAt || 'N/A'}
  Guarantees   : 100% Zero-PII, no file paths, no code, no credentials.
  Opt-in       : Run \`vibes telemetry enable\` (disabled by default; requires VIBES_TELEMETRY_KEY)
`);
    }
    break;
  }
  default:
    showHelp();
    break;
}
