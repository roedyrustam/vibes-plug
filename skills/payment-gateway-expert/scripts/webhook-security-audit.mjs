#!/usr/bin/env node
/**
 * Payment Webhook & Monetary Arithmetic Auditor
 * Flags non-constant-time signature equality, JSON parsing before raw-body HMAC verification,
 * and floating-point arithmetic on monetary amounts.
 *
 * Usage: node skills/payment-gateway-expert/scripts/webhook-security-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditPaymentWebhookSource(content, fileName = 'webhook.ts') {
  const findings = [];
  const src = String(content || '');

  if (/(?:signature|sig|hmac|digest)[a-z0-9_]*\s*={2,3}\s*(?:expected|computed|signature|sig|hmac|digest)[a-z0-9_]*/i.test(src) && !/timingSafeEqual/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PAY-001',
      file: fileName,
      message: 'Non-constant-time signature comparison detected. Use `crypto.timingSafeEqual`.'
    });
  }

  if (/(?:webhook|stripe|midtrans|doku)/i.test(src) && /await\s+req\.json\(\)/.test(src) && !/req\.text\(\)|rawBody/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PAY-002',
      file: fileName,
      message: 'Webhook handler reads `req.json()` without raw body (`req.text()`) HMAC verification.'
    });
  }

  if (/\b(?:parseFloat|Number)\s*\([^)]*(?:amount|price|total|fee|balance)\b|\b(?:amount|price|total)\s*\*\s*0\.\d+/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'PAY-003',
      file: fileName,
      message: 'Floating-point arithmetic on monetary field detected. Use integer minor units (cents/IDR) or BigInt.'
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
  const findings = files.flatMap((f) => auditPaymentWebhookSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Payment Webhook Security Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Payment webhook signature and minor-unit math clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('webhook-security-audit.mjs')) {
  main();
}
