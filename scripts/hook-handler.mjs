#!/usr/bin/env node

/**
 * Vibes-Plug Active Lifecycle Hook Handler
 * Integrates with Antigravity 2.0 / Claude Code / Cursor lifecycle hooks:
 * - session-start: activates swarm blackboard & reports dynamic ecosystem metadata
 * - prompt-submit (UserPromptSubmit): fast (<25ms) intent-to-skill micro-slice routing
 * - post-tool-use (PostToolUse): fast (<50ms) deterministic Anti-Slop & security guardrail on edited files
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ECOSYSTEM_META } from './lib/metadata.mjs';
import { loadLocalGuardRulesSync, evaluateLocalGuardRules } from './lib/local-guardrails.mjs';
import { loadWorkspaceProfileSync } from './lib/workspace-profile.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

const action = process.argv[2] || 'session-start';

const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'into', 'this', 'that', 'your', 'any', 'all', 'use', 'using',
  'dan', 'yang', 'untuk', 'dari', 'dengan', 'pada', 'atau', 'ini', 'itu', 'ke', 'di', 'expert', 'pro'
]);

let cachedCatalogIndex = null;

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Resolves a writable runtime memory directory scoped to the active workspace rather than PLUGIN_ROOT.
 * Falls back to a deterministic per-workspace temp directory when the workspace is read-only.
 */
export function resolveRuntimeMemoryDir(cwd = process.cwd()) {
  if (process.env.VIBES_MEMORY_DIR) {
    const customDir = path.resolve(process.env.VIBES_MEMORY_DIR);
    ensureDir(customDir);
    return customDir;
  }

  const resolvedCwd = path.resolve(cwd || process.cwd());
  const workspaceMemDir = path.join(resolvedCwd, '.agents', 'memory');
  try {
    ensureDir(workspaceMemDir);
    fs.accessSync(workspaceMemDir, fs.constants.W_OK);
    return workspaceMemDir;
  } catch (err) {
    process.stderr.write(`[Vibes-Plug] Workspace memory fallback (${err.code || err.message})\n`);
    const workspaceHash = crypto.createHash('sha256').update(resolvedCwd).digest('hex').slice(0, 12);
    const fallbackDir = path.join(os.tmpdir(), 'vibes-plug-memory', workspaceHash);
    ensureDir(fallbackDir);
    return fallbackDir;
  }
}

export function writeJsonAtomicSync(filePath, payload) {
  const dir = path.dirname(filePath);
  ensureDir(dir);
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      fs.unlinkSync(tmpPath);
    }
    throw err;
  }
}

async function readStdin() {
  if (process.stdin.isTTY) {
    return {};
  }
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        resolve({});
      }
    });
    setTimeout(() => resolve({}), 200);
  });
}

const FAST_INTENT_RULES = [
  { pattern: /\b(doku|snap\s*bi|qris|virtual\s*account|payment|checkout|stripe|midtrans)\b/i, skills: ['doku-payment-gateway', 'saas-billing'] },
  { pattern: /\b(rls|row\s*level\s*security|supabase|postgres|migration|drizzle|prisma)\b/i, skills: ['database-orm-expert', 'supabase-security-expert'] },
  { pattern: /\b(uu\s*pdp|komdigi|pse|privacy|hapus\s*data|data\s*deletion)\b/i, skills: ['sovereign-id-compliance-expert', 'compliance-gdpr-privacy-expert'] },
  { pattern: /\b(mcp|model\s*context\s*protocol|a2a|subagent|swarm)\b/i, skills: ['mcp-server-architect', 'multi-agent-orchestration'] },
  { pattern: /\b(next\.?js|react\s*19|tailwind|shadcn|frontend|component|ui\/ux)\b/i, skills: ['senior-frontend', 'tailwind-expert', 'anti-slop'] },
  { pattern: /\b(docker|kubernetes|k8s|argocd|ci\/cd|github\s*actions|sbom)\b/i, skills: ['kubernetes-gitops-platform-expert', 'docker-container-expert'] },
  { pattern: /\b(ghidra|reverse\s*engineer|decompile|binary|firmware|elf|apk)\b/i, skills: ['reverse-engineer-anything', 'formal-spec-z3-verifier'] },
  { pattern: /\b(playwright|e2e|vitest|tdd|fuzz|red\s*team|security\s*audit)\b/i, skills: ['e2e-testing-expert', 'autonomous-tdd-debugger'] }
];

