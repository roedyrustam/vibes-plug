/**
 * Vibes-Plug Domain Skill Packs & Smart Workspace Detector
 * Allows installing curated 10-18 skill packs instead of flooding .agents/skills/ with all 179 skills.
 */

import fs from 'node:fs/promises';
import fssync from 'node:fs';
import path from 'node:path';
import { PLUGIN_ROOT } from './metadata.mjs';

export const SKILL_PACKS = Object.freeze({
  core: {
    name: 'core',
    description: 'Essential Swarm Director, Anti-Slop, PRD, and Token Optimization baseline (8 skills)',
    skills: [
      'brainstorming', 'zero-to-prod-orchestrator', 'anti-slop', 'session-memory-manager',
      'prd-architect', 'kv-cache-prefix-optimizer', 'adaptive-model-cascade', 'zero-tech-debt-auditor'
    ]
  },
  fullstack: {
    name: 'fullstack',
    description: 'Modern 2026 Fullstack Web (React 19, Next.js 16+, Tailwind v4, ORM, Auth, E2E, CDP) (15 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'senior-frontend', 'nextjs-app-router-expert', 'tailwind-expert',
      'design-system-architect', 'form-validation-expert', 'tanstack-query-expert', 'js-backend-expert',
      'database-orm-expert', 'api-design-expert', 'authentication-identity-expert', 'e2e-testing-expert',
      'autonomous-tdd-debugger', 'cdp-browser-debugging-expert'
    ]
  },
  'fintech-id': {
    name: 'fintech-id',
    description: 'Indonesia & SEA FinTech + Sovereign Compliance (DOKU, SNAP BI, UU PDP, Ledger, RLS) (11 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'doku-payment-gateway', 'doku-mcp-server', 'agentic-m2m-settlement',
      'double-entry-ledger-fintech-expert', 'saas-billing', 'saas-multi-tenant', 'sovereign-id-compliance-expert',
      'database-orm-expert', 'supabase-security-expert'
    ]
  },
  'ai-mcp': {
    name: 'ai-mcp',
    description: 'Frontier AI, MCP v1.x, MCP Apps UI, A2A, Agent Evals, Sandboxes & Hybrid RAG (16 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'mcp-server-architect', 'mcp-apps-ui-expert',
      'agent-evals-benchmark-expert', 'ai-cloud-sandbox-expert', 'a2a-agent-protocol-expert',
      'multi-agent-orchestration', 'ai-llm-integration-expert', 'frontier-ai-models-expert',
      'vercel-ai-sdk-expert', 'vector-db-rag-expert', 'graph-rag-knowledge-expert',
      'prompt-injection-firewall', 'llm-finops-router', 'structured-output-contracts'
    ]
  },
  'devops-sre': {
    name: 'devops-sre',
    description: 'Cloud-Native DevOps, Docker, Kubernetes GitOps, SBOM & Zero-Trust Secrets (11 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'docker-container-expert', 'kubernetes-gitops-platform-expert',
      'ci-cd-devops-architect', 'github-actions-expert', 'sbom-supply-chain-security-expert',
      'zero-trust-secret-vault', 'self-healing-cloud-orchestrator', 'data-telemetry-expert',
      'production-ready-hardener'
    ]
  },
  'security-rea': {
    name: 'security-rea',
    description: 'Reverse Engineering (REA/Ghidra), Formal Z3 Verification & Red-Teaming (11 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'reverse-engineer-anything', 'rea-tool-design',
      'rea-analysis-optimization', 'rea-ci-tests-audit', 'formal-spec-z3-verifier',
      'autonomous-red-teamer', 'sbom-supply-chain-security-expert', 'prompt-injection-firewall',
      'post-quantum-crypto-migrator'
    ]
  },
  'mobile-3d': {
    name: 'mobile-3d',
    description: 'Cross-Platform Mobile (Expo/Flutter), Desktop (Tauri v2) & WebGPU/3D Spatial (10 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'mobile-expo-expert', 'flutter-dart-expert',
      'tauri-expert', 'web-3d-graphics-expert', 'glsl-shader-expert', 'webxr-ar-vr-expert',
      'hig', 'svg-animation-motion-expert'
    ]
  },
  'data-analytics': {
    name: 'data-analytics',
    description: 'Real-Time OLAP (ClickHouse/DuckDB), ETL Pipelines, Vector/Graph RAG & Data Viz (9 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'olap-columnar-analytics-expert', 'data-pipeline-etl-expert',
      'database-orm-expert', 'vector-db-rag-expert', 'graph-rag-knowledge-expert',
      'data-visualization-expert', 'data-telemetry-expert'
    ]
  },
  'backend-systems': {
    name: 'backend-systems',
    description: 'Polyglot Backend Systems (Go, Rust, Python, Bun/Node, Event-Driven, Temporal & Sandboxes) (11 skills)',
    skills: [
      'brainstorming', 'anti-slop', 'go-programming-expert', 'rust-programming-expert',
      'python-programming-expert', 'js-backend-expert', 'bun-runtime-expert',
      'api-design-expert', 'event-driven-architect', 'async-queue-temporal-expert',
      'ai-cloud-sandbox-expert'
    ]
  }
});

