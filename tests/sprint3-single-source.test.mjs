import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  RULE_TARGETS,
  CANONICAL_RULE_FILE,
  checkRuleFiles,
  syncRuleFiles,
  hashRuleText
} from '../scripts/lib/rule-files.mjs';
import { checkDocumentVersions, runVerifySync } from '../scripts/verify-sync.mjs';
import { PLUGIN_ROOT } from '../scripts/lib/metadata.mjs';

test('Sprint 3 single-source rules, doc versions, and tag-only publishing', async (t) => {
  await t.test('all 9 IDE rule entrypoints match canonical rules/AGENTS.md', async () => {
    assert.equal(RULE_TARGETS.length, 9);
    const report = checkRuleFiles(PLUGIN_ROOT);
    assert.equal(report.inSync, true, `Drifted rule files: ${report.driftedFiles.join(', ')}`);
    assert.equal(report.checkedCount, 9);
    assert.equal(report.canonicalFile, CANONICAL_RULE_FILE);
    assert.equal(report.canonicalHash, hashRuleText(fsSync.readFileSync(path.join(PLUGIN_ROOT, CANONICAL_RULE_FILE), 'utf8')));
  });

  await t.test('syncRuleFiles generates all targets from canonical source and dry-run is non-mutating', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-rule-sync-'));
    try {
      const canonical = '# Core Rule (test)\n\nCanonical body.\n';
      await fs.mkdir(path.join(tempDir, 'rules'), { recursive: true });
      await fs.writeFile(path.join(tempDir, 'rules', 'AGENTS.md'), canonical, 'utf8');

      const emptyReport = checkRuleFiles(tempDir);
      assert.equal(emptyReport.inSync, false);
      assert.equal(emptyReport.driftedFiles.length, 9);

      const dryReport = syncRuleFiles(tempDir, { dryRun: true });
      assert.equal(dryReport.driftedFiles.length, 9);
      assert.equal(dryReport.written.length, 0);
      assert.equal(fsSync.existsSync(path.join(tempDir, 'AGENTS.md')), false);

      const syncReport = syncRuleFiles(tempDir);
      assert.equal(syncReport.driftedFiles.length, 9);
      assert.equal(syncReport.written.length, 9);
      for (const rel of RULE_TARGETS) {
        assert.equal(await fs.readFile(path.join(tempDir, rel), 'utf8'), canonical);
      }
      assert.equal(checkRuleFiles(tempDir).inSync, true);

      await fs.writeFile(path.join(tempDir, 'CLAUDE.md'), 'drifted content', 'utf8');
      const driftReport = checkRuleFiles(tempDir);
      assert.equal(driftReport.inSync, false);
      assert.deepEqual(driftReport.driftedFiles, ['CLAUDE.md']);
      assert.deepEqual(syncRuleFiles(tempDir).written, ['CLAUDE.md']);
      assert.equal(checkRuleFiles(tempDir).inSync, true);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  await t.test('document version checks detect PRD, DOCUMENTATION, README, and SECURITY drift', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-doc-sync-'));
    try {
      await fs.writeFile(path.join(tempDir, 'PRD.md'), '# PRD\n**Version**: 6.0.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'DOCUMENTATION.md'), '# Docs\n**Release**: 6.0.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'README.md'), '# VibesPlug v6.0.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'SECURITY.md'), '| Version | Supported |\n| 6.0.x | :white_check_mark: |\n', 'utf8');
      assert.deepEqual(checkDocumentVersions(tempDir, '6.0.0'), []);

      await fs.writeFile(path.join(tempDir, 'PRD.md'), '# PRD\n**Version**: 5.9.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'DOCUMENTATION.md'), '# Docs\n**Release**: 5.9.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'README.md'), '# VibesPlug v5.9.0\n', 'utf8');
      await fs.writeFile(path.join(tempDir, 'SECURITY.md'), '| Version | Supported |\n| 5.9.x | :white_check_mark: |\n', 'utf8');
      const violations = checkDocumentVersions(tempDir, '6.0.0');
      assert.equal(violations.length, 4);
      assert.ok(violations.some((v) => v.includes('PRD.md')));
      assert.ok(violations.some((v) => v.includes('DOCUMENTATION.md')));
      assert.ok(violations.some((v) => v.includes('README.md')));
      assert.ok(violations.some((v) => v.includes('SECURITY.md')));

      await fs.writeFile(path.join(tempDir, 'PRD.md'), '# PRD without version\n', 'utf8');
      assert.ok(checkDocumentVersions(tempDir, '6.0.0').some((v) => v.includes('PRD.md missing')));
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  await t.test('runVerifySync passes on repository state', () => {
    const report = runVerifySync();
    assert.equal(report.passed, true, report.violations.join('; '));
    assert.equal(report.version, JSON.parse(fsSync.readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8')).version);
  });

  await t.test('publish workflow triggers only on v* tags and validates tag/package version match', async () => {
    const workflow = await fs.readFile(path.join(PLUGIN_ROOT, '.github', 'workflows', 'publish.yml'), 'utf8');
    assert.match(workflow, /on:\s*\r?\n\s*push:\s*\r?\n\s*tags:\s*\r?\n\s*-\s*'v\*'/);
    assert.doesNotMatch(workflow, /\bbranches:/);
    assert.doesNotMatch(workflow, /workflow_dispatch/);
    assert.doesNotMatch(workflow, /Auto-bumping/);
    assert.match(workflow, /does not match package\.json version/);
    assert.match(workflow, /TAG_VERSION="\$\{GITHUB_REF_NAME#v\}"/);
  });
});
