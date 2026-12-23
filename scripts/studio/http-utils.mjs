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
  if (statusCode === 429) return 'RATE_LIMITED';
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

// Default-deny: any write method is treated as mutating unless the route is explicitly
// listed here as a pure compute/read endpoint. New POST routes are therefore protected
// by read-only mode and authentication without having to remember to register them.
export const READ_ONLY_SAFE_POST_PATHS = new Set([
  '/api/critic/validate',
  '/api/visual-audit',
  '/api/graph/query',
  '/api/graph/search',
  '/api/registry/search',
  '/api/budget/analyze',
  '/api/consensus',
  '/api/search/semantic',
  '/api/tdd/micro',
  '/api/swarm/plan',
  '/api/dag/simulate'
]);

export const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function isValidSkillSlug(name) {
  return typeof name === 'string' && KEBAB_SLUG_REGEX.test(name.trim());
}

export function isWriteRequest(method) {
  return WRITE_METHODS.has(String(method || '').toUpperCase());
}

export function isMutatingPath(method, pathname) {
  if (!isWriteRequest(method)) {
    return false;
  }
  return !READ_ONLY_SAFE_POST_PATHS.has(pathname);
}

export function isTrustProxyEnabled() {
  return process.env.VIBES_TRUST_PROXY === '1';
}

export function resolveClientIp(req, { trustProxy = isTrustProxyEnabled() } = {}) {
  if (trustProxy) {
    const forwarded = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded;
  }
  return req?.socket?.remoteAddress || 'unknown';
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

export function isAuthorizedStudioRequest(req, expectedTokenOverride) {
  const expectedToken = expectedTokenOverride || process.env.VIBES_STUDIO_TOKEN || process.env.VIBES_MCP_TOKEN || '';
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

export function createRateLimiter({ windowMs = 60_000, max = 120, maxKeys = 2000 } = {}) {
  const hits = new Map();

  function prune(now) {
    if (hits.size < maxKeys) return;
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }

  return function checkLimit(ipKey) {
    const key = String(ipKey || 'unknown');
    const now = Date.now();
    prune(now);

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;
    const allowed = entry.count <= max;
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return {
      allowed,
      remaining: Math.max(0, max - entry.count),
      retryAfterSec
    };
  };
}
