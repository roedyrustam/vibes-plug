#!/usr/bin/env node
/**
 * Next.js 16+ App Router Compliance & Hygiene Auditor
 * Checks for synchronous params/searchParams access, legacy middleware.ts vs proxy.ts,
 * client-exposed NEXT_PUBLIC_* secrets, and raw unsized <img> tags.
 *
 * Usage: node skills/nextjs-app-router-expert/scripts/next16-audit.mjs [src|app] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'src');

export function auditNext16Source(content, fileName = 'page.tsx') {
  const findings = [];

  if (/export\s+default\s+function\s+\w+\s*\(\s*\{\s*(?:params|searchParams)\s*\}/.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'NEXT16-001',
      file: fileName,
      message: 'Synchronous params/searchParams destructuring in non-async component. Make component async and await params/searchParams.'
    });
  }

  if (/NEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|API_SECRET)/i.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'NEXT16-002',
      file: fileName,
      message: 'Sensitive credential exposed via NEXT_PUBLIC_* environment variable.'
    });
  }

  if (/(?:^|[/\\])middleware\.(?:ts|js|mjs)$/i.test(fileName)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'NEXT16-003',
      file: fileName,
      message: 'Legacy middleware.ts detected. Next.js 16 standardizes the request boundary on proxy.ts.'
    });
  }

  if (/<img\s+(?![\s\S]{0,120}?\b(?:width|height)\b)[^>]*src\s*=/i.test(content)) {
    findings.push({
      severity: 'LOW',
      rule: 'NEXT16-004',
      file: fileName,
      message: 'Raw <img> without explicit width/height detected. Prefer next/image to prevent CLS.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(tsx|ts|jsx|js|mjs)$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === '.next') continue;
    collectFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  Path not found: ${targetPath}`);
    return;
  }
  const files = collectFiles(targetPath);
  const findings = files.flatMap((f) => auditNext16Source(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`▲ Next.js 16+ App Router Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('✅ Next.js 16+ project passed App Router, async params, and secret checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('next16-audit.mjs'))) {
  main();
}
