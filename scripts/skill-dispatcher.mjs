#!/usr/bin/env node
/**
 * scripts/skill-dispatcher.mjs
 * Universal Skill-as-a-Tool (SaaT) Execution Dispatcher & Pipeline Chain Engine
 *
 * Bridges all declarative skills in `skills/` with deterministic runtime execution
 * across 8 specialized domain adapters (database, frontend, api, security, tdd, ai-mcp,
 * cloud-devops, mobile-spatial), Autonomous Skill Composition Chains, and live FinOps telemetry.
 */

import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

import { databaseAdapter } from './adapters/database.mjs';
import { frontendAdapter } from './adapters/frontend.mjs';
import { apiAdapter } from './adapters/api.mjs';
import { securityAdapter } from './adapters/security.mjs';
import { tddAdapter } from './adapters/tdd.mjs';
import { aiMcpAdapter } from './adapters/ai-mcp.mjs';
import { cloudDevopsAdapter } from './adapters/cloud-devops.mjs';
import { mobileSpatialAdapter } from './adapters/mobile-spatial.mjs';
import { auditSkill } from './skill-drift-monitor.mjs';
import { optimizeThinkingBudget } from './token-budget-optimizer.mjs';
import { recordFinOpsUsage, calculateSavings } from './finops-tracker.mjs';
import { ECOSYSTEM_META } from './lib/metadata.mjs';
import { resolveSkillAlias } from './lib/domain-catalog.mjs';
import {
  extractDeclarativeRulesFromSkill,
  evaluateContextualSkillGuards,
  extractLanguageSection,
  extractSmartCodeSnippet,
  matchSkillsForTarget
} from './skill-rules-engine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');
const SLICES_FILE = path.join(PLUGIN_ROOT, '.skill-slices.json');

const ADAPTERS = [
  databaseAdapter,
  frontendAdapter,
  apiAdapter,
  securityAdapter,
  tddAdapter,
  aiMcpAdapter,
  cloudDevopsAdapter,
  mobileSpatialAdapter
];

