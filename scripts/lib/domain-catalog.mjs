/**
 * Shared Domain Categories, Skill-to-Domain Map, Skill Aliases, and Native Subagent Roster
 * Single source of truth consumed by Studio Server, Swarm Cockpit Sidecar, CLI, Cache Compiler, and Validators.
 */

export const SKILL_ALIASES = Object.freeze({
  'rea-tool-design': 'reverse-engineer-anything',
  'rea-analysis-optimization': 'reverse-engineer-anything',
  'rea-ci-tests-audit': 'reverse-engineer-anything',
  'rea-changelog-update': 'reverse-engineer-anything',
  'thinking-budget-orchestrator': 'test-time-compute-optimizer',
  'adaptive-model-cascade': 'llm-finops-router',
  'context-window-engineer': 'kv-cache-prefix-optimizer',
  'formal-theorem-verifier-lean4': 'formal-spec-z3-verifier',
  'coderabbit': 'ai-code-review-autonomous',
  'openapi-swagger-codegen-expert': 'spec-driven-development-expert',
  'accessibility-testing-expert': 'global-a11y-i18n-expert',
  'github-actions-expert': 'ci-cd-devops-architect',
  'mvc-expert': 'legacy-code-translator',
  'ephemeral-wasm-sandbox-executor': 'wasm-edge-computing-expert',
  'screenshot-to-code-expert': 'website-design-cloner',
  'multimodal-spatial-video-cloner': 'website-design-cloner',
  'proactive-background-watcher': 'self-healing-cloud-orchestrator',
  'cron-scheduler-expert': 'async-queue-temporal-expert',
  'mpa-orchestrator': 'spa-orchestrator',
  'web-scraper': 'browser-automation-expert',
  'structured-output-contracts': 'ai-prompt-engineering-expert',
  'wordpress-headless-expert': 'headless-cms-expert',
  'doku-mcp-server': 'doku-payment-gateway'
});

/**
 * Resolves a legacy or merged skill identifier to its canonical active skill.
 * @param {string} skillName
 * @returns {{ canonical: string, aliased: boolean, original: string }}
 */
export function resolveSkillAlias(skillName) {
  const normalized = String(skillName || '').trim();
  const aliased = Object.prototype.hasOwnProperty.call(SKILL_ALIASES, normalized);
  return {
    canonical: aliased ? SKILL_ALIASES[normalized] : normalized,
    aliased,
    original: normalized
  };
}

export const DOMAIN_CATEGORIES = {
  frontend: {
    id: 'frontend',
    label: 'Frontend & Mobile UI/UX',
    icon: 'UI',
    color: '#06b6d4'
  },
  backend: {
    id: 'backend',
    label: 'Backend & System Design',
    icon: 'SYS',
    color: '#3b82f6'
  },
  ai: {
    id: 'ai',
    label: 'Frontier AI, LLM & MCP',
    icon: 'AI',
    color: '#a855f7'
  },
  saas: {
    id: 'saas',
    label: 'SaaS, FinTech & Growth',
    icon: 'BIZ',
    color: '#10b981'
  },
  security: {
    id: 'security',
    label: 'Testing, Security & Anti-Slop',
    icon: 'SEC',
    color: '#ef4444'
  },
  data: {
    id: 'data',
    label: 'Data, Media & Orchestration',
    icon: 'DATA',
    color: '#f59e0b'
  }
};

