#!/usr/bin/env node
/**
 * scripts/lib/local-guardrails.mjs
 * Project-Local Guardrails & Episodic Learning Store
 *
 * Manages declarative regex guardrails in `.vibes/local-rules.json` (zero eval/JS execution)
 * and optionally promotes recurring bug fixes into `.agents/memory/episodic_graph.json`.
 */

import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { recordDecision } from '../memory-daemon.mjs';

export const LOCAL_RULES_REL_PATH = path.join('.vibes', 'local-rules.json');
const VALID_SEVERITIES = new Set(['ERROR', 'WARN', 'INFO']);

function normalizeId(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned) return '';
  return cleaned.startsWith('LOCAL_') ? cleaned : `LOCAL_${cleaned}`;
}

function normalizeExtensions(extensions) {
  if (!extensions) return [];
  const rawList = Array.isArray(extensions) ? extensions : String(extensions).split(',');
  return rawList
    .map((ext) => String(ext || '').trim().toLowerCase())
    .filter(Boolean)
    .map((ext) => (ext.startsWith('.') ? ext : `.${ext}`));
}

/**
 * Validates and normalizes a declarative local guardrail rule input.
 * Compiles the RegExp safely to reject malformed patterns without any code execution.
 */
export function validateLocalRuleInput(ruleInput = {}) {
  if (!ruleInput || typeof ruleInput !== 'object') {
    throw new Error('Local guardrail rule must be a JSON object.');
  }

  const id = normalizeId(ruleInput.id);
  const name = String(ruleInput.name || '').trim();
  const pattern = String(ruleInput.pattern || '');
  const flags = String(ruleInput.flags || '').replace(/[^gimsuvy]/g, '');
  const severityRaw = String(ruleInput.severity || 'ERROR').trim().toUpperCase();
  const severity = VALID_SEVERITIES.has(severityRaw) ? severityRaw : 'ERROR';
  const remediation = String(ruleInput.remediation || 'Follow project-local guardrail invariant.').trim();
  const extensions = normalizeExtensions(ruleInput.extensions);
  const skill = String(ruleInput.skill || 'local-project').trim() || 'local-project';

  if (!id) {
    throw new Error("Local guardrail rule requires a non-empty 'id'.");
  }
  if (!name) {
    throw new Error("Local guardrail rule requires a non-empty 'name'.");
  }
  if (!pattern) {
    throw new Error("Local guardrail rule requires a non-empty 'pattern'.");
  }

  // Validate regex syntax deterministically
  let compiled;
  try {
    compiled = new RegExp(pattern, flags);
  } catch (err) {
    throw new Error(`Invalid regular expression pattern for rule '${id}': ${err.message}`);
  }

  return {
    id,
    name,
    pattern,
    flags,
    severity,
    remediation,
    extensions,
    skill,
    createdAt: ruleInput.createdAt || new Date().toISOString(),
    regex: compiled
  };
}

function serializeRule(rule) {
  return {
    id: rule.id,
    name: rule.name,
    pattern: rule.pattern,
    flags: rule.flags,
    severity: rule.severity,
    remediation: rule.remediation,
    extensions: rule.extensions,
    skill: rule.skill,
    createdAt: rule.createdAt
  };
}

function compileStoredRules(parsed) {
  const entries = Array.isArray(parsed?.rules) ? parsed.rules : (Array.isArray(parsed) ? parsed : []);
  const compiledRules = [];
  for (const rawRule of entries) {
    try {
      compiledRules.push(validateLocalRuleInput(rawRule));
    } catch (err) {
      void err;
    }
  }
  return compiledRules;
}

/**
 * Loads compiled local guardrail rules asynchronously from `.vibes/local-rules.json`.
 */
export async function loadLocalGuardRules(cwd = process.cwd()) {
  const filePath = path.resolve(cwd, LOCAL_RULES_REL_PATH);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return compileStoredRules(JSON.parse(raw));
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err instanceof SyntaxError)) {
      return [];
    }
    throw err;
  }
}

/**
 * Loads compiled local guardrail rules synchronously for fast lifecycle hooks.
 */
export function loadLocalGuardRulesSync(cwd = process.cwd()) {
  const filePath = path.resolve(cwd, LOCAL_RULES_REL_PATH);
  try {
    if (!fsSync.existsSync(filePath)) return [];
    const raw = fsSync.readFileSync(filePath, 'utf8');
    return compileStoredRules(JSON.parse(raw));
  } catch (err) {
    void err;
    return [];
  }
}

function matchesRuleExtension(rule, filePath) {
  if (!rule.extensions || rule.extensions.length === 0) return true;
  if (!filePath) return true;
  const ext = path.extname(String(filePath)).toLowerCase();
  if (!ext) return true;
  return rule.extensions.includes(ext);
}

