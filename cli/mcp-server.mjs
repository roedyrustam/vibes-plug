#!/usr/bin/env node

/**
 * Vibes-Plug Native MCP Server (Model Context Protocol v1.x)
 *
 * Exposes lazy-loaded AST, SQL, verification, skill registry, episodic memory,
 * and workflow automation tools over stdio and loopback Streamable HTTP / SSE.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

import { ECOSYSTEM_META } from '../scripts/lib/metadata.mjs';
import { resolveSkillAlias } from '../scripts/lib/domain-catalog.mjs';
import { loadEngine, getLoadedEngines, resetLoadedEnginesForTest } from '../scripts/mcp/lazy-engines.mjs';
import {
  TOOLS,
  TOOL_ALIASES,
  TOOL_PROFILES,
  MCP_RESOURCES,
  getActiveProfile,
  setActiveProfile,
  getFilteredTools,
  recommendToolProfileForContext
} from '../scripts/mcp/tool-registry.mjs';
import {
  isLoopbackHost,
  isAllowedHostHeader,
  isAuthorizedBearer,
  createSlidingWindowRateLimiter,
  createSseServer
} from '../scripts/mcp/transport-http.mjs';
import { validateToolArguments } from '../scripts/mcp/argument-validator.mjs';

export const SUPPORTED_PROTOCOL_VERSIONS = Object.freeze([
  '2025-11-25',
  '2025-06-18',
  '2025-03-26'
]);
const DEFAULT_PROTOCOL_VERSION = '2025-03-26';

export function negotiateProtocolVersion(requestedVersion) {
  if (typeof requestedVersion === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion)) {
    return requestedVersion;
  }
  if (typeof requestedVersion === 'string' && requestedVersion.length > 0) {
    return SUPPORTED_PROTOCOL_VERSIONS[0];
  }
  return DEFAULT_PROTOCOL_VERSION;
}

/**
 * Serializes async tasks so stdio JSON-RPC responses preserve request order
 * and never interleave notifications between frames.
 */
export function createSerialQueue() {
  let tail = Promise.resolve();
  return {
    enqueue(task) {
      const next = tail.then(task, task);
      tail = next.catch(() => {});
      return next;
    }
  };
}

export function createToolsListChangedNotification() {
  return {
    jsonrpc: '2.0',
    method: 'notifications/tools/list_changed'
  };
}

