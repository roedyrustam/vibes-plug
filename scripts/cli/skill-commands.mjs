/**
 * scripts/cli/skill-commands.mjs
 * Skill creation, local injection, removal, search, recipes, domain packs, and TUI.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { ECOSYSTEM_META } from '../lib/metadata.mjs';
import { getDomainSkillMap, resolveSkillAlias } from '../lib/domain-catalog.mjs';

export const RECIPES = {
  'ai-stack': {
    description: 'Full AI/LLM integration stack with RAG, vector DB, and agent orchestration',
    skills: ['ai-llm-integration-expert', 'vector-db-rag-expert', 'vercel-ai-sdk-expert', 'ai-prompt-engineering-expert', 'multi-agent-orchestration']
  },
  'fullstack-pro': {
    description: 'Production-grade fullstack: Next.js 16, auth, DB, payments, testing',
    skills: ['nextjs-app-router-expert', 'authentication-identity-expert', 'database-orm-expert', 'payment-gateway-expert', 'e2e-testing-expert', 'error-resilience-expert']
  },
  'security-hardened': {
    description: 'Security-first stack: zero-trust, rate limiting, auth, GDPR compliance',
    skills: ['zero-trust-secret-vault', 'rate-limit-abuse-prevention', 'authentication-identity-expert', 'compliance-gdpr-privacy-expert', 'autonomous-red-teamer', 'supabase-security-expert']
  },
  'realtime-app': {
    description: 'Real-time collaboration: WebSockets, SSE, CRDTs, streaming',
    skills: ['realtime-collaboration-expert', 'sse-websocket-streaming-expert', 'state-management-expert', 'error-resilience-expert']
  },
  'mobile-first': {
    description: 'Mobile app stack: Expo, offline-first PWA, push notifications',
    skills: ['mobile-expo-expert', 'pwa-offline-first-expert', 'authentication-identity-expert', 'api-design-expert', 'email-notification-expert']
  },
  'data-platform': {
    description: 'Data engineering: ETL pipelines, visualization, telemetry, analytics',
    skills: ['data-pipeline-etl-expert', 'data-visualization-expert', 'data-telemetry-expert', 'search-engine-expert']
  },
  'agentic-commerce': {
    description: 'M2M Agentic Commerce: micro-economies, DOKU Checkout & SNAP BI, dual-rail settlement, and SaaS billing',
    skills: ['agentic-micro-economy-architect', 'agentic-m2m-settlement', 'doku-payment-gateway', 'saas-billing', 'payment-gateway-expert', 'formal-spec-z3-verifier']
  },
  'frontier-ai': {
    description: 'Frontier AI engineering: Gemini / Claude / OpenAI cascading, KV-cache locking, test-time compute, and MCP servers',
    skills: ['frontier-ai-models-expert', 'gemini-agent-booster', 'mcp-server-architect', 'kv-cache-prefix-optimizer', 'llm-finops-router', 'test-time-compute-optimizer']
  },
  'spec-driven-api': {
    description: 'Contract-first API engineering: TypeSpec, OpenAPI 3.1, BDD Gherkin, and API drift healing',
    skills: ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'formal-spec-z3-verifier', 'e2e-testing-expert']
  },
  'cloud-native': {
    description: 'Resilient Cloud & CI/CD: Docker containerization, GitHub Actions, cloud hosting, and self-healing telemetry',
    skills: ['ci-cd-devops-architect', 'docker-container-expert', 'cloud-hosting-expert', 'logging-error-tracking-expert', 'self-healing-cloud-orchestrator', 'anti-slop']
  },
  'ai-agent': {
    description: 'Multi-Agent Systems: MCP protocol, agentic memory, model routing, and structured reasoning',
    skills: ['multi-agent-orchestration', 'mcp-server-architect', 'ai-llm-integration-expert', 'frontier-ai-models-expert', 'agentic-memory-architect', 'pydantic-ai-expert', 'vector-db-rag-expert', 'anti-slop']
  },
  fintech: {
    description: 'FinTech, Billing & Payments: DOKU Checkout, SNAP BI standard, atomic idempotency, and SaaS subscriptions',
    skills: ['doku-payment-gateway', 'payment-gateway-expert', 'saas-billing', 'agentic-m2m-settlement', 'database-orm-expert', 'authentication-identity-expert', 'formal-spec-z3-verifier', 'anti-slop']
  },
  'sovereign-ecommerce': {
    description: 'E-Commerce: Next.js & catalog paired with DOKU MCP, M2M settlement, generative UI, and anti-slop',
    skills: ['ecommerce-expert', 'nextjs-app-router-expert', 'doku-payment-gateway', 'agentic-m2m-settlement', 'ephemeral-generative-ui-architect', 'anti-slop']
  },
  'generative-frontend': {
    description: 'Frontend Craft: React 19 & Tailwind v4 paired with generative UI, design cloner, and visual audit',
    skills: ['senior-frontend', 'tailwind-expert', 'ephemeral-generative-ui-architect', 'website-design-cloner', 'visual-ui-auditor', 'anti-slop']
  },
  'zero-trust-backend': {
    description: 'Hardened Backend: API & ORM paired with ReBAC FGA, PQC crypto, API drift healer, and Z3 verification',
    skills: ['js-backend-expert', 'database-orm-expert', 'fga-rebac-authorization-expert', 'post-quantum-crypto-migrator', 'autonomous-api-drift-healer', 'formal-spec-z3-verifier']
  }
};

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function runCreateSkill(pluginRoot, skillName) {
  if (!skillName) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes create-skill <skill-name>');
    process.exit(1);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName)) {
    console.error('❌ Error: Skill name must be in kebab-case (e.g., my-new-skill).');
    process.exit(1);
  }

  const targetDir = path.join(pluginRoot, 'skills', skillName);
  const templatePath = path.join(pluginRoot, 'templates', 'SKILL_TEMPLATE.md');

  try {
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (exists) {
      console.error(`❌ Error: Skill directory '${skillName}' already exists.`);
      process.exit(1);
    }
    await fs.mkdir(targetDir, { recursive: true });
    let templateContent = await fs.readFile(templatePath, 'utf8');
    templateContent = templateContent.replace(/skill-baru/g, skillName).replace(/\[Skill Name\]/g, skillName);
    await fs.writeFile(path.join(targetDir, 'SKILL.md'), templateContent, 'utf8');
    console.log(`\n🎉 Scaffolded new skill: ${skillName}\n📂 Location: skills/${skillName}/SKILL.md`);
  } catch (err) {
    console.error(`\n❌ Error creating skill: ${err.message}`);
  }
}

export async function runCreateMcp(serverName) {
  if (!serverName || !/^[a-zA-Z][a-zA-Z0-9-_]{0,63}$/.test(serverName)) {
    console.error('❌ Error: MCP Server name is required.');
    console.log('Usage: vibes create-mcp <server-name>');
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), serverName);
  const exists = await fs.access(targetDir).then(() => true).catch(() => false);
  if (exists) {
    console.error(`❌ Error: Directory '${serverName}' already exists.`);
    process.exit(1);
  }

  try {
    await fs.mkdir(path.join(targetDir, 'src'), { recursive: true });
    const className = `${serverName.replace(/[^a-zA-Z0-9]/g, '')}Server`;
    const filesToCreate = {
      'package.json': JSON.stringify({
        name: serverName,
        version: '1.0.0',
        description: 'MCP Server generated by vibes-plug',
        type: 'module',
        bin: { [serverName]: './build/index.js' },
        scripts: { build: 'tsc', start: 'node build/index.js' },
        dependencies: { '@modelcontextprotocol/sdk': 'latest', zod: '^4.0.0' },
        devDependencies: { '@types/node': '^22.0.0', typescript: '^5.8.0' }
      }, null, 2),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          outDir: './build',
          rootDir: './src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true
        },
        include: ['src/**/*']
      }, null, 2),
      'src/index.ts': `#!/usr/bin/env node\nimport { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";\nimport { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";\nimport { z } from "zod";\n\nexport class ${className} {\n  private server = new McpServer({ name: "${serverName}", version: "1.0.0" });\n\n  constructor() {\n    this.server.registerTool("hello_world", {\n      description: "A simple hello world tool",\n      inputSchema: { name: z.string() }\n    }, async ({ name }) => ({\n      content: [{ type: "text", text: \`Hello, \${name}! Welcome to ${serverName}.\` }]\n    }));\n  }\n\n  async run() {\n    await this.server.connect(new StdioServerTransport());\n    console.error("${serverName} MCP server running on stdio");\n  }\n}\n\nnew ${className}().run().catch(console.error);\n`
    };
    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }
    console.log(`\n🎉 MCP Server scaffolded successfully in ./${serverName}`);
  } catch (err) {
    console.error(`\n❌ Error creating MCP Server: ${err.message}`);
  }
}

