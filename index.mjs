/**
 * Vibes Plug - ESM Dual Entrypoint
 * Universal AI Plugin with 160 Specialized Skills & 9 Autonomous Subagents
 */

import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pluginJson = require('./plugin.json');
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const name = pluginJson.name;
export const version = pluginJson.version;
export const description = pluginJson.description;
export const author = pluginJson.author;
export const license = pluginJson.license;
export const platforms = pluginJson.platforms || pluginJson.extensions?.['org.vibesplug.platforms'];
export const pluginRoot = path.resolve(__dirname);
export const skillsPath = path.resolve(__dirname, 'skills');
export const agentsPath = path.resolve(__dirname, 'agents');
export const scriptsPath = path.resolve(__dirname, 'scripts');
export const mcpServerPath = path.resolve(__dirname, 'cli', 'mcp-server.mjs');

export default {
  name,
  version,
  description,
  author,
  license,
  platforms,
  pluginRoot,
  skillsPath,
  agentsPath,
  scriptsPath,
  mcpServerPath
};
