/**
 * Lazy Engine Loader for Vibes-Plug MCP Server
 * Defers importing heavy domain engines until a corresponding MCP tool or resource is invoked,
 * eliminating cold-start overhead for initialize / tools/list / core-profile sessions.
 */

const ENGINE_LOADERS = Object.freeze({
  'ast-query': () => import('../ast-query.mjs'),
  'eval-migration': () => import('../eval-migration.mjs'),
  'speculative-arbiter': () => import('../speculative-arbiter.mjs'),
  'verify-invariants': () => import('../verify-invariants.mjs'),
  'compile-cache': () => import('../compile-cache.mjs'),
  'memory-daemon': () => import('../memory-daemon.mjs'),
  'swarm-runner': () => import('../swarm-runner.mjs'),
  'critic-validator': () => import('../critic-validator.mjs'),
  'visual-critic': () => import('../visual-critic.mjs'),
  'gemini-runtime': () => import('../gemini-runtime.mjs'),
  'sentinel-watcher': () => import('../sentinel-watcher.mjs'),
  'swarm-bus': () => import('../swarm-bus.mjs'),
  'skill-dispatcher': () => import('../skill-dispatcher.mjs'),
  'mcp-app-ui': () => import('../lib/mcp-app-ui.mjs')
});

const loadedModules = new Map();

/**
 * Dynamically imports and caches an engine module by key.
 * @param {keyof typeof ENGINE_LOADERS} name
 * @returns {Promise<Record<string, any>>}
 */
export async function loadEngine(name) {
  if (!ENGINE_LOADERS[name]) {
    throw new Error(`Unknown MCP engine module '${name}'`);
  }
  if (!loadedModules.has(name)) {
    const modPromise = ENGINE_LOADERS[name]().catch((err) => {
      loadedModules.delete(name);
      throw err;
    });
    loadedModules.set(name, modPromise);
  }
  return loadedModules.get(name);
}

/**
 * Returns the list of engine keys that have been loaded so far in this process.
 * @returns {string[]}
 */
export function getLoadedEngines() {
  return [...loadedModules.keys()];
}

/**
 * Clears the lazy-load cache (intended strictly for unit tests).
 */
export function resetLoadedEnginesForTest() {
  loadedModules.clear();
}
