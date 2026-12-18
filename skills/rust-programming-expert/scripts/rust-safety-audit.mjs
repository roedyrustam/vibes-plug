#!/usr/bin/env node
/**
 * Rust 2024 Safety, Async & Axum 0.8 Auditor
 * Checks .rs source files for undocumented unsafe blocks (missing // SAFETY:),
 * production .unwrap() panics, legacy Axum 0.7 :param routes, and blocking sleep in async fn.
 *
 * Usage: node skills/rust-programming-expert/scripts/rust-safety-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'src');

export function auditRustSource(content, fileName = 'lib.rs') {
  const findings = [];
  // Strip #[cfg(test)] mod tests tail so test-only .unwrap() does not trigger production alerts
  const prodSource = content.split(/#\[cfg\(test\)\]/)[0];

  const unsafeMatches = [...prodSource.matchAll(/\bunsafe\s*\{/g)];
  for (const m of unsafeMatches) {
    const lookbehind = prodSource.slice(Math.max(0, m.index - 160), m.index);
    if (!/\/\/\s*SAFETY:/i.test(lookbehind)) {
      findings.push({
        severity: 'HIGH',
        rule: 'RUST-001',
        file: fileName,
        message: 'Undocumented unsafe { } block missing preceding // SAFETY: invariant justification.'
      });
    }
  }

  if (/\.unwrap\s*\(\s*\)/.test(prodSource)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'RUST-002',
      file: fileName,
      message: 'Production .unwrap() call detected. Propagate errors with ? and thiserror/anyhow instead of panicking.'
    });
  }

  if (/\.route\s*\(\s*["']\/[^"']*:[a-zA-Z_]\w*[^"']*["']/.test(prodSource)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'RUST-003',
      file: fileName,
      message: 'Legacy Axum 0.7 :param route syntax detected. Use Axum 0.8 {param} path parameter syntax.'
    });
  }

  if (/\basync\s+fn\s+\w+[\s\S]{0,400}?std::thread::sleep\s*\(/.test(prodSource)) {
    findings.push({
      severity: 'HIGH',
      rule: 'RUST-004',
      file: fileName,
      message: 'Blocking std::thread::sleep called inside async fn. Use tokio::time::sleep instead.'
    });
  }

  return findings;
}

function collectRustFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.rs$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'target') continue;
    collectRustFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  Path not found: ${targetPath}`);
    return;
  }
  const files = collectRustFiles(targetPath);
  const findings = files.flatMap((f) => auditRustSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`🦀 Rust 2024 Safety & Async Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('✅ Rust crate passed safety, async, and Axum 0.8 checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('rust-safety-audit.mjs'))) {
  main();
}
