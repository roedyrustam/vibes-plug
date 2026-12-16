#!/usr/bin/env node

/**
 * Vibes-Plug Studio Cockpit Server
 * Lightweight, zero-dependency local web dashboard for Vibes-Plug Pro.
 * Visualizes the AI domain skills, subagent swarm topologies, superintelligence engines,
 * Visual Recipe Builder, Remote Model Context Protocol (MCP v1.x) SSE transport,
 * Autonomous Swarm Planner & Simulator, Visual Agent Builder, and Episodic Memory Manager.
 * 
 * Usage:
 *   node scripts/studio-server.mjs [--port 3888] [--no-open]
 *   vibes studio [--port 3888] [--no-open]
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { exec } from 'node:child_process';

import { TOOLS as MCP_TOOLS, handleRpcRequest, getActiveProfile, TOOL_PROFILES } from '../bin/mcp-server.mjs';
import { createCustomAgent } from './create-agent.mjs';
import { planSwarm, executeSwarm } from './swarm-runner.mjs';
import { loadMemory, recordDecision, queryMemory, generateCompactCheckpoint } from './memory-daemon.mjs';
import { compileCache, getCacheStatus } from './compile-cache.mjs';
import { DOMAIN_CATEGORIES, SKILL_DOMAIN_MAP } from './lib/domain-catalog.mjs';
import { ECOSYSTEM_META } from './lib/metadata.mjs';
import { generateStudioHtml } from './studio/dashboard-html.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');
const AGENTS_DIR = path.join(PLUGIN_ROOT, 'agents');

const DEFAULT_PORT = 3888;

const RECIPES = {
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

const SUBAGENTS = [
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
    id: 'cloud-devops-sre', name: 'Cloud, DevOps & SRE', role: 'Kubernetes GitOps, Docker Hardening, CI/CD, SBOM & Zero-Trust Secrets', skills: ['kubernetes-gitops-platform-expert', 'docker-container-expert', 'ci-cd-devops-architect', 'sbom-supply-chain-security-expert', 'zero-trust-secret-vault'], topology: 'Platform & Supply Chain Guardian' }, { id: 'data-rag-architect', name: 'Data, Storage & RAG Architect', role: 'Database ORM, ClickHouse/DuckDB OLAP, Hybrid Vector/Graph RAG & ReBAC', skills: ['database-orm-expert', 'olap-columnar-analytics-expert', 'reactive-sync-engine-expert', 'vector-db-rag-expert', 'graph-rag-knowledge-expert', 'fga-rebac-authorization-expert'], topology: 'Polyglot Persistence Architect' }, { id: 'mobile-spatial-craftsman', name: 'Mobile, Desktop & Spatial Craftsman', role: 'React Native/Expo, Flutter, Tauri v2, WebGPU 3D/Shaders & WebXR', skills: ['mobile-expo-expert', 'flutter-dart-expert', 'tauri-expert', 'web-3d-graphics-expert', 'glsl-shader-expert', 'webxr-ar-vr-expert'], topology: 'Native & Spatial UI Specialist' }, { id: 'ai-mcp-engineer',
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
      { id: 'settle', label: 'M2M Settlement Clearning', skill: 'agentic-m2m-settlement', domain: 'saas', budget: '32K' },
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

async function loadSkillsCatalog() {
  try {
    const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
    const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name).sort();
    
    // Check locally installed skills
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
        let version = '4.7.2';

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
        const allNames = new Set(skillDirs);
        const relatedSkills = Array.from(new Set([...content.matchAll(/`([a-z0-9]+-[a-z0-9-]+)`/g)].map(m => m[1]))).filter(s => allNames.has(s) && s !== name);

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

    return skills;
  } catch (err) {
    return [];
  }
}

async function getSkillDetails(name) {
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

    return {
      name,
      content,
      isInstalled
    };
  } catch (err) {
    return null;
  }
}

async function getSystemStatus() {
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

export { generateStudioHtml };

const KEBAB_SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY_BYTES = 1024 * 1024;

function isValidSkillSlug(name) {
  return typeof name === 'string' && KEBAB_SLUG_REGEX.test(name.trim());
}

function resolveAllowedOrigin(req, port) {
  const origin = req.headers.origin;
  if (!origin) return `http://localhost:${port}`;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return origin;
  }
  return 'null';
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let bytes = 0;
    req.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        req.destroy();
        reject(new Error('Request payload exceeds 1MB limit'));
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function startStudioServer(options = {}) {
  const port = options.port || DEFAULT_PORT;
  const host = options.host || process.env.VIBES_HOST || '127.0.0.1';
  const noOpen = options.noOpen || false;
  const sseClients = new Map();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const searchParams = url.searchParams;
    const allowedOrigin = resolveAllowedOrigin(req, port);

    // Reject cross-origin requests from untrusted origins to prevent DNS rebinding and cross-site attacks
    const origin = req.headers.origin;
    if (origin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden: Untrusted cross-origin request rejected' }));
      return;
    }

    const sendJson = (data, statusCode = 200) => {
      res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-id'
      });
      res.end(JSON.stringify(data));
    };

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-session-id'
      });
      res.end();
      return;
    }

    // Static HTML Studio UI
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(generateStudioHtml(port));
      return;
    }

    // Redirect /showcase to /showcase/ for proper relative asset resolution
    if (req.method === 'GET' && pathname === '/showcase') {
      res.writeHead(302, { 'Location': '/showcase/' });
      res.end();
      return;
    }

    // LLMO Standard Endpoints (/llms.txt and /llms-full.txt)
    if (req.method === 'GET' && (pathname === '/llms.txt' || pathname === '/llms-full.txt')) {
      const fileName = pathname === '/llms.txt' ? 'llms.txt' : 'llms-full.txt';
      const filePath = path.join(PLUGIN_ROOT, fileName);
      try {
        const fileContent = await fs.readFile(filePath, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(fileContent);
        return;
      } catch (_err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('LLMO file not found');
        return;
      }
    }

    // Static Web Showcase UI & Assets
    if (req.method === 'GET' && (pathname === '/showcase/' || pathname.startsWith('/showcase/') || ['/styles.css', '/app.js', '/skills-data.js', '/vibes-logo.png'].includes(pathname))) {
      let relPath = pathname === '/showcase/' ? 'index.html' : pathname.replace(/^\/showcase\//, '');
      if (['/styles.css', '/app.js', '/skills-data.js', '/vibes-logo.png'].includes(pathname)) {
        relPath = pathname.slice(1);
      }
      const safePath = path.normalize(relPath).replace(/^(\.\.[\/\\])+/, '');
      const filePath = path.join(PLUGIN_ROOT, 'showcase', safePath);

      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.mjs': 'application/javascript; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.txt': 'text/plain; charset=utf-8',
        '.md': 'text/markdown; charset=utf-8',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.gif': 'image/gif'
      };
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      try {
        const fileContent = await fs.readFile(filePath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*'
        });
        res.end(fileContent);
        return;
      } catch (_err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Showcase file not found');
        return;
      }
    }

    // Remote MCP Server-Sent Events (SSE) Stream
    if (req.method === 'GET' && pathname === '/sse') {
      const sessionId = crypto.randomUUID();
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        'Access-Control-Allow-Origin': '*'
      });

      res.write(`event: endpoint\ndata: /messages?sessionId=${sessionId}\n\n`);
      sseClients.set(sessionId, res);

      req.on('close', () => {
        sseClients.delete(sessionId);
      });
      return;
    }

    // Remote MCP message receiver
    if (req.method === 'POST' && pathname === '/messages') {
      const sessionId = searchParams.get('sessionId') || req.headers['x-session-id'];
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const request = JSON.parse(body);
          const response = await handleRpcRequest(request);

          if (sessionId && sseClients.has(sessionId)) {
            const clientRes = sseClients.get(sessionId);
            clientRes.write(`event: message\ndata: ${JSON.stringify(response)}\n\n`);
          }

          sendJson({ status: 'accepted', response }, 202);
        } catch (err) {
          sendJson({ error: err.message }, 400);
        }
      });
      return;
    }

    // MCP Tools catalog for UI
    if (req.method === 'GET' && pathname === '/api/mcp/tools') {
      sendJson(MCP_TOOLS);
      return;
    }

    // Direct MCP execute endpoint for Studio console
    if (req.method === 'POST' && pathname === '/api/mcp/execute') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { tool, arguments: args } = JSON.parse(body);
          if (!tool) {
            sendJson({ error: 'Tool name is required' }, 400);
            return;
          }
          const rpcReq = {
            jsonrpc: '2.0',
            id: Date.now(),
            method: 'tools/call',
            params: { name: tool, arguments: args || {} }
          };
          const start = Date.now();
          const rpcRes = await handleRpcRequest(rpcReq);
          const elapsedMs = Date.now() - start;
          sendJson({ result: rpcRes, elapsedMs });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // MCP Client Setup endpoint
    if (req.method === 'POST' && pathname === '/api/mcp/setup') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { client = 'all', force = false } = JSON.parse(body || '{}');
          const { setupAllClients } = await import('./mcp-setup.mjs');
          const results = await setupAllClients({ client, force });
          sendJson({ success: true, results });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Swarm Planning endpoint
    if (req.method === 'POST' && pathname === '/api/swarm/plan') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { task, reasoning } = JSON.parse(body);
          if (!task) {
            sendJson({ error: 'Task description is required' }, 400);
            return;
          }
          const plan = planSwarm(task, { reasoning: reasoning === 'auto' ? null : reasoning });
          sendJson({ success: true, plan });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Swarm Execution Simulation endpoint
    if (req.method === 'POST' && pathname === '/api/swarm/execute') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { task, reasoning } = JSON.parse(body);
          if (!task) {
            sendJson({ error: 'Task description is required' }, 400);
            return;
          }
          const result = await executeSwarm(task, { reasoning: reasoning === 'auto' ? null : reasoning });
          sendJson({ success: true, ...result });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Custom Agent Creator endpoint
    if (req.method === 'POST' && pathname === '/api/agents/create') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { name, description, skills, platform } = JSON.parse(body);
          if (!name) {
            sendJson({ error: 'Agent name is required' }, 400);
            return;
          }
          const res = await createCustomAgent({ name, description, skills, platform });
          sendJson({ success: true, agent: res });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Memory Query endpoint
    if (req.method === 'GET' && pathname === '/api/memory') {
      try {
        const mem = await loadMemory();
        sendJson({ success: true, memory: mem });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Memory Record endpoint
    if (req.method === 'POST' && pathname === '/api/memory/record') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { decision, category, skills } = JSON.parse(body);
          if (!decision) {
            sendJson({ error: 'Decision text is required' }, 400);
            return;
          }
          const item = await recordDecision(decision, { category, skills });
          sendJson({ success: true, item });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Memory Checkpoint endpoint
    if (req.method === 'POST' && pathname === '/api/memory/checkpoint') {
      try {
        const res = await generateCompactCheckpoint();
        sendJson({ success: true, checkpoint: res });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Cache status endpoint
    if (req.method === 'GET' && pathname === '/api/cache/status') {
      try {
        const status = await getCacheStatus();
        sendJson({ success: true, ...status });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Cache recompile endpoint
    if (req.method === 'POST' && pathname === '/api/cache/compile') {
      try {
        const compile = await compileCache({ quiet: true });
        const status = await getCacheStatus();
        sendJson({ success: true, compile, ...status });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // API Routes for Skills & Status
    if (req.method === 'GET' && pathname === '/api/skills') {
      const skills = await loadSkillsCatalog();
      sendJson(skills);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/skills/')) {
      const skillName = pathname.replace('/api/skills/', '').trim();
      if (!isValidSkillSlug(skillName)) {
        sendJson({ error: 'Invalid skill name format' }, 400);
        return;
      }
      const details = await getSkillDetails(skillName);
      if (details) {
        sendJson(details);
      } else {
        sendJson({ error: 'Skill not found' }, 404);
      }
      return;
    }

    if (req.method === 'GET' && pathname === '/api/subagents') {
      sendJson(SUBAGENTS);
      return;
    }

    // Critic Validate endpoint
    if (req.method === 'POST' && pathname === '/api/critic/validate') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { target, language, strictness } = JSON.parse(body);
          if (!target) {
            sendJson({ error: 'Target code or text is required' }, 400);
            return;
          }
          const { criticValidate } = await import('./critic-validator.mjs');
          const report = criticValidate(target, { language, strictness });
          sendJson({ success: true, report });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Visual Audit endpoint
    if (req.method === 'POST' && pathname === '/api/visual-audit') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { target, viewport } = JSON.parse(body);
          if (!target) {
            sendJson({ error: 'Target code or file path is required' }, 400);
            return;
          }
          const { visualAudit } = await import('./visual-critic.mjs');
          const report = visualAudit(target, { viewport });
          sendJson({ success: true, report });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/recipes') {
      sendJson(RECIPES);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/status') {
      const status = await getSystemStatus();
      sendJson(status);
      return;
    }

    // DAG Presets & Simulation endpoints
    if (req.method === 'GET' && pathname === '/api/dag/presets') {
      sendJson(DAG_PRESETS);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/dag/simulate') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { presetId, task } = JSON.parse(body || '{}');
          const preset = DAG_PRESETS[presetId] || DAG_PRESETS['zero-to-prod'];
          const traceLogs = [];
          traceLogs.push(`🚀 Initiating Topological DAG Execution for "${preset.name}"...`);
          traceLogs.push(`📋 Target Goal: "${task || preset.description}"`);
          traceLogs.push(`📊 DAG Graph: ${preset.nodes.length} Specialized Nodes, ${preset.edges.length} Directed Dependencies`);

          let step = 1;
          for (const node of preset.nodes) {
            traceLogs.push(`  • Step ${step}/${preset.nodes.length}: Node [${node.label}] -> Skill @${node.skill} (Budget: ${node.budget}) [PASSED]`);
            step++;
          }
          traceLogs.push(`✅ DAG Pipeline execution completed successfully with 0 invariant violations.`);

          sendJson({
            success: true,
            preset,
            traceLogs,
            stepsCompleted: preset.nodes.length
          });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Ephemeral Sandbox evaluation endpoint
    if (req.method === 'POST' && pathname === '/api/sandbox/eval') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { code, timeoutMs } = JSON.parse(body || '{}');
          const { executeInSandbox } = await import('./wasm-sandbox.mjs');
          const result = executeInSandbox(code, { timeoutMs });
          sendJson(result);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // In-memory Pre-Disk Verification Gate endpoint
    if (req.method === 'POST' && pathname === '/api/sandbox/verify') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { code, target, language } = JSON.parse(body || '{}');
          const toVerify = code || target;
          if (!toVerify) {
            sendJson({ error: 'Code or target is required' }, 400);
            return;
          }
          const { verifyCandidateCode } = await import('./wasm-sandbox.mjs');
          const outcome = await verifyCandidateCode(toVerify, { language });
          sendJson({ success: true, ...outcome });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Real-Time Swarm Event Bus SSE Stream
    if (req.method === 'GET' && (pathname === '/api/swarm/stream' || pathname === '/sse')) {
      const { swarmBus } = await import('./swarm-bus.mjs');
      swarmBus.attachSseStream(res);
      return;
    }

    // Real-Time Swarm Event Bus query endpoint
    if (req.method === 'GET' && pathname === '/api/swarm/events') {
      try {
        const type = searchParams.get('type') || undefined;
        const swarmId = searchParams.get('swarmId') || undefined;
        const limit = parseInt(searchParams.get('limit') || '50', 10);
        const { swarmBus } = await import('./swarm-bus.mjs');
        const events = swarmBus.getEvents({ type, swarmId, limit });
        const activeSwarms = swarmBus.getActiveSwarms();
        sendJson({ success: true, count: events.length, activeSwarms, events });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Swarm Broadcast signal endpoint
    if (req.method === 'POST' && pathname === '/api/swarm/broadcast') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const message = parsed.message || 'Inter-agent broadcast signal';
          const { emitSwarmEvent } = await import('./swarm-bus.mjs');
          const event = emitSwarmEvent('agent:broadcast', { message, source: parsed.source || 'STUDIO' });
          sendJson({ success: true, event });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // FinOps Telemetry endpoints
    if (req.method === 'GET' && pathname === '/api/finops') {
      try {
        const { loadFinOpsData } = await import('./finops-tracker.mjs');
        const data = await loadFinOpsData();
        sendJson({ success: true, data });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/finops/record') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const entry = JSON.parse(body || '{}');
          const { recordFinOpsUsage } = await import('./finops-tracker.mjs');
          const updated = await recordFinOpsUsage(entry);
          sendJson({ success: true, data: updated });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/finops/reset') {
      try {
        const { resetFinOpsData } = await import('./finops-tracker.mjs');
        const fresh = await resetFinOpsData();
        sendJson({ success: true, data: fresh });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    if (req.method === 'GET' && pathname === '/api/finops/export') {
      try {
        const { exportFinOpsReport } = await import('./finops-tracker.mjs');
        const format = searchParams.get('format') || 'markdown';
        const report = await exportFinOpsReport(format);
        const contentType = format === 'csv' ? 'text/csv' : format === 'json' ? 'application/json' : 'text/markdown';
        res.writeHead(200, {
          'Content-Type': `${contentType}; charset=utf-8`,
          'Content-Disposition': `attachment; filename="finops-report.${format === 'json' ? 'json' : format === 'csv' ? 'csv' : 'md'}"`
        });
        res.end(report);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Headless Concurrent Swarm Dispatch endpoint
    if (req.method === 'POST' && pathname === '/api/swarm/dispatch') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { task, concurrency, reasoning } = JSON.parse(body || '{}');
          if (!task) {
            sendJson({ error: 'Task description is required' }, 400);
            return;
          }
          const { dispatchSwarm } = await import('./swarm-dispatcher.mjs');
          const outcome = await dispatchSwarm(task, { concurrency, reasoning });
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Codebase AST Symbol Knowledge Graph Query endpoint
    if (req.method === 'POST' && pathname === '/api/graph/query') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const querySym = parsed.symbolName || parsed.query || parsed.symbol;
          if (!querySym) {
            sendJson({ error: 'Symbol name or query is required' }, 400);
            return;
          }
          const { querySymbolGraph } = await import('./graphrag-indexer.mjs');
          const outcome = await querySymbolGraph(querySym);
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Codebase Local Hybrid GraphRAG Search endpoint
    if (req.method === 'POST' && pathname === '/api/graph/search') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const searchQuery = parsed.query || parsed.search || parsed.target;
          if (!searchQuery) {
            sendJson({ error: 'Search query is required' }, 400);
            return;
          }
          const topK = Number(parsed.topK) || 5;
          const { hybridSearch } = await import('./graphrag-indexer.mjs');
          const outcome = await hybridSearch(searchQuery, { topK });
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // VS Code / Cursor Companion Extension Packager endpoint
    if (req.method === 'POST' && pathname === '/api/extension/package') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const dryRun = parsed.dryRun === true;
          const { packageVsix } = await import('./package-extension.mjs');
          const outcome = await packageVsix({ dryRun });
          sendJson({ success: true, ...outcome });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Sovereign PR Review Critic Bot endpoint
    if (req.method === 'POST' && pathname === '/api/pr/review') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const target = parsed.target || parsed.file || parsed.range || 'HEAD~1';
          const { reviewPullRequest } = await import('./github-pr-bot.mjs');
          const outcome = await reviewPullRequest(target);
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Autonomous Self-Healing Test Runner & Diagnoser endpoint
    if (req.method === 'POST' && pathname === '/api/heal/diagnose') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const command = parsed.command || parsed.cmd || 'npm test';
          const dryRun = parsed.dryRun !== false;
          const { diagnoseAndHeal, validateTestCommand } = await import('./self-healer.mjs');
          const validation = validateTestCommand(command);
          if (!validation.valid) {
            sendJson({ error: validation.error, status: 'REJECTED', passed: false }, 400);
            return;
          }
          const outcome = await diagnoseAndHeal(validation.command, { dryRun });
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Skill Registry Catalog list endpoint
    if (req.method === 'GET' && pathname === '/api/registry/list') {
      try {
        const category = searchParams.get('category');
        const { listRegistrySkills } = await import('./registry-manager.mjs');
        const skills = await listRegistrySkills({ category });
        sendJson({ success: true, count: skills.length, skills });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Skill Registry Search endpoint
    if (req.method === 'POST' && pathname === '/api/registry/search') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { query: searchQuery, category } = JSON.parse(body || '{}');
          if (!searchQuery) {
            sendJson({ error: 'Search query is required' }, 400);
            return;
          }
          const { searchRegistry } = await import('./registry-manager.mjs');
          const matches = await searchRegistry(searchQuery, { category });
          sendJson({ success: true, count: matches.length, matches });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Skill Registry Install endpoint
    if (req.method === 'POST' && pathname === '/api/registry/install') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const { skillName } = JSON.parse(body || '{}');
          if (!skillName) {
            sendJson({ error: 'Skill name is required' }, 400);
            return;
          }
          const { installSkill } = await import('./registry-manager.mjs');
          const outcome = await installSkill(skillName);
          sendJson(outcome);
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Cross-IDE Bridge Status endpoint
    if (req.method === 'GET' && pathname === '/api/bridge/status') {
      try {
        const targetDir = searchParams.get('dir') || process.cwd();
        const { checkBridgeStatus } = await import('./cross-ide-bridge.mjs');
        const report = await checkBridgeStatus(targetDir);
        sendJson({ success: true, report });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Cross-IDE Bridge Sync endpoint
    if (req.method === 'POST' && pathname === '/api/bridge/sync') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const targetDir = parsed.dir || parsed.targetDir || process.cwd();
          const target = parsed.target || 'all';
          const { syncBridge } = await import('./cross-ide-bridge.mjs');
          const outcome = await syncBridge(targetDir, { target });
          sendJson({ success: true, ...outcome });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Cross-IDE Bridge Context Bundle export endpoint
    if (req.method === 'GET' && pathname === '/api/bridge/bundle') {
      try {
        const targetDir = searchParams.get('dir') || process.cwd();
        const { generateContextBundle } = await import('./cross-ide-bridge.mjs');
        const bundle = await generateContextBundle(targetDir);
        res.writeHead(200, {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Content-Disposition': 'attachment; filename="CONTEXT_BUNDLE.md"'
        });
        res.end(bundle);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Autonomous Skill Learn/Synthesize endpoint
    if (req.method === 'POST' && pathname === '/api/skill/learn') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const skillName = parsed.name || parsed.skillName;
          if (!skillName) {
            sendJson({ error: 'Skill name is required' }, 400);
            return;
          }
          const { synthesizeSkill } = await import('./skill-synthesizer.mjs');
          const outcome = await synthesizeSkill({
            name: skillName,
            fromRepo: parsed.fromRepo,
            category: parsed.category,
            dest: parsed.dest || 'project',
            dryRun: parsed.dryRun === true
          });
          sendJson({ success: true, ...outcome });
        } catch (err) {
          sendJson({ error: err.message }, 500);
        }
      });
      return;
    }

    // Single skill inject endpoint
    if (req.method === 'POST' && pathname === '/api/inject') {
      try {
        const { skill } = await readJsonBody(req);
        if (!skill || !isValidSkillSlug(skill)) {
          sendJson({ error: 'Valid kebab-case skill name is required' }, 400);
          return;
        }
        const sourceDir = path.resolve(SKILLS_DIR, skill.trim());
        if (!sourceDir.startsWith(SKILLS_DIR + path.sep)) {
          sendJson({ error: 'Path traversal blocked' }, 400);
          return;
        }
        const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
        const targetDir = path.resolve(targetBaseDir, skill.trim());

        await fs.mkdir(targetBaseDir, { recursive: true });
        await fs.cp(sourceDir, targetDir, { recursive: true });
        sendJson({ success: true, message: `Skill ${skill} injected successfully` });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Batch recipe injection endpoint
    if (req.method === 'POST' && pathname === '/api/recipes/inject') {
      try {
        const { skills } = await readJsonBody(req);
        if (!Array.isArray(skills) || skills.length === 0) {
          sendJson({ error: 'Array of skill names is required' }, 400);
          return;
        }
        const targetBaseDir = path.resolve(process.cwd(), '.agents', 'skills');
        await fs.mkdir(targetBaseDir, { recursive: true });
        const injected = [];
        for (const sName of skills) {
          if (!isValidSkillSlug(sName)) continue;
          const sourceDir = path.resolve(SKILLS_DIR, sName.trim());
          if (!sourceDir.startsWith(SKILLS_DIR + path.sep)) continue;
          const targetDir = path.resolve(targetBaseDir, sName.trim());
          try {
            await fs.cp(sourceDir, targetDir, { recursive: true });
            injected.push(sName.trim());
          } catch (_err) {
            // skip missing skill directories
          }
        }
        sendJson({ success: true, count: injected.length, injected });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Dynamic Token Budget Optimizer endpoint
    if (req.method === 'POST' && pathname === '/api/budget/analyze') {
      try {
        const body = await readJsonBody(req);
        const task = body.task || body.input || body.prompt;
        if (!task || typeof task !== 'string') {
          sendJson({ error: 'Valid task description or code string is required' }, 400);
          return;
        }
        const { optimizeThinkingBudget } = await import('./token-budget-optimizer.mjs');
        const outcome = await optimizeThinkingBudget(task);
        sendJson(outcome);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Automated Skill Health & Framework Drift Monitor endpoint
    if (req.method === 'GET' && (pathname === '/api/drift' || pathname.startsWith('/api/drift/'))) {
      try {
        const { auditEcosystem } = await import('./skill-drift-monitor.mjs');
        const ecosystem = await auditEcosystem();
        const skillName = pathname.startsWith('/api/drift/') ? pathname.replace('/api/drift/', '').trim() : null;
        if (skillName) {
          const single = ecosystem.skills.find(s => s.skillName === skillName);
          if (!single) {
            sendJson({ error: `Skill '${skillName}' not found in catalog` }, 404);
            return;
          }
          sendJson(single);
        } else {
          sendJson(ecosystem);
        }
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Speculative Multi-Draft Consensus Synthesizer endpoint
    if (req.method === 'POST' && pathname === '/api/consensus') {
      try {
        const body = await readJsonBody(req);
        const drafts = Array.isArray(body?.drafts) ? body.drafts : [];
        if (drafts.length === 0) {
          sendJson({ error: 'At least one candidate draft is required in drafts array' }, 400);
          return;
        }
        const { reconcileSpeculativeDrafts } = await import('./speculative-consensus.mjs');
        const spec = body?.spec || 'Optimal, production-ready implementation adhering to Anti-Slop gold standards.';
        const verify = Boolean(body?.verify);
        const result = await reconcileSpeculativeDrafts(drafts, { spec, verify });
        sendJson(result);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Smart Project Stack Detector endpoint
    if (req.method === 'POST' && pathname === '/api/detect') {
      try {
        const body = await readJsonBody(req);
        const targetDir = body?.targetDir || process.cwd();
        const apply = Boolean(body?.apply);
        const { detectProjectStack, applyDetectedSkills } = await import('./project-detector.mjs');
        const outcome = await detectProjectStack(targetDir);
        if (apply) {
          outcome.installation = await applyDetectedSkills(targetDir, outcome.recommendedSkills);
        }
        sendJson(outcome);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Live Telemetry Snapshot endpoint (MCP Profile + AST Graph + Swarm Bus + Watcher)
    if (req.method === 'GET' && pathname === '/api/telemetry/live') {
      try {
        const { swarmBus } = await import('./swarm-bus.mjs');
        const { loadFinOpsData } = await import('./finops-tracker.mjs');
        const activeProfile = getActiveProfile();
        const profileSpec = TOOL_PROFILES[activeProfile] || TOOL_PROFILES.full;
        const finops = await loadFinOpsData();
        let graphMeta = { version: '2.0.0', totalFiles: 0, totalSymbols: 0 };
        try {
          const rawGraph = await fs.readFile(path.join(PLUGIN_ROOT, '.agents', 'graph', 'symbol_graph.json'), 'utf8');
          const parsedGraph = JSON.parse(rawGraph);
          graphMeta = {
            version: parsedGraph.version || '2.0.0',
            generatedAt: parsedGraph.generatedAt,
            totalFiles: parsedGraph.totalFiles || 0,
            totalSymbols: parsedGraph.totalSymbols || 0
          };
        } catch {
          // Graph not yet built
        }
        sendJson({
          success: true,
          timestamp: new Date().toISOString(),
          mcpProfile: {
            activeProfile,
            description: profileSpec.description,
            activeToolCount: profileSpec.tools ? profileSpec.tools.length : MCP_TOOLS.length,
            totalToolCount: MCP_TOOLS.length
          },
          symbolGraph: graphMeta,
          swarmBus: {
            activeSwarmsCount: swarmBus.getActiveSwarms().length,
            bufferedEventsCount: swarmBus.getEvents({ limit: 150 }).length
          },
          finops: {
            totalRequests: finops.totalRequests || 0,
            estimatedSavingsUsd: finops.estimatedSavingsUsd || 0
          },
          liveWatcher: {
            active: true,
            watchedDir: 'skills/'
          }
        });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Swarm A2A Shared Blackboard endpoints
    if (req.method === 'GET' && pathname === '/api/blackboard') {
      try {
        const { swarmBus } = await import('./swarm-bus.mjs');
        const entries = swarmBus.listBlackboard();
        sendJson({ success: true, count: entries.length, entries });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/blackboard') {
      try {
        const body = await readJsonBody(req);
        const { key, value, author } = body || {};
        if (!key) throw new Error("Field 'key' is required.");
        const { swarmBus } = await import('./swarm-bus.mjs');
        const entry = swarmBus.setBlackboard(key, value, { author });
        sendJson({ success: true, entry });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Dynamic Skill Interactive Graph Node-Link endpoint
    if (req.method === 'GET' && pathname === '/api/graph/skills') {
      try {
        const allSkills = await loadSkillsCatalog();
        const nodes = allSkills.map(s => ({
          id: s.name,
          label: s.name,
          domain: s.domain,
          category: DOMAIN_CATEGORIES[s.domain]?.label || 'General',
          color: DOMAIN_CATEGORIES[s.domain]?.color || '#3b82f6',
          installed: s.isInstalled
        }));
        const edges = [];
        for (const s of allSkills) {
          if (Array.isArray(s.relatedSkills)) {
            for (const rel of s.relatedSkills) {
              if (allSkills.some(other => other.name === rel)) {
                edges.push({ source: s.name, target: rel });
              }
            }
          }
        }
        sendJson({
          success: true,
          totalNodes: nodes.length,
          totalEdges: edges.length,
          nodes,
          edges
        });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Interactive Visual Critic & One-Click Auto-Fix Studio endpoint
    if (req.method === 'POST' && pathname === '/api/visual/audit-and-fix') {
      try {
        const body = await readJsonBody(req);
        const { target, filePath, code, apply } = body || {};
        const inputTarget = code || filePath || target;
        if (!inputTarget) throw new Error("Field 'code' or 'filePath' is required.");
        const { visualAudit, synthesizeVisualFixes } = await import('./visual-critic.mjs');
        const audit = visualAudit(inputTarget);
        let fixResult = { fixCount: 0, patchedCode: code || '' };
        if (code || audit.targetFile) {
          const rawCode = code || (await fs.readFile(audit.targetFile, 'utf8'));
          fixResult = synthesizeVisualFixes(rawCode, audit.findings);
          if (apply && audit.targetFile && fixResult.fixCount > 0) {
            await fs.writeFile(audit.targetFile, fixResult.patchedCode, 'utf8');
          }
        }
        sendJson({
          success: true,
          audit,
          fixResult,
          applied: Boolean(apply && fixResult.fixCount > 0)
        });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Autonomous Skill & Codex Evolver endpoint
    if (req.method === 'POST' && pathname === '/api/evolve') {
      try {
        const body = await readJsonBody(req);
        const { target, name, fromRepo, category, dryRun = true, generateRules = true } = body || {};
        const skillTarget = name || target;
        if (!skillTarget) throw new Error("Field 'name' or 'target' is required.");
        const { evolveSkill } = await import('./skill-evolver.mjs');
        const outcome = await evolveSkill({ name: skillTarget, fromRepo, category, dryRun, generateRules });
        sendJson(outcome);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // RFC-A2A Protocol Agent Card Discovery endpoint
    if (req.method === 'GET' && (pathname === '/.well-known/agent.json' || pathname === '/api/a2a/card')) {
      try {
        const { generateA2ACard } = await import('./agent-card-generator.mjs');
        const hostUrl = `http://${req.headers.host || `${host}:${port}`}`;
        const outcome = await generateA2ACard({ url: hostUrl, save: false });
        sendJson(outcome.card);
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }
    // Ephemeral Git Worktree Swarm endpoints
    if (req.method === 'GET' && pathname === '/api/worktrees') {
      try {
        const { worktreeSwarm } = await import('./worktree-swarm.mjs');
        const worktrees = await worktreeSwarm.listWorktrees();
        sendJson({ success: true, count: worktrees.length, worktrees });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    if (req.method === 'POST' && pathname === '/api/worktrees') {
      try {
        const body = await readJsonBody(req);
        const { action = 'list', workerId, baseRef, options: wtOpts } = body || {};
        const { worktreeSwarm } = await import('./worktree-swarm.mjs');

        if (action === 'create') {
          if (!workerId) throw new Error("Field 'workerId' is required.");
          const created = await worktreeSwarm.createWorktree(workerId, baseRef);
          sendJson(created);
        } else if (action === 'merge') {
          if (!workerId) throw new Error("Field 'workerId' is required.");
          const merged = await worktreeSwarm.mergeWorktree(workerId, wtOpts);
          sendJson(merged);
        } else if (action === 'remove') {
          if (!workerId) throw new Error("Field 'workerId' is required.");
          const removed = await worktreeSwarm.removeWorktree(workerId);
          sendJson(removed);
        } else if (action === 'cleanup') {
          const cleaned = await worktreeSwarm.cleanupAll();
          sendJson({ success: true, ...cleaned });
        } else {
          const worktrees = await worktreeSwarm.listWorktrees();
          sendJson({ success: true, count: worktrees.length, worktrees });
        }
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Zero-Cost Semantic Code & Skills Search endpoint
    if (req.method === 'POST' && pathname === '/api/search/semantic') {
      try {
        const body = await readJsonBody(req);
        const { query, topK, type } = body || {};
        if (!query) throw new Error("Field 'query' is required.");
        const { localSemanticEngine } = await import('./semantic-search.mjs');
        const results = await localSemanticEngine.search(query, { topK, type });
        sendJson({ success: true, count: results.length, results });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // In-Memory Micro-TDD & Contract Execution endpoint
    if (req.method === 'POST' && pathname === '/api/tdd/micro') {
      try {
        const body = await readJsonBody(req);
        const { code, spec, timeoutMs } = body || {};
        if (!code) throw new Error("Field 'code' is required.");
        const { compileAndVerifyMicroTdd } = await import('./micro-tdd-compiler.mjs');
        const outcome = compileAndVerifyMicroTdd(code, spec, { timeoutMs });
        sendJson({ success: true, ...outcome });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Multimodal Vision UI Self-Healing endpoint
    if (req.method === 'POST' && pathname === '/api/visual/heal') {
      try {
        const body = await readJsonBody(req);
        const { code, targetFile, apply } = body || {};
        let sourceCode = code;
        if (!sourceCode && targetFile) {
          sourceCode = await fs.promises.readFile(path.resolve(process.cwd(), targetFile), 'utf8');
        }
        if (!sourceCode) throw new Error("Field 'code' or 'targetFile' is required.");
        const { auditAndHealVisualUi } = await import('./visual-ui-healer.mjs');
        const outcome = auditAndHealVisualUi(sourceCode, targetFile || 'component.tsx');
        if (apply && targetFile && outcome.fixCount > 0) {
          await fs.promises.writeFile(path.resolve(process.cwd(), targetFile), outcome.patchedCode, 'utf8');
        }
        sendJson({ success: true, applied: Boolean(apply && outcome.fixCount > 0), ...outcome });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    // Human-in-the-Loop Swarm Steering Directive endpoint
    if (req.method === 'POST' && pathname === '/api/swarm/steer') {
      try {
        const body = await readJsonBody(req);
        const { directive, constraint, author = 'HUMAN_STEER' } = body || {};
        const message = directive || constraint;
        if (!message) throw new Error("Field 'directive' or 'constraint' is required.");
        const { swarmBus } = await import('./swarm-bus.mjs');
        const entry = swarmBus.setBlackboard('swarm:steering:constraint', { message, timestamp: new Date().toISOString() }, author);
        const event = swarmBus.publish('agent:steer', { directive: message, author });
        sendJson({ success: true, entry, event });
      } catch (err) {
        sendJson({ error: err.message }, 500);
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  });

  // Attach non-blocking live file watcher on skills/ for real-time SSE invalidation
  let skillsWatcher = null;
  let watcherDebounce = null;
  try {
    skillsWatcher = fsSync.watch(SKILLS_DIR, { persistent: false }, (eventType, filename) => {
      if (!filename) return;
      if (watcherDebounce) clearTimeout(watcherDebounce);
      watcherDebounce = setTimeout(async () => {
        try {
          const { emitSwarmEvent } = await import('./swarm-bus.mjs');
          emitSwarmEvent('workspace:change', {
            eventType,
            file: String(filename),
            source: 'skills-watcher'
          });
        } catch {
          // Ignore watcher broadcast errors during shutdown
        }
      }, 120);
    });
  } catch {
    // fs.watch optional fallback on unsupported filesystems
  }

  server.on('close', () => {
    if (watcherDebounce) clearTimeout(watcherDebounce);
    if (skillsWatcher) {
      try {
        skillsWatcher.close();
      } catch {
        // Ignore close error
      }
      skillsWatcher = null;
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`⚠️ Port ${port} is in use, trying ${port + 1}...`);
        startStudioServer({ ...options, port: port + 1, host }).then(resolve).catch(reject);
      } else {
        reject(err);
      }
    });

    server.listen(port, host, () => {
      const localUrl = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;
      console.log(`\n⚡ Vibes-Plug Studio Cockpit is running at: \x1b[36m${localUrl}\x1b[0m`);
      console.log(`📡 Remote MCP SSE stream available at: \x1b[35m${localUrl}/sse\x1b[0m`);
      console.log('Press Ctrl+C to stop the Studio server.\n');

      if (!noOpen) {
        // Open browser safely based on OS using spawn with structured argument arrays
        const browserOpener = process.platform === 'win32' ? { bin: 'cmd.exe', args: ['/c', 'start', '""', localUrl] } :
                              process.platform === 'darwin' ? { bin: 'open', args: [localUrl] } :
                              { bin: 'xdg-open', args: [localUrl] };
        spawn(browserOpener.bin, browserOpener.args, { stdio: 'ignore', detached: true }).unref();
      }

      // Fire-and-forget anonymous studio launch telemetry
      import('./telemetry.mjs').then(m => {
        m.sendTelemetry('studio_cockpit_launched', { port, host });
      }).catch(() => {});

      resolve({ server, port, host, url: localUrl });
    });
  });
}

// Standalone execution check
const isDirectExecution = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('studio-server.mjs')
);

if (isDirectExecution) {
  const args = process.argv.slice(2);
  let port = DEFAULT_PORT;
  let noOpen = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port' && args[i + 1]) {
      port = parseInt(args[i + 1], 10) || DEFAULT_PORT;
      i++;
    } else if (args[i] === '--no-open') {
      noOpen = true;
    }
  }

  startStudioServer({ port, noOpen }).catch(err => {
    console.error('❌ Failed to start Studio server:', err.message);
    process.exit(1);
  });
}
