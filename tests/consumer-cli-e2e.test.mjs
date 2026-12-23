import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const INSTALL_BIN = path.join(PLUGIN_ROOT, 'scripts', 'install.js');
const VIBES_BIN = path.join(PLUGIN_ROOT, 'cli', 'vibes.mjs');

test('npx vibes-plug (install.js) forwards guard subcommand to consumer repo and emits SARIF 2.1.0', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-consumer-dirty-'));
  try {
    await fs.mkdir(path.join(tmpDir, 'app', 'posts', '[id]'), { recursive: true });
    await fs.writeFile(
      path.join(tmpDir, 'app', 'posts', '[id]', 'page.tsx'),
      [
        'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
        '  const id = params.id;',
        '  return <div>{id}</div>;',
        '}'
      ].join('\n'),
      'utf8'
    );

    const sarifOut = 'reports/consumer.sarif';
    const result = spawnSync(process.execPath, [INSTALL_BIN, 'guard', '--format=sarif', `--sarif-out=${sarifOut}`], {
      cwd: tmpDir,
      encoding: 'utf8'
    });

    assert.equal(result.status, 1, `Expected exit 1 on dirty consumer repo, got ${result.status}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
    const sarif = JSON.parse(result.stdout);
    assert.equal(sarif.version, '2.1.0');
    assert.ok(sarif.runs[0].results.some((r) => r.ruleId === 'AST_NEXTJS_SYNC_PARAMS_ACCESS'));

    const writtenSarif = JSON.parse(await fs.readFile(path.join(tmpDir, sarifOut), 'utf8'));
    assert.equal(writtenSarif.version, '2.1.0');
    const finding = writtenSarif.runs[0].results.find((r) => r.ruleId === 'AST_NEXTJS_SYNC_PARAMS_ACCESS');
    assert.equal(finding.locations[0].physicalLocation.artifactLocation.uri, 'app/posts/[id]/page.tsx');
    assert.equal(finding.locations[0].physicalLocation.region.startLine, 2);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('vibes guard passes clean consumer repo in consumer mode', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-consumer-clean-'));
  try {
    await fs.mkdir(path.join(tmpDir, 'app', 'posts', '[id]'), { recursive: true });
    await fs.writeFile(
      path.join(tmpDir, 'app', 'posts', '[id]', 'page.tsx'),
      [
        'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
        '  const { id } = await params;',
        '  return <div>{id}</div>;',
        '}'
      ].join('\n'),
      'utf8'
    );

    const result = spawnSync(process.execPath, [VIBES_BIN, 'guard', '--json'], {
      cwd: tmpDir,
      encoding: 'utf8'
    });

    assert.equal(result.status, 0, `Expected exit 0 on clean consumer repo, got ${result.status}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
    const report = JSON.parse(result.stdout);
    assert.equal(report.mode, 'consumer');
    assert.equal(report.passed, true);
    assert.equal(report.filesScanned, 1);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('npx vibes-plug (install.js) forwards fix subcommand to consumer repo', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-consumer-fix-'));
  try {
    const cssPath = path.join(tmpDir, 'app.css');
    await fs.writeFile(cssPath, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n', 'utf8');

    const result = spawnSync(process.execPath, [INSTALL_BIN, 'fix', 'app.css', '--write', '--json'], {
      cwd: tmpDir,
      encoding: 'utf8'
    });

    assert.equal(result.status, 0, `Expected exit 0 for fix, got ${result.status}\nstderr: ${result.stderr}`);
    const parsed = JSON.parse(result.stdout);
    assert.equal(parsed.changed, true);
    assert.equal(parsed.written, true);
    const updated = await fs.readFile(cssPath, 'utf8');
    assert.match(updated, /@import "tailwindcss";/);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
