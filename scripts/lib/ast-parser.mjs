#!/usr/bin/env node
/**
 * scripts/lib/ast-parser.mjs
 * Optional real parser-backed AST bridge (zero mandatory dependencies).
 *
 * Uses the user's installed `typescript` compiler API when available for accurate
 * TS/TSX/JS/JSX AST traversal, and gracefully degrades to `structural-ast`
 * (comment-aware balanced-brace scanner) so `vibes-plug` stays lean (< 3 MB).
 */

import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

let cachedTsByCwd = new Map();
let cachedLocalTs;
let localTsLoadAttempted = false;

/**
 * Resolves the optional `typescript` compiler API from a consumer workspace (`cwd`)
 * first, then falls back to Vibes-Plug's own module resolution path.
 * @param {string} [cwd='']
 */
export function loadOptionalTypeScript(cwd = '') {
  const normalizedCwd = cwd ? path.resolve(String(cwd)) : '';
  if (normalizedCwd) {
    if (cachedTsByCwd.has(normalizedCwd)) {
      return cachedTsByCwd.get(normalizedCwd);
    }
    try {
      const consumerRequire = createRequire(path.join(normalizedCwd, 'package.json'));
      const consumerTs = consumerRequire('typescript');
      cachedTsByCwd.set(normalizedCwd, consumerTs);
      return consumerTs;
    } catch {
      cachedTsByCwd.set(normalizedCwd, null);
    }
  }
  if (localTsLoadAttempted) return cachedLocalTs;
  localTsLoadAttempted = true;
  try {
    cachedLocalTs = require('typescript');
  } catch {
    cachedLocalTs = null;
  }
  return cachedLocalTs;
}

/**
 * Returns metadata about the active AST parsing backend.
 * @param {string} [cwd='']
 * @returns {{ engine: 'typescript-compiler'|'structural-ast', available: boolean, version: string|null }}
 */
export function getAstEngineInfo(cwd = '') {
  const ts = loadOptionalTypeScript(cwd);
  if (ts && typeof ts.createSourceFile === 'function') {
    return {
      engine: 'typescript-compiler',
      available: true,
      version: ts.version || null
    };
  }
  return {
    engine: 'structural-ast',
    available: false,
    version: null
  };
}

/**
 * Parses a JS/TS/JSX/TSX file using the TypeScript Compiler API if present.
 * Extracts accurate line numbers for exported async handlers, React hook calls
 * inside control-flow blocks, and raw SQL template interpolations.
 *
 * Returns `null` if `typescript` is not installed or the extension is unsupported.
 * @param {string} code
 * @param {string} filePath
 * @param {string} [cwd='']
 * @returns {{ engine: 'typescript-compiler', tsFunctionsChecked: number, findings: Array<Object> } | null}
 */
