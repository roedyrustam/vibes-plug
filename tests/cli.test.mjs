import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const CLI_PATH = path.resolve(process.cwd(), 'cli/vibes.mjs');
const DOCTOR_PATH = path.resolve(process.cwd(), 'scripts/doctor.mjs');

test('Vibes-Plug CLI & Doctor Contract Suite', async (t) => {
  await t.test('prints help menu with core commands', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'help'], { timeout: 10000 });
    assert.match(stdout, /studio/i);
    assert.match(stdout, /detect/i);
    assert.match(stdout, /mcp/i);
  });

  await t.test('reports synchronized v6.0.0 version', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'version', 'current'], { timeout: 10000 });
    assert.match(stdout, /6\.0\.0/);
  });

  await t.test('runs detect --help cleanly', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'detect', '--help'], { timeout: 10000 });
    assert.match(stdout, /detect/i);
  });

  await t.test('exits cleanly with valid JSON from doctor --json', async () => {
    const { stdout } = await execFileAsync(process.execPath, [DOCTOR_PATH, '--json'], { timeout: 20000 });
    const report = JSON.parse(stdout);
    assert.equal(report.version, '6.0.0');
    assert.equal(report.totalSkills, 160);
    assert.equal(report.totalSubagents, 9);
    assert.equal(report.passed, true);
    assert.equal(report.passedCount, 6);
    assert.equal(report.failedCount, 0);
    for (const check of report.checks) {
      assert.equal(check.passed, true, `Doctor check failed: ${check.id}`);
      assert.doesNotMatch(check.summary, /\x1b\[/);
    }
  });
});
