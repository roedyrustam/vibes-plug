/**
 * Single-source rule file helpers.
 * `rules/AGENTS.md` is the canonical master rule; every IDE-specific root
 * entrypoint is generated from it to prevent content drift.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const CANONICAL_RULE_FILE = 'rules/AGENTS.md';

export const RULE_TARGETS = Object.freeze([
  'AGENTS.md',
  'CLAUDE.md',
  'CODEX.md',
  '.clinerules',
  '.cursorrules',
  '.kimirules',
  '.kirorules',
  '.traerules',
  '.windsurfrules'
]);

export function normalizeRuleText(text) {
  return text.replace(/\r\n/g, '\n').trim();
}

export function hashRuleText(text) {
  return crypto.createHash('sha256').update(normalizeRuleText(text)).digest('hex').slice(0, 12);
}

export function readCanonicalRule(rootDir) {
  return fs.readFileSync(path.join(rootDir, CANONICAL_RULE_FILE), 'utf8');
}

export function checkRuleFiles(rootDir) {
  const canonicalRaw = readCanonicalRule(rootDir);
  const canonicalHash = hashRuleText(canonicalRaw);
  const driftedFiles = [];

  for (const rel of RULE_TARGETS) {
    const targetPath = path.join(rootDir, rel);
    if (!fs.existsSync(targetPath)) {
      driftedFiles.push(`${rel} (missing)`);
      continue;
    }
    const targetRaw = fs.readFileSync(targetPath, 'utf8');
    if (hashRuleText(targetRaw) !== canonicalHash) {
      driftedFiles.push(rel);
    }
  }

  return {
    inSync: driftedFiles.length === 0,
    canonicalFile: CANONICAL_RULE_FILE,
    canonicalHash,
    checkedCount: RULE_TARGETS.length,
    driftedFiles
  };
}

export function syncRuleFiles(rootDir, options = {}) {
  const dryRun = Boolean(options.dryRun);
  const canonicalRaw = readCanonicalRule(rootDir);
  const canonicalHash = hashRuleText(canonicalRaw);
  const written = [];
  const driftedFiles = [];

  for (const rel of RULE_TARGETS) {
    const targetPath = path.join(rootDir, rel);
    const needsWrite = !fs.existsSync(targetPath)
      || hashRuleText(fs.readFileSync(targetPath, 'utf8')) !== canonicalHash;
    if (needsWrite) {
      driftedFiles.push(rel);
      if (!dryRun) {
        fs.writeFileSync(targetPath, canonicalRaw, 'utf8');
        written.push(rel);
      }
    }
  }

  return {
    success: true,
    dryRun,
    canonicalFile: CANONICAL_RULE_FILE,
    canonicalHash,
    checkedCount: RULE_TARGETS.length,
    driftedFiles,
    written
  };
}
