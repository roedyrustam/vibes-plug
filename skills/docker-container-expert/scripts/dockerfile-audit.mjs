#!/usr/bin/env node
/**
 * Production Dockerfile Hardening Auditor
 * Checks for pinned base tags (no :latest), multi-stage builds, non-root USER,
 * HEALTHCHECK, and secret leakage in ENV/ARG directives.
 *
 * Usage: node skills/docker-container-expert/scripts/dockerfile-audit.mjs [Dockerfile] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find(a => !a.startsWith('-')) || 'Dockerfile');

export function auditDockerfile(content) {
  const findings = [];
  const lines = content.split(/\r?\n/);

  const fromLines = lines.filter(l => /^\s*FROM\s+/i.test(l));
  for (const line of fromLines) {
    if (/:latest(\s|$)/i.test(line) || !/[:@]/.test(line.replace(/^\s*FROM\s+(--\S+\s+)*/i, '').split(/\s+/)[0])) {
      findings.push({ severity: 'HIGH', rule: 'DCK-001', message: `Unpinned or :latest base image: "${line.trim()}". Pin exact version or digest.` });
    }
  }

  const userLines = lines.filter(l => /^\s*USER\s+/i.test(l));
  if (userLines.length === 0 || /^\s*USER\s+(root|0)\s*$/i.test(userLines[userLines.length - 1])) {
    findings.push({ severity: 'HIGH', rule: 'DCK-002', message: 'Container runs as root. Add a non-root USER directive in the final stage.' });
  }

  if (fromLines.length < 2) {
    findings.push({ severity: 'MEDIUM', rule: 'DCK-003', message: 'Single-stage Dockerfile detected. Prefer multi-stage build for minimal runtime image.' });
  }

  if (!lines.some(l => /^\s*HEALTHCHECK\s+/i.test(l))) {
    findings.push({ severity: 'LOW', rule: 'DCK-004', message: 'No HEALTHCHECK instruction defined.' });
  }

  for (const line of lines) {
    if (/^\s*(ENV|ARG)\s+.*(SECRET|TOKEN|PASSWORD|PRIVATE_KEY)\s*=\s*\S+/i.test(line)) {
      findings.push({ severity: 'HIGH', rule: 'DCK-005', message: `Potential hardcoded secret in Dockerfile: "${line.trim().slice(0, 60)}..."` });
    }
  }

  return findings;
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  Dockerfile not found at ${targetPath}`);
    return;
  }
  const findings = auditDockerfile(fs.readFileSync(targetPath, 'utf8'));
  const highCount = findings.filter(f => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', targetPath, findings }, null, 2));
  } else {
    console.log(`🐳 Dockerfile Hardening Audit (${path.basename(targetPath)})`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule}: ${f.message}`);
    if (findings.length === 0) console.log('✅ Dockerfile passed all hardening checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('dockerfile-audit.mjs'))) {
  main();
}