export async function runAddSkill(pluginRoot, rawSkillName) {
  if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes add <skill-name>');
    process.exit(1);
  }

  const { canonical: skillName, aliased, original } = resolveSkillAlias(rawSkillName);
  if (aliased) console.log(`ℹ️  Resolved legacy alias '${original}' -> '${skillName}'.`);
  const sourceDir = path.join(pluginRoot, 'skills', skillName);

  try {
    const exists = await fs.access(sourceDir).then(() => true).catch(() => false);
    if (!exists) {
      console.error(`❌ Error: Skill '${skillName}' not found in vibes-plug global registry.`);
      process.exit(1);
    }
    const targetBaseDir = path.join(process.cwd(), '.agents', 'skills');
    const targetDir = path.join(targetBaseDir, skillName);
    await fs.mkdir(targetBaseDir, { recursive: true });
    await fs.cp(sourceDir, targetDir, { recursive: true });
    console.log(`\n🎉 Successfully added '${skillName}' -> .agents/skills/${skillName}/SKILL.md`);
  } catch (err) {
    console.error(`\n❌ Error adding skill: ${err.message}`);
  }
}

export async function runRemoveSkill(skillName) {
  if (!skillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skillName)) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes remove <skill-name>');
    process.exit(1);
  }
  const targetDir = path.join(process.cwd(), '.agents', 'skills', skillName);
  try {
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (!exists) {
      console.error(`❌ Skill '${skillName}' is not installed in this project.`);
      process.exit(1);
    }
    await fs.rm(targetDir, { recursive: true, force: true });
    console.log(`\n✅ Successfully removed '${skillName}' from your local project.`);
  } catch (err) {
    console.error(`\n❌ Error removing skill: ${err.message}`);
  }
}

