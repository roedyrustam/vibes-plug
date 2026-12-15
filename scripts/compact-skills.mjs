#!/usr/bin/env node

/**
 * Vibes-Plug Progressive Disclosure Skill Compactor
 *
 * Splits the verbose secondary-language section (`## Bahasa Indonesia`) of oversized skills
 * into `skills/<name>/references/id.md` while keeping a concise bilingual summary + pointer
 * inside `SKILL.md`. Cuts raw SKILL.md token footprint by ~40-50% with zero content loss.
 *
 * Usage:
 *   node scripts/compact-skills.mjs --dry-run [--top 10]
 *   node scripts/compact-skills.mjs --apply --top 10
 *   node scripts/compact-skills.mjs --apply --skill senior-frontend
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { PLUGIN_ROOT } from './lib/metadata.mjs';

const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

function splitIndonesianSection(content) {
  const markers = [
    /\r?\n<a\s+name=["']bahasa-indonesia["']><\/a>\s*\r?\n##\s+Bahasa Indonesia/i,
    /\r?\n---\s*\r?\n<a\s+name=["']bahasa-indonesia["']><\/a>/i,
    /\r?\n##\s+Bahasa Indonesia\b/i
  ];
  for (const rx of markers) {
    const match = rx.exec(content);
    if (match && match.index > 300) {
      const before = content.slice(0, match.index).trimEnd();
      let indoSection = content.slice(match.index).trimStart();
      let trailingOrch = '';

      // Preserve top-level Orchestration & Integration section if it appears after Bahasa Indonesia
      const orchRx = /\r?\n(##\s+(?:Orchestration & Integration|Integrasi Orkestrasi)[\s\S]*)$/i;
      const orchMatch = orchRx.exec(indoSection);
      if (orchMatch) {
        trailingOrch = '\n\n' + orchMatch[1].trim();
        indoSection = indoSection.slice(0, orchMatch.index).trimEnd();
      }
      return { before, indoSection, trailingOrch };
    }
  }
  return null;
}

function extractLargeBlueprints(content, skillName, minLines = 30, startIndex = 0) {
  const blockRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  const extracted = [];
  let result = '';
  let lastIndex = 0;
  let match;
  let bpIndex = startIndex;

  while ((match = blockRegex.exec(content)) !== null) {
    const lang = (match[1] || 'text').trim();
    const body = match[2];
    const lineCount = body.trim().split(/\r?\n/).length;

    if (lineCount >= minLines) {
      bpIndex++;
      const beforeBlock = content.slice(Math.max(0, match.index - 240), match.index);
      const headingMatches = [...beforeBlock.matchAll(/#{2,4}\s+([^\r\n]+)/g)];
      const title = headingMatches.length > 0 ? headingMatches[headingMatches.length - 1][1].trim() : `Blueprint ${bpIndex}`;

      extracted.push({
        index: bpIndex,
        title,
        lang: lang || 'text',
        lineCount,
        rawBlock: match[0]
      });

      const pointer = `> **Code Blueprint #${bpIndex}** (\`${lang || 'text'}\`, ${lineCount} lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-${bpIndex}).`;
      result += content.slice(lastIndex, match.index) + pointer;
      lastIndex = match.index + match[0].length;
    }
  }

  if (extracted.length === 0) {
    return null;
  }

  result += content.slice(lastIndex);
  const blueprintDoc = [
    `# ${skillName} — Code Blueprints`,
    '',
    'Production code templates offloaded via Progressive Disclosure from `SKILL.md`.',
    '',
    ...extracted.flatMap((bp) => [
      `<a name="blueprint-${bp.index}"></a>`,
      `## Blueprint ${bp.index}: ${bp.title}`,
      '',
      bp.rawBlock,
      ''
    ])
  ].join('\n');

  return { compacted: result, blueprintDoc, extractedCount: extracted.length };
}

export function stripRedundantBoilerplate(content) {
  return content
    .replace(/\r?\n###?\s*Sovereign Execution, Token Efficiency & Invariants[\s\S]*?(?=\r?\n---|\r?\n<a\s+name=["']bahasa-indonesia["']|\r?\n##\s+Bahasa Indonesia|$)/gi, '')
    .replace(/\r?\n###?\s*Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian[\s\S]*?(?=\r?\n---|\r?\n##\s+|$)/gi, '')
    .replace(/(\r?\n---){2,}/g, '\n---')
    .replace(/\n{4,}/g, '\n\n\n');
}

export async function compactSkill(skillName, options = {}) {
  const apply = Boolean(options.apply);
  const extractBlueprints = Boolean(options.extractBlueprints);
  const stripBoilerplate = Boolean(options.stripBoilerplate);
  const minLines = Number(options.minLines) || 30;
  const skillDir = path.join(SKILLS_DIR, skillName);
  const skillPath = path.join(skillDir, 'SKILL.md');
  const raw = await fs.readFile(skillPath, 'utf8');

  let working = raw;
  let idDoc = null;
  let bpDoc = null;
  let extractedBlueprints = 0;

  if (!working.includes('references/id.md')) {
    const split = splitIndonesianSection(working);
    if (split && split.indoSection.length >= 1500) {
      const pointerSection = `\n\n---\n\n<a name="bahasa-indonesia"></a>\n## Bahasa Indonesia\n\nPanduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill \`${skillName}\` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).${split.trailingOrch || ''}\n`;
      working = split.before + pointerSection;
      idDoc = `# ${skillName} — Referensi Bahasa Indonesia\n\n${split.indoSection}\n`;
    }
  }

  if (stripBoilerplate) {
    working = stripRedundantBoilerplate(working);
  }

  let existingBp = '';
  let existingMaxBp = 0;
  const bpPath = path.join(skillDir, 'references', 'blueprints.md');
  try {
    existingBp = await fs.readFile(bpPath, 'utf8');
    for (const m of existingBp.matchAll(/name="blueprint-(\d+)"/g)) {
      existingMaxBp = Math.max(existingMaxBp, Number(m[1]));
    }
  } catch (err) {
    void err;
  }

  if (extractBlueprints) {
    const bpRes = extractLargeBlueprints(working, skillName, minLines, existingMaxBp);
    if (bpRes) {
      working = bpRes.compacted;
      bpDoc = bpRes.blueprintDoc;
      extractedBlueprints = bpRes.extractedCount;
    }
  }

  const savedBytes = raw.length - working.length;
  if (savedBytes <= 200 && !bpDoc && !idDoc) {
    const alreadyCompacted = raw.includes('references/id.md') || raw.includes('references/blueprints.md');
    return {
      skill: skillName,
      status: alreadyCompacted ? 'ALREADY_COMPACTED' : 'SKIPPED_BELOW_THRESHOLD',
      beforeBytes: raw.length,
      afterBytes: raw.length,
      savedBytes: 0,
      extractedBlueprints: 0
    };
  }

  if (apply && savedBytes > 200) {
    const refDir = path.join(skillDir, 'references');
    await fs.mkdir(refDir, { recursive: true });
    if (idDoc) {
      await fs.writeFile(path.join(refDir, 'id.md'), idDoc, 'utf8');
    }
    if (bpDoc) {
      const nextBpDoc = existingBp
        ? `${existingBp.trimEnd()}\n\n${bpDoc.split('\n').slice(4).join('\n')}`
        : bpDoc;
      await fs.writeFile(bpPath, nextBpDoc, 'utf8');
    }
    await fs.writeFile(skillPath, working, 'utf8');

    const cursorSkillDir = path.join(PLUGIN_ROOT, '.cursor', 'skills', skillName);
    try {
      await fs.mkdir(cursorSkillDir, { recursive: true });
      await fs.writeFile(path.join(cursorSkillDir, 'SKILL.md'), working, 'utf8');
    } catch (mirrorErr) {
      void mirrorErr;
    }
  }

  return {
    skill: skillName,
    status: apply ? 'COMPACTED' : 'DRY_RUN_CANDIDATE',
    beforeBytes: raw.length,
    afterBytes: working.length,
    savedBytes,
    savedTokensApprox: Math.round(savedBytes / 4),
    extractedBlueprints
  };
}

export async function runCompactSkills(options = {}) {
  const apply = Boolean(options.apply);
  const topN = Number(options.top) || 10;
  const singleSkill = options.skill || null;
  const extractBlueprints = Boolean(options.extractBlueprints);
  const stripBoilerplate = Boolean(options.stripBoilerplate);
  const minLines = Number(options.minLines) || 30;

  const targetSkills = singleSkill
    ? [singleSkill]
    : (await Promise.all(
        (await fs.readdir(SKILLS_DIR, { withFileTypes: true }))
          .filter((d) => d.isDirectory())
          .map(async (d) => {
            const st = await fs.stat(path.join(SKILLS_DIR, d.name, 'SKILL.md')).catch(() => ({ size: 0 }));
            return { name: d.name, size: st.size };
          })
      ))
        .sort((a, b) => b.size - a.size)
        .slice(0, topN)
        .map((x) => x.name);

  const results = [];
  for (const name of targetSkills) {
    results.push(await compactSkill(name, { apply, extractBlueprints, stripBoilerplate, minLines }));
  }

  const totalSavedBytes = results.reduce((sum, r) => sum + (r.savedBytes || 0), 0);
  return {
    apply,
    processed: results.length,
    totalSavedBytes,
    totalSavedTokensApprox: Math.round(totalSavedBytes / 4),
    results
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith('compact-skills.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const extractBlueprints = args.includes('--extract-blueprints');
  const stripBoilerplate = args.includes('--strip-boilerplate');
  const topIdx = args.indexOf('--top');
  const top = topIdx !== -1 ? parseInt(args[topIdx + 1], 10) : 10;
  const minLinesIdx = args.indexOf('--min-lines');
  const minLines = minLinesIdx !== -1 ? parseInt(args[minLinesIdx + 1], 10) : 30;
  const skillIdx = args.indexOf('--skill');
  const skill = skillIdx !== -1 ? args[skillIdx + 1] : null;

  runCompactSkills({ apply, top, skill, extractBlueprints, stripBoilerplate, minLines }).then((report) => {
    console.log(`\n📦 Vibes-Plug Progressive Disclosure Compactor (${apply ? 'APPLY' : 'DRY-RUN'})`);
    console.log('------------------------------------------------------------');
    for (const r of report.results) {
      const bpTag = r.extractedBlueprints ? ` [${r.extractedBlueprints} blueprints]` : '';
      console.log(`  • ${r.skill.padEnd(32)} ${r.status.padEnd(22)} -${r.savedTokensApprox || 0} tokens${bpTag}`);
    }
    console.log('------------------------------------------------------------');
    console.log(`Total Saved: ~${report.totalSavedTokensApprox.toLocaleString()} tokens (${(report.totalSavedBytes / 1024).toFixed(1)} KB)\n`);
  });
}
