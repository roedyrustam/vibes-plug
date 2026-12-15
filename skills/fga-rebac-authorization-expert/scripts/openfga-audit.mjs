#!/usr/bin/env node
/**
 * OpenFGA / Zanzibar ReBAC Security Auditor
 * Flags fail-open authorization catches, wildcard `user:*` grants on write/admin tuples,
 * and raw direct permission bypasses.
 *
 * Usage: node skills/fga-rebac-authorization-expert/scripts/openfga-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditOpenFgaSource(content, fileName = 'authz.ts') {
  const findings = [];
  const src = String(content || '');

  if (/user\s*:\s*\*/i.test(src) && /\b(?:owner|admin|editor|writer|can_delete|can_write)\b/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'FGA-001',
      file: fileName,
      message: 'Public wildcard `user:*` combined with privileged relation detected.'
    });
  }

  if (/(?:fga|openfga|check\s*\()[\s\S]{0,240}?catch\s*\([^)]*\)\s*\{[\s\S]{0,100}?return\s+true\b/im.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'FGA-002',
      file: fileName,
      message: 'Fail-open authorization handler returning `true` inside `catch` block.'
    });
  }

  if (/writeTuples\s*\(/.test(src) && !/fgaClient\.check|authorize|assertPermission/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'FGA-003',
      file: fileName,
      message: 'Tuple mutation via `writeTuples()` without caller permission check in module.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|js|mjs|fga)$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules') continue;
    collectFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'src');
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `Path not found: ${targetPath}`);
    return;
  }
  const files = collectFiles(targetPath);
  const findings = files.flatMap((f) => auditOpenFgaSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`OpenFGA ReBAC Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: ReBAC authorization guards clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('openfga-audit.mjs')) {
  main();
}