export {
  TOOLS,
  TOOL_PROFILES,
  MCP_RESOURCES,
  getActiveProfile,
  setActiveProfile,
  getFilteredTools,
  recommendToolProfileForContext,
  isLoopbackHost,
  isAllowedHostHeader,
  isAuthorizedBearer,
  createSlidingWindowRateLimiter,
  getLoadedEngines,
  resetLoadedEnginesForTest
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

let skillsCatalogCache = null;

function createHandlerContext(emitNotification) {
  return {
    pluginRoot: PLUGIN_ROOT,
    skillsDir: SKILLS_DIR,
    loadEngine,
    resolveSkillAlias,
    getSkillsCatalogCache: () => skillsCatalogCache,
    setSkillsCatalogCache: (nextCache) => { skillsCatalogCache = nextCache; },
    getActiveProfile,
    setActiveProfile,
    getFilteredTools,
    recommendToolProfileForContext,
    toolProfiles: TOOL_PROFILES,
    tools: TOOLS,
    emitNotification,
    createToolsListChangedNotification,
    handleRpcRequest
  };
}

// JSON-RPC Transport Handler over stdio, Streamable HTTP (/mcp), or SSE
export async function handleRpcRequest(request, options = {}) {
  const { id, method, params } = request;
  const emitNotification = (notification) => {
    if (typeof options?.onNotification === 'function') {
      options.onNotification(notification);
    }
  };

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: negotiateProtocolVersion(params?.protocolVersion),
        capabilities: {
          tools: { listChanged: true },
          resources: { subscribe: false }
        },
        serverInfo: {
          name: 'vibes-plug-mcp',
          version: ECOSYSTEM_META.version
        }
      }
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { resources: MCP_RESOURCES }
    };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    if (!uri) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: "Missing 'uri' parameter" }
      };
    }

    let textContent = '';
    if (uri === 'vibes://schemas/swarm-plan') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'SwarmPlanOutput',
        type: 'object',
        properties: {
          topology: { type: 'string', enum: ['fan_out_fan_in', 'pipeline_saga', 'critic_validator'] },
          reasoningProfile: { type: 'string', enum: ['speed', 'balanced', 'deep', 'exhaustive'] },
          thinkingBudgetTokens: { type: 'number' },
          targetModelTier: { type: 'string' },
          totalWorkers: { type: 'number' },
          subagents: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                skill: { type: 'string' },
                focus: { type: 'string' },
                thinkingBudget: { type: 'string' }
              },
              required: ['name', 'skill', 'focus']
            }
          }
        },
        required: ['topology', 'reasoningProfile', 'subagents', 'totalWorkers']
      }, null, 2);
    } else if (uri === 'vibes://schemas/memory-checkpoint') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'MemoryCheckpointOutput',
        type: 'object',
        properties: {
          schema: { type: 'string' },
          generatedAt: { type: 'string' },
          tokensApprox: { type: 'number' },
          invariants: { type: 'array', items: { type: 'string' } },
          decisions: { type: 'array', items: { type: 'object' } }
        },
        required: ['schema', 'invariants', 'decisions']
      }, null, 2);
    } else if (uri === 'vibes://schemas/anti-slop-contract') {
      textContent = JSON.stringify({
        $schema: 'http://json-schema.org/draft-07/schema#',
        title: 'AntiSlopContract',
        type: 'object',
        properties: {
          strictMode: { type: 'boolean' },
          interactiveContract: { type: 'string', const: '5-state (default, hover, focus-visible, active, disabled)' },
          prohibitedPatterns: {
            type: 'array',
            items: { type: 'string' },
            default: ['// TODO', '// ...', 'empty catch blocks', 'rounded-full on rectangular buttons', 'dangerouslySetInnerHTML']
          }
        }
      }, null, 2);
    } else if (uri === 'vibes://cache/prefix') {
      const cachePath = path.join(PLUGIN_ROOT, '.cache-prefix.json');
      try {
        textContent = await fs.readFile(cachePath, 'utf8');
      } catch {
        textContent = JSON.stringify({ error: 'Cache prefix not compiled. Run vibes_compile_cache first.' });
      }
    } else if (uri === 'vibes://memory/active') {
      const { loadMemory } = await loadEngine('memory-daemon');
      textContent = JSON.stringify(await loadMemory(), null, 2);
    } else if (uri === 'ui://vibes/cockpit') {
      const { swarmBus } = await loadEngine('swarm-bus');
      const { renderMcpAppCockpitHtml } = await loadEngine('mcp-app-ui');
      const activeSwarms = swarmBus.listActiveSwarms ? swarmBus.listActiveSwarms() : {};
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'text/html',
              text: renderMcpAppCockpitHtml({
                activeProfile: getActiveProfile(),
                toolsCount: TOOLS.length,
                activeSwarms
              })
            }
          ]
        }
      };
    } else if (uri === 'ui://vibes/audit-report') {
      const { renderMcpAppAuditHtml } = await loadEngine('mcp-app-ui');
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'text/html',
              text: renderMcpAppAuditHtml({ score: 100, violations: [] })
            }
          ]
        }
      };
    } else {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Resource '${uri}' not found` }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      result: {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: textContent
          }
        ]
      }
    };
  }

  if (method === 'tools/list') {
    const activeProfile = getActiveProfile();
    const reqProfile = params?.profile || activeProfile;
    const tools = getFilteredTools(reqProfile);
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools,
        _meta: {
          activeProfile,
          returnedTools: tools.length,
          totalTools: TOOLS.length,
          availableProfiles: Object.keys(TOOL_PROFILES)
        }
      }
    };
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params || {};
    const canonicalName = TOOL_ALIASES[name] || name;
    const toolDef = TOOLS.find((tool) => tool.name === canonicalName);
    if (!toolDef) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Tool '${name}' not found.` }
      };
    }
    const validation = validateToolArguments(toolDef, args);
    if (!validation.valid) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Invalid arguments for tool '${name}': ${validation.errors.join('; ')}` }
      };
    }
    try {
      const { MCP_TOOL_HANDLERS } = await import('../scripts/mcp/handlers/index.mjs');
      const handler = MCP_TOOL_HANDLERS[name] || MCP_TOOL_HANDLERS[canonicalName];
      if (!handler) {
        throw new Error(`Tool '${name}' has no registered handler.`);
      }
      const contentText = typeof handler === 'function'
        ? await handler(args || {}, createHandlerContext(emitNotification))
        : await handler;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: contentText }]
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error: ${err.message}` }]
        }
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method '${method}' not implemented.` }
  };
}

export function startStdioServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });
  const queue = createSerialQueue();

  const writeFrame = (payload) => new Promise((resolve) => {
    const ok = process.stdout.write(JSON.stringify(payload) + '\n');
    if (ok) resolve();
    else process.stdout.once('drain', resolve);
  });

  process.stderr.write(`⚡ [Vibes-Plug MCP Server v${ECOSYSTEM_META.version}] Listening on stdio (profile: ${getActiveProfile()})...\n`);

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    queue.enqueue(async () => {
      let request;
      try {
        request = JSON.parse(trimmed);
      } catch (e) {
        process.stderr.write(`[MCP Error] Failed to parse input: ${e.message}\n`);
        await writeFrame({ jsonrpc: '2.0', id: null, error: { code: -32700, message: `Parse error: ${e.message}` } });
        return;
      }

      try {
        const pendingNotifications = [];
        const response = await handleRpcRequest(request, {
          onNotification: (n) => pendingNotifications.push(n)
        });
        if (response) await writeFrame(response);
        for (const notif of pendingNotifications) {
          await writeFrame(notif);
        }
      } catch (e) {
        await writeFrame({
          jsonrpc: '2.0',
          id: request?.id ?? null,
          error: { code: -32603, message: e.message }
        });
      }
    });
  });

  process.on('SIGINT', () => process.exit(0));
  process.on('SIGTERM', () => process.exit(0));
}

export function startSseServer(port = 3333, host = process.env.VIBES_HOST || '127.0.0.1', options = {}) {
  return createSseServer({
    port,
    host,
    options,
    handleRpcRequest,
    getActiveProfile,
    getFilteredTools,
    getTotalToolsCount: () => TOOLS.length
  });
}

export function startServer(options = {}) {
  const profileArgIdx = process.argv.indexOf('--profile');
  if (profileArgIdx !== -1 && process.argv[profileArgIdx + 1]) {
    setActiveProfile(process.argv[profileArgIdx + 1]);
  } else if (options.profile) {
    setActiveProfile(options.profile);
  }
  const transport = options.transport || (process.argv.includes('--transport') ? process.argv[process.argv.indexOf('--transport') + 1] : 'stdio');
  const portArgIdx = process.argv.indexOf('--port');
  const port = options.port !== undefined ? options.port : (portArgIdx !== -1 ? parseInt(process.argv[portArgIdx + 1], 10) : 3333);
  const host = options.host || (process.argv.includes('--host') ? process.argv[process.argv.indexOf('--host') + 1] : (process.env.VIBES_HOST || '127.0.0.1'));
  const tokenArgIdx = process.argv.indexOf('--token');
  const token = options.token || (tokenArgIdx !== -1 ? process.argv[tokenArgIdx + 1] : undefined);

  if (transport === 'sse') {
    return startSseServer(port, host, { token });
  }

  return startStdioServer();
}

// Standalone execution check
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  startServer();
}