export async function runListSkills(pluginRoot, filter) {
  try {
    const skillsDir = path.join(pluginRoot, 'skills');
    const entries = await fs.readdir(skillsDir, { withFileTypes: true });
    const allSkills = entries.filter((d) => d.isDirectory()).map((d) => d.name).sort();

    const localAgentsDir = path.join(process.cwd(), '.agents', 'skills');
    const localSkills = new Set();
    if (await fs.access(localAgentsDir).then(() => true).catch(() => false)) {
      const localEntries = await fs.readdir(localAgentsDir, { withFileTypes: true });
      localEntries.filter((d) => d.isDirectory()).forEach((d) => localSkills.add(d.name));
    }

    const filtered = filter ? allSkills.filter((s) => s.includes(filter.toLowerCase())) : allSkills;
    if (filtered.length === 0) {
      console.log(`❌ No skills found matching "${filter}".`);
      return;
    }

    console.log(`\n🌊 Vibes-Plug Registry — ${filter ? `Skills matching "${filter}"` : 'All Available Skills'}`);
    console.log(`📊 ${filtered.length} skill(s) found | ✅ = installed locally\n`);
    filtered.forEach((skill) => console.log(`  • ${skill}${localSkills.has(skill) ? ' ✅' : ''}`));
  } catch (err) {
    console.error(`\n❌ Error listing skills: ${err.message}`);
  }
}

