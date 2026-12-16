#!/usr/bin/env node
/**
 * scripts/check-ecosystem-freshness.mjs
 * Automated Ecosystem Version Freshness & Drift Monitor
 *
 * Tracks 30 core frameworks/SDKs mapped to canonical Vibes-Plug skills.
 * Supports `--offline` (deterministic watchlist & skill integrity verification for CI)
 * and live npm registry checks (`--json` or `--markdown`).
 */

import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

export const ECOSYSTEM_WATCHLIST = Object.freeze([
  { pkg: 'next', skill: 'nextjs-app-router-expert', trackedMajor: 16, label: 'Next.js' },
  { pkg: 'react', skill: 'senior-frontend', trackedMajor: 19, label: 'React' },
  { pkg: 'tailwindcss', skill: 'tailwind-expert', trackedMajor: 4, label: 'Tailwind CSS' },
  { pkg: '@modelcontextprotocol/sdk', skill: 'mcp-server-architect', trackedMajor: 1, label: 'MCP SDK' },
  { pkg: 'drizzle-orm', skill: 'database-orm-expert', trackedMajor: 0, label: 'Drizzle ORM' },
  { pkg: 'prisma', skill: 'database-orm-expert', trackedMajor: 7, label: 'Prisma ORM' },
  { pkg: 'hono', skill: 'js-backend-expert', trackedMajor: 5, label: 'Hono' },
  { pkg: 'vite', skill: 'spa-orchestrator', trackedMajor: 8, label: 'Vite' },
  { pkg: 'astro', skill: 'astro-framework-expert', trackedMajor: 7, label: 'Astro' },
  { pkg: 'svelte', skill: 'svelte-sveltekit-expert', trackedMajor: 5, label: 'Svelte' },
  { pkg: 'nuxt', skill: 'vue-frontend-expert', trackedMajor: 4, label: 'Nuxt' },
  { pkg: '@angular/core', skill: 'angular-expert', trackedMajor: 22, label: 'Angular' },
  { pkg: 'solid-js', skill: 'solidjs-expert', trackedMajor: 2, label: 'SolidJS' },
  { pkg: 'typescript', skill: 'typescript-expert', trackedMajor: 7, label: 'TypeScript' },
  { pkg: '@biomejs/biome', skill: 'biome-linter-formatter-expert', trackedMajor: 2, label: 'Biome' },
  { pkg: '@playwright/test', skill: 'e2e-testing-expert', trackedMajor: 1, label: 'Playwright' },
  { pkg: 'vitest', skill: 'e2e-testing-expert', trackedMajor: 5, label: 'Vitest' },
  { pkg: 'zod', skill: 'form-validation-expert', trackedMajor: 4, label: 'Zod' },
  { pkg: 'ai', skill: 'vercel-ai-sdk-expert', trackedMajor: 7, label: 'Vercel AI SDK' },
  { pkg: 'expo', skill: 'mobile-expo-expert', trackedMajor: 58, label: 'Expo SDK' },
  { pkg: '@supabase/supabase-js', skill: 'supabase-security-expert', trackedMajor: 2, label: 'Supabase JS' },
  { pkg: 'stripe', skill: 'payment-gateway-expert', trackedMajor: 23, label: 'Stripe SDK' },
  { pkg: 'fastify', skill: 'js-backend-expert', trackedMajor: 5, label: 'Fastify' },
  { pkg: 'express', skill: 'js-backend-expert', trackedMajor: 5, label: 'Express' },
  { pkg: '@tanstack/react-query', skill: 'tanstack-query-expert', trackedMajor: 5, label: 'TanStack Query' },
  { pkg: 'zustand', skill: 'state-management-expert', trackedMajor: 5, label: 'Zustand' },
  { pkg: 'yjs', skill: 'realtime-collaboration-expert', trackedMajor: 13, label: 'Yjs CRDT' },
  { pkg: '@openfga/sdk', skill: 'fga-rebac-authorization-expert', trackedMajor: 0, label: 'OpenFGA SDK' },
  { pkg: 'htmx.org', skill: 'htmx-hypermedia-expert', trackedMajor: 2, label: 'HTMX' },
  { pkg: '@simplewebauthn/server', skill: 'passkeys-webauthn-identity-expert', trackedMajor: 14, label: 'SimpleWebAuthn' }
]);

export function parseMajorVersion(semverStr = '') {
  const m = String(semverStr || '').trim().match(/^[v^~>=<\s]*(\d+)/);
  return m ? Number.parseInt(m[1], 10) : null;
}

async function fetchNpmLatest(pkg, fetchImpl, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const encoded = pkg.startsWith('@') ? `@${encodeURIComponent(pkg.slice(1))}` : encodeURIComponent(pkg);
    const res = await fetchImpl(`https://registry.npmjs.org/${encoded}/latest`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) {
      return { ok: false, status: res.status, latestVersion: null };
    }
    const json = await res.json();
    return { ok: true, status: res.status, latestVersion: json?.version || null };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, latestVersion: null };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Checks core framework freshness against tracked Vibes-Plug skills.
 */
