#!/usr/bin/env node

/**
 * Generates all 9 IDE root rule entrypoints from the canonical `rules/AGENTS.md`.
 * Usage:
 *   node scripts/sync-rule-files.mjs           # write drifted/missing targets
 *   node scripts/sync-rule-files.mjs --check   # exit 1 on any drift, no writes
 *   node scripts/sync-rule-files.mjs --dry-run # show pending writes
 */

import path from 'node:path';
import { PLUGIN_ROOT } from './lib/metadata.mjs';
import { checkRuleFiles, syncRuleFiles, CANONICAL_RULE_FILE } from './lib/rule-files.mjs';

export { checkRuleFiles, syncRuleFiles };

function parseRoot(args) {
  const idx = args.indexOf('--dir');
  if (idx !== -1 && args[idx + 1]) return path.resolve(args[idx + 1]);
  return PLUGIN_ROOT;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith('sync-rule-files.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  const rootDir = parseRoot(args);
  const checkOnly = args.includes('--check');
  const dryRun = checkOnly || args.includes('--dry-run');

  if (checkOnly) {
    const report = checkRuleFiles(rootDir);
    console.log(`Rule parity check (${report.canonicalFile} -> ${report.checkedCount} targets, hash ${report.canonicalHash})`);
    if (!report.inSync) {
      for (const rel of report.driftedFiles) {
        console.error(`  DRIFT: ${rel}`);
      }
      console.error('Run `npm run sync:rules` to regenerate all rule entrypoints.');
      process.exit(1);
    }
    console.log(`All ${report.checkedCount} IDE rule entrypoints are in sync.`);
  } else {
    const report = syncRuleFiles(rootDir, { dryRun });
    const action = dryRun ? 'would update' : 'updated';
    console.log(`Canonical rule: ${report.canonicalFile} (${report.canonicalHash})`);
    console.log(`Targets checked: ${report.checkedCount}; ${action}: ${report.driftedFiles.length}`);
    for (const rel of report.driftedFiles) {
      console.log(`  ${action}: ${rel}`);
    }
    if (!dryRun && report.driftedFiles.length === 0) {
      console.log('All IDE rule entrypoints already in sync.');
    }
  }
}
