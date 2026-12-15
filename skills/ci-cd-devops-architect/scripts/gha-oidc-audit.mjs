#!/usr/bin/env node
/**
 * GitHub Actions Supply-Chain & OIDC Auditor
 * Checks for unpinned third-party action tags (non-SHA), over-permissive permissions,
 * and dangerous pull_request_target PR-head checkouts.
 *
 * Usage: node skills/ci-cd-devops-architect/scripts/gha-oidc-audit.mjs [.github/workflows] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditGhaWorkflowSource(content, fileName = 'workflow.yml') {
  const findings = [];
  const src = String(content || '');

  const usesMatches = [...src.matchAll(/uses:\s*([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)@([^\s#\r\n]+)/g)];
  for (const m of usesMatches) {
    const ref = m[2].trim();
    if (!/^[0-9a-f]{40}$/i.test(ref)) {
      findings.push({
        severity: 'HIGH',
        rule: 'GHA-001',
        file: fileName,
        message: `Unpinned GitHub Action '${m[1]}@${ref}'. Pin third-party actions to a full 40-char commit SHA.`
      });
    }
  }

  if (!/^\s*permissions\s*:/m.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'GHA-002',
      file: fileName,
      message: 'Workflow lacks explicit least-privilege `permissions:` block.'
    });
  }

  if (/permissions\s*:\s*write-all/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'GHA-003',
      file: fileName,
      message: 'Workflow grants `permissions: write-all`; restrict to minimal scoped permissions.'
    });
  }

  if (/pull_request_target[\s\S]{0,600}github\.event\.pull_request\.head\.(?:sha|ref)/m.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'GHA-004',
      file: fileName,
      message: '`pull_request_target` checks out untrusted PR head ref (pwn-request risk).'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.ya?ml$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name === 'node_modules') continue;
    collectFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || '.github/workflows');
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `Path not found: ${targetPath}`);
    return;
  }
  const files = collectFiles(targetPath);
  const findings = files.flatMap((f) => auditGhaWorkflowSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`GitHub Actions Supply-Chain Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: GitHub Actions SHA pinning and OIDC checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('gha-oidc-audit.mjs')) {
  main();
}
