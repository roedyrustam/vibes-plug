#!/usr/bin/env node

/**
 * Vibes-Plug Studio Cockpit Server
 * Lightweight, zero-dependency local web dashboard for Vibes-Plug Pro.
 * Delegates request handling across modular route handlers under scripts/studio/routes/.
 *
 * Usage:
 *   node scripts/studio-server.mjs [--port 3888] [--host 0.0.0.0] [--no-open] [--read-only]
 *   vibes studio [--port 3888] [--no-open]
 */

import http from 'node:http';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

import { generateStudioHtml } from './studio/dashboard-html.mjs';
import {
  SKILLS_DIR,
  DAG_PRESETS,
  invalidateSkillsCatalogCache
} from './studio/catalog-data.mjs';
import { handleCoreRoutes } from './studio/routes/core-routes.mjs';
import { handleMcpMemoryRoutes } from './studio/routes/mcp-memory-routes.mjs';
import { handleSwarmRoutes } from './studio/routes/swarm-routes.mjs';
import { handleQualityBridgeRoutes } from './studio/routes/quality-bridge-routes.mjs';
import {
  isMutatingPath,
  isAllowedStudioOrigin,
  resolveAllowedOrigin,
  isAuthorizedStudioRequest,
  formatErrorResponse,
  createRateLimiter,
  SECURITY_HEADERS
} from './studio/http-utils.mjs';

const __filename = fileURLToPath(import.meta.url);
const DEFAULT_PORT = 3888;
const ROUTE_HANDLERS = [
  handleCoreRoutes,
  handleMcpMemoryRoutes,
  handleSwarmRoutes,
  handleQualityBridgeRoutes
];

export { DAG_PRESETS, generateStudioHtml };

