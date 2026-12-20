#!/usr/bin/env node

/**
 * Vibes-Plug Cross-Platform Sovereign Guard Orchestrator (scripts/run-guard.mjs)
 *
 * Supports two modes:
 *   1. Self-check mode (default inside PLUGIN_ROOT or via `--self`):
 *      Synchronizes deterministic artifacts and runs the internal Vibes-Plug verification gates.
 *   2. Consumer mode (default outside PLUGIN_ROOT or via `--target=<dir>`):
 *      Audits a target application repo with Anti-Slop, contextual skill AST checks,
 *      and team `.vibes/local-rules.json` guardrails, with SARIF v2.1.0 & GitHub annotations.
 *
 * Usage:
 *   node scripts/run-guard.mjs [--self] [--target=<dir>] [--fast] [--no-strict] [--json] [--format=text|json|sarif|github] [--sarif-out=<path>]
 *   vibes guard [--self] [--target=<dir>] [--fast] [--no-strict] [--json] [--format=text|json|sarif|github] [--sarif-out=<path>]
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { compileCache } from './compile-cache.mjs';
import { compileSkillSlices } from './compile-skill-slices.mjs';
import { evaluateContextualSkillGuards } from './skill-rules-engine.mjs';
import { guardReportToFindings, toGithubAnnotations, toSarifReport } from './lib/sarif-reporter.mjs';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

const SUPPORTED_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts',
  '.sql', '.py', '.go', '.rs', '.vue', '.svelte',
  '.prisma', '.yml', '.yaml', '.css'
]);
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '.next', '.nuxt', 'coverage', '.turbo', '.agents', 'out']);
const MAX_SCAN_FILES = 500;

async function collectSourceFiles(rootDir, maxFiles = MAX_SCAN_FILES) {
  const results = [];
  async function walk(dir) {
    if (results.length >= maxFiles) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (results.length >= maxFiles) break;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        await walk(path.join(dir, entry.name));
      } else if (entry.isFile() && SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
        results.push(path.join(dir, entry.name));
      }
    }
  }
  await walk(rootDir);
  return results;
}

async function runNodeGate(id, scriptRelPath, args = [], cwd = PLUGIN_ROOT) {
  const start = performance.now();
  try {
    await execFileAsync(process.execPath, [path.join(PLUGIN_ROOT, scriptRelPath), ...args], {
      cwd,
      maxBuffer: 25 * 1024 * 1024
    });
    return {
      id,
      passed: true,
      durationMs: Math.round(performance.now() - start)
    };
  } catch (err) {
    return {
      id,
      passed: false,
      durationMs: Math.round(performance.now() - start),
      error: (err.stderr || err.stdout || err.message || 'Gate failed').toString().trim().slice(0, 600)
    };
  }
}

export async function runConsumerGuard(options = {}) {
  const targetDir = path.resolve(options.targetDir || process.cwd());
  const strict = options.strict !== false;
  const startTotal = performance.now();
  const stages = [];
  const findings = [];

  // Stage 1: Anti-Slop static gate against the target directory
  const antiSlopArgs = [targetDir];
  if (strict) antiSlopArgs.push('--strict');
  const antiSlopResult = await runNodeGate('anti-slop', 'scripts/check-anti-slop.js', antiSlopArgs, targetDir);
  stages.push(antiSlopResult);
  if (!antiSlopResult.passed && antiSlopResult.error) {
    findings.push({
      skill: 'anti-slop',
      ruleId: 'ANTI_SLOP_GATE',
      severity: 'ERROR',
      name: antiSlopResult.error.split(/\r?\n/)[0],
      remediation: 'Resolve Anti-Slop gate findings in the target repository.',
      filePath: path.basename(targetDir) || '.',
      line: 1
    });
  }

  // Stage 2: Contextual Skill, Structural AST & Local-Rules Guardrails
  const astStart = performance.now();
  const files = await collectSourceFiles(targetDir);
  let astErrors = 0;
  let astWarnings = 0;
  for (const absPath of files) {
    let code;
    try {
      code = await fs.readFile(absPath, 'utf8');
    } catch {
      continue;
    }
    const relPath = path.relative(targetDir, absPath).replace(/\\/g, '/');
    const report = await evaluateContextualSkillGuards({ code, filePath: relPath, cwd: targetDir });
    for (const f of report.findings || []) {
      findings.push({ ...f, filePath: f.filePath || relPath });
      if (f.severity === 'ERROR') astErrors++;
      else if (f.severity === 'WARN') astWarnings++;
    }
  }
  const astPassed = astErrors === 0 && (!strict || astWarnings === 0);
  stages.push({
    id: `contextual-ast-guards (${files.length} files)`,
    passed: astPassed,
    durationMs: Math.round(performance.now() - astStart),
    ...(astPassed ? {} : { error: `${astErrors} error(s), ${astWarnings} warning(s)` })
  });

  const failedStages = stages.filter(s => !s.passed);
  return {
    passed: failedStages.length === 0,
    mode: 'consumer',
    targetDir,
    filesScanned: files.length,
    totalDurationMs: Math.round(performance.now() - startTotal),
    passedCount: stages.length - failedStages.length,
    totalGates: stages.length,
    stages,
    findings
  };
}

export async function runGuard(options = {}) {
  const fast = options.fast === true;
  const startTotal = performance.now();
  const stages = [];

  // Stage 1: Deterministic Artifact Synchronization (In-Process)
  const syncStart = performance.now();
  await compileCache({ quiet: true });
  await compileSkillSlices();
  stages.push({
    id: 'artifact-sync (cache-prefix + skill-slices)',
    passed: true,
    durationMs: Math.round(performance.now() - syncStart)
  });

  // Stage 2: Parallel Static, Supply-Chain & Invariant Gates
  const parallelGates = [
    ['audit-graph', 'scripts/audit-graph.mjs', []],
    ['validate-skills', 'scripts/validate-skills.mjs', []],
    ['verify-snippets', 'scripts/verify-skill-snippets.mjs', []],
    ['anti-slop-strict', 'scripts/check-anti-slop.js', ['--strict']],
    ['audit-tarball', 'scripts/audit-tarball.mjs', ['--json']],
    ['eval-skills', 'scripts/eval-skills.mjs', ['--json']],
    ['eval-migration', 'scripts/eval-migration.mjs', []],
    ['verify-invariants', 'scripts/verify-invariants.mjs', []]
  ];

  const parallelResults = await Promise.all(
    parallelGates.map(([id, script, gateArgs]) => runNodeGate(id, script, gateArgs))
  );
  stages.push(...parallelResults);

  // Stage 3: Full CLI Integration Test Suite (unless --fast)
  if (!fast) {
    const cliTestStart = performance.now();
    try {
      await execFileAsync(process.execPath, ['--test', path.join(PLUGIN_ROOT, 'scripts/test-cli.mjs')], {
        cwd: PLUGIN_ROOT,
        maxBuffer: 50 * 1024 * 1024
      });
      stages.push({
        id: 'test-cli-suite',
        passed: true,
        durationMs: Math.round(performance.now() - cliTestStart)
      });
    } catch (err) {
      stages.push({
        id: 'test-cli-suite',
        passed: false,
        durationMs: Math.round(performance.now() - cliTestStart),
        error: (err.stderr || err.stdout || err.message || 'CLI test suite failed').toString().trim().slice(-600)
      });
    }
  }

  const failedStages = stages.filter(s => !s.passed);
  return {
    passed: failedStages.length === 0,
    mode: fast ? 'fast' : 'full',
    totalDurationMs: Math.round(performance.now() - startTotal),
    passedCount: stages.length - failedStages.length,
    totalGates: stages.length,
    stages
  };
}

async function main() {
  const args = process.argv.slice(2);
  const fast = args.includes('--fast');
  const selfMode = args.includes('--self');
  const strict = !args.includes('--no-strict');
  const targetArg = args.find((a) => a.startsWith('--target='));
  const targetDir = targetArg ? path.resolve(process.cwd(), targetArg.slice('--target='.length).trim()) : process.cwd();
  const formatArg = args.find((a) => a.startsWith('--format='));
  const format = formatArg
    ? formatArg.slice('--format='.length).trim().toLowerCase()
    : (args.includes('--json') ? 'json' : 'text');
  const sarifOutArg = args.find((a) => a.startsWith('--sarif-out='));
  const sarifOutPath = sarifOutArg ? sarifOutArg.slice('--sarif-out='.length).trim() : '';

  const useConsumerMode = !selfMode && (Boolean(targetArg) || path.resolve(targetDir) !== PLUGIN_ROOT);
  const report = useConsumerMode
    ? await runConsumerGuard({ targetDir, strict })
    : await runGuard({ fast });
  const normalizedFindings = useConsumerMode ? report.findings : guardReportToFindings(report);

  if (sarifOutPath) {
    const resolvedOut = path.resolve(process.cwd(), sarifOutPath);
    await fs.mkdir(path.dirname(resolvedOut), { recursive: true });
    await fs.writeFile(resolvedOut, `${JSON.stringify(toSarifReport(normalizedFindings), null, 2)}\n`, 'utf8');
  }

  if (format === 'json') {
    console.log(JSON.stringify(report, null, 2));
  } else if (format === 'sarif') {
    console.log(JSON.stringify(toSarifReport(normalizedFindings), null, 2));
  } else if (format === 'github') {
    const annotations = toGithubAnnotations(normalizedFindings);
    if (annotations) {
      console.log(annotations);
    } else {
      console.log(`::notice title=Vibes-Plug Guard::All ${report.passedCount}/${report.totalGates} guard gates passed in ${(report.totalDurationMs / 1000).toFixed(2)}s`);
    }
  } else {
    console.log(`\n🛡️  Vibes-Plug Sovereign Guard (${report.mode.toUpperCase()} MODE)`);
    console.log('------------------------------------------------------------');
    for (const s of report.stages) {
      const icon = s.passed ? '✅' : '❌';
      console.log(`  ${icon} ${s.id.padEnd(42)} ${String(s.durationMs).padStart(5)} ms`);
      if (!s.passed && s.error) {
        console.error(`     ↳ ${s.error.split(/\r?\n/)[0]}`);
      }
    }
    if (useConsumerMode && report.findings.length > 0) {
      console.log('------------------------------------------------------------');
      for (const f of report.findings.slice(0, 20)) {
        const loc = f.filePath ? `${f.filePath}${f.line ? `:${f.line}` : ''}` : '';
        console.log(`  [${f.severity}] ${f.ruleId}${loc ? ` @ ${loc}` : ''}: ${f.name}`);
      }
      if (report.findings.length > 20) {
        console.log(`  ... and ${report.findings.length - 20} more finding(s)`);
      }
    }
    console.log('------------------------------------------------------------');
    console.log(`Result: ${report.passedCount}/${report.totalGates} gates passed in ${(report.totalDurationMs / 1000).toFixed(2)}s\n`);
  }

  if (!report.passed) {
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch(err => {
    console.error(`❌ Sovereign Guard fatal error: ${err.message}`);
    process.exit(1);
  });
}
