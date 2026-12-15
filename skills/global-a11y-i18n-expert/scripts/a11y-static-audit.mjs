#!/usr/bin/env node
/**
 * WCAG 2.2 Static Accessibility Auditor
 * Checks for missing img alt attributes, clickable non-interactive divs without keyboard roles,
 * and missing document lang attributes.
 *
 * Usage: node skills/global-a11y-i18n-expert/scripts/a11y-static-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditA11ySource(content, fileName = 'Component.tsx') {
  const findings = [];
  const src = String(content || '');

  if (/<img\b(?![^>]*\balt\s*=)[^>]*>/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'A11Y-001',
      file: fileName,
      message: '`<img>` element missing `alt` attribute (WCAG 1.1.1 Non-text Content).'
    });
  }

  if (/<(?:div|span)\b(?=[^>]*\bonClick\s*=)(?![^>]*\b(?:role|tabIndex|tabindex)\s*=)[^>]*>/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'A11Y-002',
      file: fileName,
      message: 'Clickable `<div>`/`<span>` without `role` or keyboard `tabIndex`. Prefer native `<button>`.'
    });
  }

  if (/<html\b(?![^>]*\blang\s*=)[^>]*>/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'A11Y-003',
      file: fileName,
      message: '`<html>` element missing explicit `lang` attribute (WCAG 3.1.1).'
    });
  }

  if (/outline-none(?![\s\S]{0,100}focus-visible:)/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'A11Y-004',
      file: fileName,
      message: 'Keyboard focus outline suppressed with `outline-none` without `focus-visible:` ring.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(tsx|jsx|html|vue|svelte)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditA11ySource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`WCAG 2.2 Static A11y Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Static WCAG 2.2 accessibility checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('a11y-static-audit.mjs')) {
  main();
}
