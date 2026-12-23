import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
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

test('Studio Modular Static Assets, Security Headers & Mutating Routes Suite', async (t) => {
  const originalCwd = process.cwd();
  const tempWorkspace = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-studio-test-'));
  const port = 49331;
  process.chdir(tempWorkspace);

  const { server } = await startQuietServer({ port, host: '127.0.0.1', noOpen: true });
  t.after(async () => {
    server.close();
    process.chdir(originalCwd);
    await fs.rm(tempWorkspace, { recursive: true, force: true });
  });

  await t.test('serves modular HTML, CSS, JS with security headers and blocks asset traversal', async () => {
    const htmlRes = await sendRequest({ port, reqPath: '/' });
    assert.equal(htmlRes.status, 200);
    assert.equal(htmlRes.headers['x-content-type-options'], 'nosniff');
    assert.equal(htmlRes.headers['referrer-policy'], 'no-referrer');
    assert.equal(htmlRes.headers['x-frame-options'], undefined);
    assert.match(htmlRes.body, /href="\/studio\/styles\.css"/);
    const jsModules = ['core.js', 'arsenal.js', 'ops.js', 'ecosystem.js', 'live.js'];
    for (const file of jsModules) {
      assert.match(htmlRes.body, new RegExp(`src="/studio/js/${file.replace('.', '\\.')}"`));
    }
    assert.match(htmlRes.body, /id="readonly-banner"/);
    assert.match(htmlRes.body, /id="auth-modal"/);
    assert.doesNotMatch(htmlRes.body, /\{\{VIBES_PORT\}\}/);
    assert.match(htmlRes.body, new RegExp(`window\\.__VIBES_STUDIO_PORT__ = ${port};`));
    const inlineScripts = [...htmlRes.body.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
    for (const match of inlineScripts) {
      if (match[1].trim()) {
        assert.doesNotThrow(() => new vm.Script(match[1], { filename: 'studio-inline.js' }));
      }
    }

    const cssRes = await sendRequest({ port, reqPath: '/studio/styles.css' });
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers['content-type'] || '', /text\/css/);
    assert.equal(cssRes.headers['x-content-type-options'], 'nosniff');

    for (const file of jsModules) {
      const jsRes = await sendRequest({ port, reqPath: `/studio/js/${file}` });
      assert.equal(jsRes.status, 200, `${file} should return 200`);
      assert.match(jsRes.headers['content-type'] || '', /application\/javascript/);
      assert.equal(jsRes.headers['x-content-type-options'], 'nosniff');
      if (file === 'core.js') {
        assert.match(jsRes.body, /studioAuthenticatedFetch/);
      }
    }

    const traversal = await sendRequest({ port, reqPath: '/studio/js/..%2f..%2fpackage.json' });
    assert.ok(traversal.status === 400 || traversal.status === 404);
    assert.doesNotMatch(traversal.body, /"vibes-plug"/);
  });

  await t.test('injects single skill and recipe batch into isolated workspace', async () => {
    const singleRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/inject',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill: 'anti-slop' })
    });
    assert.equal(singleRes.status, 200);
    assert.equal(JSON.parse(singleRes.body).success, true);

    const batchRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/recipes/inject',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills: ['brainstorming', 'INVALID!'] })
    });
    assert.equal(batchRes.status, 200);
    const batchJson = JSON.parse(batchRes.body);
    assert.equal(batchJson.count, 1);
    assert.deepEqual(batchJson.injected, ['brainstorming']);

    const statusRes = await sendRequest({ port, reqPath: '/api/status' });
    assert.equal(JSON.parse(statusRes.body).installedCount, 2);

    const badInject = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/inject',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill: '../package.json' })
    });
    assert.equal(badInject.status, 400);
  });

  await t.test('records memory decisions, checkpoints, blackboard, and steering signals', async () => {
    const memRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/memory/record',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: 'Use modular Studio static assets', category: 'architecture', skills: ['anti-slop'] })
    });
    assert.equal(memRes.status, 200);
    assert.equal(JSON.parse(memRes.body).success, true);

    const memList = await sendRequest({ port, reqPath: '/api/memory' });
    assert.equal(memList.status, 200);
    assert.ok(JSON.parse(memList.body).memory.decisions.length >= 1);

    const cpRes = await sendRequest({ port, method: 'POST', reqPath: '/api/memory/checkpoint' });
    assert.equal(cpRes.status, 200);
    assert.equal(JSON.parse(cpRes.body).success, true);

    const bbRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/blackboard',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'test:key', value: { ok: true }, author: 'TEST' })
    });
    assert.equal(bbRes.status, 200);

    const bbList = await sendRequest({ port, reqPath: '/api/blackboard' });
    assert.equal(bbList.status, 200);
    assert.ok(JSON.parse(bbList.body).count >= 1);

    const steerRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/swarm/steer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ directive: 'Keep zero dependencies' })
    });
    assert.equal(steerRes.status, 200);
    assert.equal(JSON.parse(steerRes.body).success, true);
  });

  await t.test('verifies sandbox candidate code and MCP JSON-RPC /messages endpoint', async () => {
    const verifyRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/api/sandbox/verify',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'export const sum = (a, b) => a + b;', language: 'js' })
    });
    assert.equal(verifyRes.status, 200);
    assert.equal(JSON.parse(verifyRes.body).success, true);

    const rpcRes = await sendRequest({
      port,
      method: 'POST',
      reqPath: '/messages',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list' })
    });
    assert.equal(rpcRes.status, 202);
    const rpcJson = JSON.parse(rpcRes.body);
    assert.equal(rpcJson.status, 'accepted');
    assert.ok(Array.isArray(rpcJson.response.result.tools));
  });
});
