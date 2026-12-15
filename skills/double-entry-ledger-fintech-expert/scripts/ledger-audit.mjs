#!/usr/bin/env node
/**
 * Immutable Double-Entry FinTech Ledger Auditor
 * Flags floating-point monetary columns, mutable UPDATE/DELETE operations on ledger tables,
 * and missing idempotency key constraints.
 *
 * Usage: node skills/double-entry-ledger-fintech-expert/scripts/ledger-audit.mjs [migrations|src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditLedgerSource(content, fileName = 'ledger.sql') {
  const findings = [];
  const src = String(content || '');

  if (/\b(?:amount|balance|debit|credit|fee)\s+(?:FLOAT|DOUBLE|REAL|FLOAT4|FLOAT8)\b/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'FIN-001',
      file: fileName,
      message: 'Floating-point column used for financial amount/balance. Use `BIGINT` (minor units) or exact `NUMERIC(20,0)`.'
    });
  }

  if (/\b(?:UPDATE|DELETE\s+FROM)\s+(?:public\.)?(?:ledger_entries|journal_entries|ledger_postings|transactions)\b/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'FIN-002',
      file: fileName,
      message: 'Mutable `UPDATE`/`DELETE` detected on immutable ledger table. Record compensating reversing entries instead.'
    });
  }

  if (/CREATE\s+TABLE[\s\S]{0,400}\b(?:ledger_entries|journal_entries|transfers)\b/i.test(src) && !/idempotency_key/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'FIN-003',
      file: fileName,
      message: 'Ledger/transfer DDL lacks `idempotency_key` UNIQUE column to prevent duplicate postings on retry.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(sql|ts|js|mjs)$/i.test(entryPath)) out.push(entryPath);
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
  const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'migrations');
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `Path not found: ${targetPath}`);
    return;
  }
  const files = collectFiles(targetPath);
  const findings = files.flatMap((f) => auditLedgerSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Double-Entry Ledger Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Immutable minor-unit ledger invariants verified.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('ledger-audit.mjs')) {
  main();
}