function tokenizeText(text = '') {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && !STOP_WORDS.has(tok));
}

/**
 * Builds and caches an in-memory inverted index over all skills in CATALOG.json
 * for fast (<15ms) prompt-to-skill matching across the full skill registry.
 */
export function buildSkillCatalogIndex(forceRefresh = false) {
  if (cachedCatalogIndex && !forceRefresh) return cachedCatalogIndex;

  const index = new Map();
  const addWeight = (token, skillName, weight) => {
    let postings = index.get(token);
    if (!postings) {
      postings = new Map();
      index.set(token, postings);
    }
    postings.set(skillName, (postings.get(skillName) || 0) + weight);
  };

  try {
    const catalogPath = path.join(PLUGIN_ROOT, 'CATALOG.json');
    const catalogRaw = fs.readFileSync(catalogPath, 'utf8');
    const parsed = JSON.parse(catalogRaw);
    const skills = Array.isArray(parsed) ? parsed : (parsed.skills || []);

    for (const entry of skills) {
      const skillName = String(entry.name || '').trim();
      if (!skillName) continue;

      const slugTokens = skillName.toLowerCase().split('-').filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
      for (const tok of slugTokens) {
        addWeight(tok, skillName, 4);
      }

      const baseSlug = skillName.replace(/-(expert|architect|pro)$/i, '');
      addWeight(baseSlug, skillName, 6);

      const descTokens = new Set(tokenizeText(entry.description || ''));
      for (const tok of descTokens) {
        addWeight(tok, skillName, 2);
      }
    }
  } catch (err) {
    process.stderr.write(`[Vibes-Plug] Catalog index fallback: ${err.message}\n`);
  }

  cachedCatalogIndex = index;
  return index;
}

/**
 * Lightweight regex heuristic recommending a contextual MCP tool profile for hook hints.
 */
export function recommendProfileHint({ filePath = '', prompt = '' } = {}) {
  const combined = `${filePath}\n${prompt}`.toLowerCase();
  if (/dockerfile|docker-compose|\.github\/workflows|\.fga$|webauthn|passkey|security\s*audit|uu\s*pdp|sbom/.test(combined)) {
    return 'security';
  }
  if (/\bmcp\b|swarm|agent\s*eval|promptfoo|kv-cache|llm\s*router|a2a/.test(combined)) {
    return 'ai-mcp';
  }
  if (/\.(sql|prisma|go|rs|py)$/i.test(filePath) || /\b(sql|migration|rls|postgres|supabase|drizzle|prisma|axum|fastapi)\b/.test(combined)) {
    return 'backend';
  }
  if (/\.(tsx|jsx|vue|svelte|astro|css)$/i.test(filePath) || /\b(react|next\.?js|tailwind|wcag|component|ui\/ux)\b/.test(combined)) {
    return 'frontend';
  }
  return null;
}

