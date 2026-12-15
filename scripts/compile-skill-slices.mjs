#!/usr/bin/env node
/**
 * scripts/compile-skill-slices.mjs
 * Sovereign Skill Micro-Slice Compiler
 *
 * Compiles all SKILL.md specifications into ultra-compact (<350 tokens/skill)
 * contract slices in `.skill-slices.json` for 90%+ token reduction during Swarm Fan-Out.
 * Uses concurrent Promise.all file I/O for sub-100ms compilation.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolveSkillAdapter } from './skill-dispatcher.mjs';
import { extractSmartCodeSnippet, extractDeclarativeRulesFromSkill } from './skill-rules-engine.mjs';
import { ECOSYSTEM_META } from './lib/metadata.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');
const OUTPUT_FILE = path.join(PLUGIN_ROOT, '.skill-slices.json');

export async function compileSkillSlices() {
  const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
  const skillNames = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name).sort();

  const slices = {};
  const domainSummary = {};
  let totalFullBytes = 0;
  let totalSliceBytes = 0;
  let totalBlueprints = 0;

  const compiledEntries = await Promise.all(
    skillNames.map(async (skillName) => {
      const filePath = path.join(SKILLS_DIR, skillName, 'SKILL.md');
      const content = await fs.readFile(filePath, 'utf8');
      let blueprintContent = content;
      try {
        const bpExtra = await fs.readFile(path.join(SKILLS_DIR, skillName, 'references', 'blueprints.md'), 'utf8');
        blueprintContent += '\n' + bpExtra;
      } catch (err) {
        void err;
      }
      try {
        const dgExtra = await fs.readFile(path.join(SKILLS_DIR, skillName, 'references', 'deep-guide.md'), 'utf8');
        blueprintContent += '\n' + dgExtra;
      } catch (err) {
        void err;
      }
      const fullBytes = Buffer.byteLength(content, 'utf8');

      const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const fm = fmMatch ? fmMatch[1] : '';
      const version = fm.match(/version:\s*"([^"]+)"/)?.[1] || ECOSYSTEM_META.version;
      const description = fm.match(/description:\s*"?([^"\r\n]+)"?/)?.[1]?.trim() || '';

      const codeBlocks = [];
      const codeRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
      let match;
      while ((match = codeRegex.exec(blueprintContent)) !== null) {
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
      const allConnectedSkills = orchMatch
        ? [...new Set(Array.from(orchMatch[0].matchAll(/`([a-z0-9-]+)`/g)).map((m) => m[1]).filter((s) => s !== skillName))].sort((a, b) => a.localeCompare(b))
        : [];
      const connectedSkills = allConnectedSkills.slice(0, 12);

      const firstCodeMatch = blueprintContent.match(/```([a-zA-Z0-9_-]+)\r?\n([\s\S]*?)```/);
      const primarySnippet = firstCodeMatch
        ? {
            lang: firstCodeMatch[1].trim(),
            code: extractSmartCodeSnippet(firstCodeMatch[2], 18)
          }
        : null;

      const adapter = resolveSkillAdapter(skillName);
      const rulesProfile = await extractDeclarativeRulesFromSkill(skillName, content);
      const supportedActions = [...new Set([...adapter.supportedActions, 'blueprint', 'slice', 'extract-code', 'rules', 'read', 'health', 'budget'])];

      const sliceObj = {
        skill: skillName,
        version,
        domain: adapter.domain,
        description: description.split(' / ')[0],
        actions: adapter.supportedActions,
        supportedActions,
        guardRulesCount: rulesProfile.astGuardRulesCount + rulesProfile.declarativeMandatesCount,
        nfrContract: rulesProfile.nfrContract,
        codeBlueprintsCount: codeBlocks.length,
        languagesAvailable: [...new Set(codeBlocks.map((b) => b.language))].sort((a, b) => a.localeCompare(b)),
        codeBlueprints: codeBlocks.slice(0, 5),
        connectedSkillsCount: allConnectedSkills.length,
        connectedSkills,
        fallback: 'Gemini 4 -> Gemini 3.8 Flash | Claude Opus 5.5 -> Claude Opus 4.6',
        cli: `vibes skill exec ${skillName} verify`,
        snippet: primarySnippet
      };

      const serializedSlice = JSON.stringify(sliceObj);
      const sliceBytes = Buffer.byteLength(serializedSlice, 'utf8');
      return { skillName, sliceObj, fullBytes, sliceBytes };
    })
  );

  for (const item of compiledEntries) {
    totalFullBytes += item.fullBytes;
    totalSliceBytes += item.sliceBytes;
    totalBlueprints += item.sliceObj.codeBlueprintsCount;
    slices[item.skillName] = item.sliceObj;
    const dom = item.sliceObj.domain;
    if (!domainSummary[dom]) {
      domainSummary[dom] = { count: 0, blueprints: 0, skills: [] };
    }
    domainSummary[dom].count += 1;
    domainSummary[dom].blueprints += item.sliceObj.codeBlueprintsCount;
    domainSummary[dom].skills.push(item.skillName);
  }

  const sortedDomains = {};
  for (const domKey of Object.keys(domainSummary).sort((a, b) => a.localeCompare(b))) {
    sortedDomains[domKey] = {
      count: domainSummary[domKey].count,
      blueprints: domainSummary[domKey].blueprints,
      skills: [...domainSummary[domKey].skills].sort((a, b) => a.localeCompare(b))
    };
  }

  const fullTokensApprox = Math.ceil(totalFullBytes / 4);
  const sliceTokensApprox = Math.ceil(totalSliceBytes / 4);
  const reductionPct = Math.round(((fullTokensApprox - sliceTokensApprox) / fullTokensApprox) * 100);

  const metrics = {
    fullRegistryTokensApprox: fullTokensApprox,
    compiledSlicesTokensApprox: sliceTokensApprox,
    avgTokensPerSlice: Math.round(sliceTokensApprox / skillNames.length),
    tokenReductionPercent: `${reductionPct}%`
  };

  const contentDigest = crypto
    .createHash('sha256')
    .update(JSON.stringify({ totalSkills: skillNames.length, totalCodeBlueprints: totalBlueprints, domains: sortedDomains, metrics, slices }))
    .digest('hex');

  let compiledAt = new Date().toISOString();
  let existingRaw = null;
  try {
    existingRaw = await fs.readFile(OUTPUT_FILE, 'utf8');
    const existingJson = JSON.parse(existingRaw);
    if (existingJson.contentDigest === contentDigest && existingJson.compiledAt) {
      compiledAt = existingJson.compiledAt;
    }
  } catch {
    // Proceed with fresh compilation
  }

  const payload = {
    schema: `vibes-skill-slices/v${ECOSYSTEM_META.version}`,
    version: ECOSYSTEM_META.version,
    compiledAt,
    contentDigest,
    totalSkills: skillNames.length,
    totalCodeBlueprints: totalBlueprints,
    domains: sortedDomains,
    metrics,
    slices
  };

  const serializedPayload = JSON.stringify(payload, null, 2) + '\n';
  if (existingRaw !== serializedPayload) {
    await fs.writeFile(OUTPUT_FILE, serializedPayload, 'utf8');
  }
  return payload;
}

const isMain = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('compile-skill-slices.mjs')
);

if (isMain) {
  compileSkillSlices().then((res) => {
    console.log(`⚡ Compiled ${res.totalSkills} Skill Micro-Slices to .skill-slices.json`);
    console.log(`   • Full Registry Tokens   : ~${res.metrics.fullRegistryTokensApprox.toLocaleString()} tokens`);
    console.log(`   • Compiled Slices Tokens : ~${res.metrics.compiledSlicesTokensApprox.toLocaleString()} tokens`);
    console.log(`   • Avg Tokens / Slice     : ~${res.metrics.avgTokensPerSlice} tokens`);
    console.log(`   • Fan-Out Token Savings  : ${res.metrics.tokenReductionPercent}`);
  });
}
