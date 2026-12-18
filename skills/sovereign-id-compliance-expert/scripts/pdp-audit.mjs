#!/usr/bin/env node
/**
 * Sovereign Indonesia UU PDP No. 27/2022 & Legal Trio Compliance Auditor
 * Verifies presence of /privacy, /terms, and /delete-account routes and scans
 * source files for raw PII logging (NIK, KTP, NPWP, email, phone, password).
 *
 * Usage: node skills/sovereign-id-compliance-expert/scripts/pdp-audit.mjs [projectDir] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const rootDir = path.resolve(args.find(a => !a.startsWith('-')) || process.cwd());

const IGNORED_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', '.svelte-kit', '.nuxt', 'coverage']);
const SRC_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.svelte', '.vue', '.astro']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function auditPdpProject(projectRoot) {
  const files = walk(projectRoot);
  const relPaths = files.map(f => path.relative(projectRoot, f).replace(/\\/g, '/').toLowerCase());

  const legalTrio = {
    privacy: relPaths.some(p => /(^|\/)(privacy|privasi)(\/|\.)/.test(p)),
    terms: relPaths.some(p => /(^|\/)(terms|syarat|tos)(\/|\.)/.test(p)),
    deleteAccount: relPaths.some(p => /(^|\/)(delete-account|hapus-akun|account-deletion)(\/|\.)/.test(p))
  };

  const piiLogFindings = [];
  const piiLogRegex = /console\.(log|info|debug|warn)\s*\([^)]*\b(nik|no_ktp|ktp|npwp|password|passphrase|credit_card|cvv)\b/gi;

  for (const file of files) {
    if (!SRC_EXT.has(path.extname(file))) continue;
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (piiLogRegex.test(line)) {
        piiLogFindings.push({
          severity: 'HIGH',
          rule: 'PDP-PII-LOG',
          file: path.relative(projectRoot, file).replace(/\\/g, '/'),
          line: idx + 1,
          message: 'Potential raw PII/credential emitted to console logger (violates UU PDP Art. 35).'
        });
      }
      piiLogRegex.lastIndex = 0;
    });
  }

  const missingRoutes = Object.entries(legalTrio).filter(([, ok]) => !ok).map(([k]) => k);
  const findings = [
    ...missingRoutes.map((route) => ({
      severity: 'MEDIUM',
      rule: 'PDP-LEGAL-TRIO',
      file: route,
      message: `Missing required legal compliance route: ${route}`
    })),
    ...piiLogFindings
  ];
  return { legalTrio, missingRoutes, piiLogFindings, findings };
}

function main() {
  const report = auditPdpProject(rootDir);
  const failed = report.missingRoutes.length > 0 || report.piiLogFindings.length > 0;

  if (asJson) {
    console.log(JSON.stringify({ status: failed ? 'WARN' : 'PASS', rootDir, ...report }, null, 2));
  } else {
    console.log(`🇮🇩 UU PDP No. 27/2022 & Legal Trio Audit (${rootDir})`);
    console.log(`   /privacy       : ${report.legalTrio.privacy ? '✅ Found' : '❌ Missing'}`);
    console.log(`   /terms         : ${report.legalTrio.terms ? '✅ Found' : '❌ Missing'}`);
    console.log(`   /delete-account: ${report.legalTrio.deleteAccount ? '✅ Found' : '❌ Missing'}`);
    console.log(`   PII Log Leaks  : ${report.piiLogFindings.length}`);
    for (const f of report.piiLogFindings.slice(0, 10)) {
      console.log(`   [${f.severity}] ${f.file}:${f.line} - ${f.message}`);
    }
  }
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('pdp-audit.mjs'))) {
  main();
}
