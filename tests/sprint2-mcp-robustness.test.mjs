import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleRpcRequest,
  negotiateProtocolVersion,
  createSerialQueue,
  SUPPORTED_PROTOCOL_VERSIONS,
  getActiveProfile,
  setActiveProfile
} from '../cli/mcp-server.mjs';
import { validateToolArguments } from '../scripts/mcp/argument-validator.mjs';
import { TOOLS } from '../scripts/mcp/tool-registry.mjs';

test('Sprint 2 MCP conformance & robustness', async (t) => {
  await t.test('negotiates protocolVersion with supported client versions and safe fallback', async () => {
    assert.equal(negotiateProtocolVersion(undefined), '2025-03-26');
    assert.equal(negotiateProtocolVersion('2025-06-18'), '2025-06-18');
    assert.equal(negotiateProtocolVersion('2025-11-25'), '2025-11-25');
    assert.equal(negotiateProtocolVersion('1999-01-01'), SUPPORTED_PROTOCOL_VERSIONS[0]);

    const res = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 10,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18' }
    });
    assert.equal(res.result.protocolVersion, '2025-06-18');
    assert.equal(res.result.serverInfo.name, 'vibes-plug-mcp');
  });

  await t.test('validates arguments against tool inputSchema at runtime', async () => {
    const getSkill = TOOLS.find((tool) => tool.name === 'vibes_get_skill');
    assert.equal(validateToolArguments(getSkill, { skillName: 'anti-slop' }).valid, true);
    assert.equal(validateToolArguments(getSkill, {}).valid, false);
    assert.equal(validateToolArguments(getSkill, { skillName: 123 }).valid, false);
    assert.equal(validateToolArguments(getSkill, { skillName: 'anti-slop', mode: 'bogus' }).valid, false);
    assert.equal(validateToolArguments(getSkill, []).valid, false);

    const missing = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: { name: 'vibes_get_skill', arguments: {} }
    });
    assert.equal(missing.error.code, -32602);
    assert.match(missing.error.message, /skillName/);

    const wrongEnum = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'vibes_get_skill', arguments: { skillName: 'anti-slop', tier: 'turbo' } }
    });
    assert.equal(wrongEnum.error.code, -32602);
    assert.match(wrongEnum.error.message, /reasoning/);
  });

  await t.test('returns isError tool result for execution failures and -32602 for unknown tools', async () => {
    const failed = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 13,
      method: 'tools/call',
      params: { name: 'vibes_eval_sandbox', arguments: {} }
    });
    assert.equal(failed.error, undefined);
    assert.equal(failed.result.isError, true);
    assert.match(failed.result.content[0].text, /^Error: /);

    const unknown = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 14,
      method: 'tools/call',
      params: { name: 'does_not_exist', arguments: {} }
    });
    assert.equal(unknown.error.code, -32602);

    const legacyAlias = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 17,
      method: 'tools/call',
      params: { name: 'vibes_ci_heal', arguments: { commandOrLog: 'noop', apply: false } }
    });
    assert.ok(!legacyAlias.error, legacyAlias.error?.message);
    assert.ok(legacyAlias.result || legacyAlias.result?.isError !== undefined);
  });

  await t.test('serial queue preserves FIFO ordering for async tasks', async () => {
    const queue = createSerialQueue();
    const order = [];
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const p1 = queue.enqueue(async () => { await delay(40); order.push('slow'); });
    const p2 = queue.enqueue(async () => { order.push('fast'); });
    const p3 = queue.enqueue(async () => { throw new Error('boom'); });
    const p4 = queue.enqueue(async () => { order.push('after-error'); });
    await Promise.allSettled([p1, p2, p3, p4]);
    assert.deepEqual(order, ['slow', 'fast', 'after-error']);
  });

  await t.test('vibes_batch serializes mutating tools and preserves result order', async () => {
    const originalProfile = getActiveProfile();
    try {
      const batchRes = await handleRpcRequest({
        jsonrpc: '2.0',
        id: 15,
        method: 'tools/call',
        params: {
          name: 'vibes_batch',
          arguments: {
            calls: [
              { tool: 'vibes_tool_profile', arguments: { action: 'set', profile: 'core' } },
              { tool: 'vibes_tool_profile', arguments: { action: 'set', profile: 'full' } },
              { tool: 'vibes_list_skills', arguments: { domain: 'frontend' } }
            ]
          }
        }
      });
      assert.ok(!batchRes.error, batchRes.error?.message);
      assert.equal(batchRes.result.isError, undefined);
      const payload = JSON.parse(batchRes.result.content[0].text);
      assert.equal(payload.batchSize, 3);
      assert.equal(payload.successful, 3);
      assert.deepEqual(payload.results.map((r) => r.tool), [
        'vibes_tool_profile',
        'vibes_tool_profile',
        'vibes_list_skills'
      ]);
      assert.equal(getActiveProfile(), 'full');

      const badNested = await handleRpcRequest({
        jsonrpc: '2.0',
        id: 16,
        method: 'tools/call',
        params: {
          name: 'vibes_batch',
          arguments: {
            calls: [
              { tool: 'vibes_batch', arguments: { calls: [] } }
            ]
          }
        }
      });
      const nestedPayload = JSON.parse(badNested.result.content[0].text);
      assert.equal(nestedPayload.successful, 0);
      assert.equal(nestedPayload.failed, 1);
    } finally {
      setActiveProfile(originalProfile);
    }
  });
});
