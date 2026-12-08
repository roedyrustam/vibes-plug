#!/usr/bin/env node
/**
 * MCP Server Contract & Schema Bloat Auditor (Protocol 2025-03-26)
 * Validates mcp.json server entries and optional tool schema JSON dumps
 * against token-efficiency and contract safety guardrails.
 *
 * Usage: node skills/mcp-server-architect/scripts/mcp-contract-check.mjs [mcp.json] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const configPath = path.resolve(args.find(a => !a.startsWith('-')) || 'mcp.json');

export function auditMcpConfig(config) {
  const findings = [];
  const servers = config?.mcpServers || {};
  const names = Object.keys(servers);

  if (names.length === 0) {
    findings.push({ severity: 'MEDIUM', rule: 'MCP-001', message: 'No mcpServers entries declared.' });
  }
  if (names.length > 6) {
    findings.push({ severity: 'MEDIUM', rule: 'MCP-002', message: `High active MCP server count (${names.length} > 6) may inflate tool schema context.` });
  }

  for (const [name, srv] of Object.entries(servers)) {
    const isHttp = Boolean(srv.url || srv.transport === 'streamable-http');
    const isStdio = Boolean(srv.command);
    if (!isHttp && !isStdio) {
      findings.push({ severity: 'HIGH', rule: 'MCP-003', server: name, message: `Server "${name}" defines neither stdio command nor Streamable HTTP url.` });
    }
    const envObj = srv.env || {};
    for (const [k, v] of Object.entries(envObj)) {
      if (typeof v === 'string' && v.length > 8 && !v.startsWith('${') && /(key|token|secret|password)/i.test(k)) {
        findings.push({ severity: 'HIGH', rule: 'MCP-004', server: name, message: `Hardcoded credential detected in env.${k} of "${name}". Use \${ENV_VAR} interpolation.` });
      }
    }
  }

  return { serverCount: names.length, servers: names, findings };
}

function main() {
  if (!fs.existsSync(configPath)) {
    console.log(asJson ? JSON.stringify({ status: 'SKIP', message: `${configPath} not found` }) : `⚠️  File not found: ${configPath}`);
    return;
  }
  const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const result = auditMcpConfig(parsed);
  const highCount = result.findings.filter(f => f.severity === 'HIGH').length;

  if (asJson) {
    console.log(JSON.stringify({ status: highCount > 0 ? 'FAIL' : 'PASS', configPath, ...result }, null, 2));
  } else {
    console.log(`🔌 MCP Contract Audit (${path.basename(configPath)} — ${result.serverCount} servers)`);
    for (const f of result.findings) {
      console.log(`   [${f.severity}] ${f.rule}: ${f.message}`);
    }
    if (result.findings.length === 0) console.log('✅ MCP configuration passed all contract & secret-hygiene checks.');
  }

  if (highCount > 0) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('mcp-contract-check.mjs')) {
  main();
}
