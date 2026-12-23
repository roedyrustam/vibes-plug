import test from 'node:test';
import assert from 'node:assert/strict';
import { TOOLS, TOOL_PROFILES, handleRpcRequest } from '../cli/mcp-server.mjs';

test('MCP JSON-RPC Server Contract Suite', async (t) => {
  await t.test('handles initialize handshake with v6.0.0 metadata', async () => {
    const res = await handleRpcRequest({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.equal(res.jsonrpc, '2.0');
    assert.equal(res.id, 1);
    assert.equal(res.result.serverInfo.name, 'vibes-plug-mcp');
    assert.equal(res.result.serverInfo.version, '6.0.0');
    assert.equal(res.result.protocolVersion, '2025-03-26');
    assert.ok(res.result.capabilities.tools);
    assert.ok(res.result.capabilities.resources);
  });

  await t.test('returns null for notifications/initialized', async () => {
    const res = await handleRpcRequest({ jsonrpc: '2.0', method: 'notifications/initialized' });
    assert.equal(res, null);
  });

  await t.test('lists resources and tools across profiles', async () => {
    const resourcesRes = await handleRpcRequest({ jsonrpc: '2.0', id: 2, method: 'resources/list' });
    assert.ok(Array.isArray(resourcesRes.result.resources));
    assert.ok(resourcesRes.result.resources.length > 0);

    const listRes = await handleRpcRequest({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    assert.ok(Array.isArray(listRes.result.tools));
    assert.equal(listRes.result._meta.totalTools, TOOLS.length);
    assert.ok(listRes.result.tools.length > 0);

    const profileKeys = Object.keys(TOOL_PROFILES);
    assert.ok(profileKeys.includes('full'));
  });

  await t.test('executes vibes_list_skills tool call and returns structured text', async () => {
    const res = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'vibes_list_skills', arguments: {} }
    });
    assert.ok(!res.error, res.error?.message);
    assert.equal(res.result.content[0].type, 'text');
    assert.match(res.result.content[0].text, /anti-slop/);
  });

  await t.test('returns standard JSON-RPC errors for unknown tools and methods', async () => {
    const badTool = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'nonexistent_tool_xyz', arguments: {} }
    });
    assert.equal(badTool.error.code, -32602);
    assert.match(badTool.error.message, /not found/i);

    const badMethod = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 6,
      method: 'unknown/method'
    });
    assert.equal(badMethod.error.code, -32601);
  });
});