export async function detectRecommendedPacks(workspaceDir = process.cwd()) {
  const recommended = new Set(['core']);
  const signals = [];

  const pkgPath = path.join(workspaceDir, 'package.json');
  if (fssync.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const keys = Object.keys(deps).join(' ').toLowerCase();
      if (/\b(next|react|vue|svelte|astro|tailwind|hono|prisma|drizzle)\b/.test(keys)) {
        recommended.add('fullstack');
        signals.push('package.json web/fullstack deps');
      }
      if (/\b(expo|react-native|three|@tauri-apps)\b/.test(keys)) {
        recommended.add('mobile-3d');
        signals.push('package.json mobile/3D deps');
      }
      if (/\b(@modelcontextprotocol|ai|openai|@google\/genai|anthropic)\b/.test(keys)) {
        recommended.add('ai-mcp');
        signals.push('package.json AI/MCP deps');
      }
    } catch {
      // Ignore malformed package.json
    }
  }

  if (fssync.existsSync(path.join(workspaceDir, 'Dockerfile')) || fssync.existsSync(path.join(workspaceDir, 'k8s')) || fssync.existsSync(path.join(workspaceDir, 'docker-compose.yml')) || fssync.existsSync(path.join(workspaceDir, 'compose.yml'))) {
    recommended.add('devops-sre');
    signals.push('Dockerfile/Compose/k8s manifests');
  }
  if (fssync.existsSync(path.join(workspaceDir, 'supabase'))) {
    recommended.add('fullstack');
    signals.push('supabase/ directory');
  }
  if (fssync.existsSync(path.join(workspaceDir, 'pubspec.yaml'))) {
    recommended.add('mobile-3d');
    signals.push('Flutter pubspec.yaml');
  }
  if (fssync.existsSync(path.join(workspaceDir, 'Cargo.toml')) || fssync.existsSync(path.join(workspaceDir, 'go.mod')) || fssync.existsSync(path.join(workspaceDir, 'pyproject.toml')) || fssync.existsSync(path.join(workspaceDir, 'requirements.txt'))) {
    recommended.add('backend-systems');
    signals.push('Polyglot backend manifest (Cargo/Go/Python)');
  }
  if (fssync.existsSync(path.join(workspaceDir, 'dbt_project.yml'))) {
    recommended.add('data-analytics');
    signals.push('dbt_project.yml analytics manifest');
  }

  const packs = [...recommended];
  const uniqueSkills = [...new Set(packs.flatMap((p) => SKILL_PACKS[p]?.skills || []))].sort();
  return { packs, signals, uniqueSkills, totalSkills: uniqueSkills.length };
}

export async function installSkillPack(packNames, targetWorkspace = process.cwd()) {
  const names = Array.isArray(packNames) ? packNames : [packNames];
  const skillsToInstall = new Set();
  for (const name of names) {
    const pack = SKILL_PACKS[name];
    if (!pack) {
      throw new Error(`Unknown skill pack '${name}'. Available: ${Object.keys(SKILL_PACKS).join(', ')}`);
    }
    for (const s of pack.skills) skillsToInstall.add(s);
  }

  const destBase = path.join(targetWorkspace, '.agents', 'skills');
  await fs.mkdir(destBase, { recursive: true });

  const installed = [];
  for (const skill of [...skillsToInstall].sort()) {
    const srcDir = path.join(PLUGIN_ROOT, 'skills', skill);
    const destDir = path.join(destBase, skill);
    if (!fssync.existsSync(srcDir)) continue;
    await fs.cp(srcDir, destDir, { recursive: true, force: true });
    installed.push(skill);
  }

  return { packs: names, installed, count: installed.length, destination: destBase };
}
