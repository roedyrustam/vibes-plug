#!/usr/bin/env node
/**
 * scripts/lib/workspace-profile.mjs
 * Zero-Config Dynamic Workspace Profile (.vibesrc.json) + Auto-Prune Engine
 *
 * Scans active workspace dependencies and git diffs to pin a lean 10-18 skill
 * working set, active MCP tool profile, model tier, and local guardrail path.
 */

import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { detectProjectStack } from '../project-detector.mjs';
import { resolveSkillAlias } from './domain-catalog.mjs';

const execFileAsync = promisify(execFile);

export const VIBESRC_FILENAME = '.vibesrc.json';
const CORE_BASELINE_SKILLS = ['anti-slop', 'spec-driven-development-expert', 'production-ready-hardener'];

/**
 * Maps detected project stacks and skills to the narrowest contextual MCP tool profile.
 */
export function inferToolProfileFromStacks(detectedStacks = [], skills = []) {
  const joined = `${detectedStacks.join(' ')} ${skills.join(' ')}`.toLowerCase();
  const hasFrontend = /\b(next|react|vue|nuxt|svelte|astro|angular|solid|tailwind|htmx)\b/.test(joined);
  const hasBackend = /\b(drizzle|prisma|postgres|supabase|hono|express|fastify|go|rust|python)\b/.test(joined);
  const hasSecurity = /\b(docker|kubernetes|k8s|security|fintech|doku|stripe|sbom|pdp|webauthn|openfga)\b/.test(joined);
  const hasAi = /\b(mcp|agent|llm|ai-sdk|e2b|promptfoo|pydantic-ai)\b/.test(joined);

  if (hasAi && !hasFrontend) return 'ai-mcp';
  if (hasSecurity && !hasFrontend) return 'security';
  if (hasFrontend && !hasBackend) return 'frontend';
  if (hasBackend && !hasFrontend) return 'backend';
  if (hasFrontend && hasBackend) return 'frontend';
  return 'core';
}

/**
 * Loads `.vibesrc.json` asynchronously; returns null when absent or invalid.
 */
export async function loadWorkspaceProfile(cwd = process.cwd()) {
  const rcPath = path.resolve(cwd, VIBESRC_FILENAME);
  try {
    const raw = await fs.readFile(rcPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err instanceof SyntaxError)) {
      return null;
    }
    throw err;
  }
}

/**
 * Loads `.vibesrc.json` synchronously for sub-25ms lifecycle hooks.
 */
export function loadWorkspaceProfileSync(cwd = process.cwd()) {
  const rcPath = path.resolve(cwd, VIBESRC_FILENAME);
  try {
    if (!fsSync.existsSync(rcPath)) return null;
    return JSON.parse(fsSync.readFileSync(rcPath, 'utf8'));
  } catch (err) {
    void err;
    return null;
  }
}

/**
 * Atomically writes `.vibesrc.json` to the target directory.
 */
