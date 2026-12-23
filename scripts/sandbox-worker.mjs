/**
 * Permission-restricted child worker for the Vibes-Plug ephemeral sandbox.
 * Runs in a dedicated Node.js process with `--permission` and an allowlist
 * limited to this worker file itself (no fs writes, no child processes,
 * no worker threads, no addons). Receives one JSON payload on stdin and
 * writes one JSON response to stdout.
 */

import vm from 'node:vm';
import { types } from 'node:util';

const CONSOLE_BOOTSTRAP = `
(() => {
  const logs = [];
  const fmt = (args) => args.map((a) => {
    if (typeof a === 'string') return a;
    try { return typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a); }
    catch { return '[unserializable]'; }
  }).join(' ');
  Object.defineProperty(globalThis, '__vibesLogs', { value: logs, enumerable: false });
  globalThis.console = Object.freeze({
    log: (...a) => { logs.push(fmt(a)); },
    info: (...a) => { logs.push(fmt(a)); },
    warn: (...a) => { logs.push('[WARN] ' + fmt(a)); },
    error: (...a) => { logs.push('[ERROR] ' + fmt(a)); }
  });
})();
`;

const READ_LOGS = 'JSON.stringify(globalThis.__vibesLogs)';
const READ_RESULT = '(() => { try { const s = JSON.stringify(globalThis.__vibesResult); return s === undefined ? "null" : s; } catch (e) { return JSON.stringify("[unserializable: " + (e && e.message) + "]"); } })()';

function safeErrorMessage(err) {
  if (err === null || (typeof err !== 'object' && typeof err !== 'function')) {
    return `Sandbox threw a non-Error value: ${String(err)}`;
  }
  if (types.isProxy(err)) return 'Sandbox threw a Proxy object';
  const desc = Object.getOwnPropertyDescriptor(err, 'message');
  if (desc && typeof desc.value === 'string') return desc.value;
  return 'Sandbox threw an object without a string message';
}

function createContext(options = {}) {
  const context = vm.createContext(Object.create(null), {
    name: 'vibes-ephemeral-sandbox',
    codeGeneration: { strings: false, wasm: Boolean(options.allowWasm) },
    microtaskMode: 'afterEvaluate'
  });
  vm.runInContext(CONSOLE_BOOTSTRAP, context, { timeout: options.bootstrapTimeoutMs ?? 1000 });
  return context;
}

function readLogs(context) {
  try {
    const raw = vm.runInContext(READ_LOGS, context, { timeout: 50 });
    return typeof raw === 'string' ? JSON.parse(raw) : [];
  } catch (err) {
    return [`[sandbox] log extraction failed: ${err.message}`];
  }
}

function runEval(payload) {
  const timeoutMs = typeof payload.timeoutMs === 'number' && payload.timeoutMs > 0 ? payload.timeoutMs : 1000;
  const source = typeof payload.source === 'string' ? payload.source : '';
  const context = createContext({ allowWasm: false, bootstrapTimeoutMs: timeoutMs });

  try {
    new vm.Script(source, { filename: 'ephemeral-sandbox.js' });
  } catch (err) {
    return { success: false, result: null, logs: [], error: err.message, syntaxError: true };
  }

  const wrapped = 'try {\n' + source + '\n} catch (__vibesErr) {\n'
    + '  globalThis.__vibesThrew = true;\n'
    + '  let __m;\n'
    + '  try { __m = (__vibesErr !== null && typeof __vibesErr === "object") ? String(__vibesErr.message) : String(__vibesErr); }\n'
    + '  catch (__x) { __m = "Sandbox threw an unserializable error"; }\n'
    + '  globalThis.__vibesErrMsg = __m;\n'
    + '}';

  try {
    const script = new vm.Script(wrapped, { filename: 'ephemeral-sandbox.js', lineOffset: -1 });
    const value = script.runInContext(context, { timeout: timeoutMs, breakOnSigint: true });

    if (vm.runInContext('globalThis.__vibesThrew === true', context, { timeout: 50 }) === true) {
      const msg = vm.runInContext('typeof globalThis.__vibesErrMsg === "string" ? globalThis.__vibesErrMsg : "Sandbox error"', context, { timeout: 50 });
      return { success: false, result: null, logs: readLogs(context), error: String(msg) };
    }

    let result = null;
    if (value !== null && value !== undefined) {
      if (typeof value === 'object' || typeof value === 'function') {
        context.__vibesResult = value;
        const serialized = vm.runInContext(READ_RESULT, context, { timeout: Math.max(50, timeoutMs) });
        result = typeof serialized === 'string' ? JSON.parse(serialized) : null;
      } else if (typeof value === 'symbol' || typeof value === 'bigint') {
        result = value.toString();
      } else {
        result = value;
      }
    }

    return { success: true, result, logs: readLogs(context), error: null };
  } catch (err) {
    const message = err instanceof Error && !types.isProxy(err) ? err.message : safeErrorMessage(err);
    return { success: false, result: null, logs: readLogs(context), error: message };
  }
}

function runSyntax(payload) {
  try {
    new vm.Script(payload.source, { filename: 'ephemeral-sandbox.js' });
    return { valid: true, error: null };
  } catch (err) {
    return { valid: false, error: err.message };
  }
}

function runWasm(payload) {
  const timeoutMs = typeof payload.timeoutMs === 'number' && payload.timeoutMs > 0 ? payload.timeoutMs : 1000;
  const context = createContext({ allowWasm: true, bootstrapTimeoutMs: timeoutMs });
  context.__wasmBytes = JSON.stringify(payload.bytes);
  context.__wasmArgs = JSON.stringify(payload.args);
  context.__wasmExport = payload.exportName;

  const runner = `(() => {
    const mod = new WebAssembly.Module(new Uint8Array(JSON.parse(globalThis.__wasmBytes)));
    const inst = new WebAssembly.Instance(mod, {});
    const fn = inst.exports[globalThis.__wasmExport];
    if (typeof fn !== 'function') {
      return JSON.stringify({ error: 'Export not found or not a function', exports: Object.keys(inst.exports) });
    }
    const out = fn(...JSON.parse(globalThis.__wasmArgs));
    return JSON.stringify({ value: typeof out === 'bigint' ? out.toString() : out, exports: Object.keys(inst.exports) });
  })()`;

  try {
    const raw = vm.runInContext(runner, context, { timeout: timeoutMs });
    const parsed = JSON.parse(raw);
    if (parsed.error) {
      return { success: false, error: parsed.error, exports: parsed.exports, result: null };
    }
    return { success: true, result: parsed.value ?? null, exports: parsed.exports, error: null };
  } catch (err) {
    const message = err instanceof Error && !types.isProxy(err) ? err.message : safeErrorMessage(err);
    return { success: false, error: message, result: null };
  }
}

function dispatch(payload) {
  if (!payload || typeof payload !== 'object') {
    return { success: false, error: 'Invalid sandbox payload', result: null, logs: [] };
  }
  if (payload.mode === 'syntax') return runSyntax(payload);
  if (payload.mode === 'wasm') return runWasm(payload);
  if (payload.mode === 'eval') return runEval(payload);
  return { success: false, error: `Unknown sandbox mode '${String(payload.mode)}'`, result: null, logs: [] };
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  let response;
  try {
    response = dispatch(JSON.parse(input));
  } catch (err) {
    response = { success: false, error: `Sandbox worker error: ${err.message}`, result: null, logs: [] };
  }
  process.stdout.write(JSON.stringify(response));
});
