#!/usr/bin/env node
/**
 * scripts/lib/policy-compiler.mjs
 * Deterministic Cross-IDE Policy Compiler & Parity Engine
 *
 * Compiles a project's Single Source of Truth (`.vibesrc.json` + `.vibes/local-rules.json`
 * + episodic memory counts) into native, format-accurate policy files for Cursor (.mdc),
 * Claude Code, OpenAI Codex, and Antigravity/universal `AGENTS.md` (managed marker block).
 *
 * Zero dependencies, deterministic SHA-256 hash (ignores volatile timestamps) so CI can
 * enforce cross-IDE parity regardless of which AI IDE or model a developer uses.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadWorkspaceProfile } from './workspace-profile.mjs';
import { loadLocalGuardRules } from './local-guardrails.mjs';
import { ECOSYSTEM_META } from './metadata.mjs';

export const POLICY_MARKER_START_PREFIX = '<!-- VIBES-POLICY:START hash=';
export const POLICY_MARKER_END = '<!-- VIBES-POLICY:END -->';

const DEFAULT_CORE_SKILLS = [
  'anti-slop',
  'spec-driven-development-expert',
  'production-ready-hardener'
];

export const POLICY_TARGETS = Object.freeze([
  { id: 'cursor', name: 'Cursor IDE', relPath: '.cursor/rules/vibes-project-policy.mdc', mode: 'file' },
  { id: 'claude', name: 'Claude Code', relPath: '.claude/rules/vibes-project-policy.md', mode: 'file' },
  { id: 'codex', name: 'OpenAI Codex', relPath: '.codex/rules/vibes-project-policy.md', mode: 'file' },
  { id: 'antigravity', name: 'Antigravity / Universal', relPath: 'AGENTS.md', mode: 'block' }
]);

function normalizeLineEndings(text) {
  return String(text || '').replace(/\r\n/g, '\n');
}

function sha12(text) {
  return crypto.createHash('sha256').update(normalizeLineEndings(text).trim()).digest('hex').slice(0, 12);
}

async function readMemoryDecisionCount(targetDir) {
  const memPath = path.resolve(targetDir, '.agents', 'memory', 'episodic_graph.json');
  try {
    const raw = await fs.readFile(memPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.decisions) ? parsed.decisions.length : 0;
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err instanceof SyntaxError)) {
      return 0;
    }
    throw err;
  }
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function buildCanonicalPolicySnapshot({ targetDir, profile, localRules, hasCheckpoint, decisionsCount }) {
  const activeSkills = Array.isArray(profile?.activeSkills) && profile.activeSkills.length > 0
    ? [...new Set(profile.activeSkills.map(String))].sort()
    : [...DEFAULT_CORE_SKILLS].sort();

  const detectedStacks = Array.isArray(profile?.detectedStacks)
    ? [...new Set(profile.detectedStacks.map(String))].sort()
    : [];

  const rules = (Array.isArray(localRules) ? localRules : [])
    .map((r) => ({
      id: String(r.id),
      name: String(r.name),
      severity: String(r.severity || 'ERROR'),
      extensions: Array.isArray(r.extensions) ? [...r.extensions].sort() : [],
      remediation: String(r.remediation || '')
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    schemaVersion: 1,
    ecosystemVersion: ECOSYSTEM_META.version,
    project: String(profile?.project || path.basename(targetDir)),
    modelTier: String(profile?.modelTier || 'balanced'),
    toolProfile: String(profile?.toolProfile || 'core'),
    detectedStacks,
    activeSkills,
    localRules: rules,
    hasCheckpoint: Boolean(hasCheckpoint),
    decisionsCount: Number(decisionsCount) || 0
  };
}

function renderPolicyBody(snapshot, policyHash) {
  const lines = [
    `# Project Policy Contract — \`${snapshot.project}\``,
    '',
    `> Managed by Vibes-Plug Cross-IDE Policy Compiler (v${snapshot.ecosystemVersion}) • Hash: \`${policyHash}\``,
    `> Single Source of Truth: \`.vibesrc.json\` + \`.vibes/local-rules.json\`. Do not edit this block manually.`,
    '',
    `- **Detected Stacks:** ${snapshot.detectedStacks.length > 0 ? snapshot.detectedStacks.join(', ') : 'generic'}`,
    `- **Model Tier:** \`${snapshot.modelTier}\` | **MCP Tool Profile:** \`${snapshot.toolProfile}\``,
    `- **Memory State:** ${snapshot.hasCheckpoint ? '`CHECKPOINT.md` active' : 'no checkpoint'} • ${snapshot.decisionsCount} logged decision(s)`,
    '',
    `## Active Working Set (${snapshot.activeSkills.length} skills)`,
    ...snapshot.activeSkills.map((s) => `- \`${s}\``),
    ''
  ];

  lines.push(`## Project-Local Guardrails (${snapshot.localRules.length} rules)`);
  if (snapshot.localRules.length === 0) {
    lines.push('- No custom project-local rules promoted yet. Use `vibes guard:promote` to turn recurring fixes into enforceable CI + IDE rules.');
  } else {
    for (const rule of snapshot.localRules) {
      const extLabel = rule.extensions.length > 0 ? ` [${rule.extensions.join(', ')}]` : '';
      lines.push(`- **[${rule.severity}] \`${rule.id}\`${extLabel}:** ${rule.name} — _${rule.remediation}_`);
    }
  }

  lines.push(
    '',
    '## Enforcement Gates (IDE-Agnostic)',
    '- Run `npx vibes-plug guard` before opening a PR (verifies Anti-Slop, contextual AST guards, and `.vibes/local-rules.json`).',
    '- Run `npx vibes-plug bridge policy check` in CI to confirm zero policy drift across Cursor, Claude Code, Codex, and Antigravity.',
    '- Zero placeholders (no TODO stubs, silent error handlers, or fake mocks); complete verified code only.'
  );

  return lines.join('\n');
}

function wrapManagedBlock(body, policyHash) {
  return `${POLICY_MARKER_START_PREFIX}${policyHash} -->\n${body}\n${POLICY_MARKER_END}`;
}

function renderTargetContent(target, snapshot, policyHash) {
  const body = renderPolicyBody(snapshot, policyHash);
  const block = wrapManagedBlock(body, policyHash);

  if (target.id === 'cursor') {
    return [
      '---',
      `description: Vibes-Plug managed project policy for ${snapshot.project} (hash ${policyHash})`,
      'globs: "**/*"',
      'alwaysApply: true',
      '---',
      '',
      block,
      ''
    ].join('\n');
  }

  if (target.mode === 'block') {
    return block + '\n';
  }

  return block + '\n';
}

