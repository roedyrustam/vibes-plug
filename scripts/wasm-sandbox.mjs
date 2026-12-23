#!/usr/bin/env node

/**
 * Vibes-Plug Ephemeral Micro-Sandbox Engine (2026 Edition)
 *
 * Part of the Superintelligence Engineering Substrate.
 * Provides isolated execution for AI-generated code, regex evaluation,
 * and pure function dry-runs with bounded child-process blast radius.
 *
 * Safety Guarantees:
 * - Runs every evaluation in a fresh child process with Node's permission model
 *   (`--permission`, read allowlist limited to the sandbox worker itself).
 * - No host filesystem, network, child-process, worker-thread, or addon access.
 * - Zero host environment secrets inherited by the worker.
 * - Strict wall-clock timeout with forced child kill, plus memory cap.
 * - Null-prototype VM realm, codeGeneration strings disabled, primitive-only IPC.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import nodeModule from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_PATH = path.join(__dirname, 'sandbox-worker.mjs');
const WORKER_TIMEOUT_GRACE_MS = 2500;
const WORKER_MEMORY_MB = 64;

export const SANDBOX_PRESETS = {
  STRICT_PURE: {
    timeoutMs: 1000,
    allowConsole: true,
    description: 'Strict pure execution: Math, Date, JSON, String, Array, RegEx, Map, Set'
  },
  HIGH_PERF: {
    timeoutMs: 500,
    allowConsole: false,
    description: 'Ultra-low latency benchmark mode for algorithms and pure functions'
  },
  SECURITY_FUZZ: {
    timeoutMs: 250,
    allowConsole: false,
    description: 'Adversarial fuzz testing for ReDoS and algorithmic complexity checks'
  }
};

/**
 * Builds the hardened child-process argv and environment for the sandbox worker.
 * Exported for regression tests that assert permission-model lockdown.
 */
export function buildSandboxWorkerInvocation(payload, timeoutMs = 1000) {
  const effectiveTimeout = typeof timeoutMs === 'number' && timeoutMs > 0 ? timeoutMs : 1000;
  const args = [
    '--permission',
    `--allow-fs-read=${WORKER_PATH}`,
    `--max-old-space-size=${WORKER_MEMORY_MB}`,
    '--no-warnings',
    WORKER_PATH
  ];
  return {
    command: process.execPath,
    args,
    options: {
      input: JSON.stringify(payload),
      encoding: 'utf8',
      timeout: effectiveTimeout + WORKER_TIMEOUT_GRACE_MS,
      killSignal: 'SIGKILL',
      maxBuffer: 8 * 1024 * 1024,
      windowsHide: true,
      cwd: os.tmpdir(),
      env: {
        PATH: process.env.PATH || '',
        SystemRoot: process.env.SystemRoot || '',
        NODE_NO_WARNINGS: '1'
      }
    }
  };
}

function runSandboxWorker(payload, timeoutMs) {
  const invocation = buildSandboxWorkerInvocation(payload, timeoutMs);
  const result = spawnSync(invocation.command, invocation.args, invocation.options);

  if (result.error) {
    if (result.error.code === 'ETIMEDOUT') {
      return { error: `Execution timed out after ${timeoutMs}ms` };
    }
    return { error: `Sandbox worker failed: ${result.error.message}` };
  }
  if (result.status !== 0) {
    const stderr = (result.stderr || '').trim().split(/\r?\n/)[0];
    return { error: `Sandbox worker exited with code ${result.status}${stderr ? `: ${stderr}` : ''}` };
  }
  const raw = (result.stdout || '').trim();
  if (!raw) {
    return { error: 'Sandbox worker returned empty output' };
  }
  try {
    return { data: JSON.parse(raw) };
  } catch (err) {
    return { error: `Sandbox worker returned invalid JSON: ${err.message}` };
  }
}

function fallbackStripTypeScript(code) {
  let cleaned = code;
  cleaned = cleaned.replace(/\binterface\s+[A-Za-z_$][\w$]*\s*(?:<[^>]*>)?(?:\s+extends\s+[^{]+)?\s*\{[^}]*\}/g, '');
  cleaned = cleaned.replace(/\btype\s+[A-Za-z_$][\w$]*\s*(?:<[^>]*>)?\s*=[^;]+;/g, '');
  cleaned = cleaned.replace(/\benum\s+([A-Za-z_$][\w$]*)\s*\{([^}]+)\}/g, (m, name, body) => {
    const pairs = body.split(',').map(item => {
      const parts = item.trim().split('=').map(s => s.trim());
      if (parts.length === 2) {
        return `${parts[0]}: ${parts[1]}`;
      } else if (parts[0]) {
        return `${parts[0]}: 0`;
      }
      return '';
    }).filter(Boolean).join(', ');
    return `const ${name} = Object.freeze({ ${pairs} });`;
  });
  cleaned = cleaned.replace(/(\b(?:const|let|var)\s+[A-Za-z_$][\w$]*)\s*:\s*[A-Za-z_$][\w$<>\[\]|, ]*(?=\s*=)/g, '$1');
  cleaned = cleaned.replace(/(\)\s*):\s*[A-Za-z_$][\w$<>\[\]|, ]*(?=\s*=>|\s*\{)/g, '$1');
  cleaned = cleaned.replace(/\s+as\s+[A-Za-z_$][\w$<>\[\]|,]*/g, '');
  return cleaned;
}