export const SKILL_DOMAIN_MAP = {
  // Frontend
  'angular-expert': 'frontend', 'apple-ecosystem-expert': 'frontend', 'astro-framework-expert': 'frontend',
  'blockchain-web3-expert': 'frontend', 'browser-extension-mv3-pro': 'frontend', 'design-system-architect': 'frontend',
  'desktop-electron-expert': 'frontend', 'ephemeral-generative-ui-architect': 'frontend', 'form-validation-expert': 'frontend',
  'global-a11y-i18n-expert': 'frontend', 'glsl-shader-expert': 'frontend', 'hig': 'frontend', 'micro-frontend-architect': 'frontend',
  'mobile-expo-expert': 'frontend', 'modern-css-native-expert': 'frontend',
  'nextjs-app-router-expert': 'frontend', 'pwa-offline-first-expert': 'frontend',
  'rich-text-editor-expert': 'frontend', 'senior-frontend': 'frontend',
  'solidjs-expert': 'frontend', 'spa-orchestrator': 'frontend', 'state-management-expert': 'frontend',
  'svg-animation-motion-expert': 'frontend', 'svelte-sveltekit-expert': 'frontend', 'tailwind-expert': 'frontend',
  'tanstack-query-expert': 'frontend', 'tauri-expert': 'frontend', 'ui-ux-pro-max': 'frontend', 'vue-frontend-expert': 'frontend',
  'visual-ui-auditor': 'frontend', 'cdp-browser-debugging-expert': 'frontend', 'performance-web-vitals': 'frontend', 'web-3d-graphics-expert': 'frontend', 'webxr-ar-vr-expert': 'frontend',
  'flutter-dart-expert': 'frontend', 'htmx-hypermedia-expert': 'frontend', 'reactive-sync-engine-expert': 'frontend',

  // Backend
  'api-design-expert': 'backend', 'api-gateway-proxy-expert': 'backend', 'async-queue-temporal-expert': 'backend',
  'autonomous-api-drift-healer': 'backend', 'bun-runtime-expert': 'backend', 'cloudflare-workers-expert': 'backend', 'composable-mach-architect': 'backend',
  'domain-driven-design-expert': 'backend', 'ai-cloud-sandbox-expert': 'backend',
  'event-driven-architect': 'backend', 'fullstack-expert': 'backend', 'go-programming-expert': 'backend',
  'graphql-apollo-expert': 'backend', 'js-backend-expert': 'backend', 'legacy-code-translator': 'backend',
  'living-codebase-ast-graph': 'backend', 'monorepo-architect': 'backend',
  'python-programming-expert': 'backend', 'rust-programming-expert': 'backend',
  'scalability-clean-code': 'backend', 'spec-driven-development-expert': 'backend', 'typescript-expert': 'backend',
  'wasm-edge-computing-expert': 'backend', 'web-game-engine-expert': 'backend',

  // AI & LLM
  'affective-computing-emotion-ai': 'ai', 'agentic-coding-workflow-expert': 'ai',
  'agentic-memory-architect': 'ai', 'agentic-micro-economy-architect': 'ai', 'ai-llm-integration-expert': 'ai',
  'ai-media-generation-expert': 'ai', 'ai-prompt-engineering-expert': 'ai', 'ai-safety-governance-expert': 'ai',
  'computer-use-os-agent-expert': 'ai', 'deep-research-analyst': 'ai', 'neurosymbolic-genetic-synthesizer': 'ai',
  'durable-agent-execution-expert': 'ai', 'frontier-ai-models-expert': 'ai', 'gemini-agent-booster': 'ai', 'graph-rag-knowledge-expert': 'ai',
  'kv-cache-prefix-optimizer': 'ai', 'llm-finops-router': 'ai', 'llm-observability-expert': 'ai',
  'local-slm-edge-ai-expert': 'ai', 'mcp-server-architect': 'ai', 'mcp-apps-ui-expert': 'ai', 'agent-evals-benchmark-expert': 'ai', 'multi-agent-orchestration': 'ai',
  'pydantic-ai-expert': 'ai', 'speculative-multi-draft-synthesizer': 'ai', 'synthetic-data-finetuning-expert': 'ai',
  'test-time-compute-optimizer': 'ai', 'vector-db-rag-expert': 'ai', 'vercel-ai-sdk-expert': 'ai', 'voice-ai-realtime-agent': 'ai',
  'parallel-tool-orchestrator': 'ai', 'xerj-search-expert': 'ai', 'a2a-agent-protocol-expert': 'ai',

  // SaaS & FinTech
  'agentic-m2m-settlement': 'saas', 'app-promo-media-expert': 'saas', 'chatbot-messaging-expert': 'saas',
  'doku-payment-gateway': 'saas', 'double-entry-ledger-fintech-expert': 'saas', 'ecommerce-expert': 'saas', 'email-notification-expert': 'saas',
  'feature-flag-analytics-expert': 'saas', 'headless-cms-expert': 'saas', 'n8n-automation-expert': 'saas',
  'payment-gateway-expert': 'saas', 'saas-architect': 'saas', 'saas-billing': 'saas', 'saas-multi-tenant': 'saas',
  'seo': 'saas', 'data-telemetry-expert': 'saas',

  // Testing & Security
  'ai-code-review-autonomous': 'security', 'anti-slop': 'security',
  'authentication-identity-expert': 'security', 'autonomous-red-teamer': 'security', 'autonomous-tdd-debugger': 'security',
  'biome-linter-formatter-expert': 'security', 'compliance-gdpr-privacy-expert': 'security', 'sovereign-id-compliance-expert': 'security', 'e2e-testing-expert': 'security',
  'error-resilience-expert': 'security', 'firebase-security-expert': 'security', 'formal-spec-z3-verifier': 'security',
  'logging-error-tracking-expert': 'security', 'mcp-sampling-critic': 'security', 'passkeys-webauthn-identity-expert': 'security', 'post-quantum-crypto-migrator': 'security',
  'prompt-injection-firewall': 'security', 'property-mutation-testing-expert': 'security', 'rate-limit-abuse-prevention': 'security',
  'supabase-security-expert': 'security', 'zero-tech-debt-auditor': 'security', 'zero-trust-secret-vault': 'security', 'app-analyzer-optimizer': 'security',
  'fga-rebac-authorization-expert': 'security', 'sbom-supply-chain-security-expert': 'security', 'reverse-engineer-anything': 'security',

  // Data & Orchestration
  'brainstorming': 'data', 'browser-automation-expert': 'data',
  'ci-cd-devops-architect': 'data', 'docker-container-expert': 'data', 'cloud-hosting-expert': 'data', 'data-pipeline-etl-expert': 'data',
  'data-visualization-expert': 'data', 'database-orm-expert': 'data', 'dependency-upgrade-migrator': 'data',
  'documentation-site-expert': 'data', 'file-upload-media-expert': 'data', 'geospatial-maps-expert': 'data',
  'pdf-document-generation-expert': 'data', 'prd-architect': 'data',
  'production-ready-hardener': 'data', 'search-engine-expert': 'data', 'self-healing-cloud-orchestrator': 'data',
  'session-memory-manager': 'data', 'realtime-collaboration-expert': 'data', 'sse-websocket-streaming-expert': 'data',
  'website-design-cloner': 'data', 'zero-to-prod-orchestrator': 'data', 'olap-columnar-analytics-expert': 'data', 'kubernetes-gitops-platform-expert': 'data'
};