export function analyzeWithTypeScriptAst(code, filePath = '', cwd = '') {
  const ext = path.extname(String(filePath || '')).toLowerCase();
  if (!['.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts'].includes(ext)) return null;
  const ts = loadOptionalTypeScript(cwd);
  if (!ts || typeof ts.createSourceFile !== 'function') return null;

  const scriptKind = ext === '.tsx'
    ? ts.ScriptKind.TSX
    : ext === '.jsx'
      ? ts.ScriptKind.JSX
      : (ext === '.js' || ext === '.mjs')
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS;

  const sf = ts.createSourceFile(filePath || 'file.tsx', String(code || ''), ts.ScriptTarget.Latest, true, scriptKind);
  const findings = [];
  let tsFunctionsChecked = 0;

  const HOOK_NAMES = new Set([
    'useState', 'useEffect', 'useMemo', 'useCallback', 'useRef',
    'useContext', 'useReducer', 'useActionState', 'useOptimistic', 'useTransition'
  ]);
  const NEXT_EXPORTS = new Set(['Page', 'Layout', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'generateMetadata']);
  const SQL_QUERY_METHODS = new Set(['query', 'execute', '$queryRawUnsafe', '$executeRawUnsafe']);

  const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

  function hasExportModifier(node) {
    return Array.isArray(node.modifiers) && node.modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  }

  function hasAsyncModifier(node) {
    return Array.isArray(node.modifiers) && node.modifiers.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword);
  }

  function subtreeContainsAwait(node) {
    let found = false;
    function scan(n) {
      if (found) return;
      if (n.kind === ts.SyntaxKind.AwaitExpression) {
        found = true;
        return;
      }
      // Do not bleed into nested function boundaries
      if (n !== node && (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n))) {
        return;
      }
      ts.forEachChild(n, scan);
    }
    scan(node);
    return found;
  }

  function visit(node, controlFlowKind = null) {
    // 1. Exported Next.js route/action functions
    if (ts.isFunctionDeclaration(node) && hasExportModifier(node) && node.name && node.body) {
      const fnName = node.name.text;
      if (hasAsyncModifier(node) && (/^(GET|POST|PUT|PATCH|DELETE)$/.test(fnName) || fnName.endsWith('Action'))) {
        tsFunctionsChecked++;
        const hasAwait = subtreeContainsAwait(node.body);
        const returnsPromise = /\breturn\s+new\s+Promise\b/.test(node.body.getText(sf));
        if (!hasAwait && !returnsPromise) {
          findings.push({
            skill: 'nextjs-app-router-expert',
            ruleId: 'AST_ASYNC_HANDLER_WITHOUT_AWAIT',
            severity: 'WARN',
            name: `Async Export '${fnName}' Contains No 'await' Expression`,
            remediation: 'Verify whether async params, request payload parsing, or DB operations need `await`, or remove `async`.',
            filePath: filePath || undefined,
            line: lineOf(node),
            source: 'typescript-compiler'
          });
        }
      }

      if (NEXT_EXPORTS.has(fnName)) {
        const paramText = node.parameters.map((p) => p.getText(sf)).join(',');
        for (const propName of ['params', 'searchParams']) {
          if (!new RegExp(`\\b${propName}\\b`).test(paramText)) continue;
          const bodyText = node.body.getText(sf);
          const awaitedOrUsed = new RegExp(`(?:\\bawait\\s+${propName}\\b|\\buse\\(\\s*${propName}\\s*\\))`).test(bodyText);
          if (!awaitedOrUsed) {
            let syncNode = null;
            function findSyncProp(n) {
              if (syncNode) return;
              if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === propName) {
                syncNode = n;
                return;
              }
              ts.forEachChild(n, findSyncProp);
            }
            findSyncProp(node.body);
            if (syncNode) {
              tsFunctionsChecked++;
              findings.push({
                skill: 'nextjs-app-router-expert',
                ruleId: 'AST_NEXTJS_SYNC_PARAMS_ACCESS',
                severity: 'ERROR',
                name: `Synchronous '${propName}' Access in Next.js Export '${fnName}'`,
                remediation: `Next.js 16+ makes \`${propName}\` a Promise. Use \`const resolved = await ${propName};\` (or \`React.use(${propName})\` in Client Components) before reading properties.`,
                filePath: filePath || undefined,
                line: lineOf(syncNode),
                source: 'typescript-compiler'
              });
            }
          }
        }
      }
    }

    // 2. React Rules of Hooks inside conditional/loop control flow (respecting nested function scopes!)
    if (controlFlowKind && ts.isCallExpression(node) && ts.isIdentifier(node.expression) && HOOK_NAMES.has(node.expression.text)) {
      findings.push({
        skill: 'senior-frontend',
        ruleId: 'AST_REACT_HOOK_IN_CONDITIONAL',
        severity: 'ERROR',
        name: `React Hook '${node.expression.text}()' Called Inside '${controlFlowKind}' Block`,
        remediation: `Move \`${node.expression.text}()\` to the top level of your React component or custom hook so hook call order remains deterministic across renders.`,
        filePath: filePath || undefined,
        line: lineOf(node),
        source: 'typescript-compiler'
      });
    }

    // 3. Raw SQL template literal interpolation in .query()/.execute()/.$queryRawUnsafe()
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      SQL_QUERY_METHODS.has(node.expression.name.text) &&
      node.arguments.length > 0 &&
      ts.isTemplateExpression(node.arguments[0])
    ) {
      const tplText = node.arguments[0].getText(sf);
      if (/\b(?:SELECT|INSERT|UPDATE|DELETE|DROP|ALTER)\b/i.test(tplText)) {
        findings.push({
          skill: 'database-orm-expert',
          ruleId: 'AST_RAW_SQL_INTERPOLATION',
          severity: 'ERROR',
          name: 'Unparameterized SQL Template Interpolation in Database Query Call',
          remediation: 'Use parameterized placeholders (`$1`, `?`) or tagged template literals (`sql\\`...\\`` / Prisma `$queryRaw`) instead of interpolating `${...}` into `.query()` / `.execute()`.',
          filePath: filePath || undefined,
          line: lineOf(node),
          source: 'typescript-compiler'
        });
      }
    }

    // Track control-flow context, resetting on nested function/component boundaries
    let nextCf = controlFlowKind;
    if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) || ts.isMethodDeclaration(node)) {
      nextCf = null;
    } else if (ts.isIfStatement(node)) {
      nextCf = 'if';
    } else if (ts.isForStatement(node) || ts.isForOfStatement(node) || ts.isForInStatement(node)) {
      nextCf = 'for';
    } else if (ts.isWhileStatement(node) || ts.isDoStatement(node)) {
      nextCf = 'while';
    }

    ts.forEachChild(node, (child) => visit(child, nextCf));
  }

  visit(sf, null);

  return {
    engine: 'typescript-compiler',
    tsFunctionsChecked,
    findings
  };
}
