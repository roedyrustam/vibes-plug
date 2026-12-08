#!/usr/bin/env node
/**
 * DOKU Checkout & Webhook HMAC-SHA256 Signature Verifier
 * Deterministic local test harness for validating DOKU Checkout API request/webhook
 * signatures using constant-time comparison (crypto.timingSafeEqual).
 *
 * Usage:
 *   node skills/doku-payment-gateway/scripts/snap-signature-verify.mjs --self-test
 *   node skills/doku-payment-gateway/scripts/snap-signature-verify.mjs --client-id <id> --request-id <reqId> --timestamp <iso> --target </path> --body '<json>' --secret <key> [--signature HMACSHA256=...]
 */

import crypto from 'node:crypto';

export function computeDokuDigest(rawBody) {
  return crypto.createHash('sha256').update(rawBody, 'utf8').digest('base64');
}

export function computeDokuSignature({ clientId, requestId, timestamp, requestTarget, rawBody, secretKey }) {
  const digest = computeDokuDigest(rawBody);
  const component = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${requestTarget}`,
    `Digest:${digest}`
  ].join('\n');

  const hmac = crypto.createHmac('sha256', secretKey).update(component, 'utf8').digest('base64');
  return { digest, signature: `HMACSHA256=${hmac}`, component };
}

export function verifyDokuSignature(params, incomingSignature) {
  const { signature } = computeDokuSignature(params);
  const a = Buffer.from(signature, 'utf8');
  const b = Buffer.from(String(incomingSignature || ''), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseFlags(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    }
  }
  return out;
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  if (flags['self-test'] || Object.keys(flags).length === 0) {
    const sample = {
      clientId: 'BRN-0202-1234567890',
      requestId: 'req-idempotent-001',
      timestamp: '2026-12-08T10:00:00Z',
      requestTarget: '/checkout/v1/payment',
      rawBody: JSON.stringify({ order: { amount: 150000, invoice_number: 'INV-2026-001' } }),
      secretKey: 'SK-test-sandbox-key'
    };
    const { digest, signature } = computeDokuSignature(sample);
    const valid = verifyDokuSignature(sample, signature);
    const tampered = verifyDokuSignature(sample, `${signature}X`);
    console.log(JSON.stringify({ mode: 'self-test', digest, signature, valid, tamperedRejected: !tampered }, null, 2));
    if (!valid || tampered) process.exitCode = 1;
    return;
  }

  const params = {
    clientId: flags['client-id'] || '',
    requestId: flags['request-id'] || '',
    timestamp: flags.timestamp || new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    requestTarget: flags.target || '/checkout/v1/payment',
    rawBody: flags.body || '{}',
    secretKey: flags.secret || ''
  };

  if (flags.signature) {
    const ok = verifyDokuSignature(params, flags.signature);
    console.log(JSON.stringify({ verified: ok }, null, 2));
    if (!ok) process.exitCode = 1;
  } else {
    const { digest, signature } = computeDokuSignature(params);
    console.log(JSON.stringify({ digest, signature }, null, 2));
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('snap-signature-verify.mjs')) {
  main();
}