export async function checkEcosystemFreshness(options = {}) {
  const offline = Boolean(options.offline);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 5000;
  const rootDir = options.rootDir || PLUGIN_ROOT;
  const skillsDir = path.join(rootDir, 'skills');

  const items = [];
  const missingSkills = [];
  const drifted = [];
  const unreachable = [];

  if (offline) {
    for (const entry of ECOSYSTEM_WATCHLIST) {
      const skillFile = path.join(skillsDir, entry.skill, 'SKILL.md');
      const skillExists = fsSync.existsSync(skillFile);
      if (!skillExists) {
        missingSkills.push(entry.skill);
      }
      items.push({
        pkg: entry.pkg,
        label: entry.label,
        skill: entry.skill,
        trackedMajor: entry.trackedMajor,
        latestVersion: null,
        latestMajor: null,
        status: skillExists ? 'VERIFIED_OFFLINE' : 'MISSING_SKILL'
      });
    }
    return {
      mode: 'offline',
      checkedAt: new Date().toISOString(),
      totalChecked: items.length,
      missingSkills: [...new Set(missingSkills)],
      drifted,
      unreachable,
      status: missingSkills.length === 0 ? 'PASS' : 'FAIL',
      items
    };
  }

  // Live mode with bounded concurrency (6 at a time)
  const queue = [...ECOSYSTEM_WATCHLIST];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length > 0) {
      const entry = queue.shift();
      const skillExists = fsSync.existsSync(path.join(skillsDir, entry.skill, 'SKILL.md'));
      if (!skillExists) missingSkills.push(entry.skill);

      const npmRes = await fetchNpmLatest(entry.pkg, fetchImpl, timeoutMs);
      const latestMajor = npmRes.latestVersion ? parseMajorVersion(npmRes.latestVersion) : null;

      const isPrerelease = /-(?:alpha|beta|rc|canary|dev|next)\b/i.test(String(npmRes.latestVersion || ''));

      let status = 'UP_TO_DATE';
      if (!skillExists) {
        status = 'MISSING_SKILL';
      } else if (!npmRes.ok || latestMajor === null) {
        status = 'UNREACHABLE';
        unreachable.push(entry.pkg);
      } else if (latestMajor > entry.trackedMajor && isPrerelease) {
        status = 'PRERELEASE_AVAILABLE';
      } else if (latestMajor > entry.trackedMajor) {
        status = 'DRIFT_DETECTED';
        drifted.push({
          pkg: entry.pkg,
          skill: entry.skill,
          trackedMajor: entry.trackedMajor,
          latestVersion: npmRes.latestVersion,
          latestMajor
        });
      }

      items.push({
        pkg: entry.pkg,
        label: entry.label,
        skill: entry.skill,
        trackedMajor: entry.trackedMajor,
        latestVersion: npmRes.latestVersion,
        latestMajor,
        status
      });
    }
  });

  await Promise.all(workers);
  items.sort((a, b) => a.pkg.localeCompare(b.pkg));

  return {
    mode: 'live',
    checkedAt: new Date().toISOString(),
    totalChecked: items.length,
    missingSkills: [...new Set(missingSkills)],
    drifted,
    unreachable,
    status: missingSkills.length > 0 ? 'FAIL' : (drifted.length > 0 ? 'DRIFT_DETECTED' : 'PASS'),
    items
  };
}

export function formatFreshnessMarkdown(report) {
  const lines = [
    `# Vibes-Plug Ecosystem Freshness Report`,
    ``,
    `- **Checked At**: ${report.checkedAt}`,
    `- **Mode**: ${report.mode}`,
    `- **Packages Audited**: ${report.totalChecked}`,
    `- **Status**: ${report.status}`,
    `- **Major Drift Count**: ${report.drifted.length}`,
    ``,
    `| Package | Mapped Skill | Tracked Major | Latest npm | Status |`,
    `|---|---|---:|---|---|`
  ];
  for (const item of report.items) {
    lines.push(`| \`${item.pkg}\` | \`${item.skill}\` | v${item.trackedMajor}.x | ${item.latestVersion || 'N/A'} | ${item.status} |`);
  }
  return lines.join('\n') + '\n';
}

async function main() {
  const args = process.argv.slice(2);
  const offline = args.includes('--offline');
  const asJson = args.includes('--json');
  const asMarkdown = args.includes('--markdown');

  const report = await checkEcosystemFreshness({ offline });

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else if (asMarkdown) {
    console.log(formatFreshnessMarkdown(report));
  } else {
    console.log(`\n🌐 Vibes-Plug Ecosystem Freshness Check (${report.mode}, ${report.totalChecked} packages) -> ${report.status}`);
    if (report.drifted.length > 0) {
      console.log('⚠️  Major version drift detected:');
      for (const d of report.drifted) {
        console.log(`   - ${d.pkg}: tracked v${d.trackedMajor}.x < latest ${d.latestVersion} (${d.skill})`);
      }
    } else if (report.missingSkills.length === 0) {
      console.log(`✅ All ${report.totalChecked} tracked frameworks map to verified canonical skills.`);
    }
    if (report.missingSkills.length > 0) {
      console.log(`❌ Missing mapped skills: ${report.missingSkills.join(', ')}`);
    }
    console.log('');
  }

  if (report.missingSkills.length > 0) {
    process.exitCode = 1;
  }
}

const isMain = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('check-ecosystem-freshness.mjs')
);

if (isMain) {
  main().catch((err) => {
    console.error(`❌ Freshness check failed: ${err.message}`);
    process.exit(1);
  });
}
