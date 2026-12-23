import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  startStudioServer,
  isLoopbackStudioHost
} from '../scripts/studio-server.mjs';
import {
  isMutatingPath,
  isWriteRequest,
  resolveClientIp,
  READ_ONLY_SAFE_POST_PATHS
} from '../scripts/studio/http-utils.mjs';
import { startSseServer } from '../cli/mcp-server.mjs';

function sendRequest({ port, method = 'GET', path = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, method, path, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

async function startQuietStudio(options) {
  const origLog = console.log;
  const origError = console.error;
  console.log = () => {};
  console.error = () => {};
  try {
    return await startStudioServer(options);
  } finally {
    console.log = origLog;
    console.error = origError;
  }
}

test('Sprint 0 hardening: Studio default-deny mutations, loopback bind, IP rate limiting, MCP limiter key', async (t) => {
  await t.test('write methods are default-deny mutating unless explicitly safe', () => {
    assert.equal(isWriteRequest('POST'), true);
    assert.equal(isWriteRequest('get'), false);
    assert.equal(isMutatingPath('GET', '/api/anything'), false);
    assert.equal(isMutatingPath('POST', '/api/brand-new-route'), true);
    assert.equal(isMutatingPath('DELETE', '/api/skills/foo'), true);
    for (const safePath of READ_ONLY_SAFE_POST_PATHS) {
      assert.equal(isMutatingPath('POST', safePath), false, `${safePath} should stay read-only safe`);
    }
  });

  await t.test('client IP resolution ignores X-Forwarded-For unless VIBES_TRUST_PROXY=1', () => {
    const req = {
      headers: { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' },
      socket: { remoteAddress: '127.0.0.1' }
    };
    const previous = process.env.VIBES_TRUST_PROXY;
    delete process.env.VIBES_TRUST_PROXY;
    try {
      assert.equal(resolveClientIp(req), '127.0.0.1');
      process.env.VIBES_TRUST_PROXY = '1';
      assert.equal(resolveClientIp(req), '203.0.113.9');
    } finally {
      if (previous === undefined) delete process.env.VIBES_TRUST_PROXY;
      else process.env.VIBES_TRUST_PROXY = previous;
    }
  });

  await t.test('default host binds to loopback only', async () => {
    assert.equal(isLoopbackStudioHost('127.0.0.1'), true);
    assert.equal(isLoopbackStudioHost('0.0.0.0'), false);

    const prevHost = process.env.VIBES_HOST;
    delete process.env.VIBES_HOST;
    const studio = await startQuietStudio({ port: 49401, noOpen: true });
    try {
      const address = studio.server.address();
      assert.equal(address.address, '127.0.0.1');
      assert.equal(studio.url.startsWith('http://127.0.0.1:'), true);
      assert.equal(studio.studioToken, null);
    } finally {
      studio.server.close();
      if (prevHost !== undefined) process.env.VIBES_HOST = prevHost;
    }
  });

  await t.test('non-loopback bind auto-generates a bearer token and gates every write route', async () => {
    const studio = await startQuietStudio({ port: 49402, host: '0.0.0.0', noOpen: true });
    try {
      assert.match(studio.studioToken || '', /^[a-f0-9]{64}$/);

      const unauthCompute = await sendRequest({
        port: 49402,
        method: 'POST',
        path: '/api/dag/simulate',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId: 'zero-to-prod', task: 'token gate' })
      });
      assert.equal(unauthCompute.status, 401);
      assert.equal(JSON.parse(unauthCompute.body).error.code, 'UNAUTHORIZED');

      const authCompute = await sendRequest({
        port: 49402,
        method: 'POST',
        path: '/api/dag/simulate',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studio.studioToken}`
        },
        body: JSON.stringify({ presetId: 'zero-to-prod', task: 'token gate' })
      });
      assert.equal(authCompute.status, 200);

      const readStillOpen = await sendRequest({ port: 49402, path: '/api/status' });
      assert.equal(readStillOpen.status, 200);
    } finally {
      studio.server.close();
    }
  });

  await t.test('read-only mode blocks unlisted/unregistered POST routes but allows pure compute', async () => {
    const studio = await startQuietStudio({ port: 49403, host: '127.0.0.1', noOpen: true, readOnly: true });
    try {
      const unregistered = await sendRequest({
        port: 49403,
        method: 'POST',
        path: '/api/never-registered-route',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      assert.equal(unregistered.status, 403);
      assert.equal(JSON.parse(unregistered.body).error.code, 'READ_ONLY_MODE');

      const tdd = await sendRequest({
        port: 49403,
        method: 'POST',
        path: '/api/tdd/micro',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'export const add = (a, b) => a + b;', spec: 'add(1,2)===3' })
      });
      assert.ok(tdd.status === 200 || tdd.status === 400);

      const safeCompute = await sendRequest({
        port: 49403,
        method: 'POST',
        path: '/api/dag/simulate',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId: 'zero-to-prod', task: 'compute allowed' })
      });
      assert.equal(safeCompute.status, 200);
    } finally {
      studio.server.close();
    }
  });

  await t.test('X-Forwarded-For spoofing cannot reset the rate limit bucket', async () => {
    const studio = await startQuietStudio({
      port: 49404,
      host: '127.0.0.1',
      noOpen: true,
      rateLimit: { windowMs: 60_000, max: 2 }
    });
    try {
      for (let i = 1; i <= 2; i++) {
        const res = await sendRequest({
          port: 49404,
          method: 'POST',
          path: '/api/dag/simulate',
          headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': `198.51.100.${i}`
          },
          body: JSON.stringify({ presetId: 'zero-to-prod', task: `spoof-${i}` })
        });
        assert.equal(res.status, 200);
      }
      const blocked = await sendRequest({
        port: 49404,
        method: 'POST',
        path: '/api/dag/simulate',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '198.51.100.99'
        },
        body: JSON.stringify({ presetId: 'zero-to-prod', task: 'spoof-3' })
      });
      assert.equal(blocked.status, 429);
      assert.equal(JSON.parse(blocked.body).error.code, 'RATE_LIMITED');
    } finally {
      studio.server.close();
    }
  });

  await t.test('MCP HTTP rate limiter keys on socket address, not client-controlled session header', async () => {
    const sse = await startSseServer(0, '127.0.0.1', {
      token: 'test-secret-token',
      rateLimitPerMin: 2
    });
    try {
      const sendMcp = (sessionId) => sendRequest({
        port: sse.port,
        method: 'POST',
        path: '/mcp',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-secret-token',
          'Mcp-Session-Id': sessionId
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
      });

      const first = await sendMcp('session-aaa');
      assert.equal(first.status, 200);
      const second = await sendMcp('session-bbb');
      assert.equal(second.status, 200);
      const third = await sendMcp('session-ccc');
      assert.equal(third.status, 429);
    } finally {
      await new Promise((resolve) => sse.server.close(resolve));
    }
  });
});