export async function startStudioServer(options = {}) {
  const port = options.port || Number(process.env.PORT) || DEFAULT_PORT;
  const host = options.host || process.env.VIBES_HOST || '0.0.0.0';
  const noOpen = options.noOpen || false;
  const readOnly = Boolean(options.readOnly || process.env.VIBES_READ_ONLY === '1');
  const rateLimitMax = Number(options.rateLimit?.max ?? process.env.VIBES_RATE_LIMIT_MAX) || 120;
  const rateLimitWindowMs = Number(options.rateLimit?.windowMs) || 60_000;
  const checkMutateRateLimit = createRateLimiter({ windowMs: rateLimitWindowMs, max: rateLimitMax });
  const sseClients = new Map();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const searchParams = url.searchParams;
    const allowedOrigin = resolveAllowedOrigin(req, port);

    // Reject cross-origin requests from untrusted origins to prevent DNS rebinding and cross-site attacks
    const origin = req.headers.origin;
    if (origin && !isAllowedStudioOrigin(origin, req)) {
      res.writeHead(403, { 'Content-Type': 'application/json', ...SECURITY_HEADERS });
      res.end(JSON.stringify(formatErrorResponse(403, 'Untrusted cross-origin request rejected', 'FORBIDDEN_ORIGIN')));
      return;
    }

    const sendJson = (data, statusCode = 200) => {
      res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-id, x-vibes-token',
        ...SECURITY_HEADERS
      });
      res.end(JSON.stringify(data));
    };

    const sendError = (statusCode, errorOrMessage, code, extra = {}) => {
      sendJson({ ...formatErrorResponse(statusCode, errorOrMessage, code), ...extra }, statusCode);
    };

    const rejectReadOnly = () => {
      sendError(403, 'Mutating endpoints are disabled while Studio Server runs in read-only mode', 'READ_ONLY_MODE');
    };

    const requireAuth = () => {
      if (readOnly) {
        rejectReadOnly();
        return false;
      }
      if (!isAuthorizedStudioRequest(req)) {
        sendError(401, 'Valid studio token required', 'UNAUTHORIZED');
        return false;
      }
      return true;
    };

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-id, x-vibes-token',
        ...SECURITY_HEADERS
      });
      res.end();
      return;
    }

    if (readOnly && isMutatingPath(req.method, pathname)) {
      rejectReadOnly();
      return;
    }

    if (isMutatingPath(req.method, pathname)) {
      const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
      const clientIp = forwarded || req.socket?.remoteAddress || 'unknown';
      const rateResult = checkMutateRateLimit(clientIp);
      if (!rateResult.allowed) {
        res.setHeader('Retry-After', String(rateResult.retryAfterSec));
        sendError(429, `Too many mutating requests. Retry in ${rateResult.retryAfterSec}s.`, 'RATE_LIMITED');
        return;
      }
    }

    const ctx = {
      req,
      res,
      pathname,
      searchParams,
      host,
      port,
      allowedOrigin,
      readOnly,
      sseClients,
      sendJson,
      sendError,
      requireAuth
    };

    for (const handler of ROUTE_HANDLERS) {
      if (await handler(ctx)) {
        return;
      }
    }

    sendError(404, `Route '${pathname}' not found`, 'NOT_FOUND');
  });

  // Attach non-blocking live file watcher on skills/ for real-time SSE invalidation
  let skillsWatcher = null;
  let watcherDebounce = null;
  try {
    skillsWatcher = fsSync.watch(SKILLS_DIR, { persistent: false }, (eventType, filename) => {
      if (!filename) return;
      invalidateSkillsCatalogCache();
      if (watcherDebounce) clearTimeout(watcherDebounce);
      watcherDebounce = setTimeout(async () => {
        try {
          const { emitSwarmEvent } = await import('./swarm-bus.mjs');
          emitSwarmEvent('workspace:change', {
            eventType,
            file: String(filename),
            source: 'skills-watcher'
          });
        } catch {
          // Ignore watcher broadcast errors during shutdown
        }
      }, 120);
    });
  } catch {
    // fs.watch optional fallback on unsupported filesystems
  }

  server.on('close', () => {
    if (watcherDebounce) clearTimeout(watcherDebounce);
    if (skillsWatcher) {
      try {
        skillsWatcher.close();
      } catch {
        // Ignore close error
      }
      skillsWatcher = null;
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`⚠️ Port ${port} is in use, trying ${port + 1}...`);
        startStudioServer({ ...options, port: port + 1, host }).then(resolve).catch(reject);
      } else {
        reject(err);
      }
    });

    server.listen(port, host, () => {
      const localUrl = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;
      console.log(`\n⚡ Vibes-Plug Studio Cockpit is running at: \x1b[36m${localUrl}\x1b[0m`);
      console.log(`📡 Remote MCP SSE stream available at: \x1b[35m${localUrl}/sse\x1b[0m`);
      console.log('Press Ctrl+C to stop the Studio server.\n');

      if (!noOpen) {
        const browserOpener = process.platform === 'win32' ? { bin: 'cmd.exe', args: ['/c', 'start', '""', localUrl] } :
                              process.platform === 'darwin' ? { bin: 'open', args: [localUrl] } :
                              { bin: 'xdg-open', args: [localUrl] };
        spawn(browserOpener.bin, browserOpener.args, { stdio: 'ignore', detached: true }).unref();
      }

      // Fire-and-forget anonymous studio launch telemetry
      import('./telemetry.mjs').then(m => {
        m.sendTelemetry('studio_cockpit_launched', { port, host });
      }).catch(() => {});

      resolve({ server, port, host, url: localUrl, readOnly });
    });
  });
}

// Standalone execution check
const isDirectExecution = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('studio-server.mjs')
);

if (isDirectExecution) {
  const args = process.argv.slice(2);
  let port = Number(process.env.PORT) || DEFAULT_PORT;
  let host = process.env.VIBES_HOST || '0.0.0.0';
  let noOpen = false;
  let readOnly = process.env.VIBES_READ_ONLY === '1';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      port = parseInt(args[i + 1], 10) || DEFAULT_PORT;
      i++;
    } else if (args[i] === '--host' && args[i + 1]) {
      host = args[i + 1];
      i++;
    } else if (args[i] === '--no-open') {
      noOpen = true;
    } else if (args[i] === '--read-only') {
      readOnly = true;
    }
  }

  startStudioServer({ port, host, noOpen, readOnly }).catch(err => {
    console.error('❌ Failed to start Studio server:', err.message);
    process.exit(1);
  });
}
