#!/usr/bin/env node
/**
 * Go 1.24+ Concurrency & Database Safety Auditor
 * Flags context-less http.Get/Post calls, fmt.Sprintf SQL formatting,
 * and unchecked Close()/Write() error returns.
 *
 * Usage: node skills/go-programming-expert/scripts/go-safety-audit.mjs [cmd|internal|pkg] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditGoSafetySource(content, fileName = 'main.go') {
  const findings = [];
  const src = String(content || '');

  if (/\bhttp\.(?:Get|Post|PostForm)\s*\(/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'GO-001',
      file: fileName,
      message: 'Top-level `http.Get`/`http.Post` uses `http.DefaultClient` with zero timeout. Use `http.NewRequestWithContext` and a bounded `http.Client`.'
    });
  }

  if (/\b(?:db|tx)\.(?:Query|Exec|QueryRow)\w*\s*\([^)]*fmt\.Sprintf\s*\(/m.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'GO-002',
      file: fileName,
      message: '`fmt.Sprintf` concatenated directly inside SQL execution. Use placeholders (`$1`, `?`) or sqlc.'
    });
  }

  if (/\b_\s*=\s*\w+\.(?:Close|Write|Flush)\s*\(/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'GO-003',
      file: fileName,
      message: 'Explicitly discarded error from `.Close()`/`.Write()`. Log or propagate I/O errors.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.go$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'vendor') continue;
    collectFiles(path.join(entryPath, item.name), out);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || '.');
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `Path not found: ${targetPath}`);
    return;
  }
  const files = collectFiles(targetPath);
  const findings = files.flatMap((f) => auditGoSafetySource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Go Safety Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Go concurrency and SQL safety checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('go-safety-audit.mjs')) {
  main();
}
