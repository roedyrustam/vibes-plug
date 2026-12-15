#!/usr/bin/env node
/**
 * Tailwind CSS v4 Compliance & Token Auditor
 * Checks for legacy @tailwind v3 directives, un-migrated tailwind.config.* usage,
 * and outline suppression without focus-visible:ring.
 *
 * Usage: node skills/tailwind-expert/scripts/tailwind-v4-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditTailwindV4Source(content, fileName = 'globals.css') {
  const findings = [];
  const src = String(content || '');

  if (/@tailwind\s+(?:base|components|utilities)\s*;/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'TW4-001',
      file: fileName,
      message: 'Legacy Tailwind v3 `@tailwind` directives detected. Use `@import "tailwindcss";` and `@theme { ... }`.'
    });
  }

  if (/module\.exports\s*=\s*\{[\s\S]{0,300}\b(?:theme|content|plugins)\s*:/m.test(src) && /tailwind\.config\.(?:js|cjs|mjs|ts)$/i.test(fileName)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'TW4-002',
      file: fileName,
      message: 'Legacy JS `tailwind.config` detected. Prefer CSS-first `@theme` tokens or load explicitly with `@config`.'
    });
  }

  if (/(?:class|className)\s*=\s*["'][^"']*\b(?:focus:)?outline-none\b(?![\s\S]{0,120}\bfocus-visible:ring-)/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'TW4-003',
      file: fileName,
      message: 'Focus outline removed with `outline-none` without pairing `focus-visible:ring-*` replacement.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(css|tsx|jsx|ts|js|html|vue|svelte)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditTailwindV4Source(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Tailwind v4 Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Tailwind CSS v4 checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('tailwind-v4-audit.mjs')) {
  main();
}
