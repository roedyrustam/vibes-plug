#!/usr/bin/env node
/**
 * JS/TS Backend API Security Auditor
 * Flags CORS wildcard + credentials, SQL template literal injection in .query()/.execute(),
 * and unvalidated request body forwarding directly into ORM mutations.
 *
 * Usage: node skills/js-backend-expert/scripts/api-security-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditApiSecuritySource(content, fileName = 'server.ts') {
  const findings = [];
  const src = String(content || '');

  if (/origin\s*:\s*['"]\*['"][\s\S]{0,120}credentials\s*:\s*true|credentials\s*:\s*true[\s\S]{0,120}origin\s*:\s*['"]\*['"]/m.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'API-001',
      file: fileName,
      message: 'CORS `origin: "*"` combined with `credentials: true` violates browser/CORS security.'
    });
  }

  if (/\.(?:query|execute|queryRaw)\s*\(\s*`[^`]*\$\{[^}]+\}[^`]*`/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'API-002',
      file: fileName,
      message: 'Interpolated template literal inside SQL `.query()`/`.execute()`. Use parameterized bindings.'
    });
  }

  if (/\.(?:create|update)\s*\(\s*(?:req\.body|await\s+c\.req\.json\(\))\s*\)/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'API-003',
      file: fileName,
      message: 'Raw request body passed directly to ORM `.create`/`.update` without explicit schema validation.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|js|mjs|cjs)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditApiSecuritySource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Backend API Security Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: API security, CORS, and parameterized SQL checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('api-security-audit.mjs')) {
  main();
}
