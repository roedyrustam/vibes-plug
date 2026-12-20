#!/usr/bin/env node
/**
 * scripts/skill-rules-engine.mjs
 * Sovereign Fine-Grained Skill Rules Engine & Contextual Auto-Router (v5.2.0)
 *
 * Bridges declarative knowledge across all 160 skills with:
 * 1. Per-Skill Deterministic AST/Regex Guardrails (React 19, Next.js 16, Vue 3.5, Svelte 5,
 *    Tailwind v4, Rust 2024, Go 1.24+, Python/Pydantic v2, PostgreSQL RLS, FinTech SNAP BI,
 *    Docker/K8s, MCP v1.x, MCP Apps UI, Agent Evals, Cloud MicroVM Sandboxes, CDP Debugging,
 *    UU PDP Compliance, Zero-Trust Security, WebGPU/Three.js, ClickHouse/DuckDB OLAP,
 *    SLSA/Sigstore supply chain, Lean 4 proofs, Electric/Yjs sync, OpenFGA ReBAC, WebAuthn).
 * 2. Dynamic Markdown Rule & Invariant Extractor for any of the 160 SKILL.md files.
 * 3. Contextual File-Extension, Import-Signature & Prompt Intent Auto-Router.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

import { SKILL_GUARD_RULES, RULE_DOMAINS } from './rules/index.mjs';
import { resolveSkillAlias } from './lib/domain-catalog.mjs';
import { loadLocalGuardRules, evaluateLocalGuardRules } from './lib/local-guardrails.mjs';
import { analyzeWithTypeScriptAst } from './lib/ast-parser.mjs';

export { SKILL_GUARD_RULES, RULE_DOMAINS };
/**
 * File extension and import signature mapping to specialized skills
 */
