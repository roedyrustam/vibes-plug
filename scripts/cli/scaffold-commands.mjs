/**
 * scripts/cli/scaffold-commands.mjs
 * CLI scaffolding commands: init, wizard, bootstrap.
 */

import fs from 'node:fs/promises';
import path from 'node:path';

export function isValidIdentifier(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(value);
}

export async function runInit(projectName) {
  if (!projectName || !isValidIdentifier(projectName)) {
    console.error('❌ Error: A valid alphanumeric project name is required.');
    console.log('Usage: vibes init <project-name>');
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), projectName);
  try {
    await fs.mkdir(targetDir);
    console.log(`\n📂 Created project directory: ${projectName}`);

    const filesToCreate = {
      'README.md': `# ${projectName}\n\nProject initialized with Vibes-Plug.\n\n## Next Steps\nAsk your AI agent to begin **Phase 1: Discovery** using the \`zero-to-prod-orchestrator\` skill.\n`,
      'PROGRESS.md': `# 🚀 Zero to Prod - Progress Tracker\n\n- [ ] Phase 1: Discovery & PRD Architecture\n- [ ] Phase 2: Foundation & Project Structure\n- [ ] Phase 3: Database & Security Isolation\n- [ ] Phase 4: Backend & APIs\n- [ ] Phase 5: Frontend & User Interface\n- [ ] Phase 6: Testing & Quality Gate (TDD / Anti-Slop)\n- [ ] Phase 7: DevOps, Telemetry & CI/CD\n- [ ] Phase 8: Production Release & Post-Launch Validation\n`,
      'BLUEPRINT.md': `# 📐 System Blueprint & Architecture\n\n## 1. Architectural Topology\n\`\`\`\nClient (Web / Mobile) ──► Reverse Proxy / Gateway ──► Application Layer ──► Database / Cache\n\`\`\`\n\n## 2. Technology Stack Selection\n- **Runtime**: Node.js 24+ LTS / Bun 1.2+\n- **Frontend / Fullstack**: Next.js 16 App Router / React 19 / Hono\n- **Language**: TypeScript 5.8+ (Strict Mode)\n- **Styling**: Tailwind CSS v4 (@theme tokens)\n- **Database ORM**: Prisma / Drizzle ORM\n- **Testing**: Vitest + Playwright E2E\n\n## 3. Architectural Decision Records (ADRs)\n- **ADR-001**: Contract-first API schema definition with automated TypeScript client codegen.\n- **ADR-002**: Stateless session tokens with short expiration and refresh rotation.\n- **ADR-003**: Deterministic KV-Cache prompt prefixing for low-latency orchestration.\n`,
      'PRD.md': `# 📋 ${projectName} - Product Requirements Document (PRD)\n\n## 1. Executive Summary & Vision\n- **Product Name**: ${projectName}\n- **Lifecycle**: 8-Phase Zero-To-Prod Lifecycle\n- **Target Audience**: Developers and teams requiring reliable typed delivery.\n\n## 2. Core Functional Requirements\n- **F-01**: Secure identity management and session validation with RBAC.\n- **F-02**: Typed domain models with automated schema validation.\n- **F-03**: Resilient data mutations with transactional idempotency.\n- **F-04**: Real-time event propagation and responsive user interface state.\n\n## 3. Data Architecture Spec (PostgreSQL DDL)\n\`\`\`sql\nCREATE TABLE IF NOT EXISTS users (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email VARCHAR(255) UNIQUE NOT NULL,\n  role VARCHAR(32) NOT NULL DEFAULT 'user',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);\n\nCREATE INDEX idx_users_email ON users(email);\n\`\`\`\n\n## 4. API Interface Contract\n\`\`\`json\n{\n  "endpoint": "/api/v1/health",\n  "method": "GET",\n  "response": {\n    "status": "healthy",\n    "version": "1.0.0",\n    "timestamp": "ISO-8601"\n  }\n}\n\`\`\`\n\n## 5. Non-Functional Requirements (NFR Budgets)\n- **Latency**: P99 response time < 150ms.\n- **Quality**: Zero AI slop, zero placeholder stubs, 100% typed contracts.\n- **Accessibility**: WCAG 2.2 Level AA compliance.\n- **Security**: OWASP Top 10 hardened with atomic input sanitization.\n`
    };

    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }

    console.log('\n🎉 Project scaffolded successfully!');
    console.log(`\nTo get started:\n  cd ${projectName}\n  Ask your AI assistant: "Begin phase 1 using zero-to-prod-orchestrator"`);
  } catch (err) {
    console.error(`\n❌ Error creating project: ${err.message}`);
  }
}