export async function runSkillInfo(pluginRoot, rawSkillName) {
  if (!rawSkillName) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes skill info <skill-name>');
    process.exit(1);
  }
  const { canonical: skillName, aliased, original } = resolveSkillAlias(rawSkillName);
  if (aliased) console.log(`ℹ️  Resolved legacy alias '${original}' -> '${skillName}'.`);
  const skillPath = path.join(pluginRoot, 'skills', skillName, 'SKILL.md');
  try {
    const content = await fs.readFile(skillPath, 'utf8');
    const fmMatch = content.match(/---[\r\n]+([\s\S]*?)[\r\n]+---/);
    if (!fmMatch) {
      console.error(`❌ Skill '${skillName}' has no frontmatter.`);
      process.exit(1);
    }
    const fm = fmMatch[1];
    const get = (key) => { const m = fm.match(new RegExp(`${key}:\\s*["']?([^"'\\n]+)["']?`)); return m ? m[1].trim() : 'N/A'; };
    const orchMatch = content.match(/## (?:Orchestration & Integration|Integrasi Orkestrasi)[\r\n]+([\s\S]*?)(?=\n##|$)/);
    const orchText = orchMatch ? orchMatch[1].trim().split('\n').slice(0, 5).join('\n') : 'N/A';
    const isLocal = await fs.access(path.join(process.cwd(), '.agents', 'skills', skillName)).then(() => true).catch(() => false);

    console.log(`\n📖 ${get('name')} (v${get('version')})`);
    console.log(`📝 ${get('description')}`);
    console.log(`👤 Author : ${get('author')}`);
    console.log(`📍 Status : ${isLocal ? '✅ Installed locally (.agents/skills/)' : '❌ Not installed in this project'}`);
    console.log(`\n🔗 Orchestration:\n${orchText}\n\n💡 To install: vibes add ${skillName}`);
  } catch {
    console.error(`❌ Skill '${skillName}' not found in the global registry.`);
  }
}