export const CONTEXTUAL_SKILL_TRIGGERS = Object.freeze([
  { ext: ['.tsx', '.jsx'], imports: ['next/', 'next'], skills: ['nextjs-app-router-expert', 'senior-frontend', 'tailwind-expert', 'visual-ui-auditor'] },
  { ext: ['.tsx', '.jsx'], imports: ['react'], skills: ['senior-frontend', 'tailwind-expert', 'visual-ui-auditor'] },
  { ext: ['.vue'], imports: ['vue', 'pinia', 'nuxt'], skills: ['vue-frontend-expert', 'tailwind-expert', 'visual-ui-auditor'] },
  { ext: ['.svelte'], imports: ['svelte'], skills: ['svelte-sveltekit-expert', 'tailwind-expert', 'visual-ui-auditor'] },
  { ext: ['.astro'], imports: ['astro'], skills: ['astro-framework-expert', 'tailwind-expert'] },
  { ext: ['.rs'], imports: ['axum', 'tokio', 'serde', 'tauri'], skills: ['rust-programming-expert', 'tauri-expert'] },
  { ext: ['.go'], imports: ['net/http', 'context', 'sqlc'], skills: ['go-programming-expert'] },
  { ext: ['.py'], imports: ['fastapi', 'pydantic', 'pydantic_ai'], skills: ['python-programming-expert', 'pydantic-ai-expert'] },
  { ext: ['.sql', '.prisma'], imports: ['drizzle-orm', '@prisma/client', '@supabase/supabase-js'], skills: ['database-orm-expert', 'supabase-security-expert'] },
  { ext: ['.wgsl', '.glsl', '.frag', '.vert'], imports: ['three', '@react-three/fiber', 'babylonjs'], skills: ['glsl-shader-expert', 'web-3d-graphics-expert'] },
  { ext: ['.css'], imports: ['@theme', 'tailwindcss'], skills: ['tailwind-expert', 'modern-css-native-expert'] },
  { ext: ['dockerfile', '.dockerfile'], imports: [], skills: ['docker-container-expert', 'ci-cd-devops-architect'] },
  { ext: ['.yaml', '.yml'], imports: ['openapi:', 'paths:', 'kubernetes', 'argoproj'], skills: ['spec-driven-development-expert', 'kubernetes-gitops-platform-expert'] },
  { ext: ['.ts', '.mjs', '.js'], imports: ['@modelcontextprotocol/sdk', 'StdioServerTransport'], skills: ['mcp-server-architect', 'ai-llm-integration-expert'] },
  { ext: ['.ts', '.js'], imports: ['doku', 'snap-bi', 'stripe'], skills: ['doku-payment-gateway', 'payment-gateway-expert', 'double-entry-ledger-fintech-expert'] },
  { ext: ['.lean'], imports: ['import Mathlib', 'import Std.Tactic'], skills: ['formal-spec-z3-verifier'] },
  { ext: [], imports: ['@clickhouse/client', '@duckdb/node-api', '@duckdb/duckdb-wasm', 'read_parquet(', 'MergeTree', 'iceberg_scan('], skills: ['olap-columnar-analytics-expert', 'data-pipeline-etl-expert'] },
  { ext: [], imports: ['runs-on:', 'cosign ', 'attest-build-provenance', 'cyclonedx', 'openvex'], skills: ['sbom-supply-chain-security-expert', 'ci-cd-devops-architect'] },
  { ext: [], imports: ['apiVersion: apps/v1', 'gateway.networking.k8s.io', 'karpenter.sh', 'argoproj.io', 'cilium.io'], skills: ['kubernetes-gitops-platform-expert'] },
  { ext: [], imports: ['@electric-sql/client', '@electric-sql/pglite', '@rocicorp/zero', '@sqlite.org/sqlite-wasm'], skills: ['reactive-sync-engine-expert', 'pwa-offline-first-expert'] },
  { ext: [], imports: ["from 'yjs'", '@hocuspocus/server', '@hocuspocus/provider', 'loro-crdt', 'y-protocols'], skills: ['realtime-collaboration-expert'] },
  { ext: ['.fga'], imports: ['@openfga/sdk', 'OpenFgaClient'], skills: ['fga-rebac-authorization-expert'] },
  { ext: [], imports: ['@simplewebauthn/server', '@simplewebauthn/browser', 'navigator.credentials.'], skills: ['passkeys-webauthn-identity-expert', 'authentication-identity-expert'] },
  { ext: [], imports: ['ui://', '@modelcontextprotocol/ext-apps'], skills: ['mcp-apps-ui-expert', 'mcp-server-architect'] },
  { ext: [], imports: ['e2b', '@e2b/code-interpreter', '@daytonaio/sdk', 'Sandbox.create'], skills: ['ai-cloud-sandbox-expert'] },
  { ext: [], imports: ['promptfoo', 'deepeval', 'gradeTrajectory', 'expectedTools'], skills: ['agent-evals-benchmark-expert'] },
  { ext: [], imports: ['chrome-remote-interface', 'Emulation.setDeviceMetricsOverride', 'remote-debugging-address', '@playwright/mcp'], skills: ['cdp-browser-debugging-expert'] },
  { ext: [], imports: ['pdp_consent_ledger', 'pdp_breach_incidents', 'UU PDP', 'ap-southeast-3'], skills: ['sovereign-id-compliance-expert'] }
]);

/**
 * Matches relevant skills based on filePath, code content, and/or user prompt intent
 * @param {Object} context
 * @param {string} [context.filePath]
 * @param {string} [context.code]
 * @param {string} [context.prompt]
 * @returns {string[]}
 */