/**
 * Builds a sorted domain -> skills[] dictionary derived directly from SKILL_DOMAIN_MAP.
 * @returns {Record<string, string[]>}
 */
export function getDomainSkillMap() {
  const grouped = Object.fromEntries(Object.keys(DOMAIN_CATEGORIES).map((k) => [k, []]));
  for (const [skill, domain] of Object.entries(SKILL_DOMAIN_MAP)) {
    if (!grouped[domain]) grouped[domain] = [];
    grouped[domain].push(skill);
  }
  for (const domain of Object.keys(grouped)) {
    grouped[domain].sort((a, b) => a.localeCompare(b));
  }
  return grouped;
}

export const NATIVE_AGENTS = [
  { id: 'swarm-architect', name: 'Swarm Architect', role: 'System Discovery, PRD, ERD & High-Level Architecture', badge: 'ARCH', color: '#8b5cf6' },
  { id: 'fullstack-craftsman', name: 'Fullstack Craftsman', role: 'React 19, Next.js 16, Tailwind v4, Node/Bun & ORM', badge: 'FULL', color: '#06b6d4' },
  { id: 'quality-guardian', name: 'Quality Guardian', role: 'Testing, TDD Debugging, Anti-Slop Audit & Red-Teaming', badge: 'QA', color: '#10b981' },
  { id: 'data-rag-architect', name: 'Data RAG Architect', role: 'Postgres DDL, Hybrid Vector/Graph RAG, OLAP & ReBAC', badge: 'DATA', color: '#f59e0b' },
  { id: 'fintech-payment-sentinel', name: 'FinTech Payment Sentinel', role: 'DOKU Checkout, SNAP BI Direct API & Atomic Ledgers', badge: 'FIN', color: '#ec4899' },
  { id: 'cloud-devops-sre', name: 'Cloud DevOps SRE', role: 'Kubernetes GitOps, Docker Distroless, CI/CD & Secrets', badge: 'OPS', color: '#6366f1' },
  { id: 'ai-mcp-engineer', name: 'AI MCP Engineer', role: 'MCP v1.x Protocols, Agent Swarms & Tool Design', badge: 'MCP', color: '#3b82f6' },
  { id: 'mobile-spatial-craftsman', name: 'Mobile Spatial Craftsman', role: 'Expo SDK, Flutter, Tauri v2, WebGPU & 3D Shaders', badge: 'DEV', color: '#14b8a6' },
  { id: 'reverse-security-auditor', name: 'Reverse Security Auditor', role: 'Evidence-Backed REA, Ghidra Decompilation & SBOM', badge: 'SEC', color: '#ef4444' }
];
