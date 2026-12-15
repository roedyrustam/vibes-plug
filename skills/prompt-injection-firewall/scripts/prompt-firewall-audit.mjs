#!/usr/bin/env node
/**
 * Prompt Injection & SSRF Firewall Auditor
 * Flags raw user-input interpolation inside system prompts, dynamic execution of LLM output,
 * and unvalidated outbound fetch URLs inside agent tool handlers.
 *
 * Usage: node skills/prompt-injection-firewall/scripts/prompt-firewall-audit.mjs [src] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

export function auditPromptFirewallSource(content, fileName = 'agent.ts') {
  const findings = [];
  const src = String(content || '');

  if (/(?:systemPrompt|systemInstruction|role:\s*['"]system['"])[\s\S]{0,120}\$\{(?:req\.|input|user|query|message|prompt)/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PIF-001',
      file: fileName,
      message: 'Untrusted user input interpolated directly into system prompt. Separate data with delimiters or message roles.'
    });
  }

  if (/\b(?:eval|new\s+Function)\s*\([\s\S]{0,120}?(?:completion|response|llmOutput|assistantText|choices)/i.test(src)) {
    findings.push({
      severity: 'HIGH',
      rule: 'PIF-002',
      file: fileName,
      message: 'Direct code execution (`eval`/`new Function`) on unvalidated LLM output detected.'
    });
  }

  if (/fetch\s*\(\s*(?:url|targetUrl|args\.url)\s*\)/.test(src) && !/(?:isPrivateIp|allowlist|allowedHosts|169\.254)/i.test(src)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'PIF-003',
      file: fileName,
      message: 'Outbound agent `fetch(url)` without private-IP / SSRF allowlist validation.'
    });
  }

  return findings;
}

function collectFiles(entryPath, out = []) {
  const stat = fs.statSync(entryPath);
  if (stat.isFile()) {
    if (/\.(ts|tsx|js|mjs|py)$/i.test(entryPath)) out.push(entryPath);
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
  const findings = files.flatMap((f) => auditPromptFirewallSource(fs.readFileSync(f, 'utf8'), path.relative(process.cwd(), f)));
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', filesScanned: files.length, findings }, null, 2));
  } else {
    console.log(`Prompt Injection & SSRF Firewall Audit (${files.length} file(s))`);
    for (const f of findings) console.log(`  [${f.severity}] ${f.rule} (${f.file}): ${f.message}`);
    if (findings.length === 0) console.log('PASSED: Prompt boundaries and SSRF defenses clean.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('prompt-firewall-audit.mjs')) {
  main();
}
