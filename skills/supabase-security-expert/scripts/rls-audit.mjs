#!/usr/bin/env node
/**
 * Supabase RLS & Policy Static Auditor
 * Scans SQL migration directories for tables missing ENABLE ROW LEVEL SECURITY
 * or using overly permissive USING (true) / WITH CHECK (true) policies.
 *
 * Usage: node skills/supabase-security-expert/scripts/rls-audit.mjs [migrationsDir] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetDir = path.resolve(args.find(a => !a.startsWith('-')) || 'supabase/migrations');

function collectSqlFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectSqlFiles(full));
    else if (entry.name.endsWith('.sql')) results.push(full);
  }
  return results.sort();
}

export function auditRlsSql(sqlText, fileLabel = 'inline.sql') {
  const findings = [];
  const createdTables = new Set();
  const rlsEnabledTables = new Set();

  const createRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:(?:"?[a-zA-Z0-9_]+"?)\.)?"?([a-zA-Z0-9_]+)"?/gi;
  const rlsRegex = /ALTER\s+TABLE\s+(?:ONLY\s+)?(?:(?:"?[a-zA-Z0-9_]+"?)\.)?"?([a-zA-Z0-9_]+)"?\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY/gi;
  const permissiveRegex = /CREATE\s+POLICY\s+"?([^"\n]+)"?\s+ON\s+(?:(?:"?[a-zA-Z0-9_]+"?)\.)?"?([a-zA-Z0-9_]+)"?[\s\S]*?(USING\s*\(\s*true\s*\)|WITH\s+CHECK\s*\(\s*true\s*\))/gi;

  let m;
  while ((m = createRegex.exec(sqlText)) !== null) createdTables.add(m[1].toLowerCase());
  while ((m = rlsRegex.exec(sqlText)) !== null) rlsEnabledTables.add(m[1].toLowerCase());

  for (const tbl of createdTables) {
    if (!rlsEnabledTables.has(tbl)) {
      findings.push({
        severity: 'HIGH',
        rule: 'RLS-001',
        file: fileLabel,
        table: tbl,
        message: `Table "${tbl}" is created without ENABLE ROW LEVEL SECURITY.`
      });
    }
  }

  while ((m = permissiveRegex.exec(sqlText)) !== null) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'RLS-002',
      file: fileLabel,
      table: m[2].toLowerCase(),
      message: `Policy "${m[1].trim()}" on "${m[2]}" uses permissive clause: ${m[3]}. Verify tenant/auth.uid() scoping.`
    });
  }

  return { createdTables: [...createdTables], rlsEnabledTables: [...rlsEnabledTables], findings };
}

function main() {
  const files = collectSqlFiles(targetDir);
  if (files.length === 0) {
    const out = { status: 'SKIP', targetDir, message: 'No .sql migration files found.', findings: [] };
    console.log(asJson ? JSON.stringify(out, null, 2) : `⚠️  No .sql files found in ${targetDir}`);
    return;
  }

  const combinedSql = files.map(f => `-- FILE: ${path.basename(f)}\n${fs.readFileSync(f, 'utf8')}`).join('\n');
  const result = auditRlsSql(combinedSql, targetDir);
  const highCount = result.findings.filter(f => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, ...result }, null, 2));
  } else {
    console.log(`🛡️  Supabase RLS Audit (${files.length} SQL files)`);
    console.log(`   Tables Created: ${result.createdTables.length} | RLS Enabled: ${result.rlsEnabledTables.length}`);
    for (const f of result.findings) {
      console.log(`   [${f.severity}] ${f.rule} (${f.table}): ${f.message}`);
    }
    if (result.findings.length === 0) console.log('✅ All tables have RLS enabled and zero permissive policy warnings.');
  }

  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('rls-audit.mjs'))) {
  main();
}