export async function runWizard(pluginRoot) {
  let select;
  let input;
  try {
    const prompts = await import('@inquirer/prompts');
    select = prompts.select;
    input = prompts.input;
  } catch {
    console.error('❌ Error: The Interactive Wizard requires the @inquirer/prompts package.');
    process.exit(1);
  }

  console.log('\n🌊 Vibes-Plug Interactive Scaffolding Wizard\n');

  try {
    const projectName = await input({
      message: 'Enter your project name (alphanumeric/kebab-case):',
      default: 'my-vibe-app',
      validate: (val) => (isValidIdentifier(val) ? true : 'Must be a safe alphanumeric/kebab-case identifier.')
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
        { name: '📜 Contract-First Spec-Driven API (Hono, OpenAPI 3.1)', value: 'spec-api' },
        { name: '⚡ Fullstack Modern App (Next.js 16, Drizzle / Prisma)', value: 'fullstack' },
        { name: '🛍️ E-Commerce (Next.js, QRIS / Stripe)', value: 'ecommerce' },
        { name: '📱 Cross-Platform Mobile App (React Native, Expo)', value: 'mobile' },
        { name: '🚀 Backend API (Bun / Hono / Node.js 24+)', value: 'api' },
        { name: '🤖 Multi-Agent AI System (MCP, Vector RAG, Memory)', value: 'ai-agent' },
        { name: '💳 FinTech & Payment Engine (SNAP BI, DOKU Checkout)', value: 'fintech' },
        { name: '☁️ Cloud-Native Microservices (Docker, GitHub Actions)', value: 'cloud-native' },
        { name: '🎯 Custom Tailored Stack', value: 'custom' }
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
        message: 'Select Frontend Framework:',
        choices: [
          { name: 'Next.js 16+ App Router + Tailwind v4', value: 'nextjs' },
          { name: 'Vite 8 + React 19.2+ SPA + Tailwind v4', value: 'vite-react' },
          { name: 'Nuxt 4+ / Vue 3.5+', value: 'vue' },
          { name: 'SvelteKit + Svelte 5 Runes', value: 'svelte' },
          { name: 'Astro 7+', value: 'astro' },
          { name: 'Angular 22+', value: 'angular' },
          { name: 'SolidStart / SolidJS 2+', value: 'solid' },
          { name: 'HTMX 2.x', value: 'htmx' },
          { name: 'None (Backend Only)', value: 'none' }
        ]
      });
      backend = await select({
        message: 'Select Backend / Runtime:',
        choices: [
          { name: 'Hono (Bun 1.2+ / Node 24+)', value: 'hono' },
          { name: 'Express 5 / Fastify 5', value: 'express' },
          { name: 'Go 1.24+', value: 'go' },
          { name: 'Python FastAPI + Pydantic v2', value: 'python' },
          { name: 'Rust 2024 (Axum)', value: 'rust' }
        ]
      });
      db = await select({
        message: 'Select Database & ORM:',
        choices: [
          { name: 'PostgreSQL + Drizzle ORM', value: 'drizzle' },
          { name: 'PostgreSQL + Prisma', value: 'prisma' },
          { name: 'Supabase (PostgreSQL + RLS)', value: 'supabase' },
          { name: 'None', value: 'none' }
        ]
      });
      auth = await select({
        message: 'Select Authentication & Identity:',
        choices: [
          { name: 'Better-Auth / Auth.js', value: 'better-auth' },
          { name: 'Clerk Identity', value: 'clerk' },
          { name: 'Supabase Auth', value: 'supabase-auth' },
          { name: 'Custom JWT / Passkeys', value: 'custom-jwt' }
        ]
      });
      payment = await select({
        message: 'Select Payment / Monetization:',
        choices: [
          { name: 'DOKU Payment Gateway (SNAP BI QRIS / VA)', value: 'doku' },
          { name: 'Stripe Billing', value: 'stripe' },
          { name: 'Agentic M2M Settlement', value: 'm2m' },
          { name: 'None', value: 'none' }
        ]
      });

      const customSkillSet = new Set(['zero-to-prod-orchestrator', 'anti-slop', 'session-memory-manager']);
      const feMap = {
        nextjs: ['senior-frontend', 'nextjs-app-router-expert', 'tailwind-expert'],
        'vite-react': ['senior-frontend', 'spa-orchestrator', 'tailwind-expert'],
        vue: ['vue-frontend-expert', 'tailwind-expert'],
        astro: ['astro-framework-expert', 'tailwind-expert'],
        svelte: ['svelte-sveltekit-expert', 'tailwind-expert'],
        angular: ['angular-expert', 'tailwind-expert'],
        solid: ['solidjs-expert', 'tailwind-expert'],
        htmx: ['htmx-hypermedia-expert', 'tailwind-expert']
      };
      for (const s of feMap[frontend] || []) customSkillSet.add(s);

      if (backend === 'hono' || backend === 'express') {
        customSkillSet.add('js-backend-expert');
        customSkillSet.add('api-design-expert');
      } else if (backend === 'go') {
        customSkillSet.add('go-programming-expert');
        customSkillSet.add('api-design-expert');
      } else if (backend === 'python') {
        customSkillSet.add('python-programming-expert');
        customSkillSet.add('pydantic-ai-expert');
      } else if (backend === 'rust') {
        customSkillSet.add('rust-programming-expert');
      }

      if (db === 'drizzle' || db === 'prisma') customSkillSet.add('database-orm-expert');
      if (db === 'supabase') {
        customSkillSet.add('supabase-security-expert');
        customSkillSet.add('database-orm-expert');
      }
      if (auth !== 'none') customSkillSet.add('authentication-identity-expert');
      if (payment === 'doku') {
        customSkillSet.add('doku-payment-gateway');
        customSkillSet.add('payment-gateway-expert');
        customSkillSet.add('saas-billing');
      } else if (payment === 'stripe') {
        customSkillSet.add('payment-gateway-expert');
        customSkillSet.add('saas-billing');
      } else if (payment === 'm2m') {
        customSkillSet.add('agentic-m2m-settlement');
        customSkillSet.add('agentic-micro-economy-architect');
      }
      chosenSkills = Array.from(customSkillSet);
    } else {
      const templateSkillMap = {
        saas: ['saas-architect', 'saas-multi-tenant', 'saas-billing', 'payment-gateway-expert', 'doku-payment-gateway', 'supabase-security-expert', 'senior-frontend', 'tailwind-expert'],
        'spec-api': ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert'],
        fullstack: ['nextjs-app-router-expert', 'saas-architect', 'database-orm-expert', 'authentication-identity-expert', 'tailwind-expert', 'senior-frontend'],
        ecommerce: ['ecommerce-expert', 'payment-gateway-expert', 'database-orm-expert', 'doku-payment-gateway', 'senior-frontend', 'tailwind-expert'],
        mobile: ['mobile-expo-expert', 'authentication-identity-expert', 'api-design-expert', 'state-management-expert'],
        api: ['js-backend-expert', 'api-design-expert', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert'],
        'ai-agent': ['multi-agent-orchestration', 'mcp-server-architect', 'ai-llm-integration-expert', 'frontier-ai-models-expert', 'agentic-memory-architect', 'pydantic-ai-expert', 'vector-db-rag-expert', 'anti-slop'],
        fintech: ['doku-payment-gateway', 'payment-gateway-expert', 'saas-billing', 'agentic-m2m-settlement', 'database-orm-expert', 'authentication-identity-expert', 'formal-spec-z3-verifier', 'anti-slop'],
        'cloud-native': ['ci-cd-devops-architect', 'docker-container-expert', 'cloud-hosting-expert', 'logging-error-tracking-expert', 'self-healing-cloud-orchestrator', 'anti-slop']
      };
      chosenSkills = ['zero-to-prod-orchestrator', 'anti-slop', 'session-memory-manager', ...(templateSkillMap[archetype] || [])];
    }

    console.log(`\n📦 Initializing project structure for "${projectName}"...`);
    await fs.mkdir(targetDir, { recursive: true });
    const targetAgentsDir = path.join(targetDir, '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });

    for (const skill of chosenSkills) {
      const sourceDir = path.join(pluginRoot, 'skills', skill);
      const skillTargetDir = path.join(targetAgentsDir, skill);
      const skillExists = await fs.access(sourceDir).then(() => true).catch(() => false);
      if (skillExists) {
        await fs.cp(sourceDir, skillTargetDir, { recursive: true });
        console.log(`  ➕ Injected skill: ${skill}`);
      }
    }

    const prdTitle = `${projectName} (${archetype.toUpperCase()})`;
    const filesToCreate = {
      'README.md': `# ${projectName}\n\nProject initialized with Vibes-Plug Wizard (${archetype.toUpperCase()} archetype).\n\n## Next Steps\nAsk your AI agent to begin **Phase 1: Discovery** using the \`zero-to-prod-orchestrator\` skill.\n`,
      'PROGRESS.md': `# 🚀 Zero to Prod - Progress Tracker (${archetype.toUpperCase()})\n\n- [ ] Phase 1: Discovery & PRD Architecture\n- [ ] Phase 2: Foundation & Project Structure\n- [ ] Phase 3: Database & Security Isolation\n- [ ] Phase 4: Backend & APIs\n- [ ] Phase 5: Frontend & User Interface\n- [ ] Phase 6: Testing & Quality Gate (TDD / Anti-Slop)\n- [ ] Phase 7: DevOps, Telemetry & CI/CD\n- [ ] Phase 8: Production Release & Post-Launch Validation\n`,
      'BLUEPRINT.md': `# 📐 System Blueprint & Architecture\n\n- **Archetype**: ${archetype}\n- **Frontend**: ${frontend}\n- **Backend**: ${backend}\n- **Database / ORM**: ${db}\n- **Auth**: ${auth}\n- **Payment**: ${payment}\n- **Bound AI Skills**: ${chosenSkills.join(', ')}\n`,
      'PRD.md': `# 📋 ${prdTitle} - Product Requirements Document (PRD)\n\n- **Project Name**: ${projectName}\n- **Bound Skills**: ${chosenSkills.join(', ')}\n`
    };
    for (const [filename, content] of Object.entries(filesToCreate)) {
      await fs.writeFile(path.join(targetDir, filename), content, 'utf8');
      console.log(`  📄 Created ${filename}`);
    }
    console.log(`\n🎉 Project "${projectName}" scaffolded with ${chosenSkills.length} AI skills.`);
  } catch (err) {
    console.error(`\n❌ Error during wizard: ${err.message}`);
  }
}

export async function runBootstrap(pluginRoot, templateName, projectName) {
  const validTemplates = ['saas', 'ecommerce', 'mobile', 'api', 'fullstack', 'spec-api', 'ai-agent', 'fintech', 'cloud-native'];
  if (!templateName || !projectName) {
    console.error('❌ Error: Template name and Project name are required.');
    console.log('Usage: vibes bootstrap <template> <project-name>');
    console.log(`Available templates: ${validTemplates.join(', ')}`);
    process.exit(1);
  }
  if (!validTemplates.includes(templateName)) {
    console.error(`❌ Error: Invalid template '${templateName}'. Valid options: ${validTemplates.join(', ')}`);
    process.exit(1);
  }
  if (!isValidIdentifier(projectName)) {
    console.error('❌ Error: Project name must be a safe alphanumeric/kebab-case identifier.');
    process.exit(1);
  }

  const targetDir = path.join(process.cwd(), projectName);
  const exists = await fs.access(targetDir).then(() => true).catch(() => false);
  if (exists) {
    console.error(`❌ Error: Directory '${projectName}' already exists.`);
    process.exit(1);
  }

  const templateConfigs = {
    saas: {
      prdTitle: 'Multi-Tenant SaaS',
      scaffoldArgs: ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'],
      specificSkills: ['saas-architect', 'saas-multi-tenant', 'saas-billing', 'payment-gateway-expert', 'doku-payment-gateway', 'supabase-security-expert']
    },
    ecommerce: {
      prdTitle: 'E-Commerce Platform',
      scaffoldArgs: ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'],
      specificSkills: ['ecommerce-expert', 'payment-gateway-expert', 'database-orm-expert', 'doku-payment-gateway']
    },
    mobile: {
      prdTitle: 'Mobile App (Expo)',
      scaffoldArgs: ['create-expo-app@latest', projectName, '--template', 'blank-typescript', '--yes'],
      specificSkills: ['mobile-expo-expert', 'authentication-identity-expert', 'api-design-expert', 'state-management-expert']
    },
    api: {
      prdTitle: 'Backend API (Hono/Node.js)',
      scaffoldArgs: ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'],
      specificSkills: ['js-backend-expert', 'api-design-expert', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert']
    },
    fullstack: {
      prdTitle: 'Full-Stack T3 App',
      scaffoldArgs: ['create-t3-app@latest', projectName, '--CI', '--noGit', '--appRouter', '--tailwind', '--trpc', '--prisma', '--nextAuth'],
      specificSkills: ['nextjs-app-router-expert', 'saas-architect', 'database-orm-expert', 'authentication-identity-expert', 'tailwind-expert']
    },
    'spec-api': {
      prdTitle: 'Contract-First Spec-Driven API (TypeSpec & OpenAPI 3.1)',
      scaffoldArgs: ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'],
      specificSkills: ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'database-orm-expert', 'authentication-identity-expert', 'logging-error-tracking-expert']
    },
    'ai-agent': {
      prdTitle: 'Autonomous Multi-Agent AI System',
      scaffoldArgs: ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'],
      specificSkills: ['multi-agent-orchestration', 'mcp-server-architect', 'ai-llm-integration-expert', 'frontier-ai-models-expert', 'agentic-memory-architect', 'pydantic-ai-expert', 'vector-db-rag-expert', 'anti-slop']
    },
    fintech: {
      prdTitle: 'FinTech & Payment Engine',
      scaffoldArgs: ['create-next-app@latest', projectName, '--ts', '--tailwind', '--eslint', '--app', '--src-dir', '--import-alias', '@/*', '--use-npm', '--yes'],
      specificSkills: ['doku-payment-gateway', 'payment-gateway-expert', 'saas-billing', 'agentic-m2m-settlement', 'database-orm-expert', 'authentication-identity-expert', 'formal-spec-z3-verifier', 'anti-slop']
    },
    'cloud-native': {
      prdTitle: 'Cloud-Native Resilient Microservices',
      scaffoldArgs: ['create-hono@latest', projectName, '--template', 'nodejs', '--pm', 'npm', '--install'],
      specificSkills: ['ci-cd-devops-architect', 'docker-container-expert', 'cloud-hosting-expert', 'logging-error-tracking-expert', 'self-healing-cloud-orchestrator', 'anti-slop']
    }
  };

  try {
    const { prdTitle, scaffoldArgs, specificSkills } = templateConfigs[templateName];
    console.log(`\n🚀 Bootstrapping ${prdTitle} project: ${projectName}...`);
    const { execFileSync } = await import('node:child_process');
    const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    execFileSync(npxBin, scaffoldArgs, { stdio: 'inherit' });

    const coreSkills = ['zero-to-prod-orchestrator', 'senior-frontend', 'tailwind-expert', 'anti-slop', 'session-memory-manager'];
    const allSkills = [...coreSkills, ...specificSkills];
    const targetAgentsDir = path.join(targetDir, '.agents', 'skills');
    await fs.mkdir(targetAgentsDir, { recursive: true });

    for (const skill of allSkills) {
      const sourceDir = path.join(pluginRoot, 'skills', skill);
      const skillTargetDir = path.join(targetAgentsDir, skill);
      const skillExists = await fs.access(sourceDir).then(() => true).catch(() => false);
      if (skillExists) {
        await fs.cp(sourceDir, skillTargetDir, { recursive: true });
        console.log(`  ➕ Injected skill: ${skill}`);
      }
    }

    await fs.writeFile(path.join(targetDir, 'PRD.md'), `# 📋 ${prdTitle} - PRD\n- **Bound Skills**: ${allSkills.join(', ')}\n`, 'utf8');
    console.log(`\n🎉 Scaffolding complete for ${projectName}.`);
  } catch (err) {
    console.error(`\n❌ Error during bootstrap: ${err.message}`);
  }
}