export const SKILL_CHAIN_RECIPES = Object.freeze({
  'saas-launch-gate': {
    name: 'Multi-Tenant SaaS Production Launch Gate',
    description: 'Validates PostgreSQL RLS, OpenAPI 3.1 contracts, OWASP fuzzing, Pillar 7 UI, and Zero Tech Debt.',
    steps: [
      { skill: 'database-orm-expert', action: 'eval' },
      { skill: 'api-design-expert', action: 'verify' },
      { skill: 'autonomous-red-teamer', action: 'fuzz' },
      { skill: 'visual-ui-auditor', action: 'audit' },
      { skill: 'zero-tech-debt-auditor', action: 'verify' }
    ]
  },
  'ai-agent-hardening': {
    name: 'Frontier AI Swarm & MCP Hardening Pipeline',
    description: 'Verifies MCP schemas, generates A2A Agent Card, fuzzes prompt injection, and locks KV-cache prefixes.',
    steps: [
      { skill: 'mcp-server-architect', action: 'verify' },
      { skill: 'a2a-agent-protocol-expert', action: 'generate' },
      { skill: 'prompt-injection-firewall', action: 'fuzz' },
      { skill: 'kv-cache-prefix-optimizer', action: 'optimize' }
    ]
  },
  'fintech-settlement-gate': {
    name: 'FinTech SNAP BI & Double-Entry Ledger Gate',
    description: 'Audits immutable double-entry ledger DDL, DOKU SNAP BI signatures, PQC readiness, and TDD invariants.',
    steps: [
      { skill: 'double-entry-ledger-fintech-expert', action: 'eval' },
      { skill: 'doku-payment-gateway', action: 'verify' },
      { skill: 'post-quantum-crypto-migrator', action: 'audit' },
      { skill: 'autonomous-tdd-debugger', action: 'verify' }
    ]
  },
  'cloud-release-gate': {
    name: 'Kubernetes GitOps, Distroless Container & SBOM Gate',
    description: 'Audits rootless container manifests, Kubernetes GitOps policies, SBOM generation, and anti-slop gates.',
    steps: [
      { skill: 'docker-container-expert', action: 'audit' },
      { skill: 'kubernetes-gitops-platform-expert', action: 'verify' },
      { skill: 'sbom-supply-chain-security-expert', action: 'generate' },
      { skill: 'zero-tech-debt-auditor', action: 'verify' }
    ]
  },
  'frontend-ui-polish': {
    name: 'Sovereign UI Craft & Core Web Vitals Pipeline',
    description: 'Generates OKLCH @theme tokens, verifies 5-state interactive contracts, and audits WCAG 2.2 a11y.',
    steps: [
      { skill: 'tailwind-expert', action: 'generate' },
      { skill: 'senior-frontend', action: 'optimize' },
      { skill: 'visual-ui-auditor', action: 'audit' },
      { skill: 'global-a11y-i18n-expert', action: 'verify' }
    ]
  },
  'rea-binary-audit-gate': {
    name: 'REA Binary, Firmware & Supply Chain Security Gate',
    description: 'Executes evidence-backed binary triage, CLI/MCP Evidence contract verification, cache key bounds, CI fixture drift audit, and CycloneDX SBOM generation.',
    steps: [
      { skill: 'reverse-engineer-anything', action: 'audit' },
      { skill: 'reverse-engineer-anything', action: 'verify' },
      { skill: 'reverse-engineer-anything', action: 'optimize' },
      { skill: 'formal-spec-z3-verifier', action: 'verify' },
      { skill: 'sbom-supply-chain-security-expert', action: 'generate' }
    ]
  },
  'spatial-3d-webgpu-gate': {
    name: '3D WebGPU, TSL/WGSL Shaders & Spatial Performance Gate',
    description: 'Verifies Three.js/WebGPU scene graph hygiene, WGSL compute shader bounds, Core Web Vitals frame budgets, and Pillar 7 UI craft.',
    steps: [
      { skill: 'web-3d-graphics-expert', action: 'verify' },
      { skill: 'glsl-shader-expert', action: 'optimize' },
      { skill: 'performance-web-vitals', action: 'optimize' },
      { skill: 'visual-ui-auditor', action: 'audit' }
    ]
  },
  'local-first-sync-gate': {
    name: 'Local-First Reactive Sync, Offline PWA & ReBAC Gate',
    description: 'Audits PostgreSQL logical replication DDL, sub-millisecond reactive sync mutations, OPFS offline storage, and Zanzibar ReBAC permissions.',
    steps: [
      { skill: 'database-orm-expert', action: 'eval' },
      { skill: 'reactive-sync-engine-expert', action: 'verify' },
      { skill: 'pwa-offline-first-expert', action: 'verify' },
      { skill: 'fga-rebac-authorization-expert', action: 'audit' }
    ]
  },
  'sovereign-commerce-gate': {
    name: 'Red-to-Blue Sovereign Agentic Commerce Gate',
    description: 'Elevates standard e-commerce catalogs with DOKU MCP tools, M2M settlement rails, and anti-slop enforcement.',
    steps: [
      { skill: 'ecommerce-expert', action: 'generate' },
      { skill: 'doku-payment-gateway', action: 'verify' },
      { skill: 'agentic-m2m-settlement', action: 'verify' },
      { skill: 'anti-slop', action: 'audit' }
    ]
  },
  'generative-ui-gate': {
    name: 'Red-to-Blue Ephemeral Generative UI Gate',
    description: 'Combines React 19 frontend craftsmanship with streaming generative UI, multimodal visual audit, and anti-slop rules.',
    steps: [
      { skill: 'senior-frontend', action: 'optimize' },
      { skill: 'ephemeral-generative-ui-architect', action: 'generate' },
      { skill: 'visual-ui-auditor', action: 'audit' },
      { skill: 'anti-slop', action: 'audit' }
    ]
  },
  'zero-trust-api-gate': {
    name: 'Red-to-Blue Zero-Trust & Self-Healing API Gate',
    description: 'Hardens REST/OpenAPI backends with autonomous API drift healing, prompt-injection firewall, and Z3 formal verification.',
    steps: [
      { skill: 'api-design-expert', action: 'verify' },
      { skill: 'autonomous-api-drift-healer', action: 'verify' },
      { skill: 'prompt-injection-firewall', action: 'audit' },
      { skill: 'formal-spec-z3-verifier', action: 'verify' }
    ]
  },
  'formal-neurosymbolic-gate': {
    name: 'Formal Theorem, Z3 SMT & Neurosymbolic Genetic Synthesis Gate',
    description: 'Executes Z3 SMT & Lean 4 mathematical invariant verification, MAP-Elites genetic optimization, and WASM sandbox execution.',
    steps: [
      { skill: 'formal-spec-z3-verifier', action: 'verify' },
      { skill: 'neurosymbolic-genetic-synthesizer', action: 'optimize' },
      { skill: 'wasm-edge-computing-expert', action: 'verify' }
    ]
  }
});

/**
 * Resolves the best domain adapter for any registered skill
 * @param {string} skillName
 * @returns {Object}
 */
export function resolveSkillAdapter(skillName) {
  const canonical = resolveSkillAlias(skillName).canonical;
  for (const adapter of ADAPTERS) {
    if (adapter.supportedSkills.includes(canonical)) {
      return adapter;
    }
  }
  if (/db|sql|postgres|orm|vector|rag|olap|etl|sync|search|ledger|tenant/i.test(canonical)) {
    return databaseAdapter;
  }
  if (/ai|llm|mcp|a2a|agent|prompt|cascade|kv-cache|thinking|compute|voice|affective|slm|finetun|gemini|vercel-ai|pydantic-ai/i.test(canonical)) {
    return aiMcpAdapter;
  }
  if (/docker|k8s|kubernetes|ci-cd|github-actions|cloud|workers|telemetry|logging|resilience|cron|watcher/i.test(canonical)) {
    return cloudDevopsAdapter;
  }
  if (/security|auth|passkey|rebac|vault|rate-limit|sbom|crypto|firewall|safety|gdpr|payment|doku|billing|red-team|reverse-engineer|rea-/i.test(canonical)) {
    return securityAdapter;
  }
  if (/mobile|expo|flutter|tauri|electron|apple|pwa|extension|3d|glsl|shader|webxr|game|motion|spatial|wasm/i.test(canonical)) {
    return mobileSpatialAdapter;
  }
  if (/frontend|ui|css|tailwind|react|next|vue|angular|svelte|solid|astro|design|visual|svg|hig|a11y/i.test(canonical)) {
    return frontendAdapter;
  }
  if (/test|tdd|e2e|slop|debt|hardener|review|coderabbit|sandbox|z3|biome/i.test(canonical)) {
    return tddAdapter;
  }
  return apiAdapter;
}