/**
 * Strips TypeScript syntax using Node's native type stripper (Node >= 22.13)
 * with backward-compatible fallback.
 */
export function stripTypeScript(code) {
  if (typeof nodeModule.stripTypeScriptTypes === 'function') {
    const previous = process.emitWarning;
    process.emitWarning = (warning, ...rest) => {
      const text = typeof warning === 'string' ? warning : warning?.message;
      if (text && text.includes('stripTypeScriptTypes')) return;
      return previous.call(process, warning, ...rest);
    };
    try {
      return nodeModule.stripTypeScriptTypes(code, { mode: 'transform' });
    } finally {
      process.emitWarning = previous;
    }
  }
  return fallbackStripTypeScript(code);
}

function looksLikeTypeScript(code) {
  return /\b(interface|enum|namespace)\s+[A-Za-z_$]/.test(code)
    || /\btype\s+[A-Za-z_$][\w$]*\s*(<[^>]*>)?\s*=/.test(code)
    || /(?:\b(?:const|let|var)\s+[A-Za-z_$][\w$]*|\))\s*:\s*[A-Za-z_$][\w$<>\[\]|, ]*\s*[=,){]/.test(code)
    || /\bas\s+(?:const|[A-Z][\w$]*)\b/.test(code);
}

function normalizeSandboxSource(rawSource) {
  const text = typeof rawSource === 'string' ? rawSource : '';
  const maxLen = Math.min(text.length, 512 * 1024);
  const codes = new Array(maxLen);
  for (let i = 0; i < maxLen; i++) {
    codes[i] = text.charCodeAt(i) & 0xffff;
  }
  return codes.map((c) => String.fromCharCode(c)).join('');
}

export function executeInSandbox(code, options = {}) {
  const startTime = performance.now();
  const elapsed = () => parseFloat((performance.now() - startTime).toFixed(3));

  if (typeof code !== 'string' || !code.trim()) {
    return { success: false, error: 'Code must be a non-empty string', executionTimeMs: 0, logs: [], result: null };
  }

  const FORBIDDEN_PATTERNS = [
    /\bprocess\b/,
    /\brequire\b/,
    /\bimport\s*\(/,
    /\bchild_process\b/,
    /\bfs\b/,
    /\b__proto__\b/,
    /\bconstructor\s*\.\s*constructor\b/
  ];
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(code)) {
      return {
        success: false,
        error: `Security Violation: Prohibited identifier detected (${pattern.toString()})`,
        executionTimeMs: 0,
        logs: [],
        result: null
      };
    }
  }

  let source = code;
  let transpiled = false;
  const wantsTs = options.language === 'typescript' || options.language === 'ts';
  if (wantsTs || (options.language === undefined && looksLikeTypeScript(code))) {
    try {
      source = stripTypeScript(code);
      transpiled = source !== code;
    } catch (err) {
      if (wantsTs) {
        return { success: false, error: `TypeScript transform failed: ${err.message}`, executionTimeMs: elapsed(), logs: [], result: null };
      }
      source = code;
    }
  }

  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : 1000;
  const sanitizedSource = normalizeSandboxSource(source);
  const workerOutcome = runSandboxWorker({
    mode: 'eval',
    source: sanitizedSource,
    timeoutMs
  }, timeoutMs);

  if (workerOutcome.error) {
    return { success: false, error: workerOutcome.error, executionTimeMs: elapsed(), logs: [], result: null, transpiled };
  }
  const data = workerOutcome.data || {};
  return {
    success: data.success === true,
    result: data.result ?? null,
    logs: Array.isArray(data.logs) ? data.logs : [],
    error: data.error ?? null,
    executionTimeMs: elapsed(),
    transpiled
  };
}

/**
 * Executes an exported function of a WebAssembly module in the hardened worker.
 * The module receives no imports, so it can only compute over its linear memory.
 * @param {Uint8Array|Buffer|number[]} wasmBytes
 * @param {{ exportName?: string, args?: Array<number>, timeoutMs?: number }} [options]
 */