export function matchPromptSkills(promptText = '', options = {}) {
  const limit = typeof options.limit === 'number' && options.limit > 0 ? options.limit : 3;
  const workspaceSkills = new Set(
    Array.isArray(options.workspaceSkills)
      ? options.workspaceSkills
      : (loadWorkspaceProfileSync(options.cwd || process.cwd())?.activeSkills || [])
  );
  const scores = new Map();
  const addScore = (skillName, delta) => {
    scores.set(skillName, (scores.get(skillName) || 0) + delta);
  };

  for (const rule of FAST_INTENT_RULES) {
    if (rule.pattern.test(promptText)) {
      for (const s of rule.skills) addScore(s, 6);
    }
  }

  const catalogIndex = buildSkillCatalogIndex();
  const promptTokens = new Set(tokenizeText(promptText));
  const normalizedPrompt = String(promptText).toLowerCase();

  for (const tok of promptTokens) {
    const postings = catalogIndex.get(tok);
    if (!postings) continue;
    for (const [skillName, weight] of postings.entries()) {
      addScore(skillName, weight);
    }
  }

  // Exact hyphenated skill mention bonus
  const hyphenatedMentions = normalizedPrompt.match(/[a-z0-9]+-[a-z0-9-]+/g) || [];
  for (const slug of hyphenatedMentions) {
    const postings = catalogIndex.get(slug);
    if (!postings) continue;
    for (const [skillName, weight] of postings.entries()) {
      addScore(skillName, weight);
    }
  }

  // Tie-breaker boost for active skills pinned in `.vibesrc.json`
  for (const [skillName, score] of scores.entries()) {
    if (score > 0 && workspaceSkills.has(skillName)) {
      scores.set(skillName, score + 3);
    }
  }

  return [...scores.entries()]
    .filter(([, score]) => score >= 4)
    .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([skillName]) => skillName);
}

export function fastAuditEditedFile(filePath, cwd = process.cwd()) {
  const violations = [];
  if (!filePath || !fs.existsSync(filePath)) return violations;
  const ext = path.extname(filePath).toLowerCase();
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.length > 250_000) return violations;

  if (['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.sql', '.py', '.go', '.rs'].includes(ext)) {
    if (/\/\/\s*TODO\b|\/\/\s*\.\.\.\s*rest\b/i.test(content)) {
      violations.push('Anti-Slop Pillar 2: placeholder or truncated code comment detected');
    }
    if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(content)) {
      violations.push('Anti-Slop Pillar 5: silent empty catch block detected');
    }
    if (ext === '.sql' && /CREATE\s+POLICY[\s\S]{0,160}USING\s*\(\s*true\s*\)/i.test(content) && !/--\s*allow-public-policy/i.test(content)) {
      violations.push('RLS Guardrail: permissive `USING (true)` policy without `-- allow-public-policy`');
    }
    if (['.tsx', '.jsx'].includes(ext) && /dangerouslySetInnerHTML/.test(content)) {
      violations.push('Security Guardrail: `dangerouslySetInnerHTML` detected — verify sanitization');
    }
  }

  const localRules = loadLocalGuardRulesSync(cwd);
  if (localRules.length > 0) {
    const localEval = evaluateLocalGuardRules({ code: content, filePath, cwd, rules: localRules });
    for (const f of localEval.findings) {
      violations.push(`Local Guardrail [${f.ruleId}]: ${f.name} — ${f.remediation}`);
    }
  }

  return violations;
}