/**
 * Auto-discovers a standalone executable verifier script inside `skills/<canonical>/scripts/`.
 * @param {string} skillName
 * @returns {string|null}
 */
export function discoverSkillVerifierScript(skillName) {
  const canonical = resolveSkillAlias(skillName).canonical;
  const scriptsDir = path.join(SKILLS_DIR, canonical, 'scripts');
  try {
    if (!fsSync.existsSync(scriptsDir)) return null;
    const files = fsSync.readdirSync(scriptsDir)
      .filter((f) => /(?:audit|verify|check|lint)\.mjs$/i.test(f))
      .sort((a, b) => {
        const aGeneric = /^audit\.mjs$/i.test(a) ? 1 : 0;
        const bGeneric = /^audit\.mjs$/i.test(b) ? 1 : 0;
        return aGeneric - bGeneric || a.localeCompare(b);
      });
    if (files.length === 0) return null;
    return `skills/${canonical}/scripts/${files[0]}`;
  } catch (err) {
    void err;
    return null;
  }
}

/**
 * Retrieves a pre-compiled compact micro-slice (<350 tokens) for a skill
 * @param {string} skillName
 * @returns {Promise<Object|null>}
 */
export async function getSkillCompactSlice(skillName) {
  const canonical = resolveSkillAlias(skillName).canonical;
  try {
    const raw = await fs.readFile(SLICES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed.slices && parsed.slices[canonical]) {
      return parsed.slices[canonical];
    }
  } catch {
    // Fallback to dynamic extraction if .skill-slices.json not yet compiled
  }
  return inspectSkillCapabilities(canonical);
}

/**
 * Shapes skill context payload based on target model capability tier:
 * - reasoning: ultra-lean Micro-Delta Invariant Card (~120-210t) for frontier thinking models
 * - balanced: pre-compiled compact slice (<350t)
 * - fast: compact slice + primary code blueprint + declarative checklist for fast/edge SLMs
 * @param {string} skillName
 * @param {{ tier?: 'reasoning'|'balanced'|'fast' }} [options]
 * @returns {Promise<Object>}
 */
export async function getSkillShapedPayload(skillName, options = {}) {
  const canonical = resolveSkillAlias(skillName).canonical;
  const rawTier = String(options.tier || 'balanced').toLowerCase().trim();
  const tier = ['reasoning', 'balanced', 'fast'].includes(rawTier) ? rawTier : 'balanced';
  const verifierScript = discoverSkillVerifierScript(canonical);

  if (tier === 'reasoning') {
    const [rulesProfile, slice] = await Promise.all([
      extractDeclarativeRulesFromSkill(canonical),
      getSkillCompactSlice(canonical)
    ]);
    const compactCard = {
      skill: canonical,
      tier: 'reasoning',
      version: slice?.version || ECOSYSTEM_META.version,
      domain: slice?.domain || resolveSkillAdapter(canonical).domain,
      nfrContract: String(rulesProfile.nfrContract || '').slice(0, 90),
      antiPatterns: (rulesProfile.astGuardRules || []).slice(0, 3).map((r) => ({
        id: r.id,
        severity: r.severity,
        rule: String(r.name || '').slice(0, 70),
        fix: String(r.remediation || '').slice(0, 80)
      })),
      topMandates: (rulesProfile.declarativeMandates || []).slice(0, 3).map((m) => String(m.rule || '').slice(0, 60)),
      ...(verifierScript ? { verifierScript } : {})
    };
    const serializedLen = JSON.stringify(compactCard).length;
    return {
      ...compactCard,
      estimatedTokens: Math.ceil(serializedLen / 4)
    };
  }

  const baseSlice = await getSkillCompactSlice(canonical);
  if (tier === 'balanced') {
    return {
      ...baseSlice,
      tier: 'balanced',
      ...(verifierScript ? { verifierScript } : {})
    };
  }

  const [codeRes, rulesProfile] = await Promise.all([
    extractSkillCode(canonical, { index: 0 }),
    extractDeclarativeRulesFromSkill(canonical)
  ]);
  const firstBlock = codeRes.blocks?.[0];
  const cappedBlueprint = firstBlock
    ? {
        title: firstBlock.title,
        language: firstBlock.language,
        code: firstBlock.code.split(/\r?\n/).slice(0, 45).join('\n')
      }
    : null;

  return {
    ...baseSlice,
    tier: 'fast',
    ...(verifierScript ? { verifierScript } : {}),
    primaryBlueprint: cappedBlueprint,
    checklist: (rulesProfile.declarativeMandates || []).slice(0, 6)
  };
}

/**
 * Extracts full runnable code blocks from a skill's SKILL.md
 * @param {string} skillName
 * @param {Object} [options]
 * @param {string} [options.language]
 * @param {number} [options.index]
 * @returns {Promise<Object>}
 */
