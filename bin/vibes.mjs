#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { ECOSYSTEM_META } from '../scripts/lib/metadata.mjs';
import { getDomainSkillMap, resolveSkillAlias } from '../scripts/lib/domain-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.join(__dirname, '..');

const args = process.argv.slice(2);
const command = args[0];

const rl = { close() {} };

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidIdentifier(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(value);
}

async function runInit(projectName) {
  if (!projectName || !isValidIdentifier(projectName)) {
    console.error('❌ Error: A valid alphanumeric project name is required.');
    console.log('Usage: vibes init <project-name>');
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), projectName);
  
  try {
    await fs.mkdir(targetDir);
    console.log(`\n📂 Created project directory: ${projectName}`);

    // Create standard Zero-To-Prod boilerplate
    const filesToCreate = {
      'README.md': `# ${projectName}\n\nProject initialized with Vibes-Plug Swarm Orchestrator.\n\n## Next Steps\nAsk your AI agent to begin **Phase 1: Discovery** using the \`zero-to-prod-orchestrator\` skill.\n`,
      'PROGRESS.md': `# 🚀 Zero to Prod - Progress Tracker\n\n- [ ] Phase 1: Discovery & PRD Architecture\n- [ ] Phase 2: Foundation & Project Structure\n- [ ] Phase 3: Database & Security Isolation\n- [ ] Phase 4: Backend & APIs\n- [ ] Phase 5: Frontend & User Interface\n- [ ] Phase 6: Testing & Quality Gate (TDD / Anti-Slop)\n- [ ] Phase 7: DevOps, Telemetry & CI/CD\n- [ ] Phase 8: Production Release & Post-Launch Validation\n`,
      'BLUEPRINT.md': `# 📐 System Blueprint & Architecture\n\n## 1. Architectural Topology\n\`\`\`\nClient (Web / Mobile) ──► Reverse Proxy / Gateway ──► Application Layer ──► Database / Cache\n\`\`\`\n\n## 2. Technology Stack Selection\n- **Runtime**: Node.js 24+ LTS / Bun 1.2+\n- **Frontend / Fullstack**: Next.js 16 App Router / React 19 / Hono\n- **Language**: TypeScript 5.8+ (Strict Mode)\n- **Styling**: Tailwind CSS v4 (@theme tokens)\n- **Database ORM**: Prisma 6 / Drizzle ORM\n- **Testing**: Vitest + Playwright E2E\n\n## 3. Architectural Decision Records (ADRs)\n- **ADR-001**: Contract-first API schema definition with automated TypeScript client codegen.\n- **ADR-002**: Stateless session tokens with short expiration and refresh rotation.\n- **ADR-003**: Deterministic KV-Cache prompt prefixing for sub-second AI orchestration.\n`,
      'PRD.md': `# 📋 ${projectName} - Product Requirements Document (PRD)\n\n## 1. Executive Summary & Vision\n- **Product Name**: ${projectName}\n- **Lifecycle**: 8-Phase Zero-To-Prod Swarm Lifecycle\n- **Target Audience**: Developers, enterprise teams, and end-users requiring high-velocity reliability.\n\n## 2. Core Functional Requirements\n- **F-01**: Secure identity management and session validation with RBAC.\n- **F-02**: Typed domain models with automated schema validation.\n- **F-03**: Resilient data mutations with transactional idempotency.\n- **F-04**: Real-time event propagation and responsive user interface state.\n\n## 3. Data Architecture Spec (PostgreSQL DDL)\n\`\`\`sql\nCREATE TABLE IF NOT EXISTS users (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email VARCHAR(255) UNIQUE NOT NULL,\n  role VARCHAR(32) NOT NULL DEFAULT 'user',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE INDEX idx_users_email ON users(email);\n\`\`\`\n\n## 4. API Interface Contract\n\`\`\`json\n{\n  "endpoint": "/api/v1/health",\n  "method": "GET",\n  "response": {\n    "status": "healthy",\n    "version": "1.0.0",\n    "timestamp": "ISO-8601"\n  }\n}\n\`\`\`\n\n## 5. Non-Functional Requirements (NFR Budgets)\n- **Latency**: P99 response time < 150ms.\n- **Quality**: Zero AI slop, zero placeholder stubs, 100% typed contracts.\n- **Accessibility**: WCAG 2.2 Level AA compliance.\n- **Security**: OWASP Top 10 hardened with atomic input sanitization.\n`
    };

    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }

    console.log('\n🎉 Project scaffolded successfully!');
    console.log('\nTo get started:');
    console.log(`  cd ${projectName}`);
    console.log('  Ask your AI (Claude/Cursor/Antigravity/Codex): "Begin phase 1 using zero-to-prod-orchestrator"');
    
  } catch (err) {
    console.error(`\n❌ Error creating project: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runWizard() {
  let select, input;
  try {
    const prompts = await import('@inquirer/prompts');
    select = prompts.select;
    input = prompts.input;
  } catch (err) {
    console.error('❌ Error: The Interactive Wizard requires the @inquirer/prompts package.');
    process.exit(1);
  }

  rl.close();

  console.log(`
╔══════════════════════════════════════════════════════════╗
║    🌊 Vibes-Plug Interactive Scaffolding Wizard          ║
║    Zero-to-Prod Sovereign Architecture (2026 Edition)    ║
╚══════════════════════════════════════════════════════════╝
`);

  try {
    const projectName = await input({
      message: 'Enter your project name (alphanumeric/kebab-case):',
      default: 'my-vibe-app',
      validate: (val) => {
        if (!isValidIdentifier(val)) return 'Must be a safe alphanumeric/kebab-case identifier.';
        return true;
      }
    });

    const targetDir = path.join(process.cwd(), projectName);
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (exists) {
      console.error(`❌ Error: Directory '${projectName}' already exists.`);
      process.exit(1);
    }

    const archetype = await select({
      message: 'Select project architecture archetype:',
      choices: [
        { name: '🏢 Multi-Tenant SaaS (Next.js 16, Supabase RLS, DOKU / Stripe Billing)', value: 'saas' },
        { name: '📜 Contract-First Spec-Driven API (Hono, TypeSpec, OpenAPI 3.1, BDD)', value: 'spec-api' },
        { name: '⚡ Fullstack Modern App (T3 / Next.js 16, tRPC, Drizzle / Prisma)', value: 'fullstack' },
        { name: '🛍️ E-Commerce & Agentic Commerce (Next.js, QRIS / Base, Medusa)', value: 'ecommerce' },
        { name: '📱 Cross-Platform Mobile App (React Native, Expo SDK 53, Router v4)', value: 'mobile' },
        { name: '🚀 High-Performance Backend API (Bun / Hono / Node.js 24+)', value: 'api' },
        { name: '🤖 Autonomous Multi-Agent AI System (MCP, Vector RAG, Memory, Cascade)', value: 'ai-agent' },
        { name: '💳 FinTech & Sovereign Payment Engine (SNAP BI, DOKU Checkout, Z3 Verifier)', value: 'fintech' },
        { name: '☁️ Cloud-Native Microservices (Docker Multi-Stage, GitHub Actions, Telemetry)', value: 'cloud-native' },
        { name: '🎯 Custom Tailored Stack (Choose components manually)', value: 'custom' }
      ]
    });

    let frontend = 'Next.js 16 (App Router)';
    let backend = 'Hono / Node.js 24+';
    let db = 'Drizzle ORM + PostgreSQL';
    let auth = 'Supabase Auth';
    let payment = 'None';
    let chosenSkills = [];

    if (archetype === 'custom') {
      frontend = await select({
        message: 'Select Frontend Framework (all scaffolded at @latest):',
        choices: [
          { name: 'Next.js 16+ App Router (React 19.2+ + Turbopack + Tailwind v4)', value: 'nextjs' },
          { name: 'Vite 8 + React 19.2+ SPA (Rolldown + Tailwind v4)', value: 'vite-react' },
          { name: 'Nuxt 4+ / Vue 3.5+ (Composition API + Pinia + Tailwind v4)', value: 'vue' },
          { name: 'SvelteKit 3+ (Svelte 5 Runes + Tailwind v4)', value: 'svelte' },
          { name: 'Astro 7+ (Islands Architecture + Live Content Collections)', value: 'astro' },
          { name: 'Angular 22+ (Zoneless Signals + Standalone + Vitest)', value: 'angular' },
          { name: 'SolidStart (SolidJS 2+ Fine-Grained Reactivity)', value: 'solid' },
          { name: 'HTMX 2.x + Alpine.js (Hypermedia HTML-over-the-Wire)', value: 'htmx' },
          { name: 'None (Pure Backend / Headless API)', value: 'none' }
        ]
      });

      backend = await select({
        message: 'Select Backend / Runtime:',
        choices: [
          { name: 'Hono v4 (Bun 1.2+ / Node 24+)', value: 'hono' },
          { name: 'Node.js Express 5 / Fastify 5', value: 'express' },
          { name: 'Go 1.25+ (Fiber / Echo / gRPC)', value: 'go' },
          { name: 'Python FastAPI 0.115+ (Pydantic v2)', value: 'python' },
          { name: 'Rust 2024 (Axum + SQLx)', value: 'rust' }
        ]
      });

      db = await select({
        message: 'Select Database & ORM:',
        choices: [
          { name: 'PostgreSQL + Drizzle ORM', value: 'drizzle' },
          { name: 'PostgreSQL + Prisma 6', value: 'prisma' },
          { name: 'Supabase (PostgreSQL + RLS)', value: 'supabase' },
          { name: 'None / In-Memory / SQLite', value: 'none' }
        ]
      });

      auth = await select({
        message: 'Select Authentication & Identity:',
        choices: [
          { name: 'Better-Auth / Auth.js', value: 'better-auth' },
          { name: 'Clerk Identity', value: 'clerk' },
          { name: 'Supabase Auth', value: 'supabase-auth' },
          { name: 'Custom JWT / Session Tokens', value: 'custom-jwt' }
        ]
      });

      payment = await select({
        message: 'Select Payment / Monetization:',
        choices: [
          { name: 'DOKU Payment Gateway (SNAP BI QRIS / VA)', value: 'doku' },
          { name: 'Stripe Billing', value: 'stripe' },
          { name: 'Agentic M2M Settlement (Fiat & Stablecoin)', value: 'm2m' },
          { name: 'None', value: 'none' }
        ]
      });

      const customSkillSet = new Set(['zero-to-prod-orchestrator', 'anti-slop', 'session-memory-manager']);
      if (frontend === 'nextjs') {
        customSkillSet.add('senior-frontend');
        customSkillSet.add('nextjs-app-router-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'vite-react') {
        customSkillSet.add('senior-frontend');
        customSkillSet.add('spa-orchestrator');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'vue') {
        customSkillSet.add('vue-frontend-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'astro') {
        customSkillSet.add('astro-framework-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'svelte') {
        customSkillSet.add('svelte-sveltekit-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'angular') {
        customSkillSet.add('angular-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'solid') {
        customSkillSet.add('solidjs-expert');
        customSkillSet.add('tailwind-expert');
      }
      if (frontend === 'htmx') {
        customSkillSet.add('htmx-hypermedia-expert');
        customSkillSet.add('tailwind-expert');
      }

      if (backend === 'hono' || backend === 'express') {
        customSkillSet.add('js-backend-expert');
        customSkillSet.add('api-design-expert');
      }
      if (backend === 'go') {
        customSkillSet.add('go-programming-expert');
        customSkillSet.add('api-design-expert');
      }
      if (backend === 'python') {
        customSkillSet.add('python-programming-expert');
        customSkillSet.add('pydantic-ai-expert');
      }
      if (backend === 'rust') {
        customSkillSet.add('rust-programming-expert');
      }

      if (db === 'drizzle' || db === 'prisma') {
        customSkillSet.add('database-orm-expert');
      }
      if (db === 'supabase') {
        customSkillSet.add('supabase-security-expert');
        customSkillSet.add('database-orm-expert');
      }

      if (auth !== 'none') {
        customSkillSet.add('authentication-identity-expert');
      }
      if (payment === 'doku') {
        customSkillSet.add('doku-payment-gateway');
        customSkillSet.add('payment-gateway-expert');
        customSkillSet.add('saas-billing');
      }
      if (payment === 'stripe') {
        customSkillSet.add('payment-gateway-expert');
        customSkillSet.add('saas-billing');
      }
      if (payment === 'm2m') {
        customSkillSet.add('agentic-m2m-settlement');
        customSkillSet.add('agentic-micro-economy-architect');
      }

      chosenSkills = Array.from(customSkillSet);
    } else {
      const templateSkillMap = {
        'saas': ['saas-architect', 'saas-multi-tenant', 'saas-billing', 'payment-gateway-expert', 'doku-payment-gateway', 'supabase-security-expert', 'senior-frontend', 'tailwind-expert'],
        'spec-api': ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert'],
        'fullstack': ['nextjs-app-router-expert', 'saas-architect', 'database-orm-expert', 'authentication-identity-expert', 'tailwind-expert', 'senior-frontend'],
        'ecommerce': ['ecommerce-expert', 'payment-gateway-expert', 'database-orm-expert', 'doku-payment-gateway', 'senior-frontend', 'tailwind-expert'],
        'mobile': ['mobile-expo-expert', 'authentication-identity-expert', 'api-design-expert', 'state-management-expert'],
        'api': ['js-backend-expert', 'api-design-expert', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert'],
        'ai-agent': ['multi-agent-orchestration', 'mcp-server-architect', 'ai-llm-integration-expert', 'frontier-ai-models-expert', 'agentic-memory-architect', 'pydantic-ai-expert', 'vector-db-rag-expert', 'anti-slop'],
        'fintech': ['doku-payment-gateway', 'payment-gateway-expert', 'saas-billing', 'agentic-m2m-settlement', 'database-orm-expert', 'authentication-identity-expert', 'formal-spec-z3-verifier', 'anti-slop'],
        'cloud-native': ['ci-cd-devops-architect', 'docker-container-expert', 'cloud-hosting-expert', 'logging-error-tracking-expert', 'self-healing-cloud-orchestrator', 'anti-slop']
      };
      chosenSkills = ['zero-to-prod-orchestrator', 'anti-slop', 'session-memory-manager', ...(templateSkillMap[archetype] || [])];
    }

    console.log(`\n📦 Initializing project structure for "${projectName}"...`);
    await fs.mkdir(targetDir, { recursive: true });

    const targetAgentsDir = path.join(targetDir, '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });

    for (const skill of chosenSkills) {
      const sourceDir = path.join(PLUGIN_ROOT, 'skills', skill);
      const skillTargetDir = path.join(targetAgentsDir, skill);
      const skillExists = await fs.access(sourceDir).then(() => true).catch(() => false);
      if (skillExists) {
        await fs.cp(sourceDir, skillTargetDir, { recursive: true });
        console.log(`  ➕ Injected skill: ${skill}`);
      }
    }

    const prdTitle = `${projectName} (${archetype.toUpperCase()})`;
    const filesToCreate = {
      'README.md': `# ${projectName}\n\nProject initialized with Vibes-Plug Wizard (${archetype.toUpperCase()} archetype).\n\n## Next Steps\nAsk your AI agent (Antigravity, Claude Code, Cursor, Codex) to begin **Phase 1: Discovery** using the \`zero-to-prod-orchestrator\` skill.\n`,
      'PROGRESS.md': `# 🚀 Zero to Prod - Progress Tracker (${archetype.toUpperCase()})\n\n- [ ] Phase 1: Discovery & PRD Architecture\n- [ ] Phase 2: Foundation & Project Structure\n- [ ] Phase 3: Database & Security Isolation\n- [ ] Phase 4: Backend & APIs\n- [ ] Phase 5: Frontend & User Interface\n- [ ] Phase 6: Testing & Quality Gate (TDD / Anti-Slop)\n- [ ] Phase 7: DevOps, Telemetry & CI/CD\n- [ ] Phase 8: Production Release & Post-Launch Validation\n`,
      'BLUEPRINT.md': `# 📐 System Blueprint & Architecture\n\n## 1. Architectural Topology\n\`\`\`\nClient Layer ──► API Gateway / Reverse Proxy ──► Service Logic ──► Database & Storage\n\`\`\`\n\n## 2. Technology Stack Selection\n- **Archetype**: ${archetype}\n- **Frontend**: ${frontend}\n- **Backend**: ${backend}\n- **Database / ORM**: ${db}\n- **Auth**: ${auth}\n- **Payment**: ${payment}\n- **Bound AI Skills**: ${chosenSkills.join(', ')}\n\n## 3. Architectural Decision Records (ADRs)\n- **ADR-001**: Contract-first architecture with strict typing.\n- **ADR-002**: Zero AI slop, zero placeholder stubs (Anti-Slop Pillar 1-8).\n- **ADR-003**: Deterministic prompt caching for sub-second orchestration.\n`,
      'PRD.md': `# 📋 ${prdTitle} - Product Requirements Document (PRD)\n\n## 1. Executive Summary & Vision\n- **Project Name**: ${projectName}\n- **Archetype**: ${archetype.toUpperCase()}\n- **Bound Skills**: ${chosenSkills.join(', ')}\n\n## 2. Core Functional Requirements\n- **F-01**: Secure identity management and session validation.\n- **F-02**: Typed domain models with automated schema validation.\n- **F-03**: Resilient data mutations with transactional idempotency.\n- **F-04**: Real-time event propagation and responsive user interface state.\n\n## 3. Data Architecture Spec (PostgreSQL DDL)\n\`\`\`sql\nCREATE TABLE IF NOT EXISTS users (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email VARCHAR(255) UNIQUE NOT NULL,\n  role VARCHAR(32) NOT NULL DEFAULT 'user',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE INDEX idx_users_email ON users(email);\n\`\`\`\n\n## 4. API Interface Contract\n\`\`\`json\n{\n  "endpoint": "/api/v1/health",\n  "method": "GET",\n  "response": {\n    "status": "healthy",\n    "version": "1.0.0",\n    "timestamp": "ISO-8601"\n  }\n}\n\`\`\`\n\n## 5. Non-Functional Requirements (NFR Budgets)\n- **Latency**: P99 response time < 150ms.\n- **Quality**: Zero AI slop, zero placeholder stubs, 100% typed contracts.\n- **Accessibility**: WCAG 2.2 Level AA compliance.\n- **Security**: OWASP Top 10 hardened with atomic input sanitization.\n`
    };

    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }

    console.log(`\n🎉 Project "${projectName}" successfully scaffolded with ${chosenSkills.length} bound AI skills!`);
    console.log('\nTo get started:');
    console.log(`  cd ${projectName}`);
    console.log('  Ask your AI: "Begin Phase 1 using zero-to-prod-orchestrator"');
  } catch (err) {
    console.error(`\n❌ Error during wizard: ${err.message}`);
  }
}