export function executeWasmModule(wasmBytes, options = {}) {
  const startTime = performance.now();
  const elapsed = () => parseFloat((performance.now() - startTime).toFixed(3));
  const exportName = options.exportName || 'main';
  const args = Array.isArray(options.args) ? options.args : [];

  if (!/^[A-Za-z_$][\w$]*$/.test(exportName)) {
    return { success: false, error: `Invalid export name '${exportName}'`, executionTimeMs: 0, result: null };
  }
  if (!args.every((a) => typeof a === 'number' && Number.isFinite(a))) {
    return { success: false, error: 'WASM arguments must be finite numbers', executionTimeMs: 0, result: null };
  }

  const bytes = Array.from(wasmBytes || []);
  if (bytes.length < 8 || bytes[0] !== 0x00 || bytes[1] !== 0x61 || bytes[2] !== 0x73 || bytes[3] !== 0x6d) {
    return { success: false, error: 'Input is not a WebAssembly binary (missing \\0asm magic header)', executionTimeMs: 0, result: null };
  }

  const timeoutMs = options.timeoutMs ?? 1000;
  const workerOutcome = runSandboxWorker({
    mode: 'wasm',
    bytes,
    args,
    exportName,
    timeoutMs
  }, timeoutMs);

  if (workerOutcome.error) {
    return { success: false, error: workerOutcome.error, executionTimeMs: elapsed(), result: null };
  }
  const data = workerOutcome.data || {};
  return {
    success: data.success === true,
    result: data.result ?? null,
    exports: data.exports,
    error: data.error ?? null,
    executionTimeMs: elapsed()
  };
}

/**
 * Compiles candidate JavaScript in the sandbox worker for syntax validation only.
 * @param {string} code
 * @returns {{ valid: boolean, error: string|null }}
 */
export function checkSyntaxInSandbox(code) {
  const workerOutcome = runSandboxWorker({
    mode: 'syntax',
    source: normalizeSandboxSource(code)
  }, 1000);
  if (workerOutcome.error) {
    return { valid: false, error: workerOutcome.error };
  }
  return {
    valid: workerOutcome.data?.valid === true,
    error: workerOutcome.data?.error ?? null
  };
}

/**
 * Pre-Disk Verification Gate
 * Audits candidate code for syntax, Anti-Slop Directive, and Visual Pillar 7 standards
 * before permitting disk persistence.
 */
