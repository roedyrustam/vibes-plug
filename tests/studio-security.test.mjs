import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { startStudioServer } from '../scripts/studio-server.mjs';

function sendRawRequest({ port, method = 'GET', path = '/', headers = {}, body = null }) {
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

async function startQuietServer(options) {
  const origLog = console.log;
  console.log = () => {};
  try {
    return await startStudioServer(options);
  } finally {
    console.log = origLog;
  }
}

test('Studio Server P0/P1 Security & Integrity Suite', async (t) => {
  const port = 49321;
  const originalToken = process.env.VIBES_STUDIO_TOKEN;
  delete process.env.VIBES_STUDIO_TOKEN;

  const { server } = await startQuietServer({ port, host: '127.0.0.1', noOpen: true });
  t.after(() => {
    if (originalToken === undefined) delete process.env.VIBES_STUDIO_TOKEN;
    else process.env.VIBES_STUDIO_TOKEN = originalToken;
    server.close();
  });

  await t.test('serves 160 skills and valid graph edges', async () => {
    const statusRes = await sendRawRequest({ port, path: '/api/status' });
    assert.equal(statusRes.status, 200);
    const status = JSON.parse(statusRes.body);
    assert.equal(status.totalSkills, 160);
    assert.equal(status.version, '6.0.0');

    const graphRes = await sendRawRequest({ port, path: '/api/graph/skills' });
    assert.equal(graphRes.status, 200);
    const graph = JSON.parse(graphRes.body);
    assert.equal(graph.totalNodes, 160);
    assert.ok(graph.totalEdges > 1500);
  });

  await t.test('allows same-host Origin and blocks untrusted cross-origin requests', async () => {
    const sameHost = await sendRawRequest({
      port,
      path: '/api/status',
      headers: { Host: 'ais-dev.run.app', Origin: 'https://ais-dev.run.app' }
    });
    assert.equal(sameHost.status, 200);

    const xFwd = await sendRawRequest({
      port,
      path: '/api/status',
      headers: { 'X-Forwarded-Host': 'ais-pre.run.app', Origin: 'https://ais-pre.run.app' }
    });
    assert.equal(xFwd.status, 200);

    const evil = await sendRawRequest({
      port,
      path: '/api/status',
      headers: { Host: 'ais-dev.run.app', Origin: 'https://evil.example.com' }
    });
    assert.equal(evil.status, 403);
  });

  await t.test('rejects path traversal on workspace endpoints', async () => {
    const healRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/visual/heal',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetFile: '../../etc/passwd', apply: false })
    });
    assert.equal(healRes.status, 400);
    const healErr = JSON.parse(healRes.body);
    assert.equal(healErr.error.code, 'PATH_TRAVERSAL_BLOCKED');
    assert.match(healErr.error.message, /Path traversal blocked/i);

    const bridgeRes = await sendRawRequest({
      port,
      path: '/api/bridge/status?dir=../../etc'
    });
    assert.equal(bridgeRes.status, 400);
    const bridgeErr = JSON.parse(bridgeRes.body);
    assert.equal(bridgeErr.error.code, 'PATH_TRAVERSAL_BLOCKED');
    assert.match(bridgeErr.error.message, /Path traversal blocked/i);

    const detectRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/detect',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetDir: '/etc' })
    });
    assert.equal(detectRes.status, 400);
    assert.equal(JSON.parse(detectRes.body).error.code, 'PATH_TRAVERSAL_BLOCKED');
  });

  await t.test('enforces 1MB JSON limit (413) and rejects malformed JSON (400)', async () => {
    const oversized = JSON.stringify({ task: 'x'.repeat(1024 * 1024 + 512) });
    const tooBigRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/swarm/plan',
      headers: { 'Content-Type': 'application/json' },
      body: oversized
    });
    assert.equal(tooBigRes.status, 413);

    const badJsonRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/swarm/plan',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json'
    });
    assert.equal(badJsonRes.status, 400);
  });

  await t.test('enforces optional Bearer token auth on mutating endpoints when configured', async () => {
    process.env.VIBES_STUDIO_TOKEN = 'test-secret-token-123';
    try {
      const unauth = await sendRawRequest({
        port,
        method: 'POST',
        path: '/api/swarm/broadcast',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'ping' })
      });
      assert.equal(unauth.status, 401);

      const auth = await sendRawRequest({
        port,
        method: 'POST',
        path: '/api/swarm/broadcast',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test-secret-token-123'
        },
        body: JSON.stringify({ message: 'ping' })
      });
      assert.equal(auth.status, 200);
    } finally {
      delete process.env.VIBES_STUDIO_TOKEN;
    }
  });

  await t.test('blocks mutating endpoints in read-only mode while allowing reads', async () => {
    const roPort = 49322;
    const ro = await startQuietServer({ port: roPort, host: '127.0.0.1', noOpen: true, readOnly: true });
    try {
      const statusRes = await sendRawRequest({ port: roPort, path: '/api/status' });
      assert.equal(statusRes.status, 200);
      assert.equal(JSON.parse(statusRes.body).readOnly, true);

      const injectRes = await sendRawRequest({
        port: roPort,
        method: 'POST',
        path: '/api/inject',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill: 'anti-slop' })
      });
      assert.equal(injectRes.status, 403);
      assert.equal(JSON.parse(injectRes.body).error.code, 'READ_ONLY_MODE');

      const healApplyRes = await sendRawRequest({
        port: roPort,
        method: 'POST',
        path: '/api/visual/heal',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: '<div>ok</div>', apply: true })
      });
      assert.equal(healApplyRes.status, 403);
      assert.equal(JSON.parse(healApplyRes.body).error.code, 'READ_ONLY_MODE');
    } finally {
      ro.server.close();
    }
  });

  await t.test('serves extracted core routes and blocks invalid skill slugs & showcase traversal', async () => {
    const showcaseRes = await sendRawRequest({ port, path: '/showcase/' });
    assert.equal(showcaseRes.status, 200);
    assert.match(showcaseRes.headers['content-type'] || '', /text\/html/);

    const llmsRes = await sendRawRequest({ port, path: '/llms.txt' });
    assert.equal(llmsRes.status, 200);
    assert.match(llmsRes.headers['content-type'] || '', /text\/plain/);

    const traversalRes = await sendRawRequest({ port, path: '/showcase/../../package.json' });
    assert.ok(traversalRes.status === 400 || traversalRes.status === 404);
    assert.doesNotMatch(traversalRes.body, /"vibes-plug"/);

    const recipesRes = await sendRawRequest({ port, path: '/api/recipes' });
    assert.equal(recipesRes.status, 200);
    assert.ok(JSON.parse(recipesRes.body)['spec-driven-api']);

    const subagentsRes = await sendRawRequest({ port, path: '/api/subagents' });
    assert.equal(subagentsRes.status, 200);
    assert.equal(JSON.parse(subagentsRes.body).length, 9);

    const presetsRes = await sendRawRequest({ port, path: '/api/dag/presets' });
    assert.equal(presetsRes.status, 200);
    assert.ok(JSON.parse(presetsRes.body)['zero-to-prod']);

    const simRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/dag/simulate',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ presetId: 'zero-to-prod', task: 'Smoke test DAG' })
    });
    assert.equal(simRes.status, 200);
    assert.equal(JSON.parse(simRes.body).stepsCompleted, 8);

    const skillOk = await sendRawRequest({ port, path: '/api/skills/anti-slop' });
    assert.equal(skillOk.status, 200);
    assert.equal(JSON.parse(skillOk.body).name, 'anti-slop');

    const skillBad = await sendRawRequest({ port, path: '/api/skills/INVALID!' });
    assert.equal(skillBad.status, 400);
  });

  await t.test('routes MCP/memory, swarm/telemetry, and quality/registry modules cleanly', async () => {
    const mcpToolsRes = await sendRawRequest({ port, path: '/api/mcp/tools' });
    assert.equal(mcpToolsRes.status, 200);
    assert.ok(Array.isArray(JSON.parse(mcpToolsRes.body)) && JSON.parse(mcpToolsRes.body).length > 0);

    const memoryRes = await sendRawRequest({ port, path: '/api/memory' });
    assert.equal(memoryRes.status, 200);
    assert.equal(JSON.parse(memoryRes.body).success, true);

    const cacheRes = await sendRawRequest({ port, path: '/api/cache/status' });
    assert.equal(cacheRes.status, 200);
    assert.equal(JSON.parse(cacheRes.body).success, true);

    const planRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/swarm/plan',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task: 'Build a SaaS dashboard with auth' })
    });
    assert.equal(planRes.status, 200);
    assert.equal(JSON.parse(planRes.body).success, true);

    const telemetryRes = await sendRawRequest({ port, path: '/api/telemetry/live' });
    assert.equal(telemetryRes.status, 200);
    assert.equal(JSON.parse(telemetryRes.body).success, true);

    const a2aRes = await sendRawRequest({ port, path: '/api/a2a/card' });
    assert.equal(a2aRes.status, 200);
    assert.ok(JSON.parse(a2aRes.body).name);

    const registryRes = await sendRawRequest({ port, path: '/api/registry/list' });
    assert.equal(registryRes.status, 200);
    assert.equal(JSON.parse(registryRes.body).success, true);

    const criticRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/critic/validate',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: 'export function add(a: number, b: number) { return a + b; }', language: 'ts' })
    });
    assert.equal(criticRes.status, 200);
    assert.equal(JSON.parse(criticRes.body).success, true);

    const visualRes = await sendRawRequest({
      port,
      method: 'POST',
      path: '/api/visual-audit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: '<button type="button" className="px-4 py-2">Save</button>' })
    });
    assert.equal(visualRes.status, 200);
    assert.equal(JSON.parse(visualRes.body).success, true);

    const unknownRes = await sendRawRequest({ port, path: '/api/does-not-exist' });
    assert.equal(unknownRes.status, 404);
  });

  await t.test('enforces per-IP rate limiting on mutating endpoints with 429 and Retry-After', async () => {
    const rlPort = 49323;
    const rl = await startQuietServer({
      port: rlPort,
      host: '127.0.0.1',
      noOpen: true,
      rateLimit: { windowMs: 60_000, max: 3 }
    });
    try {
      for (let i = 1; i <= 3; i++) {
        const res = await sendRawRequest({
          port: rlPort,
          method: 'POST',
          path: '/api/swarm/broadcast',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: `ping-${i}` })
        });
        assert.equal(res.status, 200);
      }
      const blocked = await sendRawRequest({
        port: rlPort,
        method: 'POST',
        path: '/api/swarm/broadcast',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'ping-4' })
      });
      assert.equal(blocked.status, 429);
      assert.ok(Number(blocked.headers['retry-after']) >= 1);
      assert.equal(JSON.parse(blocked.body).error.code, 'RATE_LIMITED');
    } finally {
      rl.server.close();
    }
  });

  await t.test('exports consistent dual-entry metadata via index.mjs', async () => {
    const esm = await import('../index.mjs');
    assert.equal(esm.name, 'vibes-plug');
    assert.equal(esm.version, '6.0.0');
    assert.equal(esm.default.version, '6.0.0');
  });
});
