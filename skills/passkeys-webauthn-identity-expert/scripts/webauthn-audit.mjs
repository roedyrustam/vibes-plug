#!/usr/bin/env node
/**
 * FIDO2 / WebAuthn Passkeys Security Auditor
 * Flags missing expectedOrigin/expectedRPID verification parameters, discouraged userVerification,
 * and static/hardcoded challenges.
 *
 * Usage: node skills/passkeys-webauthn-identity-expert/scripts/webauthn-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditWebAuthnSource(content, fileName = 'passkeys.ts') {
  const findings = [];
  const src = String(content || '');

  const verifyMatch = src.match(/\bverify(?:Registration|Authentication)Response\s*\(\s*\{([\s\S]{0,500}?)\}\s*\)/m);
  if (verifyMatch) {
    const body = verifyMatch[1];
    if (!/\bexpectedOrigin\b/.test(body) || !/\bexpectedRPID\b/.test(body)) {
      findings.push({
        severity: 'HIGH',
        rule: 'WA-001',
        file: fileName,
        message: 'WebAuthn verification call missing strict `expectedOrigin` or `expectedRPID` check.'
      });
    }
  }

  if (/userVerification\s*:\s*['"]discouraged['"]/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'WA-002',
      file: fileName,
      message: '`userVerification: "discouraged"` weakens passkey possession guarantees. Prefer `"required"` or `"preferred"`.'
    });
  }

  if (/expectedChallenge\s*:\s*['"][^'"]+['"]/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'WA-003',
      file: fileName,
      message: 'Static string literal passed as `expectedChallenge`. Bind each ceremony to a single-use CSPRNG challenge.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|tsx|js|mjs)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditWebAuthnSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`WebAuthn Passkey Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: WebAuthn origin, RP ID, and challenge checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('webauthn-audit.mjs')) {
  main();
}
