#!/usr/bin/env node

/**
 * Vibes-Plug Unified Pre-Flight Doctor
 * Runs all ecosystem integrity, graph, anti-slop, bloat, and tarball checks in one command.
 *
 * Usage:
 *   node scripts/doctor.mjs [--json]
 *   npm run doctor
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ECOSYSTEM_META } from './lib/metadata.mjs';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

const CHECKS = [
  { id: 'sync', label: 'Manifest & SSOT Sync', args: ['scripts/verify-sync.mjs'] },
  { id: 'graph', label: 'Skill Dependency Graph', args: ['scripts/audit-graph.mjs'] },
  { id: 'validate', label: 'Skill Validation Gate', args: ['scripts/validate-skills.mjs'] },
  { id: 'anti-slop', label: 'Anti-Slop Strict Gate', args: ['scripts/check-anti-slop.js', '--strict'] },
  { id: 'bloat', label: 'Skill Bloat & Overlap Audit', args: ['scripts/audit-skill-bloat.mjs'] },
  { id: 'tarball', label: 'NPM Tarball Security Audit', args: ['scripts/audit-tarball.mjs'] }
];

function stripAnsi(str) {
  return String(str || '').replace(/\x1b\[[0-9;]*m/g, '');
}

function extractSummary(output) {
  const lines = stripAnsi(output).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const preferred = lines.find(l => l.startsWith('✅') || l.startsWith('🎉') || l.startsWith('❌'));
  return preferred || lines[lines.length - 1] || 'OK';
}

async function runCheck(check) {
  const start = Date.now();
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, check.args, {
      cwd: PLUGIN_ROOT,
      maxBuffer: 10 * 1024 * 1024
    });
    return {
      id: check.id,
      label: check.label,
      passed: true,
      durationMs: Date.now() - start,
      summary: extractSummary(stdout || stderr)
    };
  } catch (err) {
    return {
      id: check.id,
      label: check.label,
      passed: false,
      durationMs: Date.now() - start,
      summary: extractSummary(err.stdout || err.stderr || err.message)
    };
  }
}

async function main() {
  const jsonMode = process.argv.includes('--json');
  const results = [];

  for (const check of CHECKS) {
    results.push(await runCheck(check));
  }

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.length - passedCount;
  const report = {
    version: ECOSYSTEM_META.version,
    totalSkills: ECOSYSTEM_META.skillCount,
    totalSubagents: ECOSYSTEM_META.subagentCount,
    passed: failedCount === 0,
    passedCount,
    failedCount,
    checks: results
  };

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n🩺 Vibes-Plug Unified Doctor (v${report.version} • ${report.totalSkills} skills • ${report.totalSubagents} subagents)`);
    console.log('------------------------------------------------------------------------');
    for (const r of results) {
      const icon = r.passed ? '✅' : '❌';
      console.log(`${icon} ${r.label.padEnd(28)} (${String(r.durationMs).padStart(4)}ms)  ${r.summary}`);
    }
    console.log('------------------------------------------------------------------------');
    console.log(report.passed
      ? `✅ All ${passedCount}/${results.length} ecosystem checks PASSED.`
      : `❌ ${failedCount}/${results.length} checks FAILED.`);
  }

  process.exit(report.passed ? 0 : 1);
}

main();
