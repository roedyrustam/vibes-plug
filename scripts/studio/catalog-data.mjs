import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS as MCP_TOOLS } from '../../cli/mcp-server.mjs';
import { DOMAIN_CATEGORIES, SKILL_DOMAIN_MAP } from '../lib/domain-catalog.mjs';
import { ECOSYSTEM_META } from '../lib/metadata.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PLUGIN_ROOT = path.resolve(__dirname, '../..');
export const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');

export const RECIPES = {
  'spec-driven-api': {
    title: 'Spec-Driven API',
    description: 'Contract-first API architecture with TypeSpec, OpenAPI 3.1, BDD Gherkin, and Pact contract testing',
    skills: ['spec-driven-development-expert', 'api-design-expert', 'autonomous-api-drift-healer', 'formal-spec-z3-verifier', 'e2e-testing-expert']
  },
  'agentic-commerce': {
    title: 'Agentic Commerce',
    description: 'Autonomous M2M commerce: micro-economies, DOKU Checkout & SNAP BI, dual-rail settlement, and billing state machines',
    skills: ['agentic-micro-economy-architect', 'agentic-m2m-settlement', 'doku-payment-gateway', 'saas-billing', 'payment-gateway-expert', 'formal-spec-z3-verifier']
  },
  'frontier-ai': {
    title: 'Frontier AI & MCP',
    description: 'Frontier AI models (Gemini 4 Pro / Claude 5.5), KV-cache prefixing, model cascading, test-time compute, and MCP servers',
    skills: ['frontier-ai-models-expert', 'gemini-agent-booster', 'mcp-server-architect', 'kv-cache-prefix-optimizer', 'llm-finops-router', 'test-time-compute-optimizer']
  },
  'ai-stack': {
    title: 'AI Fullstack',
    description: 'Full AI/LLM integration stack with RAG, vector DB, prompt engineering, and agent orchestration',
    skills: ['ai-llm-integration-expert', 'vector-db-rag-expert', 'vercel-ai-sdk-expert', 'ai-prompt-engineering-expert', 'multi-agent-orchestration']
  },
  'fullstack-pro': {
    title: 'Fullstack Pro',
    description: 'Production-grade fullstack: Next.js 16, auth, DB, payments, E2E testing, and error resilience',
    skills: ['senior-frontend', 'tailwind-expert', 'js-backend-expert', 'database-orm-expert', 'authentication-identity-expert', 'e2e-testing-expert', 'error-resilience-expert']
  },
  'sovereign-guard': {
    title: 'Sovereign Quality Guard',
    description: 'Zero-slop verification: dynamic fuzzing, invariant proving, AST queries, and automated self-healing CI',
    skills: ['anti-slop', 'autonomous-red-teamer', 'formal-spec-z3-verifier', 'living-codebase-ast-graph', 'autonomous-tdd-debugger', 'zero-tech-debt-auditor']
  }
};

export const SUBAGENTS = [
  {
    id: 'swarm-architect',
    name: 'Swarm Architect',
    role: 'System Discovery, PRD, ERD, and High-Level Architecture',
    skills: ['brainstorming', 'prd-architect', 'domain-driven-design-expert', 'saas-architect'],
    topology: 'Lead System Director'
  },
  {
    id: 'fullstack-craftsman',
    name: 'Fullstack Craftsman',
    role: 'Frontend, Backend, Design Systems & Database Implementation',
    skills: ['senior-frontend', 'tailwind-expert', 'design-system-architect', 'js-backend-expert', 'database-orm-expert'],
    topology: 'Primary Implementer'
  },
  {
    id: 'quality-guardian',
    name: 'Quality Guardian',
    role: 'Testing, Security Fuzzing, Invariants, and Anti-Slop Enforcement',
    skills: ['anti-slop', 'autonomous-tdd-debugger', 'e2e-testing-expert', 'autonomous-red-teamer', 'formal-spec-z3-verifier'],
    topology: 'Critic & Security Gate'
  },
  {
    id: 'fintech-payment-sentinel',
    name: 'FinTech Payment Sentinel',
    role: 'Payment Gateways, SNAP BI, Subscriptions & Micro-Clearing',
    skills: ['doku-payment-gateway', 'saas-billing', 'payment-gateway-expert', 'agentic-m2m-settlement', 'formal-spec-z3-verifier'],
    topology: 'Atomic Idempotency Sentinel'
  },
  {
    id: 'cloud-devops-sre',
    name: 'Cloud, DevOps & SRE',
    role: 'Kubernetes GitOps, Docker Hardening, CI/CD, SBOM & Zero-Trust Secrets',
    skills: ['kubernetes-gitops-platform-expert', 'docker-container-expert', 'ci-cd-devops-architect', 'sbom-supply-chain-security-expert', 'zero-trust-secret-vault'],
    topology: 'Platform & Supply Chain Guardian'
  },
  {
    id: 'data-rag-architect',
    name: 'Data, Storage & RAG Architect',
    role: 'Database ORM, ClickHouse/DuckDB OLAP, Hybrid Vector/Graph RAG & ReBAC',
    skills: ['database-orm-expert', 'olap-columnar-analytics-expert', 'reactive-sync-engine-expert', 'vector-db-rag-expert', 'graph-rag-knowledge-expert', 'fga-rebac-authorization-expert'],
    topology: 'Polyglot Persistence Architect'
  },
  {
    id: 'mobile-spatial-craftsman',
    name: 'Mobile, Desktop & Spatial Craftsman',
    role: 'React Native/Expo, Flutter, Tauri v2, WebGPU 3D/Shaders & WebXR',
    skills: ['mobile-expo-expert', 'flutter-dart-expert', 'tauri-expert', 'web-3d-graphics-expert', 'glsl-shader-expert', 'webxr-ar-vr-expert'],
    topology: 'Native & Spatial UI Specialist'
  },
  {
    id: 'ai-mcp-engineer',
    name: 'AI & MCP Engineer',
    role: 'Model Context Protocol, Frontier LLMs & Prompt Prefixing',
    skills: ['mcp-server-architect', 'ai-llm-integration-expert', 'gemini-agent-booster', 'frontier-ai-models-expert', 'kv-cache-prefix-optimizer', 'llm-finops-router'],
    topology: 'Agentic Tool Router'
  },
  {
    id: 'reverse-security-auditor',
    name: 'Reverse & Security Auditor',
    role: 'Binary Triage, REA Decompilation, SBOM Attestation & Formal Z3 Auditing',
    skills: ['reverse-engineer-anything', 'sbom-supply-chain-security-expert', 'formal-spec-z3-verifier'],
    topology: 'Evidence-Backed Formal Auditor'
  }
];

