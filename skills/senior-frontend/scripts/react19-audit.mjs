#!/usr/bin/env node
/**
 * React 19 Compliance & Anti-Pattern Auditor
 * Flags fetch-inside-useEffect waterfalls, deprecated useFormState / React.forwardRef,
 * and unsanitized dangerouslySetInnerHTML usage.
 *
 * Usage: node skills/senior-frontend/scripts/react19-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditReact19Source(content, fileName = 'Component.tsx') {
  const findings = [];
  const src = String(content || '');

  if (/useEffect\s*\(\s*(?:async\s*)?\(\s*\)\s*=>\s*\{[\s\S]{0,240}?\b(?:fetch|axios\.(?:get|post))\s*\(/m.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'R19-001',
      file: fileName,
      message: 'Data fetching inside `useEffect` detected. Prefer RSC, `use(promise)` + `<Suspense>`, or TanStack Query v5.'
    });
  }

  if (/\buseFormState\b/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'R19-002',
      file: fileName,
      message: 'Deprecated `useFormState` detected. React 19 renamed this API to `useActionState`.'
    });
  }

  if (/\bReact\.forwardRef\b|\bforwardRef\s*</.test(src)) {
    findings.push({
      severity: 'LOW',
      rule: 'R19-003',
      file: fileName,
      message: '`forwardRef` is unnecessary in React 19; accept `ref` directly as a standard component prop.'
    });
  }

  if (/dangerouslySetInnerHTML/.test(src) && !/DOMPurify\.sanitize|sanitizeHtml/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'R19-004',
      file: fileName,
      message: 'Unsanitized `dangerouslySetInnerHTML` detected without explicit HTML sanitizer.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(tsx|jsx|ts|js)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditReact19Source(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`React 19 Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: React 19 component and hook checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('react19-audit.mjs')) {
  main();
}
