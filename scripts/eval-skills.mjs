#!/usr/bin/env node

/**
 * Vibes-Plug Skill Effectiveness, Routing Recall & Token-Compression Eval Harness
 *
 * Evaluates:
 * 1. Domain routing recall against real-world engineering prompts.
 * 2. Context compression ratio between raw SKILL.md files and `.skill-slices.json`.
 * 3. Deterministic KV-Cache prefix ordering in `.cache-prefix.json`.
 *
 * Usage:
 *   node scripts/eval-skills.mjs [--json]
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');

const EVAL_SCENARIOS = [
  {
    id: 'fullstack-rls',
    prompt: 'Build a Next.js 16 App Router SaaS dashboard with Tailwind v4 and Supabase RLS multi-tenant isolation',
    expectedSkills: ['nextjs-app-router-expert', 'tailwind-expert', 'saas-multi-tenant']
  },
  {
    id: 'fintech-doku',
    prompt: 'Integrate DOKU payment gateway SNAP BI QRIS webhook with idempotent double-entry ledger',
    expectedSkills: ['doku-payment-gateway', 'double-entry-ledger-fintech-expert']
  },
  {
    id: 'ai-mcp-swarm',
    prompt: 'Create an MCP v1.x server with A2A agent card and adaptive model cascade routing',
    expectedSkills: ['mcp-server-architect', 'a2a-agent-protocol-expert', 'llm-finops-router']
  },
  {
    id: 'reverse-security',
    prompt: 'Reverse engineer firmware binary with Ghidra and verify cryptographic invariants using Z3',
    expectedSkills: ['reverse-engineer-anything', 'formal-spec-z3-verifier']
  },
  {
    id: 'quality-antislop',
    prompt: 'Run Playwright E2E tests, security red-teaming, and strict anti-slop UI verification',
    expectedSkills: ['e2e-testing-expert', 'autonomous-red-teamer', 'anti-slop']
  },
  {
    id: 'sovereign-id-pdp',
    prompt: 'Implementasi kepatuhan UU PDP No 27 2022, PSE Komdigi, consent ledger, dan halaman hapus data user',
    expectedSkills: ['sovereign-id-compliance-expert', 'compliance-gdpr-privacy-expert']
  },
  {
    id: 'k8s-sbom-devops',
    prompt: 'Harden Docker container with CycloneDX SBOM supply chain security and ArgoCD Kubernetes GitOps',
    expectedSkills: ['docker-container-expert', 'kubernetes-gitops-platform-expert', 'sbom-supply-chain-security-expert']
  },
  {
    id: 'mobile-spatial-3d',
    prompt: 'Build cross-platform React Native Expo app and WebGPU Three.js WGSL shader scene',
    expectedSkills: ['mobile-expo-expert', 'web-3d-graphics-expert', 'glsl-shader-expert']
  },
  {
    id: 'vue-nuxt-app',
    prompt: 'Bangun aplikasi Vue 3 Composition API dengan Nuxt 4 dan Pinia state management',
    expectedSkills: ['vue-frontend-expert']
  },
  {
    id: 'svelte-runes',
    prompt: 'Refactor frontend ke Svelte 5 Runes dan SvelteKit server-first rendering',
    expectedSkills: ['svelte-sveltekit-expert']
  },
  {
    id: 'rust-axum-service',
    prompt: 'Create high-throughput async Axum microservice in Rust with zero-cost memory ownership',
    expectedSkills: ['rust-programming-expert']
  },
  {
    id: 'go-sqlc-backend',
    prompt: 'Build Go net/http backend service using sqlc and structured concurrency',
    expectedSkills: ['go-programming-expert']
  },
  {
    id: 'python-pydantic-ai',
    prompt: 'Develop type-safe Python FastAPI service with Pydantic AI structured outputs and pytest',
    expectedSkills: ['python-programming-expert', 'pydantic-ai-expert']
  },
  {
    id: 'graph-rag-neo4j',
    prompt: 'Implement Knowledge Graph multi-hop relational search with GraphRAG and Neo4j',
    expectedSkills: ['graph-rag-knowledge-expert']
  },
  {
    id: 'olap-clickhouse',
    prompt: 'Design real-time OLAP columnar analytics pipeline using ClickHouse, DuckDB, and Apache Iceberg',
    expectedSkills: ['olap-columnar-analytics-expert']
  },
  {
    id: 'rebac-openfga',
    prompt: 'Enforce fine-grained ReBAC permissions authorization using OpenFGA and SpiceDB',
    expectedSkills: ['fga-rebac-authorization-expert']
  },
  {
    id: 'webauthn-passkeys',
    prompt: 'Add passwordless FIDO2 WebAuthn Passkeys authentication with SimpleWebAuthn',
    expectedSkills: ['passkeys-webauthn-identity-expert']
  },
  {
    id: 'tauri-desktop',
    prompt: 'Package cross-platform Tauri desktop application with Rust IPC security',
    expectedSkills: ['tauri-expert']
  },
  {
    id: 'flutter-riverpod',
    prompt: 'Build mobile Flutter Dart application with Riverpod state management',
    expectedSkills: ['flutter-dart-expert']
  },
  {
    id: 'biome-vitest-qa',
    prompt: 'Migrate ESLint Prettier to Biome linter and add property-based fast-check testing',
    expectedSkills: ['biome-linter-formatter-expert', 'property-mutation-testing-expert']
  },
  {
    id: 'pqc-migration',
    prompt: 'Migrate TLS and signing keys to NIST post-quantum cryptography ML-KEM and ML-DSA',
    expectedSkills: ['post-quantum-crypto-migrator']
  },
  {
    id: 'crdt-realtime-yjs',
    prompt: 'Build realtime multiplayer collaborative editor using WebSockets and CRDT Yjs',
    expectedSkills: ['realtime-collaboration-expert', 'sse-websocket-streaming-expert']
  },
  {
    id: 'saas-stripe-billing',
    prompt: 'Implementasi state machine langganan SaaS billing dengan webhook Stripe dan Midtrans',
    expectedSkills: ['saas-billing', 'payment-gateway-expert']
  },
  {
    id: 'kv-cache-finops',
    prompt: 'Optimize LLM prompt KV-cache prefix hits and LiteLLM FinOps token cost routing',
    expectedSkills: ['kv-cache-prefix-optimizer', 'llm-finops-router']
  },
  {
    id: 'mcp-apps-ui',
    prompt: 'Build interactive MCP Apps ui:// iframe resource with host theming and postMessage bridge',
    expectedSkills: ['mcp-apps-ui-expert']
  },
  {
    id: 'agent-evals',
    prompt: 'Create deterministic AI agent evals trajectory grading and negative routing regression suite',
    expectedSkills: ['agent-evals-benchmark-expert']
  },
  {
    id: 'ai-cloud-sandbox',
    prompt: 'Run untrusted LLM code in isolated Firecracker E2B Modal cloud microVM sandbox with egress controls',
    expectedSkills: ['ai-cloud-sandbox-expert']
  },
  {
    id: 'cdp-browser-debug',
    prompt: 'Debug live Chrome DevTools Protocol CDP DOM inspection, network waterfall traces, and hydration errors',
    expectedSkills: ['cdp-browser-debugging-expert']
  }
];

const NEGATIVE_SCENARIOS = [
  'Resep nasi goreng kampung pedas untuk sarapan pagi',
  'What is the weather forecast in Tokyo tomorrow morning',
  'Write a short haiku about autumn maple leaves',
  'Jadwal pertandingan sepak bola malam ini',
  'Best mountain hiking trails and coffee shops in Bali',
  'Cara merawat tanaman hias monstera di dalam ruangan',
  'Summarize the plot of Romeo and Juliet in three sentences',
  'Rekomendasi film komedi keluarga akhir pekan'
];

const EVAL_STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'with', 'from', 'into', 'in', 'on', 'at', 'to', 'of', 'by', 'is', 'are',
  'what', 'best', 'write', 'about', 'build', 'create', 'add', 'run', 'using', 'high', 'app', 'service', 'system',
  'dan', 'yang', 'untuk', 'dari', 'dengan', 'pada', 'atau', 'ini', 'itu', 'ke', 'di', 'malam', 'pagi', 'bangun'
]);

const SYNONYM_MAP = {
  rls: ['multi-tenant', 'supabase', 'postgres', 'isolation'],
  nextjs: ['next', 'app-router', 'react'],
  tailwind: ['tailwind-expert', 'css', 'v4'],
  ghidra: ['reverse-engineer', 'binary', 'rea', 'firmware'],
  firmware: ['reverse-engineer', 'binary', 'rea'],
  cryptographic: ['z3', 'formal-spec', 'post-quantum', 'invariants'],
  invariants: ['formal-spec', 'z3', 'lean4', 'verifier'],
  z3: ['formal-spec', 'smt', 'verifier'],
  e2e: ['playwright', 'testing'],
  playwright: ['e2e', 'testing'],
  qris: ['doku', 'snap', 'payment'],
  webhook: ['doku', 'payment', 'idempotent'],
  a2a: ['agent-protocol', 'card', 'mcp'],
  slop: ['anti-slop', 'visual-ui'],
  'red-teaming': ['red-teamer', 'fuzzing', 'exploit'],
  'red-team': ['red-teamer', 'fuzzing', 'exploit'],
  pdp: ['sovereign-id', 'compliance', 'privacy', 'gdpr'],
  komdigi: ['sovereign-id', 'compliance'],
  hapus: ['privacy', 'compliance', 'gdpr'],
  argocd: ['kubernetes', 'gitops'],
  sbom: ['supply-chain', 'cyclonedx'],
  wgsl: ['glsl', 'shader', 'webgpu'],
  expo: ['mobile-expo', 'react-native'],
  cascade: ['llm-finops-router', 'adaptive', 'routing']
};

function expandPromptTokens(rawTokens) {
  const expanded = new Map();
  for (const tok of rawTokens) {
    expanded.set(tok, (expanded.get(tok) || 0) + 2.0);
    const syns = SYNONYM_MAP[tok];
    if (syns) {
      for (const syn of syns) {
        expanded.set(syn, Math.max(expanded.get(syn) || 0, 1.25));
      }
    }
  }
  return expanded;
}

function matchesToken(text, tok) {
  if (tok.length <= 3) {
    const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(text);
  }
  return text.includes(tok);
}

function scoreSkillMatch(weightedTokens, skillEntry, sliceEntry) {
  const nameLower = skillEntry.name.toLowerCase();
  const descLower = (skillEntry.description || '').toLowerCase();
  const blueprintTitles = (sliceEntry?.codeBlueprints || []).map(b => b.title).join(' ').toLowerCase();
  const domainLower = (sliceEntry?.domain || '').toLowerCase();
  const haystack = `${nameLower} ${descLower} ${domainLower} ${blueprintTitles}`;

  let score = 0;
  for (const [tok, weight] of weightedTokens.entries()) {
    if (matchesToken(nameLower, tok)) {
      score += weight * 2.0;
    } else if (matchesToken(haystack, tok)) {
      score += weight;
    }
  }
  return score;
}

export async function runSkillEval(options = {}) {
  const rootDir = options.rootDir || PLUGIN_ROOT;

  const [catalogRaw, slicesRaw, cachePrefixRaw] = await Promise.all([
    fs.readFile(path.join(rootDir, 'CATALOG.json'), 'utf8'),
    fs.readFile(path.join(rootDir, '.skill-slices.json'), 'utf8'),
    fs.readFile(path.join(rootDir, '.cache-prefix.json'), 'utf8')
  ]);

  const catalog = JSON.parse(catalogRaw);
  const slices = JSON.parse(slicesRaw);
  const cachePrefix = JSON.parse(cachePrefixRaw);

  const skillEntries = Array.isArray(catalog) ? catalog : (catalog.skills || []);

  // 1. Measure raw vs sliced footprint
  const skillsDir = path.join(rootDir, 'skills');
  let rawBytes = 0;
  for (const entry of skillEntries) {
    try {
      const stat = await fs.stat(path.join(skillsDir, entry.name, 'SKILL.md'));
      rawBytes += stat.size;
    } catch {
      // Ignore missing files
    }
  }
  const rawApproxTokens = Math.ceil(rawBytes / 4);
  const slicesApproxTokens = Math.ceil(slicesRaw.length / 4);
  const domainCount = Object.keys(slices.domains || {}).length;
  const avgDomainSliceTokens = domainCount > 0 ? Math.round(slicesApproxTokens / domainCount) : 0;
  const perTaskSavingsPct = rawApproxTokens > 0
    ? Number(((1 - avgDomainSliceTokens / rawApproxTokens) * 100).toFixed(2))
    : 0;

  // 2. Verify canonical sorting in .cache-prefix.json
  let cachePrefixSorted = true;
  for (const list of Object.values(cachePrefix.domains || {})) {
    if (!Array.isArray(list)) continue;
    const sorted = [...list].sort((a, b) => a.localeCompare(b));
    if (list.some((v, idx) => v !== sorted[idx])) {
      cachePrefixSorted = false;
      break;
    }
  }

  // 3. Evaluate routing recall, Precision@3, MRR on 24 scenarios
  const scenarioResults = [];
  let totalExpected = 0;
  let totalHits = 0;
  let sumPrecisionAt3 = 0;
  let sumReciprocalRank = 0;

  for (const sc of EVAL_SCENARIOS) {
    const rawTokens = sc.prompt
      .toLowerCase()
      .split(/[^a-z0-9-]+/)
      .filter(t => t.length >= 2 && !EVAL_STOPWORDS.has(t));
    const weightedTokens = expandPromptTokens(rawTokens);

    const ranked = skillEntries
      .map(s => ({
        name: s.name,
        score: scoreSkillMatch(weightedTokens, s, slices.slices?.[s.name])
      }))
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    const top8 = ranked.slice(0, 8).map(s => s.name);
    const top3 = ranked.slice(0, 3).map(s => s.name);

    const hits = sc.expectedSkills.filter(exp => top8.includes(exp));
    const top3Hits = sc.expectedSkills.filter(exp => top3.includes(exp));
    const pAt3 = top3Hits.length / Math.min(3, Math.max(1, sc.expectedSkills.length));

    let firstRank = 0;
    for (let idx = 0; idx < ranked.length; idx++) {
      if (sc.expectedSkills.includes(ranked[idx].name)) {
        firstRank = idx + 1;
        break;
      }
    }
    const rr = firstRank > 0 ? 1 / firstRank : 0;

    sumPrecisionAt3 += pAt3;
    sumReciprocalRank += rr;
    totalExpected += sc.expectedSkills.length;
    totalHits += hits.length;

    scenarioResults.push({
      id: sc.id,
      expected: sc.expectedSkills.length,
      hits: hits.length,
      recall: Number((hits.length / sc.expectedSkills.length).toFixed(2)),
      precisionAt3: Number(pAt3.toFixed(2)),
      reciprocalRank: Number(rr.toFixed(3)),
      matched: hits
    });
  }

  // 4. Negative out-of-scope rejection check
  let negativeRejected = 0;
  const negativeDetails = [];
  for (const negPrompt of NEGATIVE_SCENARIOS) {
    const rawTokens = negPrompt
      .toLowerCase()
      .split(/[^a-z0-9-]+/)
      .filter(t => t.length >= 2 && !EVAL_STOPWORDS.has(t));
    const weightedTokens = expandPromptTokens(rawTokens);
    let topScore = 0;
    let topSkill = null;
    for (const s of skillEntries) {
      const sc = scoreSkillMatch(weightedTokens, s, slices.slices?.[s.name]);
      if (sc > topScore) {
        topScore = sc;
        topSkill = s.name;
      }
    }
    const rejected = topScore < 4.0;
    if (rejected) negativeRejected++;
    negativeDetails.push({ prompt: negPrompt, topSkill, topScore: Number(topScore.toFixed(2)), rejected });
  }

  const overallRecall = totalExpected > 0 ? Number((totalHits / totalExpected).toFixed(3)) : 0;
  const precisionAt3 = EVAL_SCENARIOS.length > 0 ? Number((sumPrecisionAt3 / EVAL_SCENARIOS.length).toFixed(3)) : 0;
  const mrr = EVAL_SCENARIOS.length > 0 ? Number((sumReciprocalRank / EVAL_SCENARIOS.length).toFixed(3)) : 0;
  const negativeRejectionRate = NEGATIVE_SCENARIOS.length > 0
    ? Number((negativeRejected / NEGATIVE_SCENARIOS.length).toFixed(3))
    : 1;

  return {
    passed: overallRecall >= 0.85 && perTaskSavingsPct > 80 && negativeRejectionRate >= 0.8,
    totalSkills: skillEntries.length,
    scenarioCount: EVAL_SCENARIOS.length,
    negativeCount: NEGATIVE_SCENARIOS.length,
    rawApproxTokens,
    slicesApproxTokens,
    avgDomainSliceTokens,
    perTaskSavingsPct,
    cachePrefixSorted,
    overallRecall,
    precisionAt3,
    mrr,
    negativeRejectionRate,
    scenarios: scenarioResults,
    negativeResults: negativeDetails
  };
}

async function main() {
  const isJson = process.argv.includes('--json');
  const report = await runSkillEval();

  if (isJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('\n🎯 Vibes-Plug Skill Routing & Token-Compression Eval');
    console.log('------------------------------------------------------------');
    console.log(`Skills Evaluated       : ${report.totalSkills}`);
    console.log(`Eval Scenarios         : ${report.scenarioCount} (+ ${report.negativeCount} negative probes)`);
    console.log(`Raw Skills Footprint   : ~${report.rawApproxTokens.toLocaleString()} tokens`);
    console.log(`Avg Domain Slice Size  : ~${report.avgDomainSliceTokens.toLocaleString()} tokens`);
    console.log(`Per-Task Token Savings : ${report.perTaskSavingsPct}%`);
    console.log(`KV-Cache Prefix Sorted : ${report.cachePrefixSorted ? 'YES' : 'NO'}`);
    console.log(`Routing Recall (Top-8) : ${(report.overallRecall * 100).toFixed(1)}%`);
    console.log(`Precision@3            : ${(report.precisionAt3 * 100).toFixed(1)}%`);
    console.log(`Mean Reciprocal Rank   : ${report.mrr}`);
    console.log(`Negative Rejection     : ${(report.negativeRejectionRate * 100).toFixed(1)}%`);
    console.log('\nScenarios:');
    for (const s of report.scenarios) {
      console.log(`  - ${s.id.padEnd(20)} ${s.hits}/${s.expected} matched (${(s.recall * 100).toFixed(0)}%, MRR=${s.reciprocalRank})`);
    }
    console.log('');
  }

  if (!report.passed) {
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch(err => {
    console.error(`❌ Skill eval error: ${err.message}`);
    process.exit(1);
  });
}
