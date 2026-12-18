#!/usr/bin/env node
/**
 * MCP Apps Interactive UI (ui://) Security & Bundle Auditor
 * Verifies self-contained CSP hygiene, <64KB payload ceiling, host theme adaptation,
 * XSS-safe DOM writes, and origin-validated postMessage bridges.
 *
 * Usage: node skills/mcp-apps-ui-expert/scripts/mcp-app-ui-audit.mjs <file.html|file.mjs|file.ts> [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetPath = path.resolve(args.find((a) => !a.startsWith('-')) || 'scripts/lib/mcp-app-ui.mjs');

export function auditMcpAppUi(content, fileName = 'mcp-app-ui') {
  const findings = [];
  const byteSize = Buffer.byteLength(content, 'utf8');

  if (byteSize > 65_536) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'MCPUI-001',
      file: fileName,
      message: `MCP App UI payload is ${(byteSize / 1024).toFixed(1)} KB (> 64 KB budget). Slim inline assets for <50ms paint.`
    });
  }

  if (/<script\s+[^>]*src\s*=\s*['"]https?:\/\//i.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'MCPUI-002',
      file: fileName,
      message: 'External CDN <script src="http(s)://..."> detected inside ui:// MCP App. Inline all scripts under strict CSP.'
    });
  }

  if (/\.innerHTML\s*=\s*(?![\s\S]{0,60}?\b(?:esc|escapeHtml|DOMPurify\.sanitize)\b)/.test(content)) {
    findings.push({
      severity: 'HIGH',
      rule: 'MCPUI-003',
      file: fileName,
      message: 'Potentially unescaped .innerHTML assignment detected. Escape interpolated fields or use textContent.'
    });
  }

  if (/(?:parent|window)\.postMessage\s*\([^,]+,\s*['"]\*['"]\s*\)/.test(content)) {
    findings.push({
      severity: 'MEDIUM',
      rule: 'MCPUI-004',
      file: fileName,
      message: 'Wildcard targetOrigin "*" used in postMessage. Scope targetOrigin and validate event.source.'
    });
  }

  if (!/color-scheme|var\(--/i.test(content)) {
    findings.push({
      severity: 'LOW',
      rule: 'MCPUI-005',
      file: fileName,
      message: 'Missing host theme adaptation (color-scheme: light dark or CSS custom properties).'
    });
  }

  return { byteSize, findings };
}

function main() {
  if (!fs.existsSync(targetPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', targetPath, findings: [] }) : `⚠️  File not found: ${targetPath}`);
    return;
  }
  const result = auditMcpAppUi(fs.readFileSync(targetPath, 'utf8'), path.basename(targetPath));
  const highCount = result.findings.filter((f) => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', targetPath, ...result }, null, 2));
  } else {
    console.log(`🖼️  MCP App UI Audit (${path.basename(targetPath)} — ${(result.byteSize / 1024).toFixed(1)} KB)`);
    for (const f of result.findings) console.log(`   [${f.severity}] ${f.rule}: ${f.message}`);
    if (result.findings.length === 0) console.log('✅ MCP App UI passed all CSP, bundle-size, and bridge hygiene checks.');
  }
  if (highCount > 0) process.exitCode = 1;
}

if (process.argv[1] && (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('mcp-app-ui-audit.mjs'))) {
  main();
}
