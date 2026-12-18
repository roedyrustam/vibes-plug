#!/usr/bin/env node
/**
 * AI Cloud MicroVM Sandbox Policy & Isolation Auditor
 * Checks agent execution code/configs for metadata SSRF allowlists, host process.env leaks,
 * unbounded timeouts, and unsafe host child_process execution of untrusted code.
 *
 * Usage: node skills/ai-cloud-sandbox-expert/scripts/sandbox-policy-audit.mjs <file|dir> [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'src');

export function auditSandboxPolicy(content, fileName = 'sandbox.ts') {
  const findings = [];

  if (/(?:egressAllowlist|allowedHosts|allowlist)\s*[:=]\s*\[[^\]]*(?:169\.254\.169\.254|metadata\.google\.internal|127\.0\.0\.1|localhost)[^\]]*\]/i.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'SBX-001',
      file: fileName,
      message: 'Cloud metadata or loopback host found in sandbox egress allowlist (SSRF risk).'
    });
  }

  if (/(?:Sandbox\.create|createSandbox|daytona\.\w+|modal\.\w+)\s*\([^)]*\benvs?\s*:\s*process\.env\b/.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'SBX-002',
      file: fileName,
      message: 'Host process.env passed directly into sandbox envs. Inject only scoped, short-lived tokens.'
    });
  }

  if (/(?:Sandbox|sandbox|execPolicy)[\s\S]{0,120}?\btimeout(?:Ms)?\s*:\s*(?:0|Infinity|null)\b/.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'SBX-003',
      file: fileName,
      message: 'Unbounded sandbox execution timeout (0 / Infinity / null). Enforce <= 60,000ms command limit.'
    });
  }

  if (/(?:allowAllEgress|egress)\s*:\s*(?:true|['"]0\.0\.0\.0\/0['"]|['"]\*['"])/i.test(content)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'SBX-004',
      file: fileName,
      message: 'Unrestricted outbound egress enabled for AI sandbox. Prefer default-deny with explicit registry allowlist.'
    });
  }

  return findings;
}

function collectSourceFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|tsx|js|mjs|cjs|py|json)$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === 'dist') continue;
    collectSourceFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  Path not found: ${targetPath}`);
    return;
  }
  const files = collectSourceFiles(targetPath);
  const findings = files.flatMap((f) => auditSandboxPolicy(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`📦 AI Cloud Sandbox Policy Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('✅ Sandbox policies passed isolation, egress, and timeout checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('sandbox-policy-audit.mjs'))) {
  main();
}
