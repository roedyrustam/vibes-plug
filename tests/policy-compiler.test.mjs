import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {
  compileProjectPolicy,
  writeCompiledPolicy,
  verifyPolicyParity
} from '../scripts/lib/policy-compiler.mjs';
import { startStudioServer } from '../scripts/studio-server.mjs';

function sendRequest({ port, method = 'GET', reqPath = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

async function startQuietServer(options) {
  const origLog = console.log;
  console.log = () => {};
  try {
    return await startStudioServer(options);
  } finally {
    console.log = origLog;
  }
}

test('Cross-IDE Policy Compiler & Parity Gate Suite', async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-policy-test-'));
  t.after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  await fs.writeFile(
    path.join(tempDir, '.vibesrc.json'),
    JSON.stringify({
      schemaVersion: 1,
      project: 'demo-fintech-app',
      detectedStacks: ['nextjs', 'postgres', 'doku'],
      activeSkills: ['doku-payment-gateway', 'anti-slop', 'supabase-security-expert'],
      toolProfile: 'security',
      modelTier: 'reasoning',
      updatedAt: '2026-01-01T00:00:00.000Z'
    }, null, 2),
    'utf8'
  );

  await fs.mkdir(path.join(tempDir, '.vibes'), { recursive: true });
  await fs.writeFile(
    path.join(tempDir, '.vibes', 'local-rules.json'),
    JSON.stringify({
      rules: [
        {
          id: 'NO_RAW_FLOAT_MONEY',
          name: 'Use integer minor units for money',
          pattern: 'parseFloat\\(',
          severity: 'ERROR',
          extensions: ['.ts', '.tsx'],
          remediation: 'Use integer cents/rupiah minor units.'
        }
      ]
    }, null, 2),
    'utf8'
  );

  const userAgentsContent = '# My Team Rules\nAlways write clear commit messages.\n';
  await fs.writeFile(path.join(tempDir, 'AGENTS.md'), userAgentsContent, 'utf8');

  await t.test('produces deterministic policyHash ignoring volatile timestamps', async () => {
    const first = await compileProjectPolicy(tempDir);
    const rcPath = path.join(tempDir, '.vibesrc.json');
    const rc = JSON.parse(await fs.readFile(rcPath, 'utf8'));
    rc.updatedAt = '2026-12-31T23:59:59.000Z';
    await fs.writeFile(rcPath, JSON.stringify(rc, null, 2), 'utf8');
    const second = await compileProjectPolicy(tempDir);

    assert.equal(first.policyHash, second.policyHash);
    assert.equal(first.summary.activeSkillsCount, 3);
    assert.equal(first.summary.localRulesCount, 1);
  });

  await t.test('compiles native IDE policy files and preserves custom AGENTS.md text', async () => {
    const written = await writeCompiledPolicy(tempDir);
    assert.equal(written.success, true);
    assert.equal(written.written.length, 4);

    const cursorMdc = await fs.readFile(path.join(tempDir, '.cursor/rules/vibes-project-policy.mdc'), 'utf8');
    assert.match(cursorMdc, /^---\ndescription: Vibes-Plug managed project policy/);
    assert.match(cursorMdc, /alwaysApply: true/);
    assert.match(cursorMdc, /LOCAL_NO_RAW_FLOAT_MONEY/);

    const claudeMd = await fs.readFile(path.join(tempDir, '.claude/rules/vibes-project-policy.md'), 'utf8');
    assert.match(claudeMd, /doku-payment-gateway/);

    const agentsMd = await fs.readFile(path.join(tempDir, 'AGENTS.md'), 'utf8');
    assert.match(agentsMd, /# My Team Rules/);
    assert.match(agentsMd, /Always write clear commit messages\./);
    assert.match(agentsMd, /<!-- VIBES-POLICY:START hash=/);

    const parity = await verifyPolicyParity(tempDir);
    assert.equal(parity.inSync, true);
    assert.equal(parity.driftedTargets.length, 0);
    assert.equal(parity.missingTargets.length, 0);
  });

  await t.test('detects cross-IDE policy drift and heals cleanly on recompile', async () => {
    const codexPath = path.join(tempDir, '.codex/rules/vibes-project-policy.md');
    const current = await fs.readFile(codexPath, 'utf8');
    await fs.writeFile(codexPath, current.replace(/hash=[a-f0-9]{12}/, 'hash=000000000000'), 'utf8');

    const drifted = await verifyPolicyParity(tempDir);
    assert.equal(drifted.inSync, false);
    assert.deepEqual(drifted.driftedTargets, ['.codex/rules/vibes-project-policy.md']);

    await writeCompiledPolicy(tempDir);
    const healed = await verifyPolicyParity(tempDir);
    assert.equal(healed.inSync, true);
  });

  await t.test('exposes /api/bridge/policy and guards /api/bridge/policy/compile in read-only mode', async () => {
    const originalCwd = process.cwd();
    const roPort = 49341;
    process.chdir(tempDir);
    const ro = await startQuietServer({ port: roPort, host: '127.0.0.1', noOpen: true, readOnly: true });
    try {
      const getRes = await sendRequest({ port: roPort, reqPath: '/api/bridge/policy' });
      assert.equal(getRes.status, 200);
      const getJson = JSON.parse(getRes.body);
      assert.equal(getJson.success, true);
      assert.equal(getJson.parity.inSync, true);

      const postBlocked = await sendRequest({
        port: roPort,
        method: 'POST',
        reqPath: '/api/bridge/policy/compile',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      assert.equal(postBlocked.status, 403);
      assert.equal(JSON.parse(postBlocked.body).error.code, 'READ_ONLY_MODE');
    } finally {
      ro.server.close();
      process.chdir(originalCwd);
    }
  });
});