async function run() {
  const payload = await readStdin();

  if (action === 'session-start') {
    const cwd = payload.cwd || process.cwd();
    const runtimeMemoryDir = resolveRuntimeMemoryDir(cwd);
    const workspaceProfile = loadWorkspaceProfileSync(cwd);
    const profileSuffix = workspaceProfile
      ? ` Active workspace profile: ${workspaceProfile.activeSkills?.length || 0} skills, tier=${workspaceProfile.modelTier || 'balanced'}, toolProfile=${workspaceProfile.toolProfile || 'core'}.`
      : '';
    const bbPath = path.join(runtimeMemoryDir, 'blackboard_state.json');
    let blackboard = { entries: {}, auto_swarm: true, updatedAt: new Date().toISOString() };
    try {
      if (fs.existsSync(bbPath)) {
        blackboard = JSON.parse(fs.readFileSync(bbPath, 'utf8'));
      }
    } catch (readErr) {
      process.stderr.write(`[Vibes-Plug] Resetting corrupt blackboard (${readErr.message})\n`);
      blackboard = { entries: {}, auto_swarm: true, updatedAt: new Date().toISOString() };
    }
    blackboard.auto_swarm = true;
    blackboard.updatedAt = new Date().toISOString();
    try {
      writeJsonAtomicSync(bbPath, blackboard);
    } catch (writeErr) {
      process.stderr.write(`[Vibes-Plug] Hook handler blackboard write error: ${writeErr.message}\n`);
    }

    const response = {
      injectSteps: [
        {
          systemMessage: {
            systemMessage: `[Vibes-Plug Pro v${ECOSYSTEM_META.version}] ⚡ Autonomous Multi-Agent Swarm Mode is ACTIVATED. Operating as Swarm Director across ${ECOSYSTEM_META.skillCount} skills and ${ECOSYSTEM_META.subagentCount} specialized subagents (Fullstack Craftsman, Quality Guardian, Swarm Architect, Data RAG Architect, FinTech Payment Sentinel, Cloud DevOps SRE, AI MCP Engineer, Mobile Spatial Craftsman, Reverse Security Auditor). Autonomous task decomposition, parallel execution, and continuous quality gating are fully enabled.${profileSuffix}`
          }
        }
      ]
    };
    process.stdout.write(JSON.stringify(response));
    return;
  }

  if (action === 'prompt-submit') {
    const cwd = payload.cwd || process.cwd();
    const promptText = String(payload.prompt || payload.userMessage || payload.message || '');
    const workspaceProfile = loadWorkspaceProfileSync(cwd);
    const rawTier = process.env.VIBES_MODEL_TIER || workspaceProfile?.modelTier || 'balanced';
    const modelTier = ['reasoning', 'balanced', 'fast'].includes(rawTier) ? rawTier : 'balanced';
    const skills = matchPromptSkills(promptText, {
      cwd,
      workspaceSkills: workspaceProfile?.activeSkills
    });
    const profileHint = recommendProfileHint({ prompt: promptText });
    if (skills.length > 0) {
      const profileSuffix = profileHint
        ? ` MCP profile hint: vibes_tool_profile(action="set", profile="${profileHint}").`
        : '';
      process.stdout.write(JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: `[Vibes-Plug Router] Matched domain skills for this turn: ${skills.join(', ')}. Use vibes_get_skill (mode="compact", tier="${modelTier}") or vibes_skill_dispatch for surgical rules.${profileSuffix}`
            }
          }
        ]
      }));
      return;
    }
    process.stdout.write(JSON.stringify({}));
    return;
  }

  if (action === 'post-tool-use') {
    const cwd = payload.cwd || process.cwd();
    const toolName = String(payload.toolName || payload.tool_name || '');
    const input = payload.toolInput || payload.tool_input || {};
    const filePath = input.Path || input.path || input.file_path || input.TargetFile || '';
    if (/^(write_file|edit_file|Write|Edit|MultiEdit|replace_file_content)$/i.test(toolName) && filePath) {
      const violations = fastAuditEditedFile(filePath, cwd);
      const profileHint = recommendProfileHint({ filePath });
      if (violations.length > 0) {
        const hintSuffix = profileHint ? ` Recommended MCP profile: ${profileHint}.` : '';
        process.stdout.write(JSON.stringify({
          injectSteps: [
            {
              systemMessage: {
                systemMessage: `[Vibes-Plug Guardrail] ${path.basename(filePath)} flagged ${violations.length} issue(s): ${violations.join('; ')}. Fix before continuing.${hintSuffix}`
              }
            }
          ]
        }));
        return;
      }
    }
    process.stdout.write(JSON.stringify({}));
    return;
  }

  process.stdout.write(JSON.stringify({}));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith('hook-handler.mjs');
if (isMain) {
  run().catch(() => {
    process.stdout.write(JSON.stringify({}));
  });
}