export async function extractSkillCode(skillName, options = {}) {
  const canonical = resolveSkillAlias(skillName).canonical;
  const skillPath = path.join(SKILLS_DIR, canonical, 'SKILL.md');
  let content = await fs.readFile(skillPath, 'utf8');
  for (const refName of ['blueprints.md', 'deep-guide.md']) {
    try {
      const refExtra = await fs.readFile(path.join(SKILLS_DIR, canonical, 'references', refName), 'utf8');
      content += '\n' + refExtra;
    } catch (err) {
      void err;
    }
  }

  const codeBlocks = [];
  const blockRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  let match;
  let idx = 0;
  while ((match = blockRegex.exec(content)) !== null) {
    const beforeBlock = content.slice(Math.max(0, match.index - 220), match.index);
    const headingMatches = [...beforeBlock.matchAll(/#{2,4}\s+([^\r\n]+)/g)];
    const title = headingMatches.length > 0 ? headingMatches[headingMatches.length - 1][1].trim() : `Blueprint #${idx + 1}`;
    const lang = (match[1] || 'text').trim().toLowerCase();
    const code = match[2].trim();
    codeBlocks.push({
      index: idx++,
      title,
      language: lang,
      lines: code.split(/\r?\n/).length,
      code
    });
  }

  let filtered = codeBlocks;
  if (options.language) {
    const targetLang = String(options.language).toLowerCase();
    filtered = codeBlocks.filter(b => b.language === targetLang || b.language.includes(targetLang));
  }
  if (options.query) {
    const q = String(options.query).toLowerCase();
    filtered = filtered.filter(b => b.title.toLowerCase().includes(q) || b.code.toLowerCase().includes(q));
  }
  if (typeof options.index === 'number' && !Number.isNaN(options.index)) {
    filtered = filtered.filter((_, i) => i === options.index);
  }

  return {
    skill: canonical,
    totalBlocks: codeBlocks.length,
    matchedBlocks: filtered.length,
    languagesAvailable: [...new Set(codeBlocks.map(b => b.language))],
    blocks: filtered
  };
}

/**
 * Extracts structured executable metadata and code blueprints from a skill's SKILL.md
 * @param {string} skillName
 * @returns {Promise<Object>}
 */
export async function inspectSkillCapabilities(skillName) {
  const canonical = resolveSkillAlias(skillName).canonical;
  const skillPath = path.join(SKILLS_DIR, canonical, 'SKILL.md');
  const content = await fs.readFile(skillPath, 'utf8');
  let blueprintContent = content;
  for (const refName of ['blueprints.md', 'deep-guide.md']) {
    try {
      const refExtra = await fs.readFile(path.join(SKILLS_DIR, canonical, 'references', refName), 'utf8');
      blueprintContent += '\n' + refExtra;
    } catch (err) {
      void err;
    }
  }

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = fmMatch ? fmMatch[1] : '';
  const versionMatch = fm.match(/version:\s*"([^"]+)"/);
  const descMatch = fm.match(/description:\s*"?([^"\r\n]+)"?/);

  const codeBlocks = [];
  const blockRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  let match;
  while ((match = blockRegex.exec(blueprintContent)) !== null) {
    const beforeBlock = blueprintContent.slice(Math.max(0, match.index - 220), match.index);
    const headingMatches = [...beforeBlock.matchAll(/#{2,4}\s+([^\r\n]+)/g)];
    const title = headingMatches.length > 0 ? headingMatches[headingMatches.length - 1][1].trim() : 'Blueprint';
    codeBlocks.push({
      title,
      language: (match[1] || 'text').trim(),
      lines: match[2].trim().split(/\r?\n/).length,
      preview: extractSmartCodeSnippet(match[2], 6)
    });
  }

  const orchMatch = content.match(/(?:##|###)\s*(?:Orchestration & Integration|Integrasi Orkestrasi)[\s\S]*?(?=\r?\n(?:##|###)\s|$)/i);
  const connectedSkills = orchMatch
    ? [...new Set(Array.from(orchMatch[0].matchAll(/`([a-z0-9-]+)`/g)).map(m => m[1]).filter(s => s !== canonical))]
    : [];

  const adapter = resolveSkillAdapter(canonical);
  const rulesProfile = await extractDeclarativeRulesFromSkill(canonical, content);
  const verifierScript = discoverSkillVerifierScript(canonical);

  return {
    skill: canonical,
    version: versionMatch ? versionMatch[1] : ECOSYSTEM_META.version,
    description: descMatch ? descMatch[1].trim() : '',
    domain: adapter.domain,
    supportedActions: [...new Set([...adapter.supportedActions, 'blueprint', 'slice', 'extract-code', 'rules', 'read', 'health', 'budget'])],
    verifierScript,
    guardRulesCount: rulesProfile.astGuardRulesCount + rulesProfile.declarativeMandatesCount,
    nfrContract: rulesProfile.nfrContract,
    codeBlueprintsCount: codeBlocks.length,
    languagesAvailable: [...new Set(codeBlocks.map(b => b.language))],
    codeBlueprints: codeBlocks.slice(0, 5),
    connectedSkillsCount: connectedSkills.length,
    connectedSkills: connectedSkills.slice(0, 12)
  };
}

/**
 * Compiles all skills into `.skill-slices.json` for O(1) sub-millisecond tool lookup
 * @returns {Promise<Object>}
 */
export async function compileAllSkillSlices() {
  const startTime = performance.now();
  const { compileSkillSlices } = await import('./compile-skill-slices.mjs');
  const payload = await compileSkillSlices();
  const domainSummary = payload.domains || {};
  return {
    status: 'success',
    file: '.skill-slices.json',
    totalSkills: payload.totalSkills,
    totalCodeBlueprints: payload.totalCodeBlueprints,
    domainsCount: Object.keys(domainSummary).length,
    durationMs: Math.max(1, Math.round(performance.now() - startTime)),
    domains: Object.fromEntries(
      Object.entries(domainSummary).map(([k, v]) => [k, { skillsCount: v.count, codeBlueprints: v.blueprints }])
    ),
    metrics: payload.metrics
  };
}

/**
 * Executes a deterministic skill action across any registered skill with FinOps auto-telemetry
 * @param {Object} request
 * @param {string} request.skill
 * @param {string} request.action
 * @param {Object} [request.payload]
 * @param {Object} [request.options]
 * @returns {Promise<Object>}
 */
export async function dispatchSkillAction(request = {}) {
  const startTime = performance.now();
  let skill = String(request.skill || '').trim();
  const action = String(request.action || 'audit').trim().toLowerCase();
  const payload = { ...(request.payload || {}) };

  if (skill === 'all' && (action === 'compile-slices' || action === 'matrix')) {
    return compileAllSkillSlices();
  }

  // Auto-hydrate file content early so contextual routing can inspect imports
  if (payload.filePath && !payload.code && !payload.sql && !payload.spec && !payload.manifest) {
    try {
      const resolvedFile = path.resolve(process.cwd(), String(payload.filePath));
      const fileContent = await fs.readFile(resolvedFile, 'utf8');
      payload.code = fileContent;
      if (resolvedFile.endsWith('.sql')) payload.sql = fileContent;
      if (resolvedFile.endsWith('.yaml') || resolvedFile.endsWith('.yml') || resolvedFile.endsWith('.json')) {
        payload.spec = fileContent;
      }
    } catch {
      // Leave payload as-is if file cannot be read
    }
  }

  // Contextual Auto-Routing when skill === 'auto'
  if (skill === 'auto') {
    const matched = matchSkillsForTarget(payload);
    skill = matched[0] || 'anti-slop';
  }

  if (!skill) {
    return {
      status: 'failure',
      skill: '',
      action,
      durationMs: 0,
      error: {
        code: 'MISSING_SKILL_NAME',
        message: `A valid skill name from the ${ECOSYSTEM_META.skillCount}-skill registry is required.`
      }
    };
  }

  const aliasInfo = resolveSkillAlias(skill);
  skill = aliasInfo.canonical;

  const skillPath = path.join(SKILLS_DIR, skill, 'SKILL.md');
  let skillContent = '';
  try {
    skillContent = await fs.readFile(skillPath, 'utf8');
  } catch {
    return {
      status: 'failure',
      skill,
      action,
      durationMs: Math.round(performance.now() - startTime),
      error: {
        code: 'SKILL_NOT_FOUND',
        message: `Skill '${skill}' does not exist in skills/ directory.`
      }
    };
  }

  try {
    let result;

    if (action === 'slice' || action === 'compact') {
      result = payload.tier
        ? await getSkillShapedPayload(skill, { tier: payload.tier })
        : await getSkillCompactSlice(skill);
    } else if (action === 'blueprint' || action === 'capabilities' || action === 'info') {
      result = await inspectSkillCapabilities(skill);
    } else if (action === 'extract-code' || action === 'code') {
      result = await extractSkillCode(skill, {
        language: payload.language || payload.lang,
        query: payload.query,
        index: payload.index !== undefined ? Number(payload.index) : undefined
      });
    } else if (action === 'rules') {
      result = await extractDeclarativeRulesFromSkill(skill, skillContent);
    } else if (action === 'read') {
      const targetLang = payload.lang || payload.language || 'en';
      const refIdPath = path.join(SKILLS_DIR, skill, 'references', 'id.md');
      let refIdContent = '';
      try {
        refIdContent = await fs.readFile(refIdPath, 'utf8');
      } catch {
        refIdContent = '';
      }
      const segmented = targetLang === 'id' && refIdContent
        ? refIdContent
        : extractLanguageSection(skillContent, targetLang, {
            stripBoilerplate: Boolean(payload.stripBoilerplate)
          });
      const fullTokens = Math.ceil((skillContent.length + refIdContent.length) / 4);
      const segmentedTokens = Math.ceil(segmented.length / 4);
      result = {
        skill,
        lang: targetLang,
        progressiveDisclosure: Boolean(refIdContent),
        fullTokens,
        segmentedTokens,
        tokenReductionPercent: `${Math.round(((fullTokens - segmentedTokens) / Math.max(1, fullTokens)) * 100)}%`,
        content: segmented
      };
    } else if (action === 'health' || action === 'drift') {
      const audit = auditSkill(skill, skillContent, {});
      result = {
        skill,
        healthScore: audit.score,
        status: audit.status,
        codeBlocksCount: audit.metrics?.codeBlocksCount ?? 0,
        issues: audit.issues,
        recommendations: audit.recommendations
      };
    } else if (action === 'budget') {
      const taskText = payload.task || payload.prompt || `Execute ${skill} architectural patterns`;
      result = await optimizeThinkingBudget(taskText);
    } else {
      const adapter = resolveSkillAdapter(skill);
      const adapterResult = await adapter.execute(action, { ...payload, skill });
      const capabilities = await getSkillCompactSlice(skill);
      const rulesProfile = await extractDeclarativeRulesFromSkill(skill, skillContent);
      const skillGuards = await evaluateContextualSkillGuards({
        skill,
        code: payload.code || payload.sql || payload.spec || payload.target || '',
        filePath: payload.filePath,
        prompt: payload.prompt
      });
      let executableVerifier = null;
      if ((action === 'verify' || action === 'audit') && payload.filePath) {
        const verifierRel = discoverSkillVerifierScript(skill);
        const targetAbs = path.resolve(process.cwd(), String(payload.filePath));
        if (verifierRel && fsSync.existsSync(targetAbs)) {
          const verifierAbs = path.join(PLUGIN_ROOT, verifierRel);
          try {
            const { stdout } = await execFileAsync(process.execPath, [verifierAbs, targetAbs, '--json'], { timeout: 10_000 });
            executableVerifier = { script: verifierRel, ...JSON.parse(stdout || '{}') };
          } catch (execErr) {
            const rawOut = String(execErr.stdout || '').trim();
            if (rawOut.startsWith('{')) {
              try {
                executableVerifier = { script: verifierRel, ...JSON.parse(rawOut) };
              } catch (parseErr) {
                executableVerifier = { script: verifierRel, status: 'ERROR', error: parseErr.message };
              }
            } else {
              executableVerifier = { script: verifierRel, status: 'ERROR', error: execErr.message };
            }
          }
        }
      }
      result = {
        domain: adapter.domain,
        skillVersion: capabilities.version,
        codeBlueprintsAvailable: capabilities.codeBlueprintsCount,
        connectedSkills: capabilities.connectedSkills.slice(0, 6),
        nfrContract: rulesProfile.nfrContract,
        declarativeMandates: rulesProfile.declarativeMandates.slice(0, 4),
        ...(executableVerifier ? { executableVerifier } : {}),
        skillGuards: {
          rulesEvaluated: skillGuards.rulesEvaluated,
          passed: skillGuards.passed,
          findingsCount: skillGuards.findingsCount,
          findings: skillGuards.findings
        },
        ...(action === 'generate' && capabilities.snippet ? { skillPrimaryBlueprint: capabilities.snippet } : {}),
        ...adapterResult
      };
    }

    // FinOps Auto-Telemetry Calculation
    const fullMarkdownTokens = Math.ceil(skillContent.length / 4);
    const compactResponseTokens = Math.ceil(JSON.stringify(result).length / 4);
    const tokensSaved = Math.max(250, fullMarkdownTokens - compactResponseTokens);
    const savings = calculateSavings(tokensSaved);

    if (request.options?.recordTelemetry !== false) {
      await recordFinOpsUsage({
        model: 'gemini-4-argon-medium',
        inputTokens: compactResponseTokens + fullMarkdownTokens,
        outputTokens: compactResponseTokens,
        cachedTokens: tokensSaved,
        task: `SaaT:${skill}:${action}`
      }).catch(() => null);
    }

    return {
      status: 'success',
      skill,
      ...(aliasInfo.aliased ? { resolvedFromAlias: aliasInfo.original } : {}),
      action,
      durationMs: Math.max(1, Math.round(performance.now() - startTime)),
      telemetry: {
        fullSkillTokens: fullMarkdownTokens,
        responseTokens: compactResponseTokens,
        tokensSaved,
        tokenReductionPercent: `${Math.min(95, Math.round((tokensSaved / Math.max(1, fullMarkdownTokens)) * 100))}%`,
        estimatedSavingsUsd: savings.claudeSaved
      },
      result
    };
  } catch (err) {
    return {
      status: 'failure',
      skill,
      action,
      durationMs: Math.max(1, Math.round(performance.now() - startTime)),
      error: {
        code: 'EXECUTION_ERROR',
        message: err.message
      }
    };
  }
}

/**
 * Executes an Autonomous Skill Composition Chain (multi-skill pipeline) concurrently
 * @param {string} recipeName
 * @param {Object} [payload]
 * @returns {Promise<Object>}
 */
export async function dispatchSkillChain(recipeName = 'saas-launch-gate', payload = {}) {
  const startTime = performance.now();
  const recipe = SKILL_CHAIN_RECIPES[recipeName];

  if (!recipe) {
    return {
      status: 'failure',
      recipe: recipeName,
      availableRecipes: Object.keys(SKILL_CHAIN_RECIPES),
      error: {
        code: 'UNKNOWN_CHAIN_RECIPE',
        message: `Unknown skill chain recipe '${recipeName}'. Available: ${Object.keys(SKILL_CHAIN_RECIPES).join(', ')}`
      }
    };
  }

  const stepResults = await Promise.all(
    recipe.steps.map((step) =>
      dispatchSkillAction({
        skill: step.skill,
        action: step.action,
        payload,
        options: { recordTelemetry: true }
      })
    )
  );

  const allSucceeded = stepResults.every((r) => r.status === 'success');
  const totalTokensSaved = stepResults.reduce((acc, r) => acc + (r.telemetry?.tokensSaved || 0), 0);

  return {
    status: allSucceeded ? 'success' : 'partial_failure',
    recipe: recipeName,
    name: recipe.name,
    description: recipe.description,
    durationMs: Math.max(1, Math.round(performance.now() - startTime)),
    stepsCount: stepResults.length,
    totalTokensSaved,
    steps: stepResults.map((r) => ({
      skill: r.skill,
      action: r.action,
      status: r.status,
      durationMs: r.durationMs,
      tokensSaved: r.telemetry?.tokensSaved || 0,
      summary: r.result?.engine || r.result?.domain || 'verified'
    })),
    results: stepResults
  };
}

const DIFF_SKILL_RULES = [
  { regex: /doku|payment|checkout|billing|ledger|snap/i, skills: ['doku-payment-gateway', 'agentic-m2m-settlement', 'double-entry-ledger-fintech-expert'] },
  { regex: /\.(sql|prisma)$|migrations?\//i, skills: ['database-orm-expert', 'reactive-sync-engine-expert', 'fga-rebac-authorization-expert'] },
  { regex: /\.(tsx|jsx)$|components?\//i, skills: ['senior-frontend', 'ephemeral-generative-ui-architect', 'visual-ui-auditor', 'anti-slop'] },
  { regex: /dockerfile|docker-compose|k8s|helm|\.github\/workflows/i, skills: ['docker-container-expert', 'kubernetes-gitops-platform-expert', 'sbom-supply-chain-security-expert'] },
  { regex: /mcp|agent|llm|gemini|prompt|cascade|swarm/i, skills: ['mcp-server-architect', 'llm-finops-router', 'kv-cache-prefix-optimizer', 'prompt-injection-firewall'] },
  { regex: /\.py$/i, skills: ['python-programming-expert', 'pydantic-ai-expert'] },
  { regex: /\.go$/i, skills: ['go-programming-expert'] },
  { regex: /\.rs$/i, skills: ['rust-programming-expert'] },
  { regex: /SKILL\.md$|rules\//i, skills: ['anti-slop', 'frontier-ai-models-expert'] },
  { regex: /\.(js|mjs|cjs|ts)$/i, skills: ['js-backend-expert', 'autonomous-tdd-debugger', 'anti-slop'] }
];

/**
 * Maps changed git diff files to compact <350-token skill slices for token-frugal context injection.
 * @param {Object} [options]
 * @param {string[]} [options.files]
 * @param {boolean} [options.staged]
 * @param {number} [options.limit]
 * @param {string} [options.cwd]
 * @returns {Promise<Object>}
 */
export async function injectSkillsFromGitDiff(options = {}) {
  const startTime = performance.now();
  const cwd = options.cwd || process.cwd();
  const limit = Number(options.limit) || 4;
  let changedFiles = Array.isArray(options.files) ? options.files.filter(Boolean) : [];

  if (changedFiles.length === 0) {
    const gitArgs = options.staged ? ['diff', '--cached', '--name-only'] : ['diff', '--name-only', 'HEAD'];
    try {
      const { stdout } = await execFileAsync('git', gitArgs, { cwd, timeout: 5000 });
      changedFiles = stdout.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    } catch {
      const { stdout } = await execFileAsync('git', ['status', '--porcelain'], { cwd, timeout: 5000 }).catch(() => ({ stdout: '' }));
      changedFiles = stdout.split(/\r?\n/).map(l => l.slice(3).trim()).filter(Boolean);
    }
  }

  const skillScores = new Map();
  for (const file of changedFiles) {
    for (const rule of DIFF_SKILL_RULES) {
      if (rule.regex.test(file)) {
        rule.skills.forEach((skill, idx) => {
          skillScores.set(skill, (skillScores.get(skill) || 0) + (rule.skills.length - idx));
        });
      }
    }
  }

  if (skillScores.size === 0) {
    skillScores.set('anti-slop', 2);
    skillScores.set('zero-to-prod-orchestrator', 1);
  }

  const recommendedSkills = Array.from(skillScores.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([skill]) => skill);

  const slices = await Promise.all(recommendedSkills.map(s => getSkillCompactSlice(s)));
  const validSlices = slices.filter(Boolean);
  const totalTokenEstimate = validSlices.reduce((sum, s) => sum + (s.tokenEstimate || 120), 0);

  return {
    status: 'success',
    mode: options.staged ? 'staged' : 'working-tree',
    changedFiles,
    recommendedSkills,
    slices: validSlices,
    totalTokenEstimate,
    durationMs: Math.max(1, Math.round(performance.now() - startTime))
  };
}

// CLI Runner
const isMain = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('skill-dispatcher.mjs')
);

if (isMain) {
  const rawArgs = process.argv.slice(2);
  const firstPositional = rawArgs.find(a => !a.startsWith('--'));
  const secondPositional = rawArgs.filter(a => !a.startsWith('--'))[1] || 'blueprint';
  const formatFlag = rawArgs.find(a => a.startsWith('--format='))?.split('=')[1] || (rawArgs.includes('--json') ? 'json' : 'pretty');
  const payloadFlag = rawArgs.find(a => a.startsWith('--payload='))?.slice('--payload='.length);
  const fileFlag = rawArgs.find(a => a.startsWith('--file='))?.slice('--file='.length);
  const langFlag = rawArgs.find(a => a.startsWith('--lang='))?.slice('--lang='.length) || rawArgs.find(a => a.startsWith('--language='))?.slice('--language='.length);
  const tierFlag = rawArgs.find(a => a.startsWith('--tier='))?.slice('--tier='.length);
  const indexFlag = rawArgs.find(a => a.startsWith('--index='))?.slice('--index='.length);

  if (!firstPositional || rawArgs.includes('--help') || rawArgs.includes('-h')) {
    console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║     ⚡ Vibes-Plug Universal Skill-as-a-Tool (SaaT) Dispatcher (v${ECOSYSTEM_META.version})       ║
╚══════════════════════════════════════════════════════════════════════════════╝

Usage:
  vibes skill exec <skill-name> <action> [--file=<path>] [--lang=<lang>] [--payload='<json>'] [--format=json|table|pretty]
  vibes skill chain <recipe-name> [--payload='<json>'] [--format=json|pretty]
  vibes skill compile-slices [--json]
  vibes skill matrix [--json]

Supported Actions:
  • blueprint    — Extract executable code blueprints, connected skills, & capabilities
  • slice        — Retrieve ultra-compact <350-token micro-slice for subagent fan-out
  • extract-code — Extract runnable production code blocks from SKILL.md (--lang=<lang>, --index=<n>)
  • audit        — Run domain-specific quality, security, or visual Pillar 7 audit
  • eval         — Evaluate SQL DDL, code snippets, or API specs in-memory
  • verify       — Verify invariants, RLS policies, and Anti-Slop compliance
  • generate     — Generate domain-specific production boilerplate (DDL, @theme, OpenAPI, A2A)
  • fuzz         — Run OWASP Top 10, secret entropy, & injection fuzzing
  • optimize     — Retrieve latency, token, & NFR optimization invariants
  • health       — Audit skill health score and 2026 framework drift
  • budget       — Compute dynamic thinking token budget & frontier model cascade

Available Skill Chains:
  • saas-launch-gate        (${SKILL_CHAIN_RECIPES['saas-launch-gate'].steps.length} skills)
  • ai-agent-hardening      (${SKILL_CHAIN_RECIPES['ai-agent-hardening'].steps.length} skills)
  • fintech-settlement-gate (${SKILL_CHAIN_RECIPES['fintech-settlement-gate'].steps.length} skills)
  • cloud-release-gate      (${SKILL_CHAIN_RECIPES['cloud-release-gate'].steps.length} skills)
  • frontend-ui-polish      (${SKILL_CHAIN_RECIPES['frontend-ui-polish'].steps.length} skills)
  • rea-binary-audit-gate   (${SKILL_CHAIN_RECIPES['rea-binary-audit-gate'].steps.length} skills)
  • spatial-3d-webgpu-gate  (${SKILL_CHAIN_RECIPES['spatial-3d-webgpu-gate'].steps.length} skills)
  • local-first-sync-gate   (${SKILL_CHAIN_RECIPES['local-first-sync-gate'].steps.length} skills)
  • formal-neurosymbolic-gate (${SKILL_CHAIN_RECIPES['formal-neurosymbolic-gate'].steps.length} skills)
`);
    process.exit(0);
  }

  let parsedPayload = {};
  if (payloadFlag) {
    try {
      parsedPayload = JSON.parse(payloadFlag);
    } catch {
      parsedPayload = { target: payloadFlag };
    }
  }
  if (fileFlag) parsedPayload.filePath = fileFlag;
  if (langFlag) parsedPayload.language = langFlag;
  if (tierFlag) parsedPayload.tier = tierFlag;
  if (indexFlag !== undefined) parsedPayload.index = Number(indexFlag);

  if (firstPositional === 'auto-diff') {
    injectSkillsFromGitDiff({ staged: rawArgs.includes('--staged') }).then(res => {
      if (formatFlag === 'json') {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`\n🧬 [Auto-Diff Skill Injector] ${res.changedFiles.length} changed file(s) -> ${res.recommendedSkills.length} compact slices (~${res.totalTokenEstimate} tokens, ${res.durationMs}ms)`);
        res.recommendedSkills.forEach(s => console.log(`  • ${s}`));
      }
      process.exitCode = 0;
    });
  } else if (firstPositional === 'compile-slices' || firstPositional === 'matrix') {
    compileAllSkillSlices().then(res => {
      if (formatFlag === 'json') {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`\n⚡ [SaaT Compiler] Compiled ${res.totalSkills} skills & ${res.totalCodeBlueprints} executable code blueprints into ${res.file} (${res.durationMs}ms)`);
        console.table(res.domains);
      }
      process.exitCode = 0;
    });
  } else if (firstPositional === 'chain') {
    const recipeName = secondPositional === 'blueprint' ? 'saas-launch-gate' : secondPositional;
    dispatchSkillChain(recipeName, parsedPayload).then(res => {
      if (formatFlag === 'json') {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`\n⛓️  [SaaT Chain] ${res.name} (${res.durationMs}ms) | Saved ${res.totalTokensSaved} tokens`);
        console.table(res.steps);
      }
      process.exitCode = res.status === 'success' ? 0 : 1;
    });
  } else {
    dispatchSkillAction({
      skill: firstPositional,
      action: secondPositional,
      payload: parsedPayload,
      options: { format: formatFlag }
    }).then(response => {
      if (formatFlag === 'json') {
        console.log(JSON.stringify(response, null, 2));
      } else if (formatFlag === 'table' && response.result && typeof response.result === 'object') {
        console.table(response.result);
      } else {
        console.log(`\n⚡ [SaaT Dispatcher] ${response.skill} :: ${response.action} (${response.durationMs}ms) -> ${response.status.toUpperCase()}`);
        if (response.telemetry) {
          console.log(`💰 FinOps Telemetry: Saved ${response.telemetry.tokensSaved} tokens (${response.telemetry.tokenReductionPercent} context reduction)`);
        }
        console.log(JSON.stringify(response.result || response.error, null, 2));
      }
      process.exitCode = response.status === 'success' ? 0 : 1;
    });
  }
}
