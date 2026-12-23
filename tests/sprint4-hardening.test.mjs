import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildSandboxWorkerInvocation,
  executeInSandbox
} from '../scripts/wasm-sandbox.mjs';
import { auditTarball, validateSidecarAssets } from '../scripts/audit-tarball.mjs';
import { PLUGIN_ROOT } from '../scripts/lib/metadata.mjs';

test('Sprint 4 sandbox isolation and sidecar asset integrity', async (t) => {
  await t.test('sandbox executes only via permission-restricted child worker', () => {
    const invocation = buildSandboxWorkerInvocation({ mode: 'eval', source: '1+1', timeoutMs: 1000 }, 1000);
    assert.ok(invocation.args.includes('--permission'));
    const readFlag = invocation.args.find((arg) => arg.startsWith('--allow-fs-read='));
    assert.ok(readFlag, 'expected explicit fs read allowlist');
    assert.ok(readFlag.endsWith(path.join('scripts', 'sandbox-worker.mjs')));
    assert.ok(invocation.args.includes('--max-old-space-size=64'));
    assert.equal(invocation.options.env.NODE_OPTIONS, undefined);
    assert.equal(invocation.options.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL, undefined);
    assert.equal(invocation.options.killSignal, 'SIGKILL');

    const mainSource = fsSync.readFileSync(path.join(PLUGIN_ROOT, 'scripts', 'wasm-sandbox.mjs'), 'utf8');
    assert.doesNotMatch(mainSource, /from ['"]node:vm['"]/);
    const workerSource = fsSync.readFileSync(path.join(PLUGIN_ROOT, 'scripts', 'sandbox-worker.mjs'), 'utf8');
    assert.match(workerSource, /codeGeneration:\s*\{\s*strings:\s*false/);
  });

  await t.test('sandbox preserves logs/results and rejects escapes and infinite loops', () => {
    const normal = executeInSandbox('console.log("hello"); 6 * 7');
    assert.equal(normal.success, true, normal.error);
    assert.equal(normal.result, 42);
    assert.deepEqual(normal.logs, ['hello']);

    const isolated = executeInSandbox("typeof globalThis['pro'+'cess']");
    assert.equal(isolated.success, true, isolated.error);
    assert.equal(isolated.result, 'undefined');

    const escape = executeInSandbox("const F = Object['constr'+'uctor']; F('return 1')()");
    assert.equal(escape.success, false);
    assert.match(escape.error, /Code generation from strings disallowed|Prohibited/i);

    const timeout = executeInSandbox('while (true) {}', { timeoutMs: 100 });
    assert.equal(timeout.success, false);
    assert.match(timeout.error, /timed out/i);
  });

  await t.test('published tarball includes sidecars and referenced assets without runtime state', async () => {
    const pkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    assert.ok(pkg.files.includes('sidecars'));
    assert.ok(!pkg.files.includes('!assets/icon.png'));

    const report = await auditTarball({ rootDir: PLUGIN_ROOT });
    assert.equal(report.passed, true, JSON.stringify(report.violations));
    assert.equal(report.violations.length, 0);
  });

  await t.test('sidecar asset validator catches missing, escaping, and unpacked references', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-sidecar-assets-'));
    try {
      await fs.mkdir(path.join(tempDir, 'assets'), { recursive: true });
      await fs.mkdir(path.join(tempDir, 'sidecars', 'demo'), { recursive: true });
      await fs.writeFile(path.join(tempDir, 'assets', 'icon.png'), 'png', 'utf8');
      await fs.writeFile(path.join(tempDir, 'sidecars', 'demo', 'sidecar.json'), JSON.stringify({
        icon: '../../assets/icon.png',
        logo: '../../assets/missing.svg',
        ui_config: { icon: '../../../outside.png' }
      }), 'utf8');
      const violations = await validateSidecarAssets(tempDir, ['sidecars/demo/sidecar.json']);
      const types = violations.map((v) => v.type);
      assert.ok(types.includes('sidecar_asset_unpacked'));
      assert.ok(types.includes('sidecar_asset_missing'));
      assert.ok(types.includes('sidecar_asset_outside_root'));
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
