import path from 'node:path';
import crypto from 'node:crypto';

const KEBAB_SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY_BYTES = 1024 * 1024;

// Omit X-Frame-Options so AI Studio preview iframe embedding continues to work
export const SECURITY_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
});

export function inferErrorCode(statusCode = 500) {
  if (statusCode === 400) return 'BAD_REQUEST';
  if (statusCode === 401) return 'UNAUTHORIZED';
  if (statusCode === 403) return 'FORBIDDEN';
  if (statusCode === 404) return 'NOT_FOUND';
  if (statusCode === 413) return 'PAYLOAD_TOO_LARGE';
  return 'INTERNAL_ERROR';
}

export function formatErrorResponse(statusCode, errorOrMessage, code) {
  const isErrorObj = errorOrMessage && typeof errorOrMessage === 'object';
  const message = isErrorObj
    ? String(errorOrMessage.message || 'Request failed')
    : String(errorOrMessage || 'Request failed');
  const resolvedCode = code || (isErrorObj && errorOrMessage.code) || inferErrorCode(statusCode);
  return { error: { code: resolvedCode, message } };
}

export const READ_ONLY_MUTATING_PATHS = new Set([
  '/messages',
  '/api/mcp/execute',
  '/api/mcp/setup',
  '/api/swarm/execute',
  '/api/swarm/dispatch',
  '/api/swarm/broadcast',
  '/api/swarm/steer',
  '/api/agents/create',
  '/api/memory/record',
  '/api/memory/checkpoint',
  '/api/cache/compile',
  '/api/sandbox/eval',
  '/api/sandbox/verify',
  '/api/finops/record',
  '/api/finops/reset',
  '/api/extension/package',
  '/api/heal/diagnose',
  '/api/registry/install',
  '/api/bridge/sync',
  '/api/skill/learn',
  '/api/inject',
  '/api/recipes/inject',
  '/api/blackboard',
  '/api/evolve',
  '/api/worktrees'
]);

export function isValidSkillSlug(name) {
  return typeof name === 'string' && KEBAB_SLUG_REGEX.test(name.trim());
}

export function isMutatingPath(method, pathname) {
  if (method !== 'POST' && method !== 'PUT' && method !== 'PATCH' && method !== 'DELETE') {
    return false;
  }
  return READ_ONLY_MUTATING_PATHS.has(pathname);
}

export function isAllowedStudioOrigin(origin, req) {
  if (!origin) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin)) {
    return true;
  }
  const extraOrigins = (process.env.VIBES_ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (extraOrigins.includes(origin)) {
    return true;
  }
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHosts = [req.headers.host, req.headers['x-forwarded-host']]
      .filter(Boolean)
      .flatMap(h => String(h).split(','))
      .map(h => h.trim().toLowerCase())
      .filter(Boolean);
    return requestHosts.includes(originHost);
  } catch {
    return false;
  }
}

export function resolveAllowedOrigin(req, port) {
  const origin = req.headers.origin;
  if (!origin) return `http://localhost:${port}`;
  return isAllowedStudioOrigin(origin, req) ? origin : 'null';
}

export function resolveSafeWorkspacePath(inputPath, baseDir = process.cwd()) {
  if (inputPath === undefined || inputPath === null || inputPath === '') {
    return path.resolve(baseDir);
  }
  if (typeof inputPath !== 'string' || inputPath.includes('\0')) {
    const err = new Error('Invalid file path');
    err.statusCode = 400;
    err.code = 'INVALID_PATH';
    throw err;
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, inputPath);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    const err = new Error('Path traversal blocked: target must stay within workspace');
    err.statusCode = 400;
    err.code = 'PATH_TRAVERSAL_BLOCKED';
    throw err;
  }
  return resolvedTarget;
}

export function isAuthorizedStudioRequest(req) {
  const expectedToken = process.env.VIBES_STUDIO_TOKEN || process.env.VIBES_MCP_TOKEN || '';
  if (!expectedToken) return true;
  const authHeader = String(req.headers.authorization || '');
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const providedToken = bearerToken || String(req.headers['x-vibes-token'] || '').trim();
  if (!providedToken) return false;
  const expectedBuf = Buffer.from(expectedToken, 'utf8');
  const providedBuf = Buffer.from(providedToken, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function readJsonBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let body = '';
    let bytes = 0;
    let settled = false;
    req.on('data', chunk => {
      if (settled) return;
      bytes += chunk.length;
      if (bytes > maxBytes) {
        settled = true;
        const err = new Error('Request payload exceeds 1MB limit');
        err.statusCode = 413;
        err.code = 'PAYLOAD_TOO_LARGE';
        req.resume();
        reject(err);
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        const err = new Error('Invalid JSON payload');
        err.statusCode = 400;
        err.code = 'INVALID_JSON';
        reject(err);
      }
    });
    req.on('error', err => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}
