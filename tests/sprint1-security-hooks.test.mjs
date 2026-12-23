import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

import {
  resolveRuntimeMemoryDir,
  writeJsonAtomicSync,
  buildSkillCatalogIndex,
  matchPromptSkills,
  fastAuditEditedFile
} from '../scripts/hook-handler.mjs';
import {
  isLoopbackHost,
  isAllowedHostHeader,
  isAuthorizedBearer,
  createSlidingWindowRateLimiter,
  startSseServer
} from '../cli/mcp-server.mjs';
import { runVerifySync } from '../scripts/verify-sync.mjs';
import { validatePackedFiles } from '../scripts/audit-tarball.mjs';

function sendRawHttpRequest({ port, method = 'GET', reqPath = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8')
        });
      });
    });
    req.on('error', reject);
    if (body !== null) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

describe('Sprint 1: Hook Runtime, Remote MCP Security & Sync Gate', () => {
  it('resolveRuntimeMemoryDir scopes state to workspace and writeJsonAtomicSync writes valid JSON', async () => {
    const tmpWorkspace = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-s1-ws-'));
    try {
      const memDir = resolveRuntimeMemoryDir(tmpWorkspace);
      assert.equal(memDir, path.join(tmpWorkspace, '.agents', 'memory'));
      const bbFile = path.join(memDir, 'blackboard_state.json');
      writeJsonAtomicSync(bbFile, { auto_swarm: true, entries: { k1: 'v1' } });
      const parsed = JSON.parse(await fs.readFile(bbFile, 'utf8'));
      assert.equal(parsed.auto_swarm, true);
      assert.equal(parsed.entries.k1, 'v1');
    } finally {
      await fs.rm(tmpWorkspace, { recursive: true, force: true });
    }
  });

  it('matchPromptSkills routes across full canonical skill catalog quickly', () => {
    const idx = buildSkillCatalogIndex();
    assert.ok(idx.size > 200, `Expected rich catalog index, got ${idx.size} tokens`);

    const start = performance.now();
    const rustSkills = matchPromptSkills('Build async Axum microservice with Rust ownership patterns');
    const shaderSkills = matchPromptSkills('Create WebGPU WGSL shader pipeline in Three.js');
    const olapSkills = matchPromptSkills('Analytics dashboard using ClickHouse and DuckDB OLAP');
    const authSkills = matchPromptSkills('Passwordless FIDO2 WebAuthn passkeys authentication');
    const pdpSkills = matchPromptSkills('Implementasi UU PDP dan DOKU QRIS');
    const elapsedMs = performance.now() - start;

    assert.ok(rustSkills.includes('rust-programming-expert'), `Expected rust-programming-expert, got ${rustSkills}`);
    assert.ok(shaderSkills.includes('glsl-shader-expert') || shaderSkills.includes('web-3d-graphics-expert'), `Got ${shaderSkills}`);
    assert.ok(olapSkills.includes('olap-columnar-analytics-expert'), `Got ${olapSkills}`);
    assert.ok(authSkills.includes('passkeys-webauthn-identity-expert'), `Got ${authSkills}`);
    assert.ok(pdpSkills.includes('sovereign-id-compliance-expert') || pdpSkills.includes('doku-payment-gateway'), `Got ${pdpSkills}`);
    assert.ok(elapsedMs < 100, `Expected fast matching (<100ms), took ${elapsedMs.toFixed(2)}ms`);
  });

  it('fastAuditEditedFile catches Anti-Slop and RLS/XSS hazards and passes clean files', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-s1-audit-'));
    try {
      const badTsx = path.join(tmpDir, 'Unsafe.tsx');
      const emptyCatchStub = 'catch (e) {' + '}';
      await fs.writeFile(
        badTsx,
        `export function X({ h }: { h: string }) { try { return <div dangerouslySetInnerHTML={{ __html: h }} />; } ${emptyCatchStub} }\n`,
        'utf8'
      );
      const tsxViolations = fastAuditEditedFile(badTsx);
      assert.ok(tsxViolations.some((v) => v.includes('silent empty catch')));
      assert.ok(tsxViolations.some((v) => v.includes('dangerouslySetInnerHTML')));

      const badSql = path.join(tmpDir, 'rls.sql');
      await fs.writeFile(badSql, 'CREATE POLICY open_all ON items FOR SELECT USING (true);\n', 'utf8');
      const sqlViolations = fastAuditEditedFile(badSql);
      assert.ok(sqlViolations.some((v) => v.includes('USING (true)')));

      const cleanJs = path.join(tmpDir, 'clean.mjs');
      await fs.writeFile(cleanJs, 'export function add(a, b) { return a + b; }\n', 'utf8');
      assert.deepEqual(fastAuditEditedFile(cleanJs), []);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('MCP security helper predicates validate loopback, Host, Bearer, and rate limits', () => {
    assert.equal(isLoopbackHost('127.0.0.1'), true);
    assert.equal(isLoopbackHost('localhost'), true);
    assert.equal(isLoopbackHost('::1'), true);
    assert.equal(isLoopbackHost('0.0.0.0'), false);

    assert.equal(isAllowedHostHeader('127.0.0.1:3333', '127.0.0.1'), true);
    assert.equal(isAllowedHostHeader('localhost:3333', '127.0.0.1'), true);
    assert.equal(isAllowedHostHeader('evil.example:3333', '127.0.0.1'), false);
    assert.equal(isAllowedHostHeader('api.example.com', '0.0.0.0'), true);

    assert.equal(isAuthorizedBearer({ headers: { authorization: 'Bearer s3cr3t' } }, 's3cr3t'), true);
    assert.equal(isAuthorizedBearer({ headers: { authorization: 'Bearer wrong' } }, 's3cr3t'), false);
    assert.equal(isAuthorizedBearer({ headers: { authorization: 'Bearer short' } }, 'much-longer-token'), false);
    assert.equal(isAuthorizedBearer({ headers: {} }, 's3cr3t'), false);
    assert.equal(isAuthorizedBearer({ headers: {} }, null), true);

    const limiter = createSlidingWindowRateLimiter({ maxRequests: 2, windowMs: 60_000 });
    assert.equal(limiter.check('ip-1', 1000).allowed, true);
    assert.equal(limiter.check('ip-1', 1001).allowed, true);
    const blocked = limiter.check('ip-1', 1002);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSec >= 1);
  });

  it('Remote MCP HTTP/SSE enforces Bearer auth, Origin/Host anti-rebinding, and rate limiting', async () => {
    const { server, port } = await startSseServer(0, '127.0.0.1', {
      token: 'test-secret-token',
      rateLimitPerMin: 5
    });

    try {
      const health = await sendRawHttpRequest({
        port,
        method: 'GET',
        reqPath: '/health',
        headers: { host: `127.0.0.1:${port}` }
      });
      assert.equal(health.statusCode, 200);
      const healthJson = JSON.parse(health.body);
      assert.equal(healthJson.authRequired, true);
      assert.equal(healthJson.toolsCount, undefined);

      const unauthMcp = await sendRawHttpRequest({
        port,
        method: 'POST',
        reqPath: '/mcp',
        headers: { host: `127.0.0.1:${port}`, 'content-type': 'application/json' },
        body: { jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }
      });
      assert.equal(unauthMcp.statusCode, 401);
      assert.match(String(unauthMcp.headers['www-authenticate']), /Bearer/i);

      const wrongTokenMcp = await sendRawHttpRequest({
        port,
        method: 'POST',
        reqPath: '/mcp',
        headers: {
          host: `127.0.0.1:${port}`,
          authorization: 'Bearer wrong-token',
          'content-type': 'application/json'
        },
        body: { jsonrpc: '2.0', id: 2, method: 'initialize', params: {} }
      });
      assert.equal(wrongTokenMcp.statusCode, 401);

      const validMcp = await sendRawHttpRequest({
        port,
        method: 'POST',
        reqPath: '/mcp',
        headers: {
          host: `127.0.0.1:${port}`,
          authorization: 'Bearer test-secret-token',
          'content-type': 'application/json'
        },
        body: { jsonrpc: '2.0', id: 3, method: 'initialize', params: {} }
      });
      assert.equal(validMcp.statusCode, 200);
      const rpcJson = JSON.parse(validMcp.body);
      assert.equal(rpcJson.result.protocolVersion, '2025-03-26');

      const badOrigin = await sendRawHttpRequest({
        port,
        method: 'POST',
        reqPath: '/mcp',
        headers: {
          host: `127.0.0.1:${port}`,
          origin: 'https://evil.example',
          authorization: 'Bearer test-secret-token',
          'content-type': 'application/json'
        },
        body: { jsonrpc: '2.0', id: 4, method: 'initialize', params: {} }
      });
      assert.equal(badOrigin.statusCode, 403);

      const badHost = await sendRawHttpRequest({
        port,
        method: 'GET',
        reqPath: '/health',
        headers: { host: 'evil.example:3333' }
      });
      assert.equal(badHost.statusCode, 403);

      // Exhaust rateLimitPerMin (5): already sent 3 operational /mcp requests (401/401/200) -> 2 more allowed, 6th returns 429
      await sendRawHttpRequest({
        port,
        method: 'GET',
        reqPath: '/mcp',
        headers: { host: `127.0.0.1:${port}`, authorization: 'Bearer test-secret-token' }
      });
      await sendRawHttpRequest({
        port,
        method: 'GET',
        reqPath: '/mcp',
        headers: { host: `127.0.0.1:${port}`, authorization: 'Bearer test-secret-token' }
      });
      const rateLimited = await sendRawHttpRequest({
        port,
        method: 'GET',
        reqPath: '/mcp',
        headers: { host: `127.0.0.1:${port}`, authorization: 'Bearer test-secret-token' }
      });
      assert.equal(rateLimited.statusCode, 429);
      assert.ok(Number(rateLimited.headers['retry-after']) >= 1);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('runVerifySync passes with 0 violations and tarball audit rejects .vsix archives', () => {
    const syncRes = runVerifySync();
    assert.equal(syncRes.passed, true, `Sync violations: ${syncRes.violations.join('; ')}`);
    assert.equal(syncRes.violations.length, 0);

    const vsixViolations = validatePackedFiles(['extensions/vscode/test.vsix']);
    assert.equal(vsixViolations.length, 1);
    assert.equal(vsixViolations[0].type, 'vscode_extension_archive');
  });
});
