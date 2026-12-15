import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ECOSYSTEM_META } from './lib/metadata.mjs';
import { DOMAIN_CATEGORIES, SKILL_DOMAIN_MAP } from './lib/domain-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const skillsDir = path.join(PLUGIN_ROOT, 'skills');
const dirs = fs.readdirSync(skillsDir).filter(f => fs.statSync(path.join(skillsDir, f)).isDirectory());

const skills = [];

for (const dir of dirs.sort()) {
  const skillFile = path.join(skillsDir, dir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) continue;
  const content = fs.readFileSync(skillFile, 'utf8');
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) continue;
  const fm = fmMatch[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  const versionMatch = fm.match(/^version:\s*["']?([^"'\r\n]+)["']?$/m);
  const authorMatch = fm.match(/^author:\s*["']?([^"'\r\n]+)["']?$/m);

  const name = nameMatch ? nameMatch[1].trim() : dir;
  let description = descMatch ? descMatch[1].trim() : '';
  if (description.startsWith('"') && description.endsWith('"')) {
    description = description.slice(1, -1);
  } else if (description.startsWith("'") && description.endsWith("'")) {
    description = description.slice(1, -1);
  }

  const version = versionMatch ? versionMatch[1].trim() : ECOSYSTEM_META.version;
  const author = authorMatch ? authorMatch[1].trim() : 'Roedy Rustam';

  skills.push({ name, description, version, author });
}

console.log(`Parsed ${skills.length} skills.`);

const catalogJson = {
  total: skills.length,
  skills
};
fs.writeFileSync(path.join(PLUGIN_ROOT, 'CATALOG.json'), JSON.stringify(catalogJson, null, 2) + '\n', 'utf8');
console.log('✅ Updated CATALOG.json');

let catalogMd = `# Vibes-Plug Skills Catalog (${skills.length} Skills)\n\n*Universal AI Agent Swarm Architecture (v${ECOSYSTEM_META.version})*\n\n| Skill Name | Version | Description |\n| :--- | :---: | :--- |\n`;

for (const s of skills) {
  const safeDesc = s.description.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
  catalogMd += `| \`${s.name}\` | \`${s.version}\` | ${safeDesc} |\n`;
}

fs.writeFileSync(path.join(PLUGIN_ROOT, 'CATALOG.md'), catalogMd, 'utf8');
console.log('✅ Updated CATALOG.md');

// Synchronize showcase/skills-data.js with the exact skills registry
const showcaseData = skills.map((s) => {
  const domain = SKILL_DOMAIN_MAP[s.name] || 'data';
  const cat = DOMAIN_CATEGORIES[domain] || DOMAIN_CATEGORIES.data;
  const parts = s.description.split(/\s+\/\s+/);
  const summaryEn = (parts[0] || s.description).trim();
  const rawId = (parts[1] || summaryEn).trim();
  const summaryId = rawId.endsWith('.') ? rawId : `${rawId}.`;
  const tags = [...new Set([
    ...s.name.split('-').filter((tok) => tok && tok !== 'expert' && tok !== 'pro'),
    domain
  ])];

  return {
    name: s.name,
    domain,
    domainLabel: cat.label,
    domainColor: cat.color,
    domainIcon: cat.icon,
    version: s.version,
    author: s.author,
    trigger: `@${s.name}`,
    summaryEn,
    summaryId,
    tags
  };
});

const showcaseFile = `/**\n * Vibes-Plug ${skills.length} Verified Skills Registry\n * Auto-synchronized dataset for Public Web Showcase & Interactive Explorer\n */\n\nexport const SKILLS_DATA = ${JSON.stringify(showcaseData, null, 2)};\n`;
fs.writeFileSync(path.join(PLUGIN_ROOT, 'showcase', 'skills-data.js'), showcaseFile, 'utf8');
console.log('✅ Updated showcase/skills-data.js');