/**
 * Evaluates source code against loaded or stored project-local guardrail rules.
 */
export function evaluateLocalGuardRules({ code = '', filePath = '', cwd = process.cwd(), rules = null } = {}) {
  const sourceCode = String(code || '');
  if (!sourceCode) return { rulesEvaluated: 0, findings: [] };

  const activeRules = Array.isArray(rules) ? rules : loadLocalGuardRulesSync(cwd);
  const findings = [];
  let rulesEvaluated = 0;

  for (const rule of activeRules) {
    if (!matchesRuleExtension(rule, filePath)) continue;
    rulesEvaluated++;
    const regex = rule.regex instanceof RegExp ? rule.regex : new RegExp(rule.pattern, rule.flags || '');
    regex.lastIndex = 0;
    if (regex.test(sourceCode)) {
      findings.push({
        skill: rule.skill || 'local-project',
        ruleId: rule.id,
        severity: rule.severity,
        name: rule.name,
        remediation: rule.remediation,
        source: 'local-rule'
      });
    }
  }

  return { rulesEvaluated, findings };
}

async function writeRulesAtomic(filePath, rules) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const payload = {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    rules: rules.map(serializeRule)
  };
  const tmpPath = `${filePath}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  await fs.rename(tmpPath, filePath);
}

/**
 * Validates and persists a promoted local guardrail rule, and records an episodic memory invariant.
 */
export async function promoteLocalGuardRule(ruleInput, cwd = process.cwd(), options = {}) {
  const validated = validateLocalRuleInput(ruleInput);
  const existing = await loadLocalGuardRules(cwd);
  const withoutDuplicate = existing.filter((r) => r.id !== validated.id);
  const nextRules = [...withoutDuplicate, validated];

  const rulesFile = path.resolve(cwd, LOCAL_RULES_REL_PATH);
  await writeRulesAtomic(rulesFile, nextRules);

  let memoryEntry = null;
  if (options.recordMemory !== false) {
    memoryEntry = await recordDecision(
      `Local Guardrail [${validated.id}]: ${validated.name} -> ${validated.remediation}`,
      {
        category: 'Guardrail',
        skills: [validated.skill],
        rationale: validated.remediation
      },
      cwd
    );
  }

  return {
    success: true,
    rule: serializeRule(validated),
    rulesFile,
    totalLocalRules: nextRules.length,
    memoryRecorded: Boolean(memoryEntry),
    memoryId: memoryEntry?.id || null
  };
}

/**
 * Removes a local guardrail rule by ID (with or without `LOCAL_` prefix).
 */
export async function removeLocalGuardRule(ruleId, cwd = process.cwd()) {
  const targetNormalized = normalizeId(ruleId);
  const rawUpper = String(ruleId || '').trim().toUpperCase();
  const existing = await loadLocalGuardRules(cwd);
  const remaining = existing.filter((r) => r.id !== targetNormalized && r.id !== rawUpper);

  if (remaining.length === existing.length) {
    return { success: false, removed: false, id: targetNormalized || rawUpper, totalLocalRules: existing.length };
  }

  const rulesFile = path.resolve(cwd, LOCAL_RULES_REL_PATH);
  await writeRulesAtomic(rulesFile, remaining);
  return {
    success: true,
    removed: true,
    id: targetNormalized,
    totalLocalRules: remaining.length
  };
}

/**
 * Lists all declarative local guardrail rules in `.vibes/local-rules.json`.
 */
export async function listLocalGuardRules(cwd = process.cwd()) {
  const rules = await loadLocalGuardRules(cwd);
  return rules.map(serializeRule);
}

/**
 * Team-ready declarative guardrail presets intended to be committed to Git
 * in `.vibes/local-rules.json` so all developers and AI agents enforce identical invariants.
 */
export const TEAM_GUARDRAIL_PRESETS = {
  fintech: [
    {
      id: 'LOCAL_NO_FLOAT_MONEY',
      name: 'Ban Float/Double Types for Monetary Amounts',
      pattern: '\\b(amount|price|balance|fee|total)[a-zA-Z0-9_]*\\s*:\\s*(?:FLOAT|DOUBLE|REAL)\\b',
      flags: 'i',
      severity: 'ERROR',
      remediation: 'Store monetary values in integer minor units (BIGINT) or fixed DECIMAL(19,4) — never floating point.',
      extensions: ['.sql', '.prisma', '.ts'],
      skill: 'double-entry-ledger-fintech-expert'
    },
    {
      id: 'LOCAL_NO_NAIVE_HMAC_COMPARE',
      name: 'Ban Non-Constant-Time Signature Comparison',
      pattern: '\\b(?:signature|hmac|digest)[a-zA-Z0-9_]*\\s*===\\s*[a-zA-Z0-9_$.]+',
      flags: 'i',
      severity: 'ERROR',
      remediation: 'Use crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b)) for webhook and SNAP BI HMAC verification.',
      extensions: ['.ts', '.js', '.mjs'],
      skill: 'doku-payment-gateway'
    },
    {
      id: 'LOCAL_NO_PII_CONSOLE_LOG',
      name: 'Ban Logging Sensitive Identity/Payment Fields',
      pattern: 'console\\.(?:log|info|debug)\\s*\\([^)]*\\b(?:nik|ktp|npwp|cardNumber|cvv|pin|password|secretKey)\\b',
      flags: 'i',
      severity: 'ERROR',
      remediation: 'Redact PII and payment credentials before structured logging (UU PDP No. 27/2022).',
      extensions: ['.ts', '.tsx', '.js', '.mjs'],
      skill: 'sovereign-id-compliance-expert'
    }
  ],
  saas: [
    {
      id: 'LOCAL_NO_UNSCOPED_DELETE',
      name: 'Ban Unscoped DELETE FROM Without WHERE Clause',
      pattern: '\\bDELETE\\s+FROM\\s+[\\w."`]+\\s*;',
      flags: 'i',
      severity: 'ERROR',
      remediation: 'Always scope DELETE statements with tenant_id / record ID WHERE clauses.',
      extensions: ['.sql', '.ts', '.js'],
      skill: 'saas-multi-tenant'
    },
    {
      id: 'LOCAL_NO_DANGEROUS_INNER_HTML',
      name: 'Ban Unsanitized dangerouslySetInnerHTML',
      pattern: 'dangerouslySetInnerHTML\\s*=\\s*\\{\\{\\s*__html\\s*:',
      flags: '',
      severity: 'WARN',
      remediation: 'Sanitize HTML via DOMPurify or render safe React JSX components instead.',
      extensions: ['.tsx', '.jsx'],
      skill: 'senior-frontend'
    },
    {
      id: 'LOCAL_NO_SELECT_STAR_PROD',
      name: 'Discourage SELECT * in Application Queries',
      pattern: '["\'`]\\s*SELECT\\s+\\*\\s+FROM\\b',
      flags: 'i',
      severity: 'WARN',
      remediation: 'Explicitly list required columns to prevent leaking sensitive fields and breaking schema evolution.',
      extensions: ['.ts', '.js', '.mjs'],
      skill: 'database-orm-expert'
    }
  ],
  ai: [
    {
      id: 'LOCAL_NO_MCP_STDOUT_LOG',
      name: 'Ban console.log on MCP Stdio Transport',
      pattern: '\\bconsole\\.log\\s*\\(',
      flags: '',
      severity: 'ERROR',
      remediation: 'MCP stdio servers MUST write diagnostics to console.error() / stderr so JSON-RPC stdout framing is never corrupted.',
      extensions: ['.ts', '.js', '.mjs'],
      skill: 'mcp-server-architect'
    },
    {
      id: 'LOCAL_NO_RAW_USER_SYSTEM_PROMPT',
      name: 'Flag Direct User Input Interpolation Inside System Prompts',
      pattern: 'role\\s*:\\s*[\'"]system[\'"][\\s\\S]{0,120}\\$\\{\\s*(?:req\\.|user|input|query|body)',
      flags: 'i',
      severity: 'ERROR',
      remediation: 'Keep system prompts static and pass untrusted user input only in user-role messages with XML/JSON delimiters.',
      extensions: ['.ts', '.js', '.mjs'],
      skill: 'prompt-injection-firewall'
    }
  ]
};