export const DAG_PRESETS = {
  'zero-to-prod': {
    id: 'zero-to-prod',
    name: '8-Phase Zero-to-Prod Saga',
    description: 'Autonomous sequential pipeline from product discovery to production release.',
    nodes: [
      { id: 'phase1', label: '1. Discovery & PRD', skill: 'prd-architect', domain: 'data', budget: '8K' },
      { id: 'phase2', label: '2. System Blueprint', skill: 'brainstorming', domain: 'data', budget: '8K' },
      { id: 'phase3', label: '3. DB Isolation & RLS', skill: 'database-orm-expert', domain: 'backend', budget: '16K' },
      { id: 'phase4', label: '4. Spec-Driven APIs', skill: 'spec-driven-development-expert', domain: 'backend', budget: '16K' },
      { id: 'phase5', label: '5. Frontend UI/UX', skill: 'senior-frontend', domain: 'frontend', budget: '16K' },
      { id: 'phase6', label: '6. TDD & Anti-Slop', skill: 'anti-slop', domain: 'security', budget: '32K' },
      { id: 'phase7', label: '7. DevOps & CI/CD', skill: 'ci-cd-devops-architect', domain: 'data', budget: '8K' },
      { id: 'phase8', label: '8. Production Gate', skill: 'production-ready-hardener', domain: 'security', budget: '64K' }
    ],
    edges: [
      { from: 'phase1', to: 'phase2' },
      { from: 'phase2', to: 'phase3' },
      { from: 'phase3', to: 'phase4' },
      { from: 'phase4', to: 'phase5' },
      { from: 'phase5', to: 'phase6' },
      { from: 'phase6', to: 'phase7' },
      { from: 'phase7', to: 'phase8' }
    ]
  },
  'critic-validator': {
    id: 'critic-validator',
    name: 'Critic-Validator Gate',
    description: 'Zero-tolerance iterative verification loop: Implementer -> Auditor -> Invariant Proof.',
    nodes: [
      { id: 'impl', label: 'Implementer Agent', skill: 'fullstack-expert', domain: 'backend', budget: '16K' },
      { id: 'slop', label: 'Sovereign Anti-Slop', skill: 'anti-slop', domain: 'security', budget: '16K' },
      { id: 'smt', label: 'SMT Invariant Verifier', skill: 'formal-spec-z3-verifier', domain: 'security', budget: '32K' },
      { id: 'vis', label: 'Visual UI Auditor', skill: 'visual-ui-auditor', domain: 'frontend', budget: '8K' },
      { id: 'gate', label: 'Approved Release Gate', skill: 'zero-tech-debt-auditor', domain: 'security', budget: '16K' }
    ],
    edges: [
      { from: 'impl', to: 'slop' },
      { from: 'slop', to: 'smt' },
      { from: 'slop', to: 'vis' },
      { from: 'smt', to: 'gate' },
      { from: 'vis', to: 'gate' }
    ]
  },
  'agentic-commerce': {
    id: 'agentic-commerce',
    name: 'Agentic M2M & FinTech Settlement Flow',
    description: 'Dual-Rail commerce flow: DOKU SNAP BI QRIS/VA + M2M Agent Wallets & cryptographic invoicing.',
    nodes: [
      { id: 'order', label: 'Agent Cart & Intent', skill: 'doku-payment-gateway', domain: 'saas', budget: '8K' },
      { id: 'settle', label: 'M2M Settlement Clearing', skill: 'agentic-m2m-settlement', domain: 'saas', budget: '32K' },
      { id: 'doku', label: 'DOKU SNAP BI Gateway', skill: 'doku-payment-gateway', domain: 'saas', budget: '16K' },
      { id: 'idem', label: 'Atomic Lock & Idempotency', skill: 'database-orm-expert', domain: 'backend', budget: '16K' },
      { id: 'audit', label: 'Audit Trail & Telemetry', skill: 'data-telemetry-expert', domain: 'saas', budget: '8K' }
    ],
    edges: [
      { from: 'order', to: 'settle' },
      { from: 'settle', to: 'doku' },
      { from: 'doku', to: 'idem' },
      { from: 'idem', to: 'audit' }
    ]
  }
};