export function matchSkillsForTarget(context = {}) {
  const filePath = String(context.filePath || '').toLowerCase();
  const code = String(context.code || '');
  const prompt = String(context.prompt || '').toLowerCase();
  const matched = new Set();

  const ext = filePath ? (path.basename(filePath).startsWith('dockerfile') ? 'dockerfile' : path.extname(filePath)) : '';

  for (const trigger of CONTEXTUAL_SKILL_TRIGGERS) {
    const extHit = ext && trigger.ext.includes(ext);
    const importHit = trigger.imports.some((imp) => code.includes(imp) || prompt.includes(imp.toLowerCase()));
    if (extHit || importHit) {
      for (const s of trigger.skills) matched.add(s);
    }
  }

  // Additional code content heuristics
  if (/CREATE\s+TABLE|ALTER\s+TABLE|ROW\s+LEVEL\s+SECURITY/i.test(code)) {
    matched.add('database-orm-expert');
    matched.add('supabase-security-expert');
  }
  if (/\bunsafe\s*\{|\bfn\s+\w+.*->\s*Result</.test(code)) {
    matched.add('rust-programming-expert');
  }
  if (/\bfunc\s+\w+\(.*context\.Context/.test(code) || /\bpackage\s+main\b/.test(code)) {
    matched.add('go-programming-expert');
  }
  if (/\bdef\s+\w+.*BaseModel|\bfrom\s+pydantic\s+import/.test(code)) {
    matched.add('python-programming-expert');
  }
  if (/useEffect\s*\(|useActionState|useOptimistic/.test(code)) {
    matched.add('senior-frontend');
  }
  if (/@tailwind\s+|@theme\s*\{/.test(code)) {
    matched.add('tailwind-expert');
  }

  if (matched.size === 0) {
    matched.add('anti-slop');
    matched.add('scalability-clean-code');
  }

  return [...matched];
}

/**
 * Dynamically extracts structured rules, best practices, and NFR invariants from any SKILL.md
 * @param {string} skillName
 * @param {string} [rawContent]
 * @returns {Promise<Object>}
 */
export async function extractDeclarativeRulesFromSkill(skillName, rawContent = null) {
  const canonicalSkill = resolveSkillAlias(skillName).canonical;
  const content = rawContent || await fs.readFile(path.join(SKILLS_DIR, canonicalSkill, 'SKILL.md'), 'utf8');

  // Extract English section only to avoid bilingual duplication
  const enSection = extractLanguageSection(content, 'en');

  // Remove Orchestration & Integration blocks so cross-skill metadata links do not pollute domain mandates
  const enWithoutOrchestration = enSection.replace(
    /###?\s+Orchestration\s*&\s*Integration[\s\S]*?(?=\r?\n###?\s+(?!Orchestration)|$)/gi,
    ''
  );

  // Extract bullet points under Hard Guardrails / Best Practices / Technical Guidelines / Checklists
  const guidelineBullets = [];
  const seenTitles = new Set();
  const skipTitleRegex = /^(English|Bahasa Indonesia|Frontier Model|Availability Fallback|KV-Cache|SaaT CLI|NFR\s*&|Upstream Orchestrators|Downstream Cooperating|Cross-Domain Synergy|Formal Mathematical|MANDATORY)$/i;

  const pushMandate = (rawTitle, rawDetail) => {
    const title = rawTitle.replace(/^[`*\s]+|[`*\s:]+$/g, '').trim();
    const detail = rawDetail.replace(/^\s*[:—-]\s*/, '').trim();
    if (!title || !detail || detail.length < 8) return;
    if (skipTitleRegex.test(title) || seenTitles.has(title.toLowerCase())) return;
    if (guidelineBullets.length < 8) {
      seenTitles.add(title.toLowerCase());
      guidelineBullets.push({ rule: title, mandate: detail });
    }
  };

  // 1. Standard bold bullets & checkbox bullets: - **Rule**: detail or - [ ] **Rule**: detail
  const bulletRegex = /^\s*(?:[-*]|\d+\.)\s+(?:\[[ xX]\]\s+)?\*\*([^*]+)\*\*[:\s—-]*([^\r\n]+)/gm;
  let match;
  while ((match = bulletRegex.exec(enWithoutOrchestration)) !== null) {
    pushMandate(match[1], match[2]);
  }

  // 2. Fallback: Markdown table rows with bold first column (excluding Sovereign Execution Matrix headers)
  if (guidelineBullets.length < 5) {
    const tableRowRegex = /^\|\s*\*\*([^|*]+)\*\*\s*\|\s*([^|\r\n]+)\|/gm;
    while ((match = tableRowRegex.exec(enWithoutOrchestration)) !== null) {
      pushMandate(match[1], match[2]);
    }
  }

  // 3. Fallback: Numbered technical guideline headings (### 1. Title / #### 1. Title) followed by prose
  if (guidelineBullets.length < 5) {
    const headingRuleRegex = /^#{2,4}\s+(?:\d+\.\s+|Strategy\s+\d+:\s*)([^\r\n]+)\r?\n+([^\r\n#`|>-][^\r\n]{15,})/gm;
    while ((match = headingRuleRegex.exec(enWithoutOrchestration)) !== null) {
      pushMandate(match[1], match[2]);
    }
  }

  // Extract NFR row from Sovereign Execution Matrix if present
  const nfrMatch = content.match(/\*\*NFR & Anti-Slop Invariants\*\*\s*\|\s*([^|\r\n]+)/i);
  const nfrMandate = nfrMatch ? nfrMatch[1].trim() : '100% complete zero-placeholder implementation';

  const astRules = SKILL_GUARD_RULES[canonicalSkill] || [];

  return {
    skill: canonicalSkill,
    astGuardRulesCount: astRules.length,
    astGuardRules: astRules.map((r) => ({
      id: r.id,
      severity: r.severity,
      name: r.name,
      remediation: r.remediation
    })),
    declarativeMandatesCount: guidelineBullets.length,
    declarativeMandates: guidelineBullets,
    nfrContract: nfrMandate
  };
}

/**
 * Strips source comments while preserving string literals and newline offsets
 * so URLs inside strings (`https://...`) stay intact and commented-out code
 * does not trigger false-positive AST/regex guardrails.
 * @param {string} code
 * @param {string} [filePath='']
 * @returns {string}
 */
export function stripCodeComments(code = '', filePath = '') {
  const src = String(code || '');
  if (!src) return '';

  const lowerPath = String(filePath || '').toLowerCase();
  const baseName = path.basename(lowerPath);
  const ext = path.extname(lowerPath);
  const supportsHashComment =
    ['.py', '.yaml', '.yml', '.sh', '.bash', '.toml', '.rb'].includes(ext) ||
    baseName.startsWith('dockerfile') ||
    baseName === '.env';
  const supportsSqlDashComment = ext === '.sql';

  let out = '';
  let i = 0;
  const len = src.length;

  while (i < len) {
    const ch = src[i];
    const next = i + 1 < len ? src[i + 1] : '';

    // Preserve single/double/template string literals untouched
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < len) {
        const cur = src[i];
        out += cur;
        if (cur === '\\' && i + 1 < len) {
          out += src[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (cur === quote) break;
      }
      continue;
    }

    // C-style line comment: // ...
    if (ch === '/' && next === '/' && !supportsHashComment && !supportsSqlDashComment) {
      out += '  ';
      i += 2;
      while (i < len && src[i] !== '\n' && src[i] !== '\r') {
        out += ' ';
        i++;
      }
      continue;
    }

    // Block comment: /* ... */
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < len) {
        if (src[i] === '*' && i + 1 < len && src[i + 1] === '/') {
          out += '  ';
          i += 2;
          break;
        }
        out += src[i] === '\n' || src[i] === '\r' ? src[i] : ' ';
        i++;
      }
      continue;
    }

    // Hash line comment for Python/YAML/Dockerfile
    if (supportsHashComment && ch === '#') {
      out += ' ';
      i++;
      while (i < len && src[i] !== '\n' && src[i] !== '\r') {
        out += ' ';
        i++;
      }
      continue;
    }

    // SQL line comment: -- ...
    if (supportsSqlDashComment && ch === '-' && next === '-') {
      out += '  ';
      i += 2;
      while (i < len && src[i] !== '\n' && src[i] !== '\r') {
        out += ' ';
        i++;
      }
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

function ruleTargetsComments(rule) {
  if (rule.matchComments === true) return true;
  if (/TODO|FIXME|PLACEHOLDER|COMMENT|ALLOW_PUBLIC/i.test(rule.id || '')) return true;
  const src = rule.regex?.source || '';
  return src.includes('\\/\\/') || src.includes('<!-') || src.includes('--\\s*');
}

function extractBalancedBraceBlock(src, openBraceIdx) {
  let depth = 0;
  for (let i = openBraceIdx; i < src.length; i++) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      i++;
      while (i < src.length) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === q) break;
        i++;
      }
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return src.slice(openBraceIdx, i + 1);
    }
  }
  return '';
}

function splitSqlStatements(sql) {
  const stmts = [];
  let cur = '';
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'" || ch === '"') {
      const q = ch;
      cur += ch;
      i++;
      while (i < sql.length) {
        cur += sql[i];
        if (sql[i] === q) {
          if (sql[i + 1] === q) { cur += sql[i + 1]; i += 2; continue; }
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '$' && /^\$[a-zA-Z0-9_]*\$/.test(sql.slice(i))) {
      const tagMatch = sql.slice(i).match(/^\$[a-zA-Z0-9_]*\$/);
      const tag = tagMatch[0];
      const endIdx = sql.indexOf(tag, i + tag.length);
      if (endIdx !== -1) {
        cur += sql.slice(i, endIdx + tag.length);
        i = endIdx + tag.length - 1;
        continue;
      }
    }
    if (ch === ';') {
      if (cur.trim()) stmts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) stmts.push(cur.trim());
  return stmts;
}

function getLineNumberFromIndex(src, index) {
  if (!src || index <= 0) return 1;
  let line = 1;
  const limit = Math.min(index, src.length);
  for (let i = 0; i < limit; i++) {
    if (src.charCodeAt(i) === 10) line++;
  }
  return line;
}

function normalizeSqlTableName(rawName = '') {
  const cleaned = String(rawName || '').replace(/["`]/g, '').trim().toLowerCase();
  const parts = cleaned.split('.');
  return parts.length > 1 ? parts[parts.length - 1] : cleaned;
}

function stripNestedFunctionBlocks(block) {
  const fnHeaderRegex = /(?:function\s*\w*\s*\([^)]*\)|(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z_$][\w$]*)\s*=>)\s*\{/g;
  let out = '';
  let cursor = 0;
  let m;
  while ((m = fnHeaderRegex.exec(block)) !== null) {
    if (m.index < cursor) continue;
    const openIdx = block.indexOf('{', m.index + m[0].length - 1);
    const nestedBody = extractBalancedBraceBlock(block, openIdx);
    if (!nestedBody) continue;
    out += block.slice(cursor, openIdx);
    out += '{ }';
    cursor = openIdx + nestedBody.length;
    fnHeaderRegex.lastIndex = cursor;
  }
  out += block.slice(cursor);
  return out;
}

/**
 * Performs structural brace-balanced & SQL-statement AST analysis to catch multi-table RLS gaps
 * and async handlers missing await without naive regex cross-statement bleed.
 */
export function analyzeCodeAstStructure(sanitizedCode, filePath = '', cwd = '') {
  const src = String(sanitizedCode || '');
  const ext = path.extname(String(filePath || '')).toLowerCase();
  const findings = [];
  let sqlTablesChecked = 0;
  let tsFunctionsChecked = 0;

  if (ext === '.sql' || /\bCREATE\s+TABLE\b/i.test(src)) {
    const stmts = splitSqlStatements(src);
    const createdTables = [];
    const rlsEnabledTables = new Set();
    let searchPos = 0;
    for (const stmt of stmts) {
      const stmtIdx = src.indexOf(stmt, searchPos);
      const stmtLine = stmtIdx >= 0 ? getLineNumberFromIndex(src, stmtIdx) : 1;
      if (stmtIdx >= 0) searchPos = stmtIdx + stmt.length;

      const createMatch = stmt.match(/\bCREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+([\w."`]+)/i);
      if (createMatch) {
        const displayName = createMatch[1].replace(/["`]/g, '').toLowerCase();
        createdTables.push({
          displayName,
          canonicalName: normalizeSqlTableName(displayName),
          line: stmtLine
        });
      }
      const rlsMatch = stmt.match(/\bALTER\s+TABLE\s+(?:ONLY\s+)?([\w."`]+)\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY\b/i);
      if (rlsMatch) {
        const rawTarget = rlsMatch[1].replace(/["`]/g, '').toLowerCase();
        rlsEnabledTables.add(rawTarget);
        rlsEnabledTables.add(normalizeSqlTableName(rawTarget));
      }
    }
    sqlTablesChecked = createdTables.length;
    if (createdTables.length > 1) {
      for (const tbl of createdTables) {
        if (!rlsEnabledTables.has(tbl.displayName) && !rlsEnabledTables.has(tbl.canonicalName)) {
          findings.push({
            skill: 'supabase-security-expert',
            ruleId: 'AST_SQL_TABLE_WITHOUT_RLS',
            severity: 'WARN',
            name: `SQL Table '${tbl.displayName}' Lacks Per-Table ENABLE ROW LEVEL SECURITY`,
            remediation: `Add \`ALTER TABLE ${tbl.displayName} ENABLE ROW LEVEL SECURITY;\` and tenant policies.`,
            filePath: filePath || undefined,
            line: tbl.line,
            source: 'structural-ast'
          });
        }
      }
    }
  }

  if (['.ts', '.tsx', '.js', '.jsx', '.mjs'].includes(ext)) {
    const tsAstResult = analyzeWithTypeScriptAst(src, filePath, cwd);
    if (tsAstResult) {
      tsFunctionsChecked = tsAstResult.tsFunctionsChecked;
      findings.push(...tsAstResult.findings);
      return {
        engine: tsAstResult.engine,
        sqlTablesChecked,
        tsFunctionsChecked,
        findings
      };
    }

    // 1. Async Route/Action handlers missing await
    if (/\basync\s+function\b/.test(src)) {
      const fnRegex = /\bexport\s+async\s+function\s+(GET|POST|PUT|PATCH|DELETE|\w*Action)\s*\([^)]*\)(?:\s*:\s*[^\{]+)?\s*\{/g;
      let m;
      while ((m = fnRegex.exec(src)) !== null) {
        tsFunctionsChecked++;
        const braceIdx = src.indexOf('{', m.index + m[0].length - 1);
        const body = extractBalancedBraceBlock(src, braceIdx);
        if (body && body.length > 12 && !/\bawait\b/.test(body) && !/\breturn\s+new\s+Promise\b/.test(body)) {
          findings.push({
            skill: 'nextjs-app-router-expert',
            ruleId: 'AST_ASYNC_HANDLER_WITHOUT_AWAIT',
            severity: 'WARN',
            name: `Async Export '${m[1]}' Contains No 'await' Expression`,
            remediation: 'Verify whether async params, request payload parsing, or DB operations need `await`, or remove `async`.',
            filePath: filePath || undefined,
            line: getLineNumberFromIndex(src, m.index),
            source: 'structural-ast'
          });
        }
      }
    }

    // 2. Next.js 16+ synchronous params/searchParams access without await or React.use()
    const nextFnRegex = /\bexport\s+(?:default\s+)?(?:async\s+)?function\s+(Page|Layout|GET|POST|PUT|PATCH|DELETE|generateMetadata)\s*\(([^)]*)\)(?:\s*:\s*[^\{]+)?\s*\{/g;
    let nm;
    while ((nm = nextFnRegex.exec(src)) !== null) {
      const paramList = nm[2] || '';
      const hasParamsDestructure = /\b(params|searchParams)\b/.test(paramList);
      if (!hasParamsDestructure) continue;
      tsFunctionsChecked++;
      const braceIdx = src.indexOf('{', nm.index + nm[0].length - 1);
      const body = extractBalancedBraceBlock(src, braceIdx);
      if (!body) continue;
      for (const propName of ['params', 'searchParams']) {
        if (!new RegExp(`\\b${propName}\\b`).test(paramList)) continue;
        const syncAccess = new RegExp(`\\b${propName}\\.[a-zA-Z_$][\\w$]*`).exec(body);
        const awaitedOrUsed = new RegExp(`(?:\\bawait\\s+${propName}\\b|\\buse\\(\\s*${propName}\\s*\\))`).test(body);
        if (syncAccess && !awaitedOrUsed) {
          findings.push({
            skill: 'nextjs-app-router-expert',
            ruleId: 'AST_NEXTJS_SYNC_PARAMS_ACCESS',
            severity: 'ERROR',
            name: `Synchronous '${propName}' Access in Next.js Export '${nm[1]}'`,
            remediation: `Next.js 16+ makes \`${propName}\` a Promise. Use \`const resolved = await ${propName};\` (or \`React.use(${propName})\` in Client Components) before reading properties.`,
            filePath: filePath || undefined,
            line: getLineNumberFromIndex(src, braceIdx + syncAccess.index),
            source: 'structural-ast'
          });
        }
      }
    }

    // 3. React Rules of Hooks: hooks called inside conditional or loop blocks
    const reactHookRegex = /\b(useState|useEffect|useMemo|useCallback|useRef|useContext|useReducer|useActionState|useOptimistic|useTransition)\s*\(/;
    if (reactHookRegex.test(src)) {
      const ctrlRegex = /\b(if|for|while)\s*\([^)]*\)\s*\{/g;
      let cm;
      while ((cm = ctrlRegex.exec(src)) !== null) {
        const braceIdx = src.indexOf('{', cm.index + cm[0].length - 1);
        const block = extractBalancedBraceBlock(src, braceIdx);
        if (!block) continue;
        const blockWithoutNestedFns = stripNestedFunctionBlocks(block);
        const hookMatch = blockWithoutNestedFns.match(reactHookRegex);
        if (hookMatch) {
          findings.push({
            skill: 'senior-frontend',
            ruleId: 'AST_REACT_HOOK_IN_CONDITIONAL',
            severity: 'ERROR',
            name: `React Hook '${hookMatch[1]}()' Called Inside '${cm[1]}' Block`,
            remediation: `Move \`${hookMatch[1]}()\` to the top level of your React component or custom hook so hook call order remains deterministic across renders.`,
            filePath: filePath || undefined,
            line: getLineNumberFromIndex(src, cm.index),
            source: 'structural-ast'
          });
        }
      }
    }

    // 4. Raw SQL template-literal interpolation passed to .query()/.execute()/.$queryRawUnsafe()
    const rawSqlCallRegex = /\.(?:query|execute|\$queryRawUnsafe|\$executeRawUnsafe)\s*\(\s*`([^`]*\$\{[^}]+\}[^`]*)`/gi;
    let sm;
    while ((sm = rawSqlCallRegex.exec(src)) !== null) {
      if (/\b(?:SELECT|INSERT|UPDATE|DELETE|DROP|ALTER)\b/i.test(sm[1])) {
        findings.push({
          skill: 'database-orm-expert',
          ruleId: 'AST_RAW_SQL_INTERPOLATION',
          severity: 'ERROR',
          name: 'Unparameterized SQL Template Interpolation in Database Query Call',
          remediation: 'Use parameterized placeholders (`$1`, `?`) or tagged template literals (`sql\\`...\\`` / Prisma `$queryRaw`) instead of interpolating `${...}` into `.query()` / `.execute()`.',
          filePath: filePath || undefined,
          line: getLineNumberFromIndex(src, sm.index),
          source: 'structural-ast'
        });
      }
    }
  }

  return {
    engine: 'structural-ast',
    sqlTablesChecked,
    tsFunctionsChecked,
    findings
  };
}

/**
 * Evaluates code against specific skill guardrails (or auto-matched contextual skills)
 * and project-local declarative rules in `.vibes/local-rules.json`.
 * @param {Object} params
 * @param {string} [params.skill]
 * @param {string} [params.code]
 * @param {string} [params.filePath]
 * @param {string} [params.prompt]
 * @param {boolean} [params.stripComments=true]
 * @param {string} [params.cwd]
 * @returns {Promise<Object>}
 */
export async function evaluateContextualSkillGuards(params = {}) {
  const code = String(params.code || '');
  const useCommentStripping = params.stripComments !== false;
  const sanitizedCode = useCommentStripping ? stripCodeComments(code, params.filePath) : code;
  const cwd = params.cwd || process.cwd();

  const resolvedSkill = params.skill ? resolveSkillAlias(params.skill).canonical : null;
  const targetSkills = resolvedSkill
    ? [resolvedSkill, ...matchSkillsForTarget(params).filter((s) => s !== resolvedSkill)]
    : matchSkillsForTarget(params);

  const findings = [];
  const checkedRuleIds = new Set();

  for (const skillName of targetSkills) {
    const rules = SKILL_GUARD_RULES[skillName] || [];
    for (const rule of rules) {
      if (checkedRuleIds.has(rule.id)) continue;
      checkedRuleIds.add(rule.id);
      const hay = ruleTargetsComments(rule) ? code : sanitizedCode;
      if (hay && rule.regex) {
        rule.regex.lastIndex = 0;
        const match = rule.regex.exec(hay);
        if (match) {
          findings.push({
            skill: skillName,
            ruleId: rule.id,
            severity: rule.severity,
            name: rule.name,
            remediation: rule.remediation,
            filePath: params.filePath || undefined,
            line: getLineNumberFromIndex(hay, match.index),
            source: 'built-in-guard'
          });
        }
      }
    }
  }

  const astAnalysis = analyzeCodeAstStructure(sanitizedCode, params.filePath || '', params.cwd || '');
  for (const astFinding of astAnalysis.findings) {
    findings.push(astFinding);
  }

  const localRules = await loadLocalGuardRules(cwd);
  const localEval = evaluateLocalGuardRules({
    code: sanitizedCode,
    filePath: params.filePath || '',
    cwd,
    rules: localRules
  });
  for (const localFinding of localEval.findings) {
    findings.push(localFinding);
  }

  const errorCount = findings.filter((f) => f.severity === 'ERROR').length;
  const warnCount = findings.filter((f) => f.severity === 'WARN').length;

  return {
    matchedSkills: targetSkills,
    rulesEvaluated: checkedRuleIds.size + localEval.rulesEvaluated,
    localRulesEvaluated: localEval.rulesEvaluated,
    commentStrippingActive: useCommentStripping,
    astAnalysis: {
      engine: astAnalysis.engine,
      sqlTablesChecked: astAnalysis.sqlTablesChecked,
      tsFunctionsChecked: astAnalysis.tsFunctionsChecked
    },
    passed: errorCount === 0,
    errorCount,
    warnCount,
    findingsCount: findings.length,
    findings
  };
}

/**
 * Segments a SKILL.md document by language ('en' | 'id' | 'full') to save ~45-50% context tokens
 * @param {string} content
 * @param {'en'|'id'|'full'} [lang='full']
 * @param {{ stripBoilerplate?: boolean }} [options]
 * @returns {string}
 */
export function extractLanguageSection(content, lang = 'full', options = {}) {
  const normalizedLang = String(lang || 'full').toLowerCase().trim();
  if (normalizedLang === 'full' || normalizedLang === 'all') {
    return content;
  }

  const fmMatch = content.match(/^---\r?\n[\s\S]*?\r?\n---/);
  const frontmatter = fmMatch ? `${fmMatch[0]}\n\n` : '';
  const titleMatch = content.match(/^#\s+[^\r\n]+/m);
  const titleHeader = titleMatch ? `${titleMatch[0]}\n\n` : '';

  const idSplitRegex = /<a\s+name=["']bahasa-indonesia["']\s*><\/a>|##\s+(?:Bahasa Indonesia|🇮🇩\s*Bahasa Indonesia)/i;
  const enSplitRegex = /<a\s+name=["']english["']\s*><\/a>|##\s+(?:English|🇬🇧\s*English)/i;

  let body = content;
  const idMatch = idSplitRegex.exec(content);
  const enMatch = enSplitRegex.exec(content);

  if (normalizedLang === 'en' || normalizedLang === 'english') {
    if (enMatch && idMatch && idMatch.index > enMatch.index) {
      body = content.slice(enMatch.index, idMatch.index).trim();
    } else if (idMatch) {
      body = content.slice(fmMatch ? fmMatch[0].length : 0, idMatch.index).trim();
    }
  } else if (normalizedLang === 'id' || normalizedLang === 'id-id' || normalizedLang === 'indonesia') {
    if (idMatch) {
      body = content.slice(idMatch.index).trim();
    }
  }

  if (options.stripBoilerplate) {
    body = body
      .replace(/###\s+(?:Sovereign Execution, Token Efficiency & Invariants|Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian)[\s\S]*?(?=\r?\n(?:---|##\s|<a\s)|$)/gi, '')
      .trim();
  }

  return `${frontmatter}${titleHeader}${body}\n`;
}

/**
 * Extracts a meaningful, AST-signature-aware snippet from a code block instead of naive 14-line slicing
 * @param {string} rawCode
 * @param {number} [maxLines=18]
 * @returns {string}
 */
export function extractSmartCodeSnippet(rawCode, maxLines = 18) {
  const lines = String(rawCode || '').trim().split(/\r?\n/);
  if (lines.length <= maxLines) {
    return lines.join('\n');
  }

  // Locate first high-signal declaration line (export, function, class, interface, CREATE TABLE, pub fn, def, etc.)
  const sigIndex = lines.findIndex((line) =>
    /^(?:export\s+|async\s+function|function\s+|class\s+|interface\s+|type\s+|const\s+\w+\s*=|CREATE\s+TABLE|ALTER\s+TABLE|pub\s+(?:async\s+)?fn|func\s+|def\s+|@theme|<script\s+setup)/i.test(line.trim())
  );

  if (sigIndex > 2 && sigIndex < lines.length - 4) {
    const leadingImports = lines.slice(0, Math.min(2, sigIndex));
    const coreBody = lines.slice(sigIndex, sigIndex + (maxLines - leadingImports.length));
    return [...leadingImports, ...coreBody].join('\n');
  }

  return lines.slice(0, maxLines).join('\n');
}