export async function runRecipe(pluginRoot, action, recipeName) {
  if (!action || action === 'list') {
    console.log('\n🧩 Available Vibes-Plug Recipes:\n');
    for (const [name, { description, skills }] of Object.entries(RECIPES)) {
      console.log(`  \x1b[36m${name}\x1b[0m\n    ${description}\n    Skills (${skills.length}): ${skills.join(', ')}\n`);
    }
    console.log('Usage: vibes recipe apply <recipe-name>');
    return;
  }

  if (action === 'apply') {
    if (!recipeName || !RECIPES[recipeName]) {
      console.error(`❌ Recipe '${recipeName || ''}' not found. Available: ${Object.keys(RECIPES).join(', ')}`);
      process.exit(1);
    }
    const recipe = RECIPES[recipeName];
    const targetAgentsDir = path.join(process.cwd(), '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });
    let installed = 0;
    let skipped = 0;
    for (const skill of recipe.skills) {
      const sourceDir = path.join(pluginRoot, 'skills', skill);
      const targetDir = path.join(targetAgentsDir, skill);
      if (await fs.access(targetDir).then(() => true).catch(() => false)) {
        skipped++;
      } else if (await fs.access(sourceDir).then(() => true).catch(() => false)) {
        await fs.cp(sourceDir, targetDir, { recursive: true });
        console.log(`  ✅ Installed: ${skill}`);
        installed++;
      }
    }
    console.log(`\n🎉 Recipe '${recipeName}' applied! ${installed} new, ${skipped} already installed.`);
    return;
  }
  console.error('❌ Usage: vibes recipe list  OR  vibes recipe apply <name>');
  process.exit(1);
}

export async function runSearch(pluginRoot, query) {
  if (!query) {
    console.error('❌ Error: Search query required.\nUsage: vibes search <query>');
    process.exit(1);
  }
  const skillsDir = path.join(pluginRoot, 'skills');
  const entries = await fs.readdir(skillsDir, { withFileTypes: true });
  const skills = entries.filter((d) => d.isDirectory()).map((d) => d.name);
  const safeQ = escapeRegExp(query.toLowerCase());
  const results = (await Promise.all(skills.map(async (skill) => {
    try {
      const content = await fs.readFile(path.join(skillsDir, skill, 'SKILL.md'), 'utf8');
      const score = (content.toLowerCase().match(new RegExp(safeQ, 'g')) || []).length;
      if (score > 0) {
        const descMatch = content.match(/description:\s*["']?([^"'\n]{10,120})/);
        return { skill, score, desc: descMatch ? descMatch[1].trim() : '' };
      }
    } catch (err) {
      void err;
    }
    return null;
  }))).filter(Boolean).sort((a, b) => b.score - a.score);

  if (results.length === 0) {
    console.log(`\n🔍 No skills found matching "${query}". Try: vibes list (${ECOSYSTEM_META.skillCount} skills).`);
    return;
  }
  console.log(`\n🔍 Found ${results.length} skill(s) matching "${query}":\n`);
  results.slice(0, 10).forEach(({ skill, score, desc }) => {
    console.log(`  \x1b[36m${skill}\x1b[0m  (relevance: ${score})`);
    if (desc) console.log(`    ${desc.slice(0, 100)}`);
  });
}

export async function runUi(pluginRoot) {
  let checkbox;
  let select;
  try {
    const prompts = await import('@inquirer/prompts');
    checkbox = prompts.checkbox;
    select = prompts.select;
  } catch {
    console.error('❌ Error: Interactive TUI requires @inquirer/prompts.');
    process.exit(1);
  }

  try {
    const skillsDir = path.join(pluginRoot, 'skills');
    const allSkills = (await fs.readdir(skillsDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    const mode = await select({
      message: 'Choose installation mode:',
      choices: [
        { name: '📦 Curated Recipe Bundles', value: 'recipe' },
        { name: '📂 Browse by Domain Category', value: 'domain' },
        { name: `🧩 Custom Selection (${allSkills.length} Skills)`, value: 'all' }
      ]
    });

    let selectedSkills = [];
    if (mode === 'recipe') {
      const chosen = await select({
        message: 'Select a curated recipe bundle:',
        choices: Object.entries(RECIPES).map(([name, r]) => ({ name: `${name} — ${r.description}`, value: name })),
        pageSize: 10
      });
      selectedSkills = RECIPES[chosen]?.skills || [];
    } else if (mode === 'domain') {
      const DOMAIN_SKILL_MAP = getDomainSkillMap();
      const chosenDomain = await select({
        message: 'Select domain category:',
        choices: Object.keys(DOMAIN_SKILL_MAP).map((d) => ({ name: `${d} (${DOMAIN_SKILL_MAP[d].length} Skills)`, value: d }))
      });
      const domainSkills = (DOMAIN_SKILL_MAP[chosenDomain] || []).filter((s) => allSkills.includes(s));
      selectedSkills = await checkbox({ message: 'Select skills:', choices: domainSkills.map((s) => ({ name: s, value: s })), pageSize: 15 });
    } else {
      selectedSkills = await checkbox({ message: 'Select AI skills:', choices: allSkills.map((s) => ({ name: s, value: s })), loop: false, pageSize: 15 });
    }

    if (!selectedSkills || selectedSkills.length === 0) return;
    const targetBaseDir = path.join(process.cwd(), '.agents', 'skills');
    await fs.mkdir(targetBaseDir, { recursive: true });
    let count = 0;
    for (const skill of selectedSkills) {
      const targetDir = path.join(targetBaseDir, skill);
      if (!(await fs.access(targetDir).then(() => true).catch(() => false))) {
        await fs.cp(path.join(skillsDir, skill), targetDir, { recursive: true });
        count++;
      }
    }
    console.log(`\n🎉 Successfully installed ${count} skill(s) into .agents/skills/`);
  } catch (err) {
    if (err.name === 'ExitPromptError') console.log('Interactive prompt cancelled.');
    else console.error(`\n❌ Error: ${err.message}`);
  }
}