function upsertManagedBlock(existingContent, newBlock) {
  const normalized = normalizeLineEndings(existingContent);
  const startIdx = normalized.indexOf(POLICY_MARKER_START_PREFIX);
  const endIdx = normalized.indexOf(POLICY_MARKER_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = normalized.slice(0, startIdx);
    const after = normalized.slice(endIdx + POLICY_MARKER_END.length);
    return `${before}${newBlock}${after}`;
  }

  const trimmed = normalized.trimEnd();
  if (!trimmed) return newBlock + '\n';
  return `${trimmed}\n\n${newBlock}\n`;
}

function extractEmbeddedPolicyHash(content) {
  const match = normalizeLineEndings(content).match(/<!--\s*VIBES-POLICY:START\s+hash=([a-f0-9]{12})\s*-->/);
  return match ? match[1] : null;
}

async function atomicWrite(filePath, content) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(tmpPath, content, 'utf8');
  await fs.rename(tmpPath, filePath);
}

/**
 * Compiles the canonical cross-IDE policy payload from workspace configuration.
 */
export async function compileProjectPolicy(targetDir = process.cwd(), options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const [profile, localRules, hasCheckpoint, decisionsCount] = await Promise.all([
    loadWorkspaceProfile(resolvedDir),
    loadLocalGuardRules(resolvedDir),
    fileExists(path.join(resolvedDir, 'CHECKPOINT.md')),
    readMemoryDecisionCount(resolvedDir)
  ]);

  const snapshot = buildCanonicalPolicySnapshot({
    targetDir: resolvedDir,
    profile,
    localRules,
    hasCheckpoint,
    decisionsCount
  });
  const policyHash = sha12(JSON.stringify(snapshot));

  const filterSet = Array.isArray(options.platforms) && options.platforms.length > 0
    ? new Set(options.platforms)
    : null;

  const targets = POLICY_TARGETS
    .filter((t) => !filterSet || filterSet.has(t.id))
    .map((target) => ({
      ...target,
      content: renderTargetContent(target, snapshot, policyHash)
    }));

  return {
    targetDir: resolvedDir,
    policyHash,
    hasVibesRc: Boolean(profile),
    summary: {
      project: snapshot.project,
      modelTier: snapshot.modelTier,
      toolProfile: snapshot.toolProfile,
      detectedStacks: snapshot.detectedStacks,
      activeSkillsCount: snapshot.activeSkills.length,
      localRulesCount: snapshot.localRules.length,
      decisionsCount: snapshot.decisionsCount,
      hasCheckpoint: snapshot.hasCheckpoint
    },
    targets
  };
}