export async function writeWorkspaceProfile(targetDir = process.cwd(), profile = {}) {
  const rcPath = path.resolve(targetDir, VIBESRC_FILENAME);
  await fs.mkdir(path.dirname(rcPath), { recursive: true });
  const tmpPath = `${rcPath}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(profile, null, 2) + '\n', 'utf8');
  await fs.rename(tmpPath, rcPath);
  return rcPath;
}

/**
 * Generates a lean workspace profile locking up to 18 active skills from stack signals.
 */
export async function generateWorkspaceProfile(targetDir = process.cwd(), options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const existing = await loadWorkspaceProfile(resolvedDir);
  const detection = await detectProjectStack(resolvedDir);

  const maxSkills = typeof options.maxSkills === 'number' && options.maxSkills > 0 ? options.maxSkills : 18;
  const pinned = (Array.isArray(options.pinnedSkills) ? options.pinnedSkills : (existing?.pinnedSkills || []))
    .map((s) => resolveSkillAlias(s).canonical);

  const prioritized = new Set();
  for (const s of pinned) prioritized.add(s);
  for (const s of detection.recommendedSkills) {
    if (!CORE_BASELINE_SKILLS.includes(s)) prioritized.add(s);
  }
  for (const c of CORE_BASELINE_SKILLS) prioritized.add(c);

  const activeSkills = [...prioritized].slice(0, maxSkills).sort();
  const rawTier = String(options.tier || existing?.modelTier || 'balanced').toLowerCase().trim();
  const modelTier = ['reasoning', 'balanced', 'fast'].includes(rawTier) ? rawTier : 'balanced';

  return {
    schemaVersion: 1,
    project: path.basename(resolvedDir),
    detectedStacks: detection.detectedStacks,
    activeSkills,
    pinnedSkills: [...new Set(pinned)].sort(),
    toolProfile: options.toolProfile || inferToolProfileFromStacks(detection.detectedStacks, activeSkills),
    modelTier,
    localRulesPath: path.join('.vibes', 'local-rules.json').replace(/\\/g, '/'),
    lazyLoadOtherSkills: true,
    updatedAt: new Date().toISOString()
  };
}

const GIT_FILE_SKILL_SIGNALS = [
  { regex: /\.sql$|migrations?\//i, skills: ['database-orm-expert', 'supabase-security-expert'] },
  { regex: /\.(tsx|jsx)$/i, skills: ['senior-frontend', 'tailwind-expert'] },
  { regex: /\.css$/i, skills: ['tailwind-expert', 'modern-css-native-expert'] },
  { regex: /dockerfile|docker-compose|compose\.yaml$/i, skills: ['docker-container-expert'] },
  { regex: /\.github\/workflows\//i, skills: ['ci-cd-devops-architect', 'sbom-supply-chain-security-expert'] },
  { regex: /\.rs$/i, skills: ['rust-programming-expert'] },
  { regex: /\.go$/i, skills: ['go-programming-expert'] },
  { regex: /\.py$/i, skills: ['python-programming-expert'] }
];

/**
 * Re-synchronizes `.vibesrc.json` using current stack detection and changed git files,
 * preserving user-pinned skills and pruning stale stack skills.
 */
export async function syncWorkspaceProfileWithGitDiff(targetDir = process.cwd(), options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const existing = await loadWorkspaceProfile(resolvedDir);
  const prevSkills = new Set(existing?.activeSkills || []);

  let changedFiles = Array.isArray(options.changedFiles) ? options.changedFiles : [];
  if (changedFiles.length === 0) {
    try {
      const { stdout } = await execFileAsync('git', ['diff', '--name-only', 'HEAD'], { cwd: resolvedDir, timeout: 4000 });
      changedFiles = stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    } catch (err) {
      void err;
      changedFiles = [];
    }
  }

  const nextProfile = await generateWorkspaceProfile(resolvedDir, {
    tier: options.tier || existing?.modelTier,
    pinnedSkills: existing?.pinnedSkills || [],
    maxSkills: options.maxSkills || 18
  });

  const merged = new Set(nextProfile.activeSkills);
  for (const file of changedFiles) {
    for (const sig of GIT_FILE_SKILL_SIGNALS) {
      if (sig.regex.test(file)) {
        for (const s of sig.skills) merged.add(s);
      }
    }
  }

  nextProfile.activeSkills = [...merged].slice(0, options.maxSkills || 18).sort();
  nextProfile.toolProfile = inferToolProfileFromStacks(nextProfile.detectedStacks, nextProfile.activeSkills);

  const nextSet = new Set(nextProfile.activeSkills);
  const added = nextProfile.activeSkills.filter((s) => !prevSkills.has(s));
  const pruned = [...prevSkills].filter((s) => !nextSet.has(s));

  if (!options.dryRun) {
    await writeWorkspaceProfile(resolvedDir, nextProfile);
  }

  return {
    rcPath: path.join(resolvedDir, VIBESRC_FILENAME),
    changedFilesCount: changedFiles.length,
    added,
    pruned,
    activeSkills: nextProfile.activeSkills,
    toolProfile: nextProfile.toolProfile,
    profile: nextProfile
  };
}
