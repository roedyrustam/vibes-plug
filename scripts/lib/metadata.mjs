import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PLUGIN_ROOT = path.resolve(__dirname, '../..');

let cachedMeta = null;

/**
 * Single source of truth for Vibes-Plug runtime version, skill count, and subagent count.
 * Eliminates hardcoded version/count drift across MCP server, hooks, sidecars, and audits.
 */
export function getEcosystemMetadata(forceRefresh = false) {
  if (cachedMeta && !forceRefresh) return cachedMeta;

  let version = '5.0.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    if (pkg.version) version = String(pkg.version);
  } catch {
    // Keep default fallback when package.json cannot be read
  }

  let skillCount = 0;
  try {
    const skillsDir = path.join(PLUGIN_ROOT, 'skills');
    skillCount = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).length;
  } catch {
    skillCount = 0;
  }

  let subagentCount = 0;
  try {
    const agentsDir = path.join(PLUGIN_ROOT, 'agents');
    subagentCount = fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).length;
  } catch {
    subagentCount = 0;
  }

  cachedMeta = Object.freeze({
    version,
    skillCount,
    subagentCount,
    pluginRoot: PLUGIN_ROOT
  });
  return cachedMeta;
}

export const ECOSYSTEM_META = getEcosystemMetadata();