/**
 * Writes compiled native policy files (preserving user-authored AGENTS.md content outside markers).
 */
export async function writeCompiledPolicy(targetDir = process.cwd(), options = {}) {
  const compiled = await compileProjectPolicy(targetDir, options);
  const dryRun = Boolean(options.dryRun);
  const written = [];

  for (const target of compiled.targets) {
    const absPath = path.join(compiled.targetDir, target.relPath);
    let nextContent = target.content;

    if (target.mode === 'block') {
      let existing = '';
      try {
        existing = await fs.readFile(absPath, 'utf8');
      } catch (err) {
        if (!err || err.code !== 'ENOENT') throw err;
      }
      nextContent = upsertManagedBlock(existing, target.content.trimEnd());
    }

    if (!dryRun) {
      await atomicWrite(absPath, nextContent);
    }

    written.push({
      platform: target.id,
      name: target.name,
      relPath: target.relPath,
      mode: target.mode,
      bytes: Buffer.byteLength(nextContent, 'utf8'),
      status: dryRun ? 'would_write' : 'written'
    });
  }

  return {
    success: true,
    dryRun,
    targetDir: compiled.targetDir,
    policyHash: compiled.policyHash,
    hasVibesRc: compiled.hasVibesRc,
    summary: compiled.summary,
    written
  };
}

/**
 * Checks whether all target IDE policy files match the canonical compiled policy hash.
 */
export async function verifyPolicyParity(targetDir = process.cwd(), options = {}) {
  const compiled = await compileProjectPolicy(targetDir, options);
  const driftedTargets = [];
  const missingTargets = [];
  const results = [];

  for (const target of compiled.targets) {
    const absPath = path.join(compiled.targetDir, target.relPath);
    let raw;
    try {
      raw = await fs.readFile(absPath, 'utf8');
    } catch (err) {
      if (err && err.code === 'ENOENT') {
        missingTargets.push(target.relPath);
        results.push({ platform: target.id, name: target.name, relPath: target.relPath, status: 'missing', foundHash: null });
        continue;
      }
      throw err;
    }

    const foundHash = extractEmbeddedPolicyHash(raw);
    if (!foundHash) {
      missingTargets.push(target.relPath);
      results.push({ platform: target.id, name: target.name, relPath: target.relPath, status: 'unmanaged', foundHash: null });
    } else if (foundHash !== compiled.policyHash) {
      driftedTargets.push(target.relPath);
      results.push({ platform: target.id, name: target.name, relPath: target.relPath, status: 'drifted', foundHash });
    } else {
      results.push({ platform: target.id, name: target.name, relPath: target.relPath, status: 'in_sync', foundHash });
    }
  }

  return {
    inSync: driftedTargets.length === 0 && missingTargets.length === 0,
    policyHash: compiled.policyHash,
    hasVibesRc: compiled.hasVibesRc,
    checkedCount: compiled.targets.length,
    driftedTargets,
    missingTargets,
    summary: compiled.summary,
    targets: results
  };
}
