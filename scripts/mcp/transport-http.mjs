import http from 'node:http';
import crypto from 'node:crypto';
import { ECOSYSTEM_META } from '../lib/metadata.mjs';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

export function isLoopbackHost(host = '127.0.0.1') {
  return LOOPBACK_HOSTS.has(String(host).trim().toLowerCase());
}

export function isAllowedHostHeader(hostHeader, bindHost = '127.0.0.1') {
  if (!hostHeader || typeof hostHeader !== 'string') return false;
  if (!isLoopbackHost(bindHost)) return true;
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(hostHeader.trim());
}

export function isAuthorizedBearer(req, expectedToken) {
  if (!expectedToken) return true;
  const authHeader = req?.headers?.authorization;
  if (typeof authHeader !== 'string') return false;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const providedBuf = Buffer.from(match[1].trim(), 'utf8');
  const expectedBuf = Buffer.from(String(expectedToken), 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function createSlidingWindowRateLimiter({ maxRequests = 120, windowMs = 60_000 } = {}) {
  const buckets = new Map();
  return {
    check(key = 'global', now = Date.now()) {
      const cutoff = now - windowMs;
      let timestamps = buckets.get(key) || [];
      timestamps = timestamps.filter((ts) => ts > cutoff);

      if (timestamps.length >= maxRequests) {
        const oldest = timestamps[0];
        const retryAfterMs = Math.max(1000, windowMs - (now - oldest));
        buckets.set(key, timestamps);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSec: Math.ceil(retryAfterMs / 1000)
        };
      }

      timestamps.push(now);
      buckets.set(key, timestamps);

      if (buckets.size > 512) {
        for (const [k, list] of buckets.entries()) {
          if (list.length === 0 || list[list.length - 1] <= cutoff) {
            buckets.delete(k);
          }
        }
      }

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - timestamps.length),
        retryAfterSec: 0
      };
    }
  };
}

function getAllowedOriginsSet() {
  const raw = process.env.VIBES_ALLOWED_ORIGINS || '';
  const origins = raw.split(',').map((s) => s.trim()).filter(Boolean);
  return new Set(origins);
}

function isAllowedOrigin(origin, allowedOriginsSet) {
  if (!origin) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin)) return true;
  return allowedOriginsSet.has(origin);
}