/**
 * Bootstraps `.vibes/local-rules.json` with a curated team guardrail preset
 * (merging idempotently with any existing local rules).
 */
export async function initTeamGuardrails(presetName = 'saas', cwd = process.cwd()) {
  const key = String(presetName || 'saas').trim().toLowerCase();
  const presetRules = TEAM_GUARDRAIL_PRESETS[key];
  if (!presetRules) {
    throw new Error(`Unknown team guardrail preset '${presetName}'. Available presets: ${Object.keys(TEAM_GUARDRAIL_PRESETS).join(', ')}`);
  }

  const existing = await loadLocalGuardRules(cwd);
  const byId = new Map(existing.map((r) => [r.id, r]));
  let added = 0;

  for (const rawRule of presetRules) {
    const validated = validateLocalRuleInput(rawRule);
    if (!byId.has(validated.id)) added++;
    byId.set(validated.id, validated);
  }

  const merged = Array.from(byId.values());
  const rulesFile = path.resolve(cwd, LOCAL_RULES_REL_PATH);
  await writeRulesAtomic(rulesFile, merged);

  return {
    success: true,
    preset: key,
    added,
    totalLocalRules: merged.length,
    rulesFile,
    availablePresets: Object.keys(TEAM_GUARDRAIL_PRESETS)
  };
}