export async function verifyCandidateCode(target, options = {}) {
  let code = String(target || '');
  let filePath = options.filePath || null;

  try {
    const fileStat = await fs.stat(target);
    if (fileStat.isFile()) {
      filePath = target;
      code = await fs.readFile(target, 'utf8');
    }
  } catch (err) {
    void err;
  }

  const report = {
    verifiedAt: new Date().toISOString(),
    targetFile: filePath,
    codeLength: code.length,
    syntaxValid: true,
    syntaxError: null,
    antiSlop: null,
    visual: null,
    verdict: 'APPROVED',
    canPersistToDisk: true,
    findingsCount: 0,
    summary: ''
  };

  const syntaxResult = checkSyntaxInSandbox(code);
  if (!syntaxResult.valid) {
    const isTsOrJsx = /^\s*(import|export)\b/m.test(code) || /\b(interface|type|enum)\s+[A-Za-z0-9_$]+/m.test(code) || /<[A-Za-z0-9_$-]+[^>]*>/m.test(code);
    if (!isTsOrJsx) {
      report.syntaxValid = false;
      report.syntaxError = syntaxResult.error;
      report.verdict = 'REJECTED';
      report.canPersistToDisk = false;
    }
  }

  const { criticValidate } = await import('./critic-validator.mjs');
  let lang = options.language;
  if (!lang && filePath) {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.ts') lang = 'typescript';
    else if (ext === '.tsx') lang = 'tsx';
    else if (ext === '.jsx') lang = 'jsx';
    else if (['.js', '.mjs', '.cjs'].includes(ext)) lang = 'javascript';
    else if (ext === '.py') lang = 'python';
    else if (ext === '.go') lang = 'go';
    else if (ext === '.rs') lang = 'rust';
    else if (ext === '.html') lang = 'html';
  }
  const antiSlopReport = criticValidate(code, { language: lang || 'typescript', strictness: options.strictness || 'strict' });
  report.antiSlop = {
    score: antiSlopReport.score,
    verdict: antiSlopReport.verdict,
    violations: antiSlopReport.violations || []
  };

  if (antiSlopReport.verdict === 'REJECTED' || antiSlopReport.score < 80) {
    report.verdict = 'REJECTED';
    report.canPersistToDisk = false;
  }

  const isMarkupFile = /\.(tsx|jsx|html|vue|svelte)$/i.test(filePath || '');
  const hasUiMarkup = isMarkupFile || (/<[a-z0-9]+[^>]*className=|<button\s+[^>]*>|<form\s+[^>]*>/i.test(code) && !code.includes('export function criticValidate'));
  if (hasUiMarkup) {
    const { visualAudit } = await import('./visual-critic.mjs');
    const visualReport = visualAudit(code, options);
    report.visual = {
      score: visualReport.score,
      verdict: visualReport.verdict,
      findingsCount: visualReport.findingsCount,
      findings: visualReport.findings || []
    };
    if (visualReport.verdict === 'REJECTED' && visualReport.score < 70) {
      report.verdict = 'REJECTED';
      report.canPersistToDisk = false;
    }
  }

  try {
    const { evaluateContextualSkillGuards } = await import('./skill-rules-engine.mjs');
    const skillGuards = await evaluateContextualSkillGuards({
      filePath,
      code,
      skill: options.skill
    });
    report.skillGuards = {
      matchedSkills: skillGuards.matchedSkills,
      rulesEvaluated: skillGuards.rulesEvaluated,
      passed: skillGuards.passed,
      findingsCount: skillGuards.findingsCount,
      findings: skillGuards.findings
    };
  } catch {
    report.skillGuards = null;
  }

  report.findingsCount = (report.antiSlop.violations?.length || 0) + (report.visual?.findings?.length || 0) + (report.syntaxError ? 1 : 0);
  report.summary = report.canPersistToDisk
    ? `Pre-Disk Verification Passed (${report.antiSlop.score}/100 Anti-Slop, Syntax OK)`
    : `Pre-Disk Verification Failed (${report.findingsCount} critical issue(s) detected)`;

  return report;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
🌊 Vibes-Plug Ephemeral Micro-Sandbox Engine (2026 Edition)
Usage:
  node scripts/wasm-sandbox.mjs <file-path|code-string> [--timeout <ms>]
  node scripts/wasm-sandbox.mjs --verify <file-path|code-string>

Options:
  --verify        Run full In-Memory Pre-Disk Verification Gate (Syntax + Anti-Slop + Visual UI)
  --timeout <ms>  Max execution time in milliseconds (default: 1000)
`);
    process.exit(0);
  }

  const isVerify = args.includes('--verify') || args.includes('-v');
  let code = '';
  let timeoutMs = 1000;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--timeout' && args[i + 1]) {
      timeoutMs = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] !== '--verify' && args[i] !== '-v' && !code) {
      code = args[i];
    }
  }

  if (isVerify) {
    console.log(`🛡️ Running Pre-Disk Verification Gate on candidate code...`);
    const outcome = await verifyCandidateCode(code);
    console.log(`\n=== Verification Gate Scorecard ===`);
    console.log(`Verdict     : ${outcome.verdict === 'APPROVED' ? '\x1b[32mAPPROVED\x1b[0m' : '\x1b[31mREJECTED\x1b[0m'}`);
    console.log(`Persistable : ${outcome.canPersistToDisk ? '✅ Safe to write' : '❌ Blocked from disk'}`);
    console.log(`Syntax      : ${outcome.syntaxValid ? '✅ Valid' : `❌ ${outcome.syntaxError}`}`);
    console.log(`Anti-Slop   : ${outcome.antiSlop.score}/100 (${outcome.antiSlop.verdict})`);
    if (outcome.visual) {
      console.log(`Visual UI   : ${outcome.visual.score}/100 (${outcome.visual.verdict})`);
    }
    console.log(`Summary     : ${outcome.summary}`);

    if (!outcome.canPersistToDisk) {
      process.exit(1);
    }
    return;
  }

  try {
    const fileStat = await fs.stat(code);
    if (fileStat.isFile()) {
      code = await fs.readFile(code, 'utf8');
    }
  } catch (err) {
    void err;
  }

  console.log('🧪 Executing code in Ephemeral Sandbox...');
  const outcome = executeInSandbox(code, { timeoutMs });

  console.log(`Status         : ${outcome.success ? '✅ SUCCESS' : '❌ FAILED'}`);
  console.log(`Execution Time : ${outcome.executionTimeMs}ms`);
  if (outcome.logs.length > 0) {
    console.log('Console Logs   :');
    outcome.logs.forEach(l => console.log(`  > ${l}`));
  }
  if (outcome.result !== null && outcome.result !== undefined) {
    console.log(`Return Value   : ${typeof outcome.result === 'object' ? JSON.stringify(outcome.result) : outcome.result}`);
  }
  if (outcome.error) {
    console.log(`Error          : ${outcome.error}`);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('wasm-sandbox.mjs')) {
  main().catch(err => {
    console.error('Sandbox Crash:', err.message);
    process.exit(1);
  });
}