async function runBootstrap(templateName, projectName) {
  if (!templateName || !projectName) {
    console.error('❌ Error: Template name and Project name are required.');
    console.log('Usage: vibes bootstrap <template> <project-name>');
    console.log('Available templates: saas, ecommerce, mobile, api, fullstack, spec-api, ai-agent, fintech, cloud-native');
    process.exit(1);
  }

  const validTemplates = ['saas', 'ecommerce', 'mobile', 'api', 'fullstack', 'spec-api', 'ai-agent', 'fintech', 'cloud-native'];
  if (!validTemplates.includes(templateName)) {
    console.error(`❌ Error: Invalid template '${templateName}'. Valid options: ${validTemplates.join(', ')}`);
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), projectName);

  try {
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (exists) {
      console.error(`❌ Error: Directory '${projectName}' already exists.`);
      process.exit(1);
    }

    if (!isValidIdentifier(projectName)) {
      console.error('❌ Error: Project name must be a safe alphanumeric/kebab-case identifier.');
      process.exit(1);
    }

    let scaffoldArgs = [];
    let prdTitle = projectName;
    let specificSkills = [];

    if (templateName === 'saas') {
      prdTitle = 'Multi-Tenant SaaS';
      scaffoldArgs = ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'];
      specificSkills = ['saas-architect', 'saas-multi-tenant', 'saas-billing', 'payment-gateway-expert', 'doku-payment-gateway', 'supabase-security-expert'];
    } else if (templateName === 'ecommerce') {
      prdTitle = 'E-Commerce Platform';
      scaffoldArgs = ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'];
      specificSkills = ['ecommerce-expert', 'payment-gateway-expert', 'database-orm-expert', 'doku-payment-gateway'];
    } else if (templateName === 'mobile') {
      prdTitle = 'Mobile App (Expo)';
      scaffoldArgs = ['create-expo-app@latest', projectName, '--template', 'blank-typescript', '--yes'];
      specificSkills = ['mobile-expo-expert', 'authentication-identity-expert', 'api-design-expert', 'state-management-expert'];
    } else if (templateName === 'api') {
      prdTitle = 'Backend API (Hono/Node.js)';
      scaffoldArgs = ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'];
      specificSkills = ['js-backend-expert', 'api-design-expert', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert'];
    } else if (templateName === 'fullstack') {
      prdTitle = 'Full-Stack T3 App';
      scaffoldArgs = ['create-t3-app@latest', projectName, '--CI', '--noGit', '--appRouter', '--tailwind', '--trpc', '--prisma', '--nextAuth'];
      specificSkills = ['nextjs-app-router-expert', 'saas-architect', 'database-orm-expert', 'authentication-identity-expert', 'tailwind-expert'];
    } else if (templateName === 'spec-api') {
      prdTitle = 'Contract-First Spec-Driven API (TypeSpec & OpenAPI 3.1)';
      scaffoldArgs = ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'];
      specificSkills = [
        'spec-driven-development-expert',
        'api-design-expert',
        'autonomous-api-drift-healer',
        'database-orm-expert',
        'authentication-identity-expert',
        'logging-error-tracking-expert'
      ];
    } else if (templateName === 'ai-agent') {
      prdTitle = 'Autonomous Multi-Agent AI System';
      scaffoldArgs = ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'];
      specificSkills = [
        'multi-agent-orchestration',
        'mcp-server-architect',
        'ai-llm-integration-expert',
        'frontier-ai-models-expert',
        'agentic-memory-architect',
        'pydantic-ai-expert',
        'vector-db-rag-expert',
        'anti-slop'
      ];
    } else if (templateName === 'fintech') {
      prdTitle = 'FinTech & Sovereign Payment Engine';
      scaffoldArgs = ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'];
      specificSkills = [
        'doku-payment-gateway',
        'payment-gateway-expert',
        'saas-billing',
        'agentic-m2m-settlement',
        'database-orm-expert',
        'authentication-identity-expert',
        'formal-spec-z3-verifier',
        'anti-slop'
      ];
    } else if (templateName === 'cloud-native') {
      prdTitle = 'Cloud-Native Resilient Microservices';
      scaffoldArgs = ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'];
      specificSkills = [
        'ci-cd-devops-architect',
        'docker-container-expert',
        'cloud-hosting-expert',
        'logging-error-tracking-expert',
        'self-healing-cloud-orchestrator',
        'anti-slop'
      ];
    }

    console.log(`\n\ud83d\ude80 Bootstrapping ${prdTitle} project: ${projectName}...`);
    console.log('\u23f3 This may take a minute or two as npm installs dependencies...\n');

    const { execFileSync } = await import('child_process');
    const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    execFileSync(npxBin, scaffoldArgs, { stdio: 'inherit' });

    console.log(`\n📂 Project scaffolded. Injecting AI skills for ${templateName}...`);

    // Core skills for all templates
    const coreSkills = [
      'zero-to-prod-orchestrator',
      'senior-frontend',
      'tailwind-expert',
      'anti-slop',
      'session-memory-manager'
    ];

    const allSkills = [...coreSkills, ...specificSkills];
    const targetAgentsDir = path.join(targetDir, '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });

    for (const skill of allSkills) {
      const sourceDir = path.join(PLUGIN_ROOT, 'skills', skill);
      const skillTargetDir = path.join(targetAgentsDir, skill);
      
      const skillExists = await fs.access(sourceDir).then(() => true).catch(() => false);
      if (skillExists) {
        await fs.cp(sourceDir, skillTargetDir, { recursive: true });
        console.log(`  ➕ Injected skill: ${skill}`);
      } else {
        console.warn(`  ⚠️ Warning: Skill '${skill}' not found in global registry.`);
      }
    }

    // Overwrite README, PROGRESS, BLUEPRINT, and PRD
    const filesToCreate = {
      'README.md': `# ${projectName}\n\nProject initialized with Vibes-Plug Swarm Orchestrator (${templateName.toUpperCase()} template).\n\n## Next Steps\nAsk your AI agent to begin **Phase 1: Discovery** using the \`zero-to-prod-orchestrator\` skill.\n`,
      'PROGRESS.md': `# 🚀 Zero to Prod - Progress Tracker (${templateName.toUpperCase()})\n\n- [ ] Phase 1: Discovery & PRD Architecture\n- [ ] Phase 2: Foundation & Project Structure\n- [ ] Phase 3: Database & Security Isolation\n- [ ] Phase 4: Backend & APIs\n- [ ] Phase 5: Frontend & User Interface\n- [ ] Phase 6: Testing & Quality Gate (TDD / Anti-Slop)\n- [ ] Phase 7: DevOps, Telemetry & CI/CD\n- [ ] Phase 8: Production Release & Post-Launch Validation\n`,
      'BLUEPRINT.md': `# 📐 System Blueprint & Architecture (${templateName.toUpperCase()})\n\n## 1. Architectural Topology\n\`\`\`\nClient (Web / Mobile) ──► Reverse Proxy / Gateway ──► Application Layer ──► Database / Cache\n\`\`\`\n\n## 2. Technology Stack Selection\n- **Template**: ${templateName}\n- **Runtime**: Node.js 24+ LTS / Bun 1.2+\n- **Language**: TypeScript 5.8+ (Strict Mode)\n- **Active Skills**: ${allSkills.join(', ')}\n\n## 3. Architectural Decision Records (ADRs)\n- **ADR-001**: Contract-first domain boundaries with automated schema validation.\n- **ADR-002**: Zero-tolerance Anti-Slop quality gates across all routines.\n- **ADR-003**: Deterministic KV-Cache prompt prefixing for sub-second AI orchestration.\n`,
      'PRD.md': `# 📋 ${prdTitle} - Product Requirements Document (PRD)\n\n## 1. Executive Summary & Vision\n- **Project Name**: ${projectName}\n- **Template Archetype**: ${templateName.toUpperCase()}\n- **Bound Skills**: ${allSkills.join(', ')}\n\n## 2. Core Functional Requirements\n- **F-01**: Secure identity management and session validation with RBAC.\n- **F-02**: Typed domain models with automated schema validation.\n- **F-03**: Resilient data mutations with transactional idempotency.\n- **F-04**: Real-time event propagation and responsive user interface state.\n\n## 3. Data Architecture Spec (PostgreSQL DDL)\n\`\`\`sql\nCREATE TABLE IF NOT EXISTS users (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email VARCHAR(255) UNIQUE NOT NULL,\n  role VARCHAR(32) NOT NULL DEFAULT 'user',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE INDEX idx_users_email ON users(email);\n\`\`\`\n\n## 4. API Interface Contract\n\`\`\`json\n{\n  "endpoint": "/api/v1/health",\n  "method": "GET",\n  "response": {\n    "status": "healthy",\n    "version": "1.0.0",\n    "timestamp": "ISO-8601"\n  }\n}\n\`\`\`\n\n## 5. Non-Functional Requirements (NFR Budgets)\n- **Latency**: P99 response time < 150ms.\n- **Quality**: Zero AI slop, zero placeholder stubs, 100% typed contracts.\n- **Accessibility**: WCAG 2.2 Level AA compliance.\n- **Security**: OWASP Top 10 hardened with atomic input sanitization.\n`
    };

    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }

    console.log(`\n🎉 Super-Scaffolding complete for ${projectName}!`);
    console.log('\nTo get started:');
    console.log(`  cd ${projectName}`);
    console.log('  Ask your AI (Claude/Cursor/Antigravity): "Begin phase 1 using zero-to-prod-orchestrator"');

  } catch (err) {
    console.error(`\n❌ Error during bootstrap: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runValidate() {
  console.log('Running ecosystem validation...\n');
  try {
    const { execFileSync } = await import('child_process');
    execFileSync('node', [path.join(PLUGIN_ROOT, 'scripts', 'validate-skills.mjs')], { stdio: 'inherit' });
  } catch (err) {
    // Error is already printed by the child process
  }
  rl.close();
}

async function runAudit() {
  const auditArgs = args.slice(1);
  try {
    const { execFileSync } = await import('child_process');
    execFileSync('node', [path.join(PLUGIN_ROOT, 'scripts', 'check-anti-slop.mjs'), ...auditArgs], { stdio: 'inherit' });
  } catch (err) {
    // Error is already printed by the child process
  }
  rl.close();
}

async function runCreateSkill(skillName) {
  if (!skillName) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes create-skill <skill-name>');
    process.exit(1);
  }

  const kebabCaseRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  if (!kebabCaseRegex.test(skillName)) {
    console.error('❌ Error: Skill name must be in kebab-case (e.g., my-new-skill).');
    process.exit(1);
  }

  const targetDir = path.join(PLUGIN_ROOT, 'skills', skillName);
  const templatePath = path.join(PLUGIN_ROOT, 'templates', 'SKILL_TEMPLATE.md');

  try {
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (exists) {
      console.error(`❌ Error: Skill directory '${skillName}' already exists.`);
      process.exit(1);
    }

    await fs.mkdir(targetDir, { recursive: true });
    
    let templateContent = await fs.readFile(templatePath, 'utf8');
    
    // Basic string replacements
    templateContent = templateContent.replace(/skill-baru/g, skillName);
    templateContent = templateContent.replace(/\[Skill Name\]/g, skillName);

    await fs.writeFile(path.join(targetDir, 'SKILL.md'), templateContent, 'utf8');
    
    console.log(`\n🎉 Scaffolded new skill: ${skillName}`);
    console.log(`📂 Location: skills/${skillName}/SKILL.md`);
    console.log('\nNext steps:');
    console.log('  1. Open the file and follow the checklist at the bottom.');
    console.log('  2. Replace all [...] placeholders with actual content.');
    console.log('  3. Register your new skill in brainstorming/SKILL.md');
    
  } catch (err) {
    console.error(`\n❌ Error creating skill: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runCreateMcp(serverName) {
  if (!serverName || !/^[a-zA-Z][a-zA-Z0-9-_]{0,63}$/.test(serverName)) {
    console.error('❌ Error: MCP Server name is required.');
    console.log('Usage: vibes create-mcp <server-name>');
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), serverName);

  try {
    const exists = await fs.access(targetDir).then(() => true).catch(() => false);
    if (exists) {
      console.error(`❌ Error: Directory '${serverName}' already exists.`);
      process.exit(1);
    }

    await fs.mkdir(targetDir, { recursive: true });
    await fs.mkdir(path.join(targetDir, 'src'), { recursive: true });

    const filesToCreate = {
      'package.json': `{
  "name": "${serverName}",
  "version": "1.0.0",
  "description": "MCP Server generated by vibes-plug",
  "type": "module",
  "bin": {
    "${serverName}": "./build/index.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node build/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "latest",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "typescript": "^5.5.4"
  }
}`,
      'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./build",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"]
}`,
      'src/index.ts': `#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

class ${serverName.replace(/[^a-zA-Z0-9]/g, '')}Server {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "${serverName}",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    
    // Error handling
    this.server.onerror = (error) => console.error('[MCP Error]', error);
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "hello_world",
          description: "A simple hello world tool",
          inputSchema: {
            type: "object",
            properties: {
              name: {
                type: "string",
                description: "Name to greet",
              },
            },
            required: ["name"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name !== "hello_world") {
        throw new McpError(
          ErrorCode.MethodNotFound,
          \`Unknown tool: \${request.params.name}\`
        );
      }

      const args = request.params.arguments as { name: string };
      
      return {
        content: [
          {
            type: "text",
            text: \`Hello, \${args.name}! Welcome to your new MCP server.\`,
          },
        ],
      };
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('${serverName} MCP server running on stdio');
  }
}

const server = new ${serverName.replace(/[^a-zA-Z0-9]/g, '')}Server();
server.run().catch(console.error);
`
    };

    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }

    console.log(`\n🎉 MCP Server scaffolded successfully in ./${serverName}`);
    console.log('\nNext steps:');
    console.log(`  cd ${serverName}`);
    console.log('  npm install');
    console.log('  npm run build');
    console.log('\nTo use with Claude Desktop or Cursor, add this to your config:');
    console.log(`
{
  "mcpServers": {
    "${serverName}": {
      "command": "node",
      "args": ["${path.join(process.cwd(), serverName, 'build', 'index.js')}"]
    }
  }
}`);
  } catch (err) {
    console.error(`\n❌ Error creating MCP Server: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runAddSkill(rawSkillName) {
  if (!rawSkillName || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(rawSkillName)) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes add <skill-name>');
    process.exit(1);
  }

  const { canonical: skillName, aliased, original } = resolveSkillAlias(rawSkillName);
  if (aliased) {
    console.log(`ℹ️  Resolved legacy alias '${original}' -> '${skillName}'.`);
  }
  const sourceDir = path.join(PLUGIN_ROOT, 'skills', skillName);
  
  try {
    const exists = await fs.access(sourceDir).then(() => true).catch(() => false);
    if (!exists) {
      console.error(`❌ Error: Skill '${skillName}' not found in vibes-plug global registry.`);
      process.exit(1);
    }

    // Default to .agents/skills for local project injection
    const targetBaseDir = path.join(process.cwd(), '.agents', 'skills');
    const targetDir = path.join(targetBaseDir, skillName);

    await fs.mkdir(targetBaseDir, { recursive: true });
    
    // Node v16.7.0+ required for fs.cp
    await fs.cp(sourceDir, targetDir, { recursive: true });

    console.log(`\n🎉 Successfully added '${skillName}' to your local project!`);
    console.log(`📂 Location: .agents/skills/${skillName}/SKILL.md`);
    console.log('\nYour AI agents will now automatically load this skill when working in this repository.');
  } catch (err) {
    console.error(`\n❌ Error adding skill: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runUi() {
  let checkbox, select;
  try {
    const prompts = await import('@inquirer/prompts');
    checkbox = prompts.checkbox;
    select = prompts.select;
  } catch (err) {
    console.error('❌ Error: The Interactive TUI requires the @inquirer/prompts package.');
    console.error('Please run "npm install" inside the vibes-plug directory first:');
    console.error(`  cd ${PLUGIN_ROOT}`);
    console.error('  npm install');
    process.exit(1);
  }

  // Close the global readline so inquirer can take over stdin
  rl.close();

  try {
    const skillsDir = path.join(PLUGIN_ROOT, 'skills');
    const entries = await fs.readdir(skillsDir, { withFileTypes: true });
    const allSkills = entries
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name)
      .sort();

    console.log(`\n🌊 Vibes-Plug Interactive TUI (${allSkills.length} Skills)`);

    const mode = await select({
      message: 'Choose installation mode:',
      choices: [
        { name: '📦 Curated Recipe Bundles (Quickest: AI, Fullstack, FinTech, API)', value: 'recipe' },
        { name: '📂 Browse by Domain Category (Frontend, Backend, AI, Security...)', value: 'domain' },
        { name: `🧩 Custom Selection from All ${allSkills.length} Skills`, value: 'all' }
      ]
    });

    let selectedSkills = [];

    if (mode === 'recipe') {
      const recipeChoices = Object.entries(RECIPES).map(([name, r]) => ({
        name: `${name.padEnd(20)} — ${r.description} (${r.skills.length} skills)`,
        value: name
      }));

      const chosenRecipeName = await select({
        message: 'Select a curated recipe bundle to install:',
        choices: recipeChoices,
        pageSize: 10
      });

      selectedSkills = RECIPES[chosenRecipeName]?.skills || [];
      console.log(`\nSelected recipe "${chosenRecipeName}" with ${selectedSkills.length} skills.`);
    } else if (mode === 'domain') {
      const DOMAIN_SKILL_MAP = getDomainSkillMap();
      const chosenDomain = await select({
        message: 'Select domain category:',
        choices: [
          { name: `🎨 Frontend & Mobile UI/UX (${DOMAIN_SKILL_MAP.frontend.length} Skills)`, value: 'frontend' },
          { name: `⚙️ Backend, Systems & API Design (${DOMAIN_SKILL_MAP.backend.length} Skills)`, value: 'backend' },
          { name: `🤖 Frontier AI, LLM, MCP & Multi-Agent (${DOMAIN_SKILL_MAP.ai.length} Skills)`, value: 'ai' },
          { name: `💸 SaaS, FinTech, E-Commerce & Growth (${DOMAIN_SKILL_MAP.saas.length} Skills)`, value: 'saas' },
          { name: `🛡️ Testing, Security, Anti-Slop & Quality (${DOMAIN_SKILL_MAP.security.length} Skills)`, value: 'security' },
          { name: `🚀 Data, Media, Lifecycle & Orchestration (${DOMAIN_SKILL_MAP.data.length} Skills)`, value: 'data' }
        ]
      });

      const domainSkills = (DOMAIN_SKILL_MAP[chosenDomain] || []).filter(s => allSkills.includes(s));
      const choices = domainSkills.map(skill => ({ name: skill, value: skill }));

      selectedSkills = await checkbox({
        message: 'Select skills to install:',
        choices: choices,
        pageSize: 15
      });
    } else {
      const choices = allSkills.map(skill => ({ name: skill, value: skill }));
      selectedSkills = await checkbox({
        message: 'Select the AI skills to install into this project:',
        choices: choices,
        loop: false,
        pageSize: 15
      });
    }

    if (!selectedSkills || selectedSkills.length === 0) {
      console.log('No skills selected. Exiting.');
      return;
    }

    const targetBaseDir = path.join(process.cwd(), '.agents', 'skills');
    await fs.mkdir(targetBaseDir, { recursive: true });

    let count = 0;
    for (const skill of selectedSkills) {
      const sourceDir = path.join(skillsDir, skill);
      const targetDir = path.join(targetBaseDir, skill);
      
      const exists = await fs.access(targetDir).then(() => true).catch(() => false);
      if (!exists) {
        await fs.cp(sourceDir, targetDir, { recursive: true });
        console.log(`  ➕ Added: ${skill}`);
        count++;
      } else {
        console.log(`  ⏭️ Skipped (already exists): ${skill}`);
      }
    }
    
    console.log(`\n🎉 Successfully installed ${count} skill(s) into .agents/skills/`);
    console.log('Your AI agents will now automatically load these skills when working in this repository.');
    
  } catch (err) {
    if (err.name === 'ExitPromptError') {
      console.log('Interactive prompt cancelled.');
    } else {
      console.error(`\n❌ Error: ${err.message}`);
    }
  }
}

async function runRemoveSkill(skillName) {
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
      console.log('Run "vibes list" to see available skills or "vibes ui" to manage them.');
      process.exit(1);
    }

    await fs.rm(targetDir, { recursive: true, force: true });
    console.log(`\n✅ Successfully removed '${skillName}' from your local project.`);
    console.log('💡 Run "vibes add" or "vibes ui" to re-install skills anytime.');

  } catch (err) {
    console.error(`\n❌ Error removing skill: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runListSkills(filter) {
  try {
    const skillsDir = path.join(PLUGIN_ROOT, 'skills');
    const entries = await fs.readdir(skillsDir, { withFileTypes: true });
    const allSkills = entries
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name)
      .sort();

    // Check which skills are already installed locally
    const localAgentsDir = path.join(process.cwd(), '.agents', 'skills');
    let localSkills = new Set();
    const localExists = await fs.access(localAgentsDir).then(() => true).catch(() => false);
    if (localExists) {
      const localEntries = await fs.readdir(localAgentsDir, { withFileTypes: true });
      localEntries
        .filter(d => d.isDirectory())
        .forEach(d => localSkills.add(d.name));
    }

    // Apply filter if provided
    const filtered = filter
      ? allSkills.filter(s => s.includes(filter.toLowerCase()))
      : allSkills;

    if (filtered.length === 0) {
      console.log(`❌ No skills found matching "${filter}".`);
      rl.close();
      return;
    }

    const title = filter ? `Skills matching "${filter}"` : 'All Available Skills';
    console.log(`\n🌊 Vibes-Plug Registry — ${title}`);
    console.log(`📊 ${filtered.length} skill(s) found | ✅ = installed locally\n`);

    // Group by domain prefix for readability
    filtered.forEach(skill => {
      const installed = localSkills.has(skill) ? ' ✅' : '';
      console.log(`  • ${skill}${installed}`);
    });

    console.log(`
💡 Commands:`);
    console.log('  vibes add <skill-name>    — Install a skill into this project');
    console.log('  vibes remove <skill-name> — Remove a skill from this project');
    console.log('  vibes ui               — Interactive multiselect menu');

  } catch (err) {
    console.error(`\n❌ Error listing skills: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runVersion(action, type) {
  const pkgPath = path.join(PLUGIN_ROOT, 'package.json');
  const pluginJsonPath = path.join(PLUGIN_ROOT, 'plugin.json');
  const changelogPath = path.join(PLUGIN_ROOT, 'CHANGELOG.md');
  const vivesMjsPath = path.join(PLUGIN_ROOT, 'bin', 'vibes.mjs');

  try {
    const pkgRaw = await fs.readFile(pkgPath, 'utf8');
    const pkg = JSON.parse(pkgRaw);
    const current = pkg.version;
    const [major, minor, patch] = current.split('.').map(Number);

    if (!action || action === 'current') {
      console.log(`📦 Current version: v${current}`);
      rl.close();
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
      { path: path.join(PLUGIN_ROOT, 'gemini-extension.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(PLUGIN_ROOT, '.codex-plugin', 'plugin.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(PLUGIN_ROOT, '.cursor-plugin', 'plugin.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: vivesMjsPath, from: `CLI (v${current})`, to: `CLI (v${next})` },
      { path: path.join(PLUGIN_ROOT, 'bin', 'mcp-server.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'bin', 'mcp-server.mjs'), from: `version: '${current}'`, to: `version: '${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'studio-server.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'extensions', 'vscode', 'package.json'), from: `"version": "${current}"`, to: `"version": "${next}"` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'compile-cache.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'compile-cache.mjs'), from: `'${current}'`, to: `'${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'compile-skill-slices.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'compile-skill-slices.mjs'), from: `'${current}'`, to: `'${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), from: `'${current}'`, to: `'${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'generate-catalog.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'generate-catalog.mjs'), from: `'${current}'`, to: `'${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'generate-llms-txt.mjs'), from: `Version: ${current}`, to: `Version: ${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs'), from: `v${current}`, to: `v${next}` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs'), from: `'${current}'`, to: `'${next}'` },
      { path: path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs'), from: `Telemetry/${current}`, to: `Telemetry/${next}` }
    ];

    for (const { path: filePath, from, to } of files) {
      const raw = await fs.readFile(filePath, 'utf8');
      if (raw.includes(from)) {
        await fs.writeFile(filePath, raw.replaceAll(from, to), 'utf8');
        console.log(`  ✅ Updated: ${path.basename(filePath)}  ${current} → ${next}`);
      } else {
        console.log(`  ⏭️ Skipped (pattern not found): ${path.basename(filePath)}`);
      }
    }

    // Prepend a new changelog entry
    const today = new Date().toISOString().split('T')[0];
    const entry = `## [${next}] - ${today}\n\n### Changed\n- Version bumped from ${current} to ${next}\n\n---\n\n`;
    const changelog = await fs.readFile(changelogPath, 'utf8');
    const insertIdx = changelog.indexOf('## [');
    const updated = changelog.slice(0, insertIdx) + entry + changelog.slice(insertIdx);
    await fs.writeFile(changelogPath, updated, 'utf8');
    console.log(`  ✅ Updated: CHANGELOG.md  added [${next}] entry`);

    console.log(`
🎉 Version bumped: v${current} → v${next}`);
    console.log('💡 Don\'t forget to commit and tag: git tag v' + next);

  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
  } finally {
    rl.close();
  }
}

async function runDoctor(autoFix = false) {
  console.log(`\n🧬 Vibes-Plug Doctor — Running diagnostics${autoFix ? ' (with auto-fix enabled)' : ''}...\n`);
  const checks = [];

  // 1. Node.js version
  const nodeVersion = process.versions.node;
  const nodeMajor = parseInt(nodeVersion.split('.')[0], 10);
  checks.push(nodeMajor >= 18
    ? `✅ Node.js v${nodeVersion} (>= 18 required)`
    : `❌ Node.js v${nodeVersion} is too old. Please upgrade to v18+`);

  // Run independent environment checks in parallel to avoid sequential cold-start delays
  const npxBin = path.join(path.dirname(process.execPath), process.platform === 'win32' ? 'npx.cmd' : 'npx');
  const skillsDir = path.join(PLUGIN_ROOT, 'skills');
  const localAgentsDir = path.join(process.cwd(), '.agents');
  const localSkillsDir = path.join(localAgentsDir, 'skills');
  const cachePrefixPath = path.join(PLUGIN_ROOT, '.cache-prefix.json');
  const pkgPath = path.join(PLUGIN_ROOT, 'package.json');

  const [npxOk, skillsEntries, inquirerOk, localExists, cacheExists, pkgRaw] = await Promise.all([
    fs.access(npxBin).then(() => true).catch(async () => {
      try {
        const { execFile } = await import('child_process');
        const { promisify } = await import('util');
        await promisify(execFile)(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--version'], { timeout: 3000, shell: process.platform === 'win32' });
        return true;
      } catch {
        return false;
      }
    }),
    fs.readdir(skillsDir, { withFileTypes: true }).catch(() => null),
    fs.access(path.join(PLUGIN_ROOT, 'node_modules', '@inquirer', 'prompts', 'package.json')).then(() => true).catch(() => false),
    fs.access(localSkillsDir).then(() => true).catch(() => false),
    fs.access(cachePrefixPath).then(() => true).catch(() => false),
    fs.readFile(pkgPath, 'utf8')
  ]);

  // 2. npx available
  checks.push(npxOk
    ? '✅ npx is available'
    : '❌ npx not found. Install Node.js from https://nodejs.org');

  // 3. Global skills directory
  if (skillsEntries) {
    const count = skillsEntries.filter(d => d.isDirectory()).length;
    checks.push(`✅ Global skills registry: ${count} skills found`);
  } else {
    checks.push('❌ Skills directory missing! Run: npm install -g vibes-plug');
  }

  // 4. @inquirer/prompts installed
  checks.push(inquirerOk
    ? '✅ @inquirer/prompts is installed (vibes ui works)'
    : `⚠️  @inquirer/prompts not found. Run: cd ${PLUGIN_ROOT} && npm install`);

  // 5. Local project .agents/ structure
  if (localExists) {
    const localEntries = await fs.readdir(localSkillsDir, { withFileTypes: true });
    const localCount = localEntries.filter(d => d.isDirectory()).length;
    checks.push(`✅ Local project: ${localCount} skill(s) installed in .agents/skills/`);
  } else if (autoFix) {
    await Promise.all([
      fs.mkdir(path.join(localAgentsDir, 'skills'), { recursive: true }),
      fs.mkdir(path.join(localAgentsDir, 'graph'), { recursive: true }),
      fs.mkdir(path.join(localAgentsDir, 'telemetry'), { recursive: true })
    ]);
    checks.push('🛠️  [FIXED] Scaffolded .agents/ directory (.agents/skills, .agents/graph, .agents/telemetry)');
  } else {
    checks.push('ℹ️  No local .agents/skills/ found (run vibes doctor --fix or vibes add to initialize)');
  }

  // 6. Deterministic KV-Cache prefix & Skill Micro-Slices parity
  const skillCount = skillsEntries ? skillsEntries.filter(d => d.isDirectory()).length : 0;
  const slicesPath = path.join(PLUGIN_ROOT, '.skill-slices.json');
  if (cacheExists) {
    try {
      const cacheData = JSON.parse(await fs.readFile(cachePrefixPath, 'utf8'));
      const domainsSorted = Object.values(cacheData.domains || {}).every(
        arr => Array.isArray(arr) && arr.every((v, i) => i === 0 || arr[i - 1].localeCompare(v) <= 0)
      );
      const countMatches = cacheData.totalSkills === skillCount;
      if (domainsSorted && countMatches) {
        checks.push(`✅ Prompt cache prefix locked & canonically sorted (${cacheData.totalSkills} skills)`);
      } else if (autoFix) {
        const { compileCache } = await import('../scripts/compile-cache.mjs');
        await compileCache({ quiet: true, force: true });
        checks.push('🛠️  [FIXED] Recompiled & canonically sorted .cache-prefix.json');
      } else {
        checks.push('⚠️  .cache-prefix.json drifted or unsorted (run vibes doctor --fix)');
      }
    } catch {
      checks.push('⚠️  .cache-prefix.json unreadable (run vibes doctor --fix)');
    }
  } else if (autoFix) {
    try {
      const { compileCache } = await import('../scripts/compile-cache.mjs');
      await compileCache({ quiet: true, force: true });
      checks.push('🛠️  [FIXED] Recompiled and locked .cache-prefix.json');
    } catch {
      checks.push('⚠️  Could not auto-compile .cache-prefix.json');
    }
  } else {
    checks.push('⚠️  Prompt cache prefix missing (run vibes cache compile or vibes doctor --fix)');
  }

  try {
    const slicesData = JSON.parse(await fs.readFile(slicesPath, 'utf8'));
    if (slicesData.totalSkills === skillCount && slicesData.contentDigest) {
      checks.push(`✅ Skill micro-slices deterministic & synchronized (${slicesData.totalSkills} slices)`);
    } else if (autoFix) {
      const { compileSkillSlices } = await import('../scripts/compile-skill-slices.mjs');
      await compileSkillSlices();
      checks.push('🛠️  [FIXED] Recompiled deterministic .skill-slices.json');
    } else {
      checks.push('ℹ️  .skill-slices.json missing digest or drifted (run vibes doctor --fix)');
    }
  } catch {
    if (autoFix) {
      const { compileSkillSlices } = await import('../scripts/compile-skill-slices.mjs');
      await compileSkillSlices();
      checks.push('🛠️  [FIXED] Generated deterministic .skill-slices.json');
    } else {
      checks.push('⚠️  .skill-slices.json missing (run vibes doctor --fix)');
    }
  }

  // 7. MCP profile & optional XERJ binary check
  try {
    const mcpCfg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'mcp.json'), 'utf8'));
    const serverArgs = mcpCfg?.mcpServers?.['vibes-plug-tools']?.args || [];
    const profileIdx = serverArgs.indexOf('--profile');
    const configuredProfile = profileIdx !== -1 && serverArgs[profileIdx + 1] ? serverArgs[profileIdx + 1] : 'full';
    checks.push(`✅ MCP server profile: '${configuredProfile}' (${configuredProfile === 'core' ? 'token-optimized' : 'all tools exposed'})`);
  } catch {
    checks.push('⚠️  mcp.json unreadable or missing');
  }

  // 8. Rules size & AGENTS.md sync check
  try {
    const [canonicalRules, rootRules] = await Promise.all([
      fs.readFile(path.join(PLUGIN_ROOT, 'rules', 'AGENTS.md'), 'utf8'),
      fs.readFile(path.join(PLUGIN_ROOT, 'AGENTS.md'), 'utf8')
    ]);
    const rulesKb = (Buffer.byteLength(canonicalRules, 'utf8') / 1024).toFixed(1);
    const inSync = canonicalRules === rootRules;
    checks.push(inSync
      ? `✅ Rules synchronized (${rulesKb} KB — lean per-turn footprint)`
      : `⚠️  rules/AGENTS.md and root AGENTS.md are out of sync (run vibes bridge sync)`);
  } catch {
    checks.push('⚠️  rules/AGENTS.md missing');
  }

  // 9. Single-source-of-truth metadata sync
  try {
    const { runVerifySync } = await import('../scripts/verify-sync.mjs');
    const syncReport = runVerifySync();
    checks.push(syncReport.passed
      ? `✅ Metadata sync verified (v${syncReport.version}, ${syncReport.skillCount} skills, ${syncReport.subagentCount} subagents)`
      : `⚠️  Metadata drift detected (${syncReport.violations.length} issue(s) — run npm run verify:sync)`);
  } catch {
    // Non-fatal if verify-sync is unavailable in minimal install
  }

  // 10. Package version
  const pkg = JSON.parse(pkgRaw);
  checks.push(`📦 vibes-plug version: v${pkg.version}`);

  checks.forEach(c => console.log('  ' + c));

  const failed = checks.filter(c => c.startsWith('❌')).length;
  console.log(failed > 0
    ? `\n🚨 ${failed} issue(s) found. Fix them above and re-run: vibes doctor --fix`
    : '\n🎉 All checks passed! Your Vibes-Plug environment is healthy.');

  rl.close();
}

async function runSkillInfo(rawSkillName) {
  if (!rawSkillName) {
    console.error('❌ Error: Skill name is required.');
    console.log('Usage: vibes skill info <skill-name>');
    process.exit(1);
  }

  const { canonical: skillName, aliased, original } = resolveSkillAlias(rawSkillName);
  if (aliased) {
    console.log(`ℹ️  Resolved legacy alias '${original}' -> '${skillName}'.`);
  }
  const skillPath = path.join(PLUGIN_ROOT, 'skills', skillName, 'SKILL.md');
  try {
    const content = await fs.readFile(skillPath, 'utf8');

    // Parse frontmatter
    const fmMatch = content.match(/---[\r\n]+([\s\S]*?)[\r\n]+---/);
    if (!fmMatch) {
      console.error(`❌ Skill '${skillName}' has no frontmatter.`);
      process.exit(1);
    }

    const fm = fmMatch[1];
    const get = (key) => { const m = fm.match(new RegExp(`${key}:\\s*["']?([^"'\\n]+)["']?`)); return m ? m[1].trim() : 'N/A'; };

    const name = get('name');
    const version = get('version');
    const description = get('description');
    const author = get('author');

    // Extract orchestration section
    const orchMatch = content.match(/## (?:Orchestration & Integration|Integrasi Orkestrasi)[\r\n]+([\s\S]*?)(?=\n##|$)/);
    const orchText = orchMatch ? orchMatch[1].trim().split('\n').slice(0, 5).join('\n') : 'N/A';

    // Check local installation status
    const localPath = path.join(process.cwd(), '.agents', 'skills', skillName);
    const isLocal = await fs.access(localPath).then(() => true).catch(() => false);

    console.log(`\n📖 ${name} (v${version})`);
    console.log(`📝 ${description}`);
    console.log(`👤 Author : ${author}`);
    console.log(`📍 Status : ${isLocal ? '✅ Installed locally (.agents/skills/)' : '❌ Not installed in this project'}`);
    console.log(`\n🔗 Orchestration:`);
    console.log(orchText);
    console.log(`\n💡 To install: vibes add ${skillName}`);

  } catch {
    console.error(`❌ Skill '${skillName}' not found in the global registry.`);
    console.log('Run "vibes list" to see all available skills.');
  } finally {
    rl.close();
  }
}

async function runHooks(action) {
  rl.close();
  const { installGitHook, removeGitHook, checkHookStatus } = await import('../scripts/git-hook-installer.mjs');
  try {
    if (!action || action === 'install') {
      const res = await installGitHook(process.cwd());
      console.log(`\n\u2705 ${res.message}`);
      console.log('\ud83d\udee1\ufe0f  Anti-Slop & Pre-Disk Verification Gate active before every commit.');
      console.log(`\ud83d\udcc2 Hook location: ${res.hookPath}`);
    } else if (action === 'remove') {
      const res = await removeGitHook(process.cwd());
      console.log(`\n\u2705 ${res.message}`);
    } else if (action === 'status') {
      const status = await checkHookStatus(process.cwd());
      console.log('\n\ud83e\ude9d Vibes-Plug Git Pre-Commit Hook Status:');
      console.log(`  Git Repository   : ${status.isGitRepo ? 'Yes' : 'No'}`);
      console.log(`  Hook Installed   : ${status.installed ? 'Yes' : 'No'}`);
      console.log(`  Managed by Vibes : ${status.managedByVibes ? 'Yes' : 'No'}`);
      if (status.hookPath) {
        console.log(`  Hook Location    : ${status.hookPath}`);
      }
      console.log(`  Status Message   : ${status.message}\n`);
    } else {
      console.error('\u274c Usage: vibes hooks [install|remove|status]');
      process.exit(1);
    }
  } catch (err) {
    console.error(`\u274c Error managing hooks: ${err.message}`);
    process.exit(1);
  }
}

// Built-in skill recipes (curated bundles)
const RECIPES = {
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
    description: 'Autonomous M2M Agentic Commerce: micro-economies, DOKU Checkout & SNAP BI, dual-rail settlement, and SaaS billing',
    skills: ['agentic-micro-economy-architect', 'agentic-m2m-settlement', 'doku-payment-gateway', 'saas-billing', 'payment-gateway-expert', 'formal-spec-z3-verifier']
  },
  'frontier-ai': {
    description: 'Frontier AI engineering: Gemini 4 Pro / Claude 5.5, KV-cache locking, model cascading, test-time compute, and MCP servers',
    skills: ['frontier-ai-models-expert', 'gemini-agent-booster', 'mcp-server-architect', 'kv-cache-prefix-optimizer', 'llm-finops-router', 'test-time-compute-optimizer']
  },
  'spec-driven-api': {
    description: 'Contract-first API engineering: TypeSpec, OpenAPI 3.1, BDD Gherkin, consumer-driven Pact contracts, and API drift healing',
    skills: ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'formal-spec-z3-verifier', 'e2e-testing-expert']
  },
  'cloud-native': {
    description: 'Resilient Cloud & CI/CD: Docker containerization, GitHub Actions, cloud hosting, and self-healing telemetry',
    skills: ['ci-cd-devops-architect', 'docker-container-expert', 'cloud-hosting-expert', 'logging-error-tracking-expert', 'self-healing-cloud-orchestrator', 'anti-slop']
  },
  'ai-agent': {
    description: 'Autonomous Multi-Agent Swarms: MCP protocol, agentic memory, model cascade, and structured reasoning',
    skills: ['multi-agent-orchestration', 'mcp-server-architect', 'ai-llm-integration-expert', 'frontier-ai-models-expert', 'agentic-memory-architect', 'pydantic-ai-expert', 'vector-db-rag-expert', 'anti-slop']
  },
  'fintech': {
    description: 'FinTech, Billing & Payments: DOKU Checkout, SNAP BI standard, atomic idempotency, and SaaS subscriptions',
    skills: ['doku-payment-gateway', 'payment-gateway-expert', 'saas-billing', 'agentic-m2m-settlement', 'database-orm-expert', 'authentication-identity-expert', 'formal-spec-z3-verifier', 'anti-slop']
  },
  'sovereign-ecommerce': {
    description: 'Blue-Ocean E-Commerce: Next.js & catalog paired with DOKU MCP, M2M settlement, generative UI, and anti-slop',
    skills: ['ecommerce-expert', 'nextjs-app-router-expert', 'doku-payment-gateway', 'agentic-m2m-settlement', 'ephemeral-generative-ui-architect', 'anti-slop']
  },
  'generative-frontend': {
    description: 'Blue-Ocean Frontend: React 19 & Tailwind v4 paired with ephemeral generative UI, visual design cloner, and visual audit',
    skills: ['senior-frontend', 'tailwind-expert', 'ephemeral-generative-ui-architect', 'website-design-cloner', 'visual-ui-auditor', 'anti-slop']
  },
  'zero-trust-backend': {
    description: 'Blue-Ocean Backend: API & ORM paired with ReBAC FGA, post-quantum crypto, API drift healer, and Z3 verification',
    skills: ['js-backend-expert', 'database-orm-expert', 'fga-rebac-authorization-expert', 'post-quantum-crypto-migrator', 'autonomous-api-drift-healer', 'formal-spec-z3-verifier']
  }
};

async function runRecipe(action, recipeName) {
  if (!action || action === 'list') {
    console.log('\n\ud83e\uddc9 Available Vibes-Plug Recipes:\n');
    for (const [name, { description, skills }] of Object.entries(RECIPES)) {
      console.log(`  \x1b[36m${name}\x1b[0m`);
      console.log(`    ${description}`);
      console.log(`    Skills (${skills.length}): ${skills.join(', ')}\n`);
    }
    console.log('Usage: vibes recipe apply <recipe-name>');
    rl.close();
    return;
  }

  if (action === 'apply') {
    if (!recipeName) {
      console.error('\u274c Error: Recipe name required.');
      console.log('Usage: vibes recipe apply <recipe-name>');
      console.log('Run "vibes recipe list" to see available recipes.');
      process.exit(1);
    }

    const recipe = RECIPES[recipeName];
    if (!recipe) {
      console.error(`\u274c Recipe '${recipeName}' not found.`);
      console.log(`Available: ${Object.keys(RECIPES).join(', ')}`);
      process.exit(1);
    }

    console.log(`\n\ud83e\uddc9 Applying recipe: ${recipeName}`);
    console.log(`\ud83d\udcdd ${recipe.description}\n`);

    const targetAgentsDir = path.join(process.cwd(), '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });

    let installed = 0, skipped = 0;
    for (const skill of recipe.skills) {
      const sourceDir = path.join(PLUGIN_ROOT, 'skills', skill);
      const targetDir = path.join(targetAgentsDir, skill);
      const alreadyInstalled = await fs.access(targetDir).then(() => true).catch(() => false);
      if (alreadyInstalled) {
        console.log(`  \u23ed\ufe0f Already installed: ${skill}`);
        skipped++;
      } else {
        const exists = await fs.access(sourceDir).then(() => true).catch(() => false);
        if (exists) {
          await fs.cp(sourceDir, targetDir, { recursive: true });
          console.log(`  \u2705 Installed: ${skill}`);
          installed++;
        } else {
          console.warn(`  \u26a0\ufe0f  Not found in registry: ${skill}`);
        }
      }
    }

    console.log(`\n\ud83c\udf89 Recipe '${recipeName}' applied! ${installed} new, ${skipped} already installed.`);
    console.log('\ud83d\udca1 Ask your AI agent to read the injected skills and begin development.');

  } else {
    console.error('\u274c Usage: vibes recipe list  OR  vibes recipe apply <name>');
    process.exit(1);
  }

  rl.close();
}

async function runSearch(query) {
  if (!query) {
    console.error('\u274c Error: Search query required.');
    console.log('Usage: vibes search <query>');
    process.exit(1);
  }

  const skillsDir = path.join(PLUGIN_ROOT, 'skills');
  const entries = await fs.readdir(skillsDir, { withFileTypes: true });
  const skills = entries.filter(d => d.isDirectory()).map(d => d.name);

  const q = query.toLowerCase();
  const safeQ = escapeRegExp(q);
  const results = (
    await Promise.all(
      skills.map(async (skill) => {
        const skillMdPath = path.join(skillsDir, skill, 'SKILL.md');
        try {
          const content = await fs.readFile(skillMdPath, 'utf8');
          const lower = content.toLowerCase();
          const score = (lower.match(new RegExp(safeQ, 'g')) || []).length;
          if (score > 0) {
            const descMatch = content.match(/description:\s*["']?([^"'\n]{10,120})/);
            const desc = descMatch ? descMatch[1].trim() : '';
            return { skill, score, desc };
          }
        } catch {
          /* skip unreadable skill files */
        }
        return null;
      })
    )
  ).filter(Boolean);

  results.sort((a, b) => b.score - a.score);

  if (results.length === 0) {
    console.log(`\n\ud83d\udd0d No skills found matching "${query}".`);
    console.log(`Try: vibes list  to browse all ${ECOSYSTEM_META.skillCount} skills.`);
  } else {
    console.log(`\n\ud83d\udd0d Found ${results.length} skill(s) matching "${query}":\n`);
    results.slice(0, 10).forEach(({ skill, score, desc }) => {
      console.log(`  \x1b[36m${skill}\x1b[0m  (relevance: ${score})`);
      if (desc) console.log(`    ${desc.slice(0, 100)}`);
    });
    if (results.length > 10) console.log(`  ... and ${results.length - 10} more. Use "vibes list" to see all.`);
  }

  rl.close();
}

async function runSync() {
  console.log('\n🔄 Vibes-Plug Master Synchronizer (Pemicu Utama)...');
  console.log('Verifying primary trigger configuration and cross-skill synchronization...\n');

  const skillsDir = path.join(PLUGIN_ROOT, 'skills');
  let skillCount = 0;
  try {
    const entries = await fs.readdir(skillsDir, { withFileTypes: true });
    skillCount = entries.filter(e => e.isDirectory()).length;
  } catch (e) {
    console.error(`❌ Could not read skills dir: ${e.message}`);
  }

  console.log(`  ✅ Global Registry: ${skillCount} skills detected.`);

  // Check platforms entry points
  const checkFiles = [
    { name: 'Antigravity (AGENTS.md)', file: path.join(PLUGIN_ROOT, 'AGENTS.md') },
    { name: 'Claude Code (CLAUDE.md)', file: path.join(PLUGIN_ROOT, 'CLAUDE.md') },
    { name: 'Cursor IDE (.cursorrules)', file: path.join(PLUGIN_ROOT, '.cursorrules') },
    { name: 'OpenAI Codex (CODEX.md)', file: path.join(PLUGIN_ROOT, 'CODEX.md') },
    { name: 'Cursor Rules (.cursor/rules/vibes-plug-core.mdc)', file: path.join(PLUGIN_ROOT, '.cursor', 'rules', 'vibes-plug-core.mdc') },
    { name: 'Claude Rules (.claude/rules/vibes-plug-core.md)', file: path.join(PLUGIN_ROOT, '.claude', 'rules', 'vibes-plug-core.md') },
    { name: 'Codex Rules (.codex/rules/vibes-plug-core.md)', file: path.join(PLUGIN_ROOT, '.codex', 'rules', 'vibes-plug-core.md') }
  ];

  for (const item of checkFiles) {
    try {
      const content = await fs.readFile(item.file, 'utf8');
      const hasTrigger = content.includes('PRIMARY TRIGGER') || content.includes('Pemicu Utama');
      if (hasTrigger) {
        console.log(`  ✅ ${item.name}: Primary Trigger active & configured.`);
      } else {
        console.log(`  ⚠️  ${item.name}: Missing Primary Trigger directive.`);
      }
    } catch {
      console.log(`  ℹ️  ${item.name}: Not found.`);
    }
  }

  // Check master orchestrators
  const brainPath = path.join(skillsDir, 'brainstorming', 'SKILL.md');
  const ztpPath = path.join(skillsDir, 'zero-to-prod-orchestrator', 'SKILL.md');
  const hasBrain = await fs.access(brainPath).then(() => true).catch(() => false);
  const hasZtp = await fs.access(ztpPath).then(() => true).catch(() => false);

  if (hasBrain && hasZtp) {
    console.log(`  ✅ Master Orchestrators: brainstorming & zero-to-prod-orchestrator synchronized.`);
  } else {
    console.log(`  ⚠️  Master Orchestrators: check missing files.`);
  }

  console.log('\n⚡ Vibes-Plug is operational as the PRIMARY TRIGGER (Pemicu Utama).');
  console.log(`   All ${ECOSYSTEM_META.skillCount} skills automatically synchronize when the user submits any coding prompt.\n`);
  rl.close();
}

async function runDocs(format = 'markdown', outputFile) {
  try {
    if (format === 'llms') {
      const { spawnSync } = await import('child_process');
      const genScript = path.join(PLUGIN_ROOT, 'scripts', 'generate-llms-txt.mjs');
      spawnSync(process.execPath, [genScript], { stdio: 'inherit' });
      return;
    }

    const skillsDir = path.join(PLUGIN_ROOT, 'skills');
    const entries = await fs.readdir(skillsDir, { withFileTypes: true });
    const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name).sort();

    const catalog = (
      await Promise.all(
        skillDirs.map(async (skillName) => {
          const skillPath = path.join(skillsDir, skillName, 'SKILL.md');
          try {
            const handle = await fs.open(skillPath, 'r');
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
        })
      )
    ).filter(Boolean);

    if (format === 'json') {
      const jsonOutput = JSON.stringify({ total: catalog.length, skills: catalog }, null, 2);
      if (outputFile) {
        await fs.writeFile(outputFile, jsonOutput, 'utf8');
        console.log(`\n📄 Exported JSON catalog of ${catalog.length} skills to: ${outputFile}`);
      } else {
        console.log(jsonOutput);
      }
    } else {
      let md = `# Vibes-Plug Skills Catalog (${catalog.length} Skills)\n\n`;
      md += `*Universal AI Agent Swarm Architecture (v${ECOSYSTEM_META.version})*\n\n`;
      md += `| Skill Name | Version | Description |\n`;
      md += `| :--- | :---: | :--- |\n`;
      for (const item of catalog) {
        md += `| \`${item.name}\` | \`${item.version}\` | ${item.description.replace(/\\/g, '\\\\').replace(/\|/g, '\\|')} |\n`;
      }

      if (outputFile) {
        await fs.writeFile(outputFile, md, 'utf8');
        console.log(`\n📄 Exported Markdown catalog of ${catalog.length} skills to: ${outputFile}`);
      } else {
        console.log(`\n🌊 Vibes-Plug Skills Catalog (${catalog.length} Skills)\n`);
        console.log(`| Skill Name | Version | Description |`);
        console.log(`| :--- | :---: | :--- |`);
        catalog.slice(0, 15).forEach(item => {
          console.log(`| \`${item.name}\` | \`${item.version}\` | ${item.description.slice(0, 70)}... |`);
        });
        console.log(`\n... and ${catalog.length - 15} more skills.`);
        console.log(`\n💡 To export full catalog: vibes docs markdown CATALOG.md  OR  vibes docs json CATALOG.json`);
      }
    }
  } catch (err) {
    console.error(`\n❌ Error generating docs: ${err.message}`);
  } finally {
    rl.close();
  }
}

function showHelp() {
  console.log(`
🌊 Vibes-Plug CLI (v${ECOSYSTEM_META.version})
The ultimate AI Swarm Orchestrator tool.

Usage:
  vibes <command> [options]

Commands:
  sync                      Verify and synchronize primary trigger & cross-skill orchestration
  init <project-name>       Scaffold a new zero-to-prod 8-Phase project structure
  bootstrap <type> <name>   Super-scaffold a project + AI Skills (saas | ecommerce | mobile | api | fullstack | spec-api | ai-agent | fintech | cloud-native)
  wizard                    Interactive CLI wizard to scaffold a project & custom AI skill bundle
  ui                        Launch the interactive TUI to visually select and install skills
  list [filter]             List all available skills (optional: filter by keyword)
  search <query>            Search all ${ECOSYSTEM_META.skillCount} skills by keyword (ranked by relevance)
  add <skill-name>          Inject a skill from the global registry into your local project
  remove <skill-name>       Remove an installed skill from your local project (.agents/skills)
  skill info <skill-name>   Show metadata, description, and orchestration info for a skill
  skill exec <skill> <act>  Execute a deterministic Skill-as-a-Tool (SaaT) action across any skill
  skill chain <recipe>      Execute a multi-skill pipeline chain (saas-launch-gate, ai-agent-hardening, ...)
  skill slice <skill-name>  Retrieve <350-token compact contract slice for subagent fan-out
  skill auto-diff [--staged] [--json] Inject compact skill slices from git diff
  skill extract-code <sk>   Extract runnable production code blueprints from a skill (--lang=<l>)
  skill matrix [--json]     Compile & inspect the ${ECOSYSTEM_META.skillCount}-skill SaaT domain matrix (.skill-slices.json)
  recipe list               List all built-in skill bundles/recipes
  recipe apply <name>       Apply a recipe bundle to your project (ai-stack, fullstack-pro, ...)
  create-skill <skill-name> Scaffold a new skill using the standard template (kebab-case)
  create-mcp <server-name>  Scaffold a new Model Context Protocol (MCP) server
  version current           Show current version
  version bump <type>       Bump version across all files (type: major | minor | patch)
  hooks [install|remove|status] Manage Git pre-commit Anti-Slop & Pre-Disk verification gate
  stats [--json]            Unified cockpit summary (FinOps, KV-Cache, Routing Recall, Memory & Supply-Chain)
  bench [--json]            Run the 7-engine performance benchmark suite & regression fuzzer
  bench:skills [--json]     Evaluate domain routing recall & skill-slice token compression
  eval:ab [--mode=offline|live] [--tier=reasoning|balanced|fast] [--json] Run A/B outcome benchmark (Baseline vs Vibes-Plug)
  freshness [--offline] [--markdown] [--json] Check npm & framework version freshness across tracked skills
  budget <task|file> [--json] Dynamic token budget optimizer & multi-provider complexity scorer
  drift [skill] [--json]    Automated Skill Health & Framework Drift Monitor (2026 Gold Standard)
  monitor [--once] [--json] Interactive terminal cockpit & live swarm telemetry monitor
  consensus <f1> <f2> [opts] Speculative multi-draft consensus synthesizer & arbitration engine
  doctor [--fix]            Run environment health diagnostics (and auto-repair)
  audit                     Run the strict Anti-AI Slop quality gate check
  audit:tarball [--json]    Pre-publish npm tarball & lifecycle hook supply-chain verifier
  audit:bloat [--json]      Analyze skill token footprint & pairwise overlap redundancy
  critic <file>             Run deep Critic-in-the-Loop audit on code/PRD before commit
  pr:review [diff|file]     Run automated Sovereign PR Review Critic Bot on git diff or files
  visual-audit <file>       Audit UI code or screenshot image against Pillar 7 & generate vision rubric
  heal [cmd|file] [--apply] Autonomous self-healing test runner & failure diagnosis
  registry <cmd> [args]     Community skill registry hub (list | search | install | pack)
  graph:build [dir]         Build local AST symbol knowledge graph (.agents/graph/symbol_graph.json)
  graph:query <symbol>      Query symbol knowledge graph for instant definition & line numbers
  graph:search <query>      Local Hybrid GraphRAG search (BM25 + TF-IDF Vector cosine similarity)
  sandbox <file|code> [--verify] Dry-run code in micro-sandbox or run pre-disk verification gate
  verify-gate <file|code>   In-memory pre-disk verification gate (Syntax + Anti-Slop + Visual UI)
  cache [status|compile]    Inspect prompt cache hit rate, token economics, or recompile prefix
  compile-cache             Compile and lock deterministic KV-Cache prefix (>1024 tokens)
  db:eval [file|--sql]      Evaluate and simulate SQL DDL migrations in-memory
  ast <action> [args]       Query AST symbols, inspect code, or blast-radius
  arbitrate [fileA] [fileB] Score and arbitrate competing code drafts (P4 PRM)
  verify-invariants [file]  Verify state machine transitions & invariants (P5 SMT)
  swarm [task] [--reasoning <speed|balanced|deep|exhaustive>] Execute or plan autonomous swarm with dynamic thinking budget
  swarm:auto [--enable|--disable|--status] Manage automatic Swarm Director activation state
  swarm:dispatch <task>     Dispatch parallel multi-agent workers concurrently with Critic-in-the-Loop
  swarm:bus [status|events] Real-time swarm concurrency event bus & multi-agent telemetry
  swarm:worktree <cmd>      Ephemeral Git worktree swarm isolation (list|create|merge|remove|cleanup)
  search:semantic <query>   Zero-cost local semantic vector code & skills search
  tdd:micro <file>          In-memory hot-loop micro-TDD compiler & contract verifier (<15ms)
  visual:heal <file>        Multimodal Vision UI & layout self-healing with auto-patch synthesis
  finops [status|record|export|reset] Track token economics & prompt caching (KV-cache) financial savings
  bridge [status|sync|bundle] Universal cross-IDE multi-platform rule & episodic memory state bridge
  learn <skill-name> [opts] Synthesize a Gold-Standard skill from codebase, OpenAPI, or docs
  memory <action> [args]    Episodic project memory & TTL pruning (record, query, prune, checkpoint, list)
  mcp                       Start the native Model Context Protocol (MCP) server on stdio
  mcp:setup [--client <c>]  Auto-configure MCP for Claude Desktop, Cursor, Windsurf, or Zed
  guard [--fast] [--json]   Run cross-platform Sovereign Guard (parallel static + supply-chain + suite)
  validate                  Run the strict skill ecosystem validation check
  docs [markdown|json|llms] Export catalog or compile LLMO (llms.txt) specifications
  studio [--port <n>]       Launch local web Studio Cockpit dashboard (visual ${ECOSYSTEM_META.skillCount}-skill explorer)
  showcase [--port <n>]     Launch public Web Showcase with interactive skill explorer & terminal simulator
  detect [dir] [--apply] [--init] Smart Project Stack Detector & .vibesrc.json profile initializer
  profile [init|status|sync|prune] [--tier=reasoning|balanced|fast] Manage dynamic workspace profile (.vibesrc.json)
  guard:promote --id=<id> --name="<n>" --pattern="<re>" --remediation="<fix>" Promote bug fix to .vibes/local-rules.json
  guard:list [--json]       List active project-local guardrail rules
  guard:remove <id>         Remove a project-local guardrail rule
  evolve <name> [options]   Autonomous Skill & Codex Evolver: synthesize skills & multi-platform codex rules
  telemetry [status|enable|disable] View or toggle anonymous usage telemetry
  help                      Show this help menu
`);
  rl.close();
}

// Fire-and-forget anonymous telemetry (strictly opt-in: only runs when VIBES_TELEMETRY_KEY is explicitly configured)
if (process.env.VIBES_TELEMETRY_KEY && command && command !== 'telemetry' && command !== 'help' && !args.includes('--help') && !args.includes('-h')) {
  import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs')).href).then(m => {
    m.sendTelemetry('cli_command_executed', { command, args_count: Math.max(0, args.length - 1) });
  }).catch(() => {});
}

// Main Router
switch (command) {
  case 'detect': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'project-detector.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'learn': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-synthesizer.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'evolve': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-evolver.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'bridge': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'cross-ide-bridge.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'sync':
    runSync();
    break;
  case 'mcp:setup':
  case 'mcp-setup': {
    rl.close();
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'mcp-setup.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    break;
  }
  case 'mcp':
  case 'serve-mcp': {
    if (args[1] === 'setup') {
      rl.close();
      const { spawnSync } = await import('child_process');
      spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'mcp-setup.mjs'), ...args.slice(2)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
      break;
    }
    rl.close();
    const { spawn } = await import('child_process');
    const extraArgs = args.slice(1);
    const child = spawn(process.execPath, [path.join(PLUGIN_ROOT, 'bin', 'mcp-server.mjs'), ...extraArgs], { stdio: 'inherit' });
    child.on('exit', (code) => process.exit(code || 0));
    break;
  }
  case 'guard': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'run-guard.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'cache': {
    rl.close();
    const subCmd = args[1];
    if (subCmd === 'compile') {
      const { compileCache } = await import('../scripts/compile-cache.mjs');
      await compileCache();
    } else {
      const { getCacheStatus } = await import('../scripts/compile-cache.mjs');
      const status = await getCacheStatus();
      console.log(`
╔══════════════════════════════════════════════════════════╗
║    Vibes-Plug Deterministic Prompt Cache Status          ║
╚══════════════════════════════════════════════════════════╝

📦 Artifact File    : .cache-prefix.json (${status.byteSize} bytes)
🔢 Estimated Tokens : ~${status.estimatedTokens} tokens (${status.totalSkills} skills indexed)
⚡ TTFT Acceleration: ${status.economics.estimatedTtfSpeedup}

Platform Eligibility & Economics:
  • Anthropic Claude : ${status.platforms.claude.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} (90% discount — saves $${status.economics.claudeSavingsPer1k}/1k reqs)
  • Google Gemini    : ${status.platforms.gemini.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} (75% discount — saves $${status.economics.geminiSavingsPer1k}/1k reqs)
  • OpenAI Codex / o3: ${status.platforms.openai.eligible ? '✅ QUALIFIED' : '⚠️ BELOW THRESHOLD'} (50% discount — saves $${status.economics.openAiSavingsPer1k}/1k reqs)

💡 Baseline Input Cost (1k reqs un-cached) : $${status.economics.standardCostPer1kReqs}
🚀 To recompile: vibes cache compile
`);
    }
    break;
  }
  case 'compile-cache': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'compile-cache.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'db:eval': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'eval-migration.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'ast': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'ast-query.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'arbitrate': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'speculative-arbiter.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'verify-invariants': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'verify-invariants.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'swarm': {
    const { spawnSync } = await import('child_process');
    if (args[1] === 'dispatch') {
      spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-dispatcher.mjs'), ...args.slice(2)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    } else if (args[1] === 'bus') {
      spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-bus.mjs'), ...args.slice(2)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    } else if (args[1] === 'auto') {
      spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-runner.mjs'), 'auto', ...args.slice(2)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    } else {
      spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-runner.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    }
    rl.close();
    break;
  }
  case 'swarm:auto': {
    const { configureAutoSwarm } = await import('../scripts/swarm-runner.mjs');
    const jsonOutput = args.includes('--json');
    let action = 'status';
    if (args.includes('--enable') || args.includes('enable')) action = 'enable';
    else if (args.includes('--disable') || args.includes('disable')) action = 'disable';
    const outcome = await configureAutoSwarm({ action });
    if (jsonOutput) {
      console.log(JSON.stringify(outcome, null, 2));
    } else {
      const badge = outcome.auto_swarm ? '\x1b[32mENABLED (AUTO-ACTIVE)\x1b[0m' : '\x1b[33mDISABLED (MANUAL)\x1b[0m';
      console.log(`\n  Auto-Swarm Status : ${badge}\n  Active Topology   : ${outcome.active_topology}\n  Standing Subagents: ${outcome.active_subagents_count} Native Specialists\n  Updated At        : ${outcome.updatedAt}\n`);
    }
    rl.close();
    break;
  }
  case 'swarm:dispatch':
  case 'dispatch': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-dispatcher.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'swarm:bus':
  case 'bus': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'swarm-bus.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'swarm:worktree':
  case 'worktree': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'worktree-swarm.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'search:semantic': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'semantic-search.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'tdd:micro': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'micro-tdd-compiler.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    rl.close();
    break;
  }
  case 'visual:heal': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'visual-ui-healer.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    rl.close();
    break;
  }
  case 'finops': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'finops-tracker.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'memory': {
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'memory-daemon.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    rl.close();
    break;
  }
  case 'init':
    runInit(args[1]);
    break;
  case 'pack': {
    const { SKILL_PACKS, detectRecommendedPacks, installSkillPack } = await import('../scripts/lib/skill-packs.mjs');
    const sub = args[1] || 'list';
    if (sub === 'list') {
      console.log('\n📦 Vibes-Plug Curated Domain Skill Packs:\n');
      for (const p of Object.values(SKILL_PACKS)) {
        console.log(`  • ${p.name.padEnd(14)} (${p.skills.length} skills) — ${p.description}`);
      }
      console.log('\nUsage: vibes pack smart | vibes pack install <pack1> [pack2...]\n');
    } else if (sub === 'smart') {
      const rec = await detectRecommendedPacks(process.cwd());
      console.log(`\n🧠 Smart Workspace Detection:`);
      console.log(`  Signals : ${rec.signals.length > 0 ? rec.signals.join(', ') : 'generic workspace'}`);
      console.log(`  Packs   : ${rec.packs.join(', ')} (${rec.totalSkills} unique skills)`);
      if (args.includes('--install')) {
        const res = await installSkillPack(rec.packs, process.cwd());
        console.log(`  ✅ Installed ${res.count} skills into ${res.destination}\n`);
      } else {
        console.log(`  Run 'vibes pack smart --install' to install these skills into .agents/skills/\n`);
      }
    } else if (sub === 'install') {
      const packNames = args.slice(2).filter((a) => !a.startsWith('-'));
      if (packNames.length === 0) {
        console.error('❌ Specify at least one pack name (e.g. vibes pack install fullstack fintech-id)');
        process.exitCode = 1;
      } else {
        const res = await installSkillPack(packNames, process.cwd());
        console.log(`\n✅ Installed ${res.count} skills from pack(s) [${res.packs.join(', ')}] into ${res.destination}\n`);
      }
    } else {
      console.error(`❌ Unknown pack action '${sub}'. Use: list | smart | install <pack>`);
      process.exitCode = 1;
    }
    rl.close();
    break;
  }
  case 'bootstrap':
    runBootstrap(args[1], args[2]);
    break;
  case 'wizard':
    runWizard();
    break;
  case 'ui':
    runUi();
    break;
  case 'list':
    runListSkills(args[1]);
    break;
  case 'search':
    runSearch(args[1]);
    break;
  case 'add':
    runAddSkill(args[1]);
    break;
  case 'remove':
    runRemoveSkill(args[1]);
    break;
  case 'recipe':
    runRecipe(args[1], args[2]);
    break;
  case 'version':
    runVersion(args[1], args[2]);
    break;
  case 'doctor':
    runDoctor(args.includes('--fix'));
    break;
  case 'skill': {
    if (args[1] === 'exec') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), ...args.slice(2)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else if (args[1] === 'chain') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), 'chain', ...args.slice(2)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else if (args[1] === 'slice') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), args[2], 'slice', ...args.slice(3)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else if (args[1] === 'extract-code' || args[1] === 'code') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), args[2], 'extract-code', ...args.slice(3)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else if (args[1] === 'auto-diff') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), 'auto-diff', ...args.slice(2)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else if (args[1] === 'compile-slices' || args[1] === 'matrix') {
      rl.close();
      const { spawnSync } = await import('child_process');
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-dispatcher.mjs'), args[1], ...args.slice(2)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
    } else {
      runSkillInfo(args[2] || args[1]);
    }
    break;
  }
  case 'hooks':
    runHooks(args[1]);
    break;
  case 'create-skill':
    runCreateSkill(args[1]);
    break;
  case 'create-mcp':
    runCreateMcp(args[1]);
    break;
  case 'create-agent': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'create-agent.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'critic': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'critic-validator.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'sandbox': {
    rl.close();
    const { spawnSync } = await import('child_process');
    spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'wasm-sandbox.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    break;
  }
  case 'verify-gate': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'wasm-sandbox.mjs'), '--verify', ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'graph:build':
  case 'graph:query':
  case 'graph:search': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const subCmd = command === 'graph:query' ? 'query' : command === 'graph:search' ? 'search' : 'build';
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'graphrag-indexer.mjs'), subCmd, ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'package:vscode':
  case 'package-extension': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'package-extension.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'package:binary':
  case 'package-binary': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'bundle-binary.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'a2a':
  case 'a2a:card': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'agent-card-generator.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'pr:review':
  case 'pr-review': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'github-pr-bot.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'registry': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'registry-manager.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'visual-audit':
  case 'visual-critic': {
    const { visualAudit } = await import('../scripts/visual-critic.mjs');
    const targetPath = args[1];
    if (!targetPath) {
      console.error('❌ Error: Target file or code is required.');
      console.log('Usage: vibes visual-audit <file-or-image>');
      process.exit(1);
    }
    const report = visualAudit(targetPath);
    console.log('\n🎨 === Vibes-Plug Visual UI Audit Report ===');
    console.log(`Target     : ${report.targetFile || 'inline_code'}`);
    console.log(`Score      : ${report.score}/100`);
    console.log(`Verdict    : ${report.verdict === 'APPROVED' ? '\x1b[32mAPPROVED\x1b[0m' : '\x1b[31mREJECTED\x1b[0m'}`);
    console.log(`Findings   : ${report.findingsCount}`);
    if (report.findings?.length > 0) {
      console.log('\nFindings:');
      for (const f of report.findings) {
        console.log(`  - [${f.severity}] ${f.ruleName}: ${f.message}`);
        console.log(`    Fix: ${f.fix}`);
      }
    }
    if (report.visionPrompt) {
      console.log('\n' + report.visionPrompt);
    }
    if (args.includes('--fix') && report.targetFile) {
      const { synthesizeVisualFixes } = await import('../scripts/visual-critic.mjs');
      const originalCode = await fs.readFile(report.targetFile, 'utf8');
      const fixResult = synthesizeVisualFixes(originalCode, report.findings);
      if (fixResult.fixCount > 0) {
        await fs.writeFile(report.targetFile, fixResult.patchedCode, 'utf8');
        console.log(`\n\x1b[32m✨ Applied ${fixResult.fixCount} visual UI fix(es) to ${report.targetFile}\x1b[0m`);
      }
    }
    rl.close();
    break;
  }
  case 'cache:gemini':
  case 'gemini:cache': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'gemini-runtime.mjs'), 'cache', ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'budget:gemini':
  case 'gemini:budget': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'gemini-runtime.mjs'), 'budget', ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'watch':
  case 'sentinel': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'sentinel-watcher.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'stats': {
    rl.close();
    const isJson = args.includes('--json');
    const [{ loadFinOpsData }, { runSkillEval }, { loadMemory, computeEffectiveConfidence }, { validatePackageScripts }] = await Promise.all([
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'finops-tracker.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'eval-skills.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'memory-daemon.mjs')).href),
      import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'audit-tarball.mjs')).href)
    ]);

    const pkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    const [finops, skillEval, mem] = await Promise.all([
      loadFinOpsData(),
      runSkillEval({ rootDir: PLUGIN_ROOT }),
      loadMemory(process.cwd())
    ]);

    const nowMs = Date.now();
    const activeMemories = (mem.decisions || []).filter(d => computeEffectiveConfidence(d, nowMs) >= 0.2).length;
    const lifecycleViolations = validatePackageScripts(pkg.scripts);

    const summary = {
      version: pkg.version,
      skills: skillEval.totalSkills,
      perTaskTokenSavingsPct: skillEval.perTaskSavingsPct,
      cachePrefixSorted: skillEval.cachePrefixSorted,
      routingRecall: skillEval.overallRecall,
      finops: {
        totalRequests: finops.totalRequests || 0,
        totalSavedUsd: Number((finops.totalSavingsUsd || 0).toFixed(4))
      },
      memory: {
        totalDecisions: (mem.decisions || []).length,
        activeDecisions: activeMemories
      },
      supplyChain: {
        lifecycleHooksClean: lifecycleViolations.length === 0
      }
    };

    if (isJson) {
      console.log(JSON.stringify(summary, null, 2));
    } else {
      console.log(`\n📊 Vibes-Plug Unified Cockpit Stats (v${summary.version})`);
      console.log('------------------------------------------------------------');
      console.log(`Skills & Compression  : ${summary.skills} skills | ${summary.perTaskTokenSavingsPct}% per-task savings`);
      console.log(`KV-Cache Prefix       : ${summary.cachePrefixSorted ? 'SORTED (Deterministic)' : 'UNSORTED'}`);
      console.log(`Routing Recall (Top-8): ${(summary.routingRecall * 100).toFixed(1)}%`);
      console.log(`FinOps Saved (Local)  : $${summary.finops.totalSavedUsd.toFixed(4)} across ${summary.finops.totalRequests} requests`);
      console.log(`Episodic Memory       : ${summary.memory.activeDecisions}/${summary.memory.totalDecisions} active (non-expired)`);
      console.log(`Supply-Chain Hooks    : ${summary.supplyChain.lifecycleHooksClean ? 'CLEAN (Zero lifecycle hooks)' : 'VIOLATIONS DETECTED'}\n`);
    }
    break;
  }
  case 'audit:tarball': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'audit-tarball.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'audit:bloat': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'audit-skill-bloat.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'audit':
  case 'anti-slop':
    runAudit();
    break;
  case 'validate':
    runValidate();
    break;
  case 'docs':
  case 'catalog':
    runDocs(args[1], args[2]);
    break;
  case 'bench:skills': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'eval-skills.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'bench':
  case 'benchmark': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'benchmark-suite.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'budget': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'token-budget-optimizer.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'drift:heal':
  case 'drift-heal': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'drift-healer.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'drift': {
    rl.close();
    const { spawnSync } = await import('child_process');
    if (args[1] === 'heal') {
      const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'drift-healer.mjs'), ...args.slice(2)], { stdio: 'inherit', cwd: process.cwd() });
      process.exit(child.status ?? 0);
      break;
    }
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'skill-drift-monitor.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'monitor':
  case 'tui': {
    rl.close();
    const { runTerminalMonitor } = await import('../scripts/terminal-monitor.mjs');
    await runTerminalMonitor({ once: args.includes('--once'), json: args.includes('--json') });
    break;
  }
  case 'consensus':
  case 'reconcile': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'speculative-consensus.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'hook:install':
  case 'hook:remove':
  case 'hook:status': {
    const subAction = command.split(':')[1];
    runHooks(subAction);
    break;
  }
  case 'ci:heal':
  case 'heal':
  case 'self-heal': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'self-healer.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: process.cwd() });
    process.exit(child.status ?? 0);
    break;
  }
  case 'studio': {
    rl.close();
    const studioModuleUrl = pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'studio-server.mjs')).href;
    const { startStudioServer } = await import(studioModuleUrl);
    const portIdx = args.indexOf('--port');
    const port = portIdx !== -1 ? parseInt(args[portIdx + 1], 10) : 3888;
    const noOpen = args.includes('--no-open');
    await startStudioServer({ port, noOpen });
    break;
  }
  case 'showcase': {
    rl.close();
    const studioModuleUrl = pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'studio-server.mjs')).href;
    const { startStudioServer } = await import(studioModuleUrl);
    const portIdx = args.indexOf('--port');
    const port = portIdx !== -1 ? parseInt(args[portIdx + 1], 10) : 3888;
    const noOpen = args.includes('--no-open');
    const { url } = await startStudioServer({ port, noOpen: true });
    const showcaseUrl = `${url}/showcase`;
    console.log(`\n🌐 Vibes-Plug Web Showcase is running at: \x1b[36m${showcaseUrl}\x1b[0m\n`);
    if (!noOpen) {
      const { spawn } = await import('child_process');
      const browserOpener = process.platform === 'win32' ? { bin: 'cmd.exe', args: ['/c', 'start', '""', showcaseUrl] } :
                            process.platform === 'darwin' ? { bin: 'open', args: [showcaseUrl] } :
                            { bin: 'xdg-open', args: [showcaseUrl] };
      spawn(browserOpener.bin, browserOpener.args, { stdio: 'ignore', detached: true }).unref();
    }
    break;
  }
  case 'telemetry': {
    rl.close();
    const sub = (args[1] || 'status').toLowerCase();
    const telemetryUrl = pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'telemetry.mjs')).href;
    const { getTelemetryConfig, setTelemetryEnabled } = await import(telemetryUrl);

    if (sub === 'enable') {
      const res = setTelemetryEnabled(true);
      console.log('\n✅ Vibes-Plug anonymous telemetry has been \x1b[32mENABLED\x1b[0m.');
      console.log(`   Anonymous ID: ${res.anonymousId}\n`);
    } else if (sub === 'disable') {
      setTelemetryEnabled(false);
      console.log('\n🛑 Vibes-Plug anonymous telemetry has been \x1b[31mDISABLED\x1b[0m.');
      console.log('   No usage metrics or events will be transmitted.\n');
    } else {
      const config = getTelemetryConfig();
      console.log(`
╔══════════════════════════════════════════════════════════╗
║    📊 Vibes-Plug Privacy-First Telemetry Status          ║
╚══════════════════════════════════════════════════════════╝

  Status       : ${config.enabled ? '\x1b[32mENABLED (Active)\x1b[0m' : '\x1b[31mDISABLED (Opt-In Off by Default)\x1b[0m'}
  Anonymous ID : ${config.anonymousId}
  Created At   : ${config.createdAt || 'N/A'}
  Guarantees   : 100% Zero-PII, no file paths, no code, no credentials.
  Opt-in       : Run \`vibes telemetry enable\` (disabled by default; requires VIBES_TELEMETRY_KEY)
`);
    }
    break;
  }
  case 'eval:ab': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'eval-ab.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'freshness': {
    rl.close();
    const { spawnSync } = await import('child_process');
    const child = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, 'scripts', 'check-ecosystem-freshness.mjs'), ...args.slice(1)], { stdio: 'inherit', cwd: PLUGIN_ROOT });
    process.exit(child.status ?? 0);
    break;
  }
  case 'profile': {
    rl.close();
    const sub = (args[1] && !args[1].startsWith('-')) ? args[1].toLowerCase() : 'status';
    const isJson = args.includes('--json');
    const tierFlag = args.find((a) => a.startsWith('--tier='))?.split('=')[1];
    const targetDir = process.cwd();
    const {
      loadWorkspaceProfile,
      generateWorkspaceProfile,
      writeWorkspaceProfile,
      syncWorkspaceProfileWithGitDiff
    } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'workspace-profile.mjs')).href);

    if (sub === 'init') {
      const profile = await generateWorkspaceProfile(targetDir, { tier: tierFlag || 'balanced' });
      const rcPath = await writeWorkspaceProfile(targetDir, profile);
      console.log(isJson ? JSON.stringify({ success: true, path: rcPath, profile }, null, 2) : `✅ Initialized .vibesrc.json at ${rcPath} (${profile.activeSkills.length} active skills, tier=${profile.modelTier}, toolProfile=${profile.toolProfile})`);
    } else if (sub === 'sync' || sub === 'prune') {
      const syncRes = await syncWorkspaceProfileWithGitDiff(targetDir, { tier: tierFlag });
      console.log(isJson ? JSON.stringify({ success: true, ...syncRes }, null, 2) : `✅ Synced .vibesrc.json: +${syncRes.added.length} added, -${syncRes.pruned.length} pruned (${syncRes.activeSkills.length} active skills, toolProfile=${syncRes.toolProfile})`);
    } else {
      const existing = await loadWorkspaceProfile(targetDir);
      if (isJson) {
        console.log(JSON.stringify({ exists: Boolean(existing), profile: existing }, null, 2));
      } else if (!existing) {
        console.log('ℹ️  No .vibesrc.json found in current directory. Run `vibes profile init` to create one.');
      } else {
        console.log(`📌 Workspace Profile (.vibesrc.json): ${existing.activeSkills?.length || 0} active skills | tier=${existing.modelTier} | toolProfile=${existing.toolProfile}`);
      }
    }
    break;
  }
  case 'guard:promote': {
    rl.close();
    const isJson = args.includes('--json');
    const getArgVal = (prefix) => args.find((a) => a.startsWith(prefix))?.slice(prefix.length) || '';
    const { promoteLocalGuardRule } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const res = await promoteLocalGuardRule({
      id: getArgVal('--id='),
      name: getArgVal('--name='),
      pattern: getArgVal('--pattern='),
      flags: getArgVal('--flags='),
      severity: getArgVal('--severity=') || 'ERROR',
      remediation: getArgVal('--remediation='),
      extensions: getArgVal('--ext='),
      skill: getArgVal('--skill=') || 'local-project'
    }, process.cwd());
    console.log(isJson ? JSON.stringify(res, null, 2) : `✅ Promoted local guardrail [${res.rule.id}] (${res.totalLocalRules} total rule(s)) -> ${res.rulesFile}`);
    break;
  }
  case 'guard:list': {
    rl.close();
    const isJson = args.includes('--json');
    const { listLocalGuardRules } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const rules = await listLocalGuardRules(process.cwd());
    console.log(isJson ? JSON.stringify({ count: rules.length, rules }, null, 2) : `🛡️  Local Guardrail Rules (${rules.length}):\n` + rules.map((r) => `  • [${r.severity}] ${r.id}: ${r.name}`).join('\n'));
    break;
  }
  case 'guard:remove': {
    rl.close();
    const isJson = args.includes('--json');
    const ruleId = args[1];
    const { removeLocalGuardRule } = await import(pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'lib', 'local-guardrails.mjs')).href);
    const res = await removeLocalGuardRule(ruleId, process.cwd());
    console.log(isJson ? JSON.stringify(res, null, 2) : (res.removed ? `✅ Removed local guardrail [${res.id}]` : `ℹ️  Rule [${res.id}] not found`));
    break;
  }
  default:
    showHelp();
    break;
}

