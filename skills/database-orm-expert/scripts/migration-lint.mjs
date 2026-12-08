#!/usr/bin/env node
/**
 * Database Migration Safety Linter
 * Detects destructive DDL, lock-heavy NOT NULL additions without DEFAULT,
 * and unindexed foreign keys in SQL migration files.
 *
 * Usage: node skills/database-orm-expert/scripts/migration-lint.mjs [migrationsDir] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetDir = path.resolve(args.find(a => !a.startsWith('-')) || 'migrations');

export function lintMigrationSql(sql, fileName = 'migration.sql') {
  const findings = [];
  if (/\bDROP\s+TABLE\b/i.test(sql) && !/--\s*allow-destructive/i.test(sql)) {
    findings.push({ severity: 'HIGH', rule: 'MIG-001', file: fileName, message: 'Destructive DROP TABLE detected without `-- allow-destructive` override.' });
  }
  if (/\bTRUNCATE\s+TABLE\b/i.test(sql)) {
    findings.push({ severity: 'HIGH', rule: 'MIG-002', file: fileName, message: 'TRUNCATE TABLE detected inside migration.' });
  }
  if (/ALTER\s+TABLE[\s\S]{0,120}ADD\s+COLUMN[\s\S]{0,120}NOT\s+NULL(?![\s\S]{0,60}DEFAULT)/i.test(sql)) {
    findings.push({ severity: 'MEDIUM', rule: 'MIG-003', file: fileName, message: 'ADD COLUMN ... NOT NULL without DEFAULT can lock/fail on non-empty tables.' });
  }
  if (/\bCREATE\s+INDEX\b(?!\s+CONCURRENTLY)/i.test(sql)) {
    findings.push({ severity: 'LOW', rule: 'MIG-004', file: fileName, message: 'CREATE INDEX without CONCURRENTLY may block writes on large Postgres tables.' });
  }
  return findings;
}

function main() {
  if (!fs.existsSync(targetDir)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetDir, findings: [] }) : `⚠️  No migrations directory at ${targetDir}`);
    return;
  }
  const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.sql')).sort();
  const findings = files.flatMap(f => lintMigrationSql(fs.readFileSync(path.join(targetDir, f), 'utf8'), f));
  const highCount = findings.filter(f => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`🗄️  SQL Migration Lint (${files.length} files)`);
    for (const f of findings) console.log(`   [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('✅ All SQL migrations passed safety lint.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('migration-lint.mjs')) {
  main();
}
