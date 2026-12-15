#!/usr/bin/env node
/**
 * Python 3.13+ & Pydantic v2 Safety Auditor
 * Flags subprocess shell=True, unsafe pickle/yaml.load, mutable default arguments,
 * and deprecated Pydantic v1 @validator decorators.
 *
 * Usage: node skills/python-programming-expert/scripts/python-safety-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditPythonSafetySource(content, fileName = 'app.py') {
  const findings = [];
  const src = String(content || '');

  if (/\bsubprocess\.(?:run|Popen|call|check_output)\s*\([^)]*shell\s*=\s*True/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PY-001',
      file: fileName,
      message: '`subprocess.*(shell=True)` introduces shell injection risk. Pass argument list with `shell=False`.'
    });
  }

  if (/\bpickle\.loads?\s*\(|\byaml\.load\s*\((?![^)]*Loader\s*=\s*(?:yaml\.)?SafeLoader)/.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PY-002',
      file: fileName,
      message: 'Unsafe deserialization (`pickle.loads` or `yaml.load` without `SafeLoader`). Use JSON or `yaml.safe_load`.'
    });
  }

  if (/^\s*(?:async\s+)?def\s+\w+\s*\([^)]*=\s*(?:\[\s*\]|\{\s*\})/m.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'PY-003',
      file: fileName,
      message: 'Mutable default argument (`=[]` or `={}`) in function signature. Default to `None` and initialize inside body.'
    });
  }

  if (/@validator\s*\(/.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'PY-004',
      file: fileName,
      message: 'Deprecated Pydantic v1 `@validator` detected. Upgrade to Pydantic v2 `@field_validator` / `model_validator`.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.py$/i.test(entryPath)) out.push(entryPath);
    return out;
  }
  for (const item of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === '__pycache__' || item.name === '.venv' || item.name === 'node_modules') continue;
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
  const findings = files.flatMap((f) => auditPythonSafetySource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Python 3.13+ Safety Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Python safety and Pydantic v2 checks clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('python-safety-audit.mjs')) {
  main();
}
