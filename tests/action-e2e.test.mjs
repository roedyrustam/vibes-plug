import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

function extractEmbeddedActionScript(actionYaml) {
  const match = actionYaml.match(/node --input-type=module <<'EOF'\r?\n([\s\S]*?)\r?\n\s*EOF/);
  assert.ok(match, 'Could not locate embedded node --input-type=module script in action.yml');
  const rawLines = match[1].split(/\r?\n/);
  const minIndent = rawLines
    .filter((l) => l.trim().length > 0)
    .reduce((min, l) => Math.min(min, l.match(/^ */)[0].length), Infinity);
  return rawLines.map((l) => l.slice(Number.isFinite(minIndent) ? minIndent : 0)).join('\n');
}

async function createTempGitRepo(prefix) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.email', 'ci@vibes-plug.test'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.name', 'Vibes CI'], { cwd: dir, stdio: 'ignore' });
  await fs.writeFile(path.join(dir, 'README.md'), '# temp repo\n', 'utf8');
  execFileSync('git', ['add', '.'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });
  return dir;
}

test('action.yml E2E: fails dirty PR commit, emits line-accurate annotations and valid SARIF 2.1.0', async () => {
  const actionYaml = await fs.readFile(path.join(PLUGIN_ROOT, 'action.yml'), 'utf8');
  const scriptSource = extractEmbeddedActionScript(actionYaml);
  const tmpRepo = await createTempGitRepo('vibes-action-dirty-');

  try {
    await fs.mkdir(path.join(tmpRepo, 'app', 'users', '[id]'), { recursive: true });
    await fs.writeFile(
      path.join(tmpRepo, 'app', 'users', '[id]', 'page.tsx'),
      [
        'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
        '  const id = params.id;',
        '  return <div>{id}</div>;',
        '}'
      ].join('\n'),
      'utf8'
    );
    execFileSync('git', ['add', '.'], { cwd: tmpRepo, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'add dirty page'], { cwd: tmpRepo, stdio: 'ignore' });

    const sarifRel = 'reports/vibes-guard.sarif';
    const result = spawnSync(process.execPath, ['--input-type=module'], {
      cwd: tmpRepo,
      input: scriptSource,
      encoding: 'utf8',
      env: {
        ...process.env,
        ACTION_PATH: PLUGIN_ROOT,
        STRICT_MODE: 'true',
        SARIF_OUT: sarifRel
      }
    });

    assert.equal(result.status, 1, `Expected exit code 1 on dirty commit, got ${result.status}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
    assert.match(result.stdout, /::error file=app\/users\/\[id\]\/page\.tsx,line=2,title=AST_NEXTJS_SYNC_PARAMS_ACCESS::/);
    assert.match(result.stdout, /1 error\(s\)/);

    const sarifRaw = await fs.readFile(path.join(tmpRepo, sarifRel), 'utf8');
    const sarif = JSON.parse(sarifRaw);
    assert.equal(sarif.version, '2.1.0');
    assert.equal(sarif.runs[0].results.length, 1);
    assert.equal(sarif.runs[0].results[0].ruleId, 'AST_NEXTJS_SYNC_PARAMS_ACCESS');
    assert.equal(sarif.runs[0].results[0].locations[0].physicalLocation.region.startLine, 2);
  } finally {
    await fs.rm(tmpRepo, { recursive: true, force: true });
  }
});

test('action.yml E2E: passes clean PR commit with 0 errors and 0 warnings', async () => {
  const actionYaml = await fs.readFile(path.join(PLUGIN_ROOT, 'action.yml'), 'utf8');
  const scriptSource = extractEmbeddedActionScript(actionYaml);
  const tmpRepo = await createTempGitRepo('vibes-action-clean-');

  try {
    await fs.mkdir(path.join(tmpRepo, 'app', 'users', '[id]'), { recursive: true });
    await fs.writeFile(
      path.join(tmpRepo, 'app', 'users', '[id]', 'page.tsx'),
      [
        'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
        '  const { id } = await params;',
        '  return <div>{id}</div>;',
        '}'
      ].join('\n'),
      'utf8'
    );
    execFileSync('git', ['add', '.'], { cwd: tmpRepo, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'add clean page'], { cwd: tmpRepo, stdio: 'ignore' });

    const result = spawnSync(process.execPath, ['--input-type=module'], {
      cwd: tmpRepo,
      input: scriptSource,
      encoding: 'utf8',
      env: {
        ...process.env,
        ACTION_PATH: PLUGIN_ROOT,
        STRICT_MODE: 'true',
        SARIF_OUT: ''
      }
    });

    assert.equal(result.status, 0, `Expected exit code 0 on clean commit, got ${result.status}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
    assert.match(result.stdout, /0 error\(s\) \| 0 warning\(s\)/);
  } finally {
    await fs.rm(tmpRepo, { recursive: true, force: true });
  }
});

test('action.yml E2E: catches dirty file from earlier commit in multi-commit PR via BASE_REF', async () => {
  const actionYaml = await fs.readFile(path.join(PLUGIN_ROOT, 'action.yml'), 'utf8');
  const scriptSource = extractEmbeddedActionScript(actionYaml);
  const tmpRepo = await createTempGitRepo('vibes-action-multicommit-');

  try {
    const baseSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: tmpRepo, encoding: 'utf8' }).trim();

    // Commit 1: introduces a Next.js 16 sync params violation
    await fs.mkdir(path.join(tmpRepo, 'app', 'items', '[id]'), { recursive: true });
    await fs.writeFile(
      path.join(tmpRepo, 'app', 'items', '[id]', 'page.tsx'),
      [
        'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
        '  const id = params.id;',
        '  return <div>{id}</div>;',
        '}'
      ].join('\n'),
      'utf8'
    );
    execFileSync('git', ['add', '.'], { cwd: tmpRepo, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'add dirty item page'], { cwd: tmpRepo, stdio: 'ignore' });

    // Commit 2: harmless README edit (HEAD~1..HEAD alone would miss Commit 1!)
    await fs.writeFile(path.join(tmpRepo, 'README.md'), '# updated docs\n', 'utf8');
    execFileSync('git', ['add', '.'], { cwd: tmpRepo, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'docs update'], { cwd: tmpRepo, stdio: 'ignore' });

    const result = spawnSync(process.execPath, ['--input-type=module'], {
      cwd: tmpRepo,
      input: scriptSource,
      encoding: 'utf8',
      env: {
        ...process.env,
        ACTION_PATH: PLUGIN_ROOT,
        STRICT_MODE: 'true',
        SARIF_OUT: '',
        BASE_REF: baseSha
      }
    });

    assert.equal(result.status, 1, `Expected exit code 1 with BASE_REF on multi-commit PR, got ${result.status}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
    assert.match(result.stdout, /AST_NEXTJS_SYNC_PARAMS_ACCESS/);
  } finally {
    await fs.rm(tmpRepo, { recursive: true, force: true });
  }
});