function readJsonBodyWithLimit(req, maxBytes = 1048576) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      bytes += chunk.length;
      if (bytes > maxBytes) {
        settled = true;
        const err = new Error('Payload Too Large');
        err.statusCode = 413;
        reject(err);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

/**
 * Starts the hardened Streamable HTTP (/mcp) + SSE (/sse, /messages) MCP transport server.
 */
export function createSseServer({
  port = 3333,
  host = process.env.VIBES_HOST || '127.0.0.1',
  options = {},
  handleRpcRequest,
  getActiveProfile,
  getFilteredTools,
  getTotalToolsCount
}) {
  const sseClients = new Map();
  const maxSseClients = typeof options.maxSseClients === 'number' && options.maxSseClients > 0 ? options.maxSseClients : 64;
  const rateLimitPerMin = typeof options.rateLimitPerMin === 'number' && options.rateLimitPerMin > 0 ? options.rateLimitPerMin : 120;
  const limiter = createSlidingWindowRateLimiter({ maxRequests: rateLimitPerMin, windowMs: 60_000 });
  const allowedOriginsSet = getAllowedOriginsSet();

  let authToken = options.token || process.env.VIBES_MCP_TOKEN || null;
  if (!isLoopbackHost(host) && !authToken && !options.allowUnauthenticated) {
    authToken = crypto.randomBytes(32).toString('hex');
    process.stderr.write(`[Vibes-Plug MCP Security] Non-loopback host (${host}) detected without VIBES_MCP_TOKEN. Auto-generated bearer token: ${authToken}\n`);
  }

  const keepaliveTimer = setInterval(() => {
    for (const [sid, clientRes] of sseClients.entries()) {
      try {
        clientRes.write(': keepalive\n\n');
      } catch (err) {
        process.stderr.write(`[MCP SSE] Dropping stale client ${sid}: ${err.message}\n`);
        sseClients.delete(sid);
      }
    }
  }, 30_000);
  keepaliveTimer.unref();

  const server = http.createServer(async (req, res) => {
    if (!isAllowedHostHeader(req.headers.host, host)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden: Invalid Host header rejected' }));
      return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const { pathname, searchParams } = parsedUrl;

    const origin = req.headers.origin;
    if (!isAllowedOrigin(origin, allowedOriginsSet)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden: Untrusted cross-origin request rejected' }));
      return;
    }

    const allowedOrigin = origin && isAllowedOrigin(origin, allowedOriginsSet)
      ? origin
      : `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;

    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id, Mcp-Session-Id');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && (pathname === '/' || pathname === '/health' || pathname === '/status')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      const baseHealth = {
        status: 'online',
        service: 'vibes-plug-mcp',
        version: ECOSYSTEM_META.version,
        protocolVersion: '2025-03-26',
        transport: 'streamable-http+sse',
        authRequired: Boolean(authToken)
      };
      if (!authToken || isAuthorizedBearer(req, authToken)) {
        baseHealth.activeProfile = getActiveProfile();
        baseHealth.endpoints = {
          mcp: '/mcp',
          sse: '/sse',
          messages: '/messages?sessionId=:id'
        };
        baseHealth.toolsCount = getTotalToolsCount();
      }
      res.end(JSON.stringify(baseHealth, null, 2));
      return;
    }

    if (pathname === '/mcp' || pathname === '/sse' || pathname === '/messages') {
      const clientKey = req.headers['mcp-session-id'] || req.socket?.remoteAddress || 'unknown';
      const limitCheck = limiter.check(String(clientKey));
      if (!limitCheck.allowed) {
        res.writeHead(429, {
          'Content-Type': 'application/json',
          'Retry-After': String(limitCheck.retryAfterSec)
        });
        res.end(JSON.stringify({ error: 'Too Many Requests', retryAfterSec: limitCheck.retryAfterSec }));
        return;
      }

      if (!isAuthorizedBearer(req, authToken)) {
        res.writeHead(401, {
          'Content-Type': 'application/json',
          'WWW-Authenticate': 'Bearer realm="vibes-plug-mcp"'
        });
        res.end(JSON.stringify({ error: 'Unauthorized: Valid Bearer token required' }));
        return;
      }
    }

    if (pathname === '/mcp') {
      if (req.method === 'DELETE') {
        const sid = req.headers['mcp-session-id'];
        if (sid) sseClients.delete(sid);
        res.writeHead(204);
        res.end();
        return;
      }
      if (req.method === 'POST') {
        try {
          const body = await readJsonBodyWithLimit(req, 1048576);
          const payload = JSON.parse(body);
          const sessionId = req.headers['mcp-session-id'] || crypto.randomUUID();
          res.setHeader('Mcp-Session-Id', sessionId);
          if (Array.isArray(payload)) {
            const responses = (await Promise.all(payload.map((r) => handleRpcRequest(r)))).filter(Boolean);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(responses));
            return;
          }
          const response = await handleRpcRequest(payload);
          if (!response) {
            res.writeHead(202);
            res.end();
            return;
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(response));
        } catch (err) {
          const status = err.statusCode === 413 ? 413 : 400;
          res.writeHead(status, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: status === 413 ? -32600 : -32700, message: err.message } }));
        }
        return;
      }
      if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          service: 'vibes-plug-mcp',
          version: ECOSYSTEM_META.version,
          protocolVersion: '2025-03-26',
          transport: 'streamable-http',
          activeProfile: getActiveProfile(),
          toolsCount: getFilteredTools().length,
          totalTools: getTotalToolsCount()
        }));
        return;
      }
    }

    if (req.method === 'GET' && pathname === '/sse') {
      if (sseClients.size >= maxSseClients) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Service Unavailable: Maximum concurrent SSE clients reached' }));
        return;
      }
      const sessionId = crypto.randomUUID();
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
      });

      res.write(`event: endpoint\ndata: /messages?sessionId=${sessionId}\n\n`);
      sseClients.set(sessionId, res);

      req.on('close', () => {
        sseClients.delete(sessionId);
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/messages') {
      const sessionId = searchParams.get('sessionId') || req.headers['x-session-id'];
      try {
        const body = await readJsonBodyWithLimit(req, 1048576);
        const request = JSON.parse(body);
        const response = await handleRpcRequest(request);

        if (sessionId && sseClients.has(sessionId)) {
          const clientRes = sseClients.get(sessionId);
          clientRes.write(`event: message\ndata: ${JSON.stringify(response)}\n\n`);
        }

        res.writeHead(202, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'accepted', response }));
      } catch (err) {
        const status = err.statusCode === 413 ? 413 : 400;
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  server.on('close', () => {
    clearInterval(keepaliveTimer);
    for (const clientRes of sseClients.values()) {
      clientRes.end();
    }
    sseClients.clear();
  });

  return new Promise((resolve, reject) => {
    server.on('error', (err) => {
      clearInterval(keepaliveTimer);
      reject(err);
    });
    server.listen(port, host, () => {
      const addr = server.address();
      const boundPort = typeof addr === 'object' && addr ? addr.port : port;
      process.stderr.write(`\n⚡ [Vibes-Plug Remote MCP Server v${ECOSYSTEM_META.version}] Listening on Streamable HTTP (/mcp) & SSE (/sse) at: http://${host === '0.0.0.0' ? 'localhost' : host}:${boundPort}\n`);
      process.stderr.write(`📡 Ready for Antigravity, Claude Desktop, Cursor, and remote AI agents.\n\n`);
      resolve({ server, port: boundPort, host, authToken });
    });
  });
}