let skillsCatalogCache = null;

export function invalidateSkillsCatalogCache() {
  skillsCatalogCache = null;
}

export async function loadSkillsCatalog() {
  if (skillsCatalogCache) {
    return skillsCatalogCache;
  }
  try {
    const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
    const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name).sort();
    const allNames = new Set(skillDirs);

    const localAgentsDir = path.join(process.cwd(), '.agents', 'skills');
    const installedSet = new Set();
    try {
      const localEntries = await fs.readdir(localAgentsDir, { withFileTypes: true });
      localEntries.filter(e => e.isDirectory()).forEach(e => installedSet.add(e.name));
    } catch {
      // Local dir not yet initialized
    }

    const skills = [];

    for (const name of skillDirs) {
      const skillPath = path.join(SKILLS_DIR, name, 'SKILL.md');
      try {
        const content = await fs.readFile(skillPath, 'utf8');
        const fmMatch = content.match(/---[\r\n]+([\s\S]*?)[\r\n]+---/);
        let description = 'Specialized AI domain skill';
        let author = 'Roedy Rustam';
        let version = ECOSYSTEM_META.version;

        if (fmMatch) {
          const fm = fmMatch[1];
          const descMatch = fm.match(/description:\s*["']?([^"'\r\n]+)["']?/);
          const authMatch = fm.match(/author:\s*["']?([^"'\r\n]+)["']?/);
          const verMatch = fm.match(/version:\s*["']?([^"'\r\n]+)["']?/);
          if (descMatch) description = descMatch[1].trim();
          if (authMatch) author = authMatch[1].trim();
          if (verMatch) version = verMatch[1].trim();
        }

        const domainKey = SKILL_DOMAIN_MAP[name] || 'data';
        const domain = DOMAIN_CATEGORIES[domainKey] || DOMAIN_CATEGORIES.data;
        const relatedSkills = Array.from(new Set([...content.matchAll(/`([a-z0-9]+-[a-z0-9-]+)`/g)].map(m => m[1])))
          .filter(s => allNames.has(s) && s !== name);

        skills.push({
          name,
          description,
          author,
          version,
          domain: domain.id,
          domainLabel: domain.label,
          domainIcon: domain.icon,
          domainColor: domain.color,
          isInstalled: installedSet.has(name),
          relatedSkills
        });
      } catch {
        // Fallback for missing file
      }
    }

    skillsCatalogCache = skills;
    return skills;
  } catch {
    return [];
  }
}

export async function getSkillDetails(name) {
  const skillPath = path.join(SKILLS_DIR, name, 'SKILL.md');
  try {
    const content = await fs.readFile(skillPath, 'utf8');
    const localPath = path.join(process.cwd(), '.agents', 'skills', name);
    let isInstalled = false;
    try {
      await fs.access(localPath);
      isInstalled = true;
    } catch {
      isInstalled = false;
    }

    return { name, content, isInstalled };
  } catch {
    return null;
  }
}

export async function getSystemStatus() {
  const pkgRaw = await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8');
  const pkg = JSON.parse(pkgRaw);

  const cachePath = path.join(PLUGIN_ROOT, '.cache-prefix.json');
  let cacheStatus = { exists: false, size: 0, tokens: 0 };
  try {
    const stat = await fs.stat(cachePath);
    const content = await fs.readFile(cachePath, 'utf8');
    const parsed = JSON.parse(content);
    cacheStatus = {
      exists: true,
      size: stat.size,
      tokens: parsed.tokenEstimate || 1468
    };
  } catch {
    // Cache prefix not compiled yet
  }

  const localAgentsDir = path.join(process.cwd(), '.agents', 'skills');
  let installedCount = 0;
  try {
    const localEntries = await fs.readdir(localAgentsDir, { withFileTypes: true });
    installedCount = localEntries.filter(e => e.isDirectory()).length;
  } catch {
    installedCount = 0;
  }

  let totalSkills = ECOSYSTEM_META.skillCount;
  try {
    const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
    totalSkills = entries.filter(e => e.isDirectory()).length;
  } catch {
    totalSkills = ECOSYSTEM_META.skillCount;
  }

  return {
    version: pkg.version,
    totalSkills,
    installedCount,
    nodeVersion: process.version,
    platform: process.platform,
    workingDirectory: process.cwd(),
    cachePrefix: cacheStatus,
    mcpToolsCount: MCP_TOOLS.length
  };
}
