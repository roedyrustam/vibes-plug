#!/usr/bin/env node

/**
 * Vibes-Plug Metadata & Single-Source-of-Truth Sync Verifier
 * Fails CI if package.json, plugin.json, CATALOG.json, MCP server, sidecar, or hooks drift in version or skill count.
 */

import fs from 'node:fs';
import path from 'node:path';
import { getEcosystemMetadata, PLUGIN_ROOT } from './lib/metadata.mjs';

export function runVerifySync() {
  const meta = getEcosystemMetadata(true);
  const violations = [];

  const pluginJson = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'plugin.json'), 'utf8'));
  if (pluginJson.version !== meta.version) {
    violations.push(`plugin.json version (${pluginJson.version}) !== package.json (${meta.version})`);
  }

  const catalogPath = path.join(PLUGIN_ROOT, 'CATALOG.json');
  if (fs.existsSync(catalogPath)) {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const catalogCount = Array.isArray(catalog) ? catalog.length : (catalog.skills?.length ?? catalog.totalSkills ?? 0);
    if (catalogCount !== meta.skillCount) {
      violations.push(`CATALOG.json skill count (${catalogCount}) !== skills/ directory (${meta.skillCount})`);
    }
  }

  const slicesPath = path.join(PLUGIN_ROOT, '.skill-slices.json');
  if (fs.existsSync(slicesPath)) {
    const slices = JSON.parse(fs.readFileSync(slicesPath, 'utf8'));
    if (slices.version !== meta.version) {
      violations.push(`.skill-slices.json version (${slices.version}) !== package.json (${meta.version})`);
    }
    if (slices.totalSkills !== meta.skillCount) {
      violations.push(`.skill-slices.json totalSkills (${slices.totalSkills}) !== skills/ directory (${meta.skillCount})`);
    }
  }

  const guardedFiles = [
    'bin/mcp-server.mjs',
    'scripts/hook-handler.mjs',
    'sidecars/swarm-cockpit/server.mjs',
    'scripts/audit-graph.mjs',
    'scripts/verify-skill-snippets.mjs',
    'scripts/lib/metadata.mjs',
    'scripts/compile-skill-slices.mjs',
    'scripts/swarm-dispatcher.mjs',
    'extensions/vscode/package.json',
    'README.md',
    'PRD.md'
  ];

  for (const rel of guardedFiles) {
    const raw = fs.readFileSync(path.join(PLUGIN_ROOT, rel), 'utf8');
    if (meta.version !== '4.8.0' && (/['"]4\.8\.0['"]/.test(raw) || /v4\.8\.0/.test(raw))) {
      violations.push(`${rel} contains stale hardcoded version 4.8.0 (expected dynamic ECOSYSTEM_META.version=${meta.version})`);
    }
    if (meta.version !== '4.9.0' && (/['"]4\.9\.0['"]/.test(raw) || /v4\.9\.0/.test(raw) || /\*\*Version\*\*:\s*4\.9\.0/.test(raw))) {
      violations.push(`${rel} contains stale hardcoded version 4.9.0 (expected dynamic ECOSYSTEM_META.version=${meta.version})`);
    }
    if (meta.skillCount !== 178 && /\b178(?:\s*(?:Skills?|agents?|スキル|のスキル)|-(?:Skill|skill|agent))\b/i.test(raw)) {
      violations.push(`${rel} contains stale hardcoded skill/agent count 178 (expected dynamic ECOSYSTEM_META.skillCount=${meta.skillCount})`);
    }
  }

  return {
    passed: violations.length === 0,
    version: meta.version,
    skillCount: meta.skillCount,
    subagentCount: meta.subagentCount,
    violations
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith('verify-sync.mjs');
if (isMain) {
  const report = runVerifySync();
  console.log(`\n🔄 Vibes-Plug Single-Source-of-Truth Sync Gate (v${report.version})`);
  console.log('------------------------------------------------------------');
  console.log(`Active Version  : ${report.version}`);
  console.log(`Active Skills   : ${report.skillCount}`);
  console.log(`Active Subagents: ${report.subagentCount}`);
  console.log(`Violations      : ${report.violations.length}`);
  if (!report.passed) {
    for (const v of report.violations) {
      console.error(`  ❌ ${v}`);
    }
    process.exit(1);
  }
  console.log('✅ All runtime entrypoints and manifests are 100% synchronized.\n');
}
