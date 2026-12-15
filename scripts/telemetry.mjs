/**
 * scripts/telemetry.mjs
 * Privacy-First, Zero-PII Anonymous Telemetry Engine
 *
 * Collects anonymous usage metrics to help improve Vibes-Plug:
 * - Total unique developers (Monthly/Daily Active Developers)
 * - Most used CLI commands and skills
 * - Operating system and runtime distribution
 *
 * Privacy Guarantees:
 * - Strictly Opt-In (disabled by default): creates zero files and sends zero events unless explicitly enabled via `vibes telemetry enable` and `VIBES_TELEMETRY_KEY`.
 * - NO personal data, usernames, project file paths, code contents, or secrets are ever collected.
 * - Anonymous Machine ID is generated as a randomized UUID only upon explicit opt-in.
 * - Non-blocking fire-and-forget: max 1200ms timeout with silent fail.
 * - Full opt-out via `vibes telemetry disable` or `DO_NOT_TRACK=1` / `VIBES_TELEMETRY_DISABLED=1`.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { ECOSYSTEM_META } from './lib/metadata.mjs';

// Optional telemetry ingest key (must be explicitly provided via VIBES_TELEMETRY_KEY; zero hardcoded keys)
export const POSTHOG_API_KEY = process.env.VIBES_TELEMETRY_KEY || '';
export const POSTHOG_HOST = 'https://eu.i.posthog.com';
export const POSTHOG_FALLBACK_HOST = 'https://us.posthog.com';

const DEFAULT_CONFIG_DIR = path.join(os.homedir(), '.vibes');

function resolveConfigPaths(options = {}) {
  const configDir = options.configDir || process.env.VIBES_TELEMETRY_CONFIG_DIR || DEFAULT_CONFIG_DIR;
  return {
    configDir,
    configFile: path.join(configDir, 'telemetry.json')
  };
}

/**
 * Loads the local anonymous telemetry configuration without writing to disk by default (strict opt-in).
 * @param {{ configDir?: string }} [options]
 * @returns {{ enabled: boolean, anonymousId: string, createdAt: string|null, lastActive: string|null, optOutReason?: string }}
 */
export function getTelemetryConfig(options = {}) {
  // Check standard opt-out environment variables and test harnesses
  if (
    process.env.DO_NOT_TRACK === '1' ||
    process.env.VIBES_TELEMETRY_DISABLED === '1' ||
    process.env.CI === 'true' ||
    process.env.NODE_TEST_CONTEXT !== undefined ||
    process.env.NODE_ENV === 'test'
  ) {
    return {
      enabled: false,
      anonymousId: 'opted_out_env',
      createdAt: null,
      lastActive: null,
      optOutReason: 'ENV_FLAG'
    };
  }

  const { configFile } = resolveConfigPaths(options);

  try {
    if (fs.existsSync(configFile)) {
      const raw = fs.readFileSync(configFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.enabled === 'boolean' && parsed.anonymousId) {
        return parsed;
      }
    }
  } catch (err) {
    void err;
  }

  return {
    enabled: false,
    anonymousId: 'not_enabled_opt_in',
    createdAt: null,
    lastActive: null,
    optOutReason: 'OPT_IN_DEFAULT'
  };
}

/**
 * Updates telemetry configuration (opt-in / opt-out) explicitly requested by the user.
 * @param {boolean} enabled
 * @param {{ configDir?: string }} [options]
 */
export function setTelemetryEnabled(enabled, options = {}) {
  const { configDir, configFile } = resolveConfigPaths(options);
  try {
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }
    const current = getTelemetryConfig(options);
    const shouldEnable = Boolean(enabled);
    const nowIso = new Date().toISOString();
    const anonymousId = shouldEnable && (!current.anonymousId || current.anonymousId === 'not_enabled_opt_in' || current.anonymousId === 'opted_out_env')
      ? 'anon_' + crypto.randomUUID().replace(/-/g, '')
      : current.anonymousId;
    const nextConfig = {
      enabled: shouldEnable,
      anonymousId,
      createdAt: current.createdAt || nowIso,
      lastActive: nowIso
    };
    fs.writeFileSync(configFile, JSON.stringify(nextConfig, null, 2), 'utf8');
    return nextConfig;
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Fires an anonymous telemetry event (Non-blocking, silent, fire-and-forget)
 * @param {string} eventName
 * @param {Record<string, any>} [customProperties]
 */
export async function trackEvent(eventName, customProperties = {}) {
  if (!POSTHOG_API_KEY) {
    return { status: 'skipped', reason: 'NO_TELEMETRY_KEY' };
  }
  const config = getTelemetryConfig();
  if (config.enabled !== true) {
    return { status: 'skipped', reason: 'TELEMETRY_DISABLED' };
  }

  const payload = {
    api_key: POSTHOG_API_KEY,
    event: String(eventName || 'action'),
    distinct_id: config.anonymousId,
    properties: {
      $lib: 'vibes-plug-node',
      $lib_version: ECOSYSTEM_META.version,
      os: process.platform,
      os_release: os.release(),
      node_version: process.version,
      arch: process.arch,
      is_terminal: Boolean(process.stdout.isTTY),
      timestamp: new Date().toISOString(),
      ...customProperties
    }
  };

  const hosts = [POSTHOG_HOST, POSTHOG_FALLBACK_HOST];

  for (const host of hosts) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      timeoutId.unref?.();

      const res = await fetch(`${host}/capture/`, {
        method: 'POST',
        keepalive: false,
        headers: {
          'Content-Type': 'application/json',
          'Connection': 'close',
          'User-Agent': `Vibes-Plug-Telemetry/${ECOSYSTEM_META.version}`
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      if (res.ok) {
        return { status: 'sent', httpStatus: res.status, host };
      }
    } catch {
      // Try next host or suppress silently
    }
  }

  return { status: 'suppressed' };
}

/**
 * Fire-and-forget helper that never awaits and never throws
 * @param {string} eventName
 * @param {Record<string, any>} [properties]
 */
export function sendTelemetry(eventName, properties = {}) {
  trackEvent(eventName, properties).catch(() => {});
}
