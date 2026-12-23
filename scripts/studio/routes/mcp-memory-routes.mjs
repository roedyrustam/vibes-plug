import crypto from 'node:crypto';
import { TOOLS as MCP_TOOLS, handleRpcRequest } from '../../../bin/mcp-server.mjs';
import { createCustomAgent } from '../../create-agent.mjs';
import { loadMemory, recordDecision, generateCompactCheckpoint } from '../../memory-daemon.mjs';
import { compileCache, getCacheStatus } from '../../compile-cache.mjs';
import { readJsonBody } from '../http-utils.mjs';

export async function handleMcpMemoryRoutes({
  req,
  res,
  pathname,
  searchParams,
  allowedOrigin,
  sseClients,
  sendJson,
  requireAuth
}) {
  // Remote MCP Server-Sent Events (SSE) Stream
  if (req.method === 'GET' && pathname === '/sse') {
    const sessionId = crypto.randomUUID();
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': allowedOrigin
    });

    res.write(`event: endpoint\ndata: /messages?sessionId=${sessionId}\n\n`);
    sseClients.set(sessionId, res);

    req.on('close', () => {
      sseClients.delete(sessionId);
    });
    return true;
  }

  // Remote MCP message receiver
  if (req.method === 'POST' && pathname === '/messages') {
    if (!requireAuth()) return true;
    const sessionId = searchParams.get('sessionId') || req.headers['x-session-id'];
    try {
      const request = await readJsonBody(req);
      const response = await handleRpcRequest(request);

      if (sessionId && sseClients.has(sessionId)) {
        const clientRes = sseClients.get(sessionId);
        clientRes.write(`event: message\ndata: ${JSON.stringify(response)}\n\n`);
      }

      sendJson({ status: 'accepted', response }, 202);
    } catch (err) {
      sendJson({ error: err.message }, err.statusCode || 400);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/mcp/tools') {
    sendJson(MCP_TOOLS);
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/mcp/execute') {
    if (!requireAuth()) return true;
    try {
      const { tool, arguments: args } = await readJsonBody(req);
      if (!tool) {
        sendJson({ error: 'Tool name is required' }, 400);
        return true;
      }
      const rpcReq = {
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: { name: tool, arguments: args || {} }
      };
      const start = Date.now();
      const rpcRes = await handleRpcRequest(rpcReq);
      const elapsedMs = Date.now() - start;
      sendJson({ result: rpcRes, elapsedMs });
    } catch (err) {
      sendJson({ error: err.message }, err.statusCode || 500);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/mcp/setup') {
    if (!requireAuth()) return true;
    try {
      const { client = 'all', force = false } = await readJsonBody(req);
      const { setupAllClients } = await import('../../mcp-setup.mjs');
      const results = await setupAllClients({ client, force });
      sendJson({ success: true, results });
    } catch (err) {
      sendJson({ error: err.message }, err.statusCode || 500);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/agents/create') {
    if (!requireAuth()) return true;
    try {
      const { name, description, skills, platform } = await readJsonBody(req);
      if (!name) {
        sendJson({ error: 'Agent name is required' }, 400);
        return true;
      }
      const result = await createCustomAgent({ name, description, skills, platform });
      sendJson({ success: true, agent: result });
    } catch (err) {
      sendJson({ error: err.message }, err.statusCode || 500);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/memory') {
    try {
      const mem = await loadMemory();
      sendJson({ success: true, memory: mem });
    } catch (err) {
      sendJson({ error: err.message }, 500);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/memory/record') {
    if (!requireAuth()) return true;
    try {
      const { decision, category, skills } = await readJsonBody(req);
      if (!decision) {
        sendJson({ error: 'Decision text is required' }, 400);
        return true;
      }
      const item = await recordDecision(decision, { category, skills });
      sendJson({ success: true, item });
    } catch (err) {
      sendJson({ error: err.message }, err.statusCode || 500);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/memory/checkpoint') {
    if (!requireAuth()) return true;
    try {
      const result = await generateCompactCheckpoint();
      sendJson({ success: true, checkpoint: result });
    } catch (err) {
      sendJson({ error: err.message }, 500);
    }
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/cache/status') {
    try {
      const status = await getCacheStatus();
      sendJson({ success: true, ...status });
    } catch (err) {
      sendJson({ error: err.message }, 500);
    }
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/cache/compile') {
    if (!requireAuth()) return true;
    try {
      const compile = await compileCache({ quiet: true });
      const status = await getCacheStatus();
      sendJson({ success: true, compile, ...status });
    } catch (err) {
      sendJson({ error: err.message }, 500);
    }
    return true;
  }

  return false;
}
