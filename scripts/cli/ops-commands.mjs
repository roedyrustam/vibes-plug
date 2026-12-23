/**
 * scripts/cli/ops-commands.mjs
 * Ecosystem validation, anti-slop audit, version bump, diagnostics, hooks, sync, and catalog export.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { ECOSYSTEM_META } from '../lib/metadata.mjs';

export async function runValidate(pluginRoot) {
  console.log('Running ecosystem validation...\n');
  try {
    execFileSync('node', [path.join(pluginRoot, 'scripts', 'validate-skills.mjs')], { stdio: 'inherit' });
  } catch (err) {
    void err;
  }
}

export async function runAudit(pluginRoot, auditArgs = []) {
  try {
    execFileSync('node', [path.join(pluginRoot, 'scripts', 'check-anti-slop.mjs'), ...auditArgs], { stdio: 'inherit' });
  } catch (err) {
    void err;
  }
}

export async function runVersion(pluginRoot, action, type) {
  const pkgPath = path.join(pluginRoot, 'package.json');
  const pluginJsonPath = path.join(pluginRoot, 'plugin.json');
  const changelogPath = path.join(pluginRoot, 'CHANGELOG.md');
  const vivesMjsPath = path.join(pluginRoot, 'cli', 'vibes.mjs');

  try {
    const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'));
    const current = pkg.version;
    const [major, minor, patch] = current.split('.').map(Number);

    if (!action || action === 'current') {
      console.log(`📦 Current version: v${current}`);
      return;
    }
    if (action !== 'bump') {
      console.error('❌ Usage: vibes version current  OR  vibes version bump <major|minor|patch>');
      process.exit(1);
    }

    let next;
    if (type === 'major') next = `${major + 1}.0.0`;
    else if (type === 'minor') next = `${major}.${minor + 1}.0`;
    else if (type === 'patch') next = `${major}.${minor}.${patch + 1}`;
    else {
      console.error('❌ Bump type must be: major | minor | patch');
      process.exit(1);
    }

    const files = [
      { path: pkgPath, from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: pluginJsonPath, from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(pluginRoot, 'gemini-extension.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(pluginRoot, '.codex-plugin', 'plugin.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(pluginRoot, '.claude-plugin', 'plugin.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(pluginRoot, '.cursor-plugin', 'plugin.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: vivesMjsPath, from: `CLI (v${current})`, to: `CLI (v${next})` },
      { path: path.join(pluginRoot, 'cli', 'mcp-server.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(pluginRoot, 'scripts', 'studio-server.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(pluginRoot, 'extensions', 'vscode', 'package.json'), from: `"version": "${current}"`, to: `"version": "${next}"` }
    ];

    for (const { path: filePath, from, to } of files) {
      const raw = await fs.readFile(filePath, 'utf8');
      if (raw.includes(from)) {
        await fs.writeFile(filePath, raw.replaceAll(from, to), 'utf8');
        console.log(`  ✅ Updated: ${path.basename(filePath)}  ${current} → ${next}`);
      }
    }

    const today = new Date().toISOString().split('T')[0];
    const entry = `## [${next}] - ${today}\n\n### Changed\n- Version bumped from ${current} to ${next}\n\n---\n\n`;
    const changelog = await fs.readFile(changelogPath, 'utf8');
    const insertIdx = changelog.indexOf('## [');
    await fs.writeFile(changelogPath, changelog.slice(0, insertIdx) + entry + changelog.slice(insertIdx), 'utf8');
    console.log(`\n🎉 Version bumped: v${current} → v${next}`);
  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
  }
}

export async function runDoctor(pluginRoot, autoFix = false) {
  console.log(`\n🧬 Vibes-Plug Doctor — Running diagnostics${autoFix ? ' (with auto-fix enabled)' : ''}...\n`);
  const checks = [];
  const nodeVersion = process.versions.node;
  const nodeMajor = parseInt(nodeVersion.split('.')[0], 10);
  checks.push(nodeMajor >= 18
    ? `✅ Node.js v${nodeVersion} (>= 18 required)`
    : `❌ Node.js v${nodeVersion} is too old. Please upgrade to v18+`);

  const npxBin = path.join(path.dirname(process.execPath), process.platform === 'win32' ? 'npx.cmd' : 'npx');
  const skillsDir = path.join(pluginRoot, 'skills');
  const localAgentsDir = path.join(process.cwd(), '.agents');
  const localSkillsDir = path.join(localAgentsDir, 'skills');
  const cachePrefixPath = path.join(pluginRoot, '.cache-prefix.json');
  const pkgPath = path.join(pluginRoot, 'package.json');

  const [npxOk, skillsEntries, inquirerOk, localExists, cacheExists, pkgRaw] = await Promise.all([
    fs.access(npxBin).then(() => true).catch(async () => {
      try {
        const { execFile } = await import('node:child_process');
        const { promisify } = await import('node:util');
        await promisify(execFile)(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--version'], { timeout: 3000, shell: process.platform === 'win32' });
        return true;
      } catch {
        return false;
      }
    }),
    fs.readdir(skillsDir, { withFileTypes: true }).catch(() => null),
    fs.access(path.join(pluginRoot, 'node_modules', '@inquirer', 'prompts', 'package.json')).then(() => true).catch(() => false),
    fs.access(localSkillsDir).then(() => true).catch(() => false),
    fs.access(cachePrefixPath).then(() => true).catch(() => false),
    fs.readFile(pkgPath, 'utf8')
  ]);

  checks.push(npxOk ? '✅ npx is available' : '❌ npx not found. Install Node.js from https://nodejs.org');
  if (skillsEntries) {
    const count = skillsEntries.filter((d) => d.isDirectory()).length;
    checks.push(`✅ Global skills registry: ${count} skills found`);
  } else {
    checks.push('❌ Skills directory missing!');
  }
  checks.push(inquirerOk ? '✅ @inquirer/prompts is installed' : '⚠️  @inquirer/prompts not found (optional TUI)');

  if (localExists) {
    const localCount = (await fs.readdir(localSkillsDir, { withFileTypes: true })).filter((d) => d.isDirectory()).length;
    checks.push(`✅ Local project: ${localCount} skill(s) installed in .agents/skills/`);
  } else if (autoFix) {
    await Promise.all([
      fs.mkdir(path.join(localAgentsDir, 'skills'), { recursive: true }),
      fs.mkdir(path.join(localAgentsDir, 'graph'), { recursive: true }),
      fs.mkdir(path.join(localAgentsDir, 'telemetry'), { recursive: true })
    ]);
    checks.push('🛠️  [FIXED] Scaffolded .agents/ directory');
  } else {
    checks.push('ℹ️  No local .agents/skills/ found (run vibes doctor --fix or vibes pack fullstack)');
  }

  const skillCount = skillsEntries ? skillsEntries.filter((d) => d.isDirectory()).length : 0;
  if (cacheExists) {
    try {
      const cacheData = JSON.parse(await fs.readFile(cachePrefixPath, 'utf8'));
      const domainsSorted = Object.values(cacheData.domains || {}).every(
        (arr) => Array.isArray(arr) && arr.every((v, i) => i === 0 || arr[i - 1].localeCompare(v) <= 0)
      );
      checks.push(domainsSorted && cacheData.totalSkills === skillCount
        ? `✅ Prompt cache prefix locked (${cacheData.totalSkills} skills)`
        : '⚠️  .cache-prefix.json drifted (run vibes doctor --fix)');
    } catch {
      checks.push('⚠️  .cache-prefix.json unreadable');
    }
  } else {
    checks.push('⚠️  Prompt cache prefix missing');
  }

  try {
    const slicesData = JSON.parse(await fs.readFile(path.join(pluginRoot, '.skill-slices.json'), 'utf8'));
    checks.push(slicesData.totalSkills === skillCount && slicesData.contentDigest
      ? `✅ Skill micro-slices synchronized (${slicesData.totalSkills} slices)`
      : 'ℹ️  .skill-slices.json drifted');
  } catch {
    checks.push('⚠️  .skill-slices.json missing');
  }

  try {
    const mcpCfg = JSON.parse(await fs.readFile(path.join(pluginRoot, 'mcp.json'), 'utf8'));
    const serverArgs = mcpCfg?.mcpServers?.['vibes-plug-tools']?.args || [];
    const idx = serverArgs.indexOf('--profile');
    const configuredProfile = idx !== -1 && serverArgs[idx + 1] ? serverArgs[idx + 1] : 'full';
    checks.push(`✅ MCP server profile: '${configuredProfile}'`);
  } catch {
    checks.push('⚠️  mcp.json unreadable or missing');
  }

  try {
    const { runVerifySync } = await import('../verify-sync.mjs');
    const syncReport = runVerifySync();
    checks.push(syncReport.passed
      ? `✅ Metadata sync verified (v${syncReport.version}, ${syncReport.skillCount} skills, ${syncReport.subagentCount} subagents)`
      : `⚠️  Metadata drift detected (${syncReport.violations.length} issue(s))`);
  } catch (err) {
    void err;
  }

  checks.push(`📦 vibes-plug version: v${JSON.parse(pkgRaw).version}`);
  checks.forEach((c) => console.log('  ' + c));
  const failed = checks.filter((c) => c.startsWith('❌')).length;
  console.log(failed > 0 ? `\n🚨 ${failed} issue(s) found.` : '\n🎉 All checks passed!');
}

export async function runHooks(action) {
  const { installGitHook, removeGitHook, checkHookStatus } = await import('../git-hook-installer.mjs');
  try {
    if (!action || action === 'install') {
      const res = await installGitHook(process.cwd());
      console.log(`\n✅ ${res.message}\n📂 Hook location: ${res.hookPath}`);
    } else if (action === 'remove') {
      const res = await removeGitHook(process.cwd());
      console.log(`\n✅ ${res.message}`);
    } else if (action === 'status') {
      const status = await checkHookStatus(process.cwd());
      console.log('\n🪝 Vibes-Plug Git Pre-Commit Hook Status:');
      console.log(`  Git Repository   : ${status.isGitRepo ? 'Yes' : 'No'}`);
      console.log(`  Hook Installed   : ${status.installed ? 'Yes' : 'No'}`);
      console.log(`  Managed by Vibes : ${status.managedByVibes ? 'Yes' : 'No'}`);
      if (status.hookPath) console.log(`  Hook Location    : ${status.hookPath}`);
      console.log(`  Status Message   : ${status.message}\n`);
    } else {
      console.error('❌ Usage: vibes hooks [install|remove|status]');
      process.exit(1);
    }
  } catch (err) {
    console.error(`❌ Error managing hooks: ${err.message}`);
    process.exit(1);
  }
}

export async function runSync(pluginRoot) {
  console.log('\n🔄 Vibes-Plug Cross-IDE Rule Synchronizer Check...\n');
  const skillsDir = path.join(pluginRoot, 'skills');
  const entries = await fs.readdir(skillsDir, { withFileTypes: true }).catch(() => []);
  console.log(`  ✅ Global Registry: ${entries.filter((e) => e.isDirectory()).length} skills detected.`);

  const checkFiles = [
    { name: 'Antigravity (AGENTS.md)', file: path.join(pluginRoot, 'AGENTS.md') },
    { name: 'Claude Code (CLAUDE.md)', file: path.join(pluginRoot, 'CLAUDE.md') },
    { name: 'Cursor IDE (.cursorrules)', file: path.join(pluginRoot, '.cursorrules') },
    { name: 'OpenAI Codex (CODEX.md)', file: path.join(pluginRoot, 'CODEX.md') },
    { name: 'Cursor Rules (.cursor/rules/vibes-plug-core.mdc)', file: path.join(pluginRoot, '.cursor', 'rules', 'vibes-plug-core.mdc') },
    { name: 'Claude Rules (.claude/rules/vibes-plug-core.md)', file: path.join(pluginRoot, '.claude', 'rules', 'vibes-plug-core.md') },
    { name: 'Codex Rules (.codex/rules/vibes-plug-core.md)', file: path.join(pluginRoot, '.codex', 'rules', 'vibes-plug-core.md') }
  ];

  for (const item of checkFiles) {
    try {
      const content = await fs.readFile(item.file, 'utf8');
      const ok = /anti-slop/i.test(content) && /160|skills/i.test(content);
      console.log(ok ? `  ✅ ${item.name}: synchronized.` : `  ⚠️  ${item.name}: outdated rules.`);
    } catch {
      console.log(`  ℹ️  ${item.name}: not found.`);
    }
  }
}

export async function runDocs(pluginRoot, format = 'markdown', outputFile) {
  try {
    if (format === 'llms') {
      spawnSync(process.execPath, [path.join(pluginRoot, 'scripts', 'generate-llms-txt.mjs')], { stdio: 'inherit' });
      return;
    }

    const skillsDir = path.join(pluginRoot, 'skills');
    const skillDirs = (await fs.readdir(skillsDir, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();

    const catalog = (await Promise.all(skillDirs.map(async (skillName) => {
      try {
        const handle = await fs.open(path.join(skillsDir, skillName, 'SKILL.md'), 'r');
        try {
          const buf = Buffer.alloc(1536);
          const { bytesRead } = await handle.read(buf, 0, 1536, 0);
          const head = buf.toString('utf8', 0, bytesRead);
          const descMatch = head.match(/description:\s*["']?([^"'\n\r]+)/);
          const versionMatch = head.match(/version:\s*["']?([^"'\n\r]+)/);
          const authorMatch = head.match(/author:\s*["']?([^"'\n\r]+)/);
          return {
            name: skillName,
            description: descMatch ? descMatch[1].trim() : '',
            version: versionMatch ? versionMatch[1].trim() : ECOSYSTEM_META.version,
            author: authorMatch ? authorMatch[1].trim() : 'Roedy Rustam'
          };
        } finally {
          await handle.close();
        }
      } catch {
        return null;
      }
    }))).filter(Boolean);

    if (format === 'json') {
      const jsonOutput = JSON.stringify({ total: catalog.length, skills: catalog }, null, 2);
      if (outputFile) await fs.writeFile(outputFile, jsonOutput, 'utf8');
      else console.log(jsonOutput);
      return;
    }

    let md = `# Vibes-Plug Skills Catalog (${catalog.length} Skills)\n\n*Cross-IDE Engineering Skills & Guardrails (v${ECOSYSTEM_META.version})*\n\n| Skill Name | Version | Description |\n| :--- | :---: | :--- |\n`;
    for (const item of catalog) {
      md += `| \`${item.name}\` | \`${item.version}\` | ${item.description.replace(/\\/g, '\\\\').replace(/\|/g, '\\|')} |\n`;
    }
    if (outputFile) {
      await fs.writeFile(outputFile, md, 'utf8');
      console.log(`\n📄 Exported Markdown catalog of ${catalog.length} skills to: ${outputFile}`);
    } else {
      console.log(`\n🌊 Vibes-Plug Skills Catalog (${catalog.length} Skills)\n`);
      console.log('| Skill Name | Version | Description |\n| :--- | :---: | :--- |');
      catalog.slice(0, 15).forEach((item) => console.log(`| \`${item.name}\` | \`${item.version}\` | ${item.description.slice(0, 70)}... |`));
      console.log(`\n... and ${catalog.length - 15} more skills.`);
    }
  } catch (err) {
    console.error(`\n❌ Error generating docs: ${err.message}`);
  }
}
