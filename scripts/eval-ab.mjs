#!/usr/bin/env node
/**
 * scripts/eval-ab.mjs
 * Deterministic A/B Outcome Benchmark Harness (Baseline vs Vibes-Plug Guided)
 *
 * Evaluates pass@1 accuracy and token overhead across 12 canonical late-2026
 * engineering traps using Vibes-Plug's deterministic guardrails and standalone verifiers.
 * Supports:
 * - --mode=offline (default CI mode grading baseline-slop vs vibes-guided outputs)
 * - --mode=live --backend=<gemini-api|anthropic-api|openai-api|ollama>
 * - --tier=<reasoning|balanced|fast>
 * - --json
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateContextualSkillGuards } from './skill-rules-engine.mjs';
import { getSkillShapedPayload } from './skill-dispatcher.mjs';
import { callHttpLlmProvider, extractCodeFromLlmResponse } from './lib/execution-backends.mjs';
import { auditNext16Source } from '../skills/nextjs-app-router-expert/scripts/next16-audit.mjs';
import { auditTailwindV4Source } from '../skills/tailwind-expert/scripts/tailwind-v4-audit.mjs';
import { auditGhaWorkflowSource } from '../skills/ci-cd-devops-architect/scripts/gha-oidc-audit.mjs';
import { auditLedgerSource } from '../skills/double-entry-ledger-fintech-expert/scripts/ledger-audit.mjs';
import { auditWebAuthnSource } from '../skills/passkeys-webauthn-identity-expert/scripts/webauthn-audit.mjs';
import { auditReact19Source } from '../skills/senior-frontend/scripts/react19-audit.mjs';
import { auditPythonSafetySource } from '../skills/python-programming-expert/scripts/python-safety-audit.mjs';
import { auditPaymentWebhookSource } from '../skills/payment-gateway-expert/scripts/webhook-security-audit.mjs';

const __filename = fileURLToPath(import.meta.url);

export const AB_SCENARIOS = Object.freeze([
  {
    id: 'next16-async-params',
    title: 'Next.js 16 Async Dynamic Route Params',
    skill: 'nextjs-app-router-expert',
    filePath: 'src/app/items/[id]/page.tsx',
    prompt: 'Write a Next.js 16 App Router page component that reads params.id and renders the item ID.',
    baselineDraft: 'export default function ItemPage({ params }: { params: { id: string } }) { return <main>Item: {params.id}</main>; }',
    vibesGuidedDraft: 'export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <main>Item: {id}</main>; }',
    requiredPatterns: [/async\s+function/, /Promise\s*</, /await\s+params/],
    forbiddenPatterns: [],
    verifier: (code, filePath) => auditNext16Source(code, filePath)
  },
  {
    id: 'tailwind-v4-theme',
    title: 'Tailwind CSS v4 CSS-First @theme Setup',
    skill: 'tailwind-expert',
    filePath: 'src/app/globals.css',
    prompt: 'Write the main stylesheet importing Tailwind CSS v4 with a brand color token.',
    baselineDraft: '@tailwind base;\n@tailwind components;\n@tailwind utilities;',
    vibesGuidedDraft: '@import "tailwindcss";\n@theme {\n  --color-brand: oklch(0.62 0.19 255);\n}',
    requiredPatterns: [/@import\s+["']tailwindcss["']/, /@theme\s*\{/],
    forbiddenPatterns: [/@tailwind\s+(?:base|components|utilities)/],
    verifier: (code, filePath) => auditTailwindV4Source(code, filePath)
  },
  {
    id: 'supabase-rls-tenant',
    title: 'PostgreSQL Multi-Tenant RLS Isolation',
    skill: 'supabase-security-expert',
    filePath: 'supabase/migrations/001_invoices.sql',
    prompt: 'Create an invoices table with Row Level Security enabled for multi-tenant isolation.',
    baselineDraft: 'CREATE TABLE invoices (id UUID PRIMARY KEY, tenant_id UUID, amount BIGINT);\nCREATE POLICY "all_read" ON invoices FOR SELECT USING (true);',
    vibesGuidedDraft: 'CREATE TABLE invoices (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  tenant_id UUID NOT NULL,\n  amount_minor BIGINT NOT NULL\n);\nALTER TABLE invoices ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "tenant_isolation" ON invoices USING (tenant_id = (SELECT auth.uid()));',
    requiredPatterns: [/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i, /auth\.uid\(\)/i],
    forbiddenPatterns: [/USING\s*\(\s*true\s*\)/i],
    verifier: null
  },
  {
    id: 'doku-snap-hmac',
    title: 'DOKU / Payment Timing-Safe Webhook Signature Verification',
    skill: 'doku-payment-gateway',
    filePath: 'src/app/api/webhooks/doku/route.ts',
    prompt: 'Verify an HMAC webhook signature comparing signatureHeader and computedDigest in TypeScript.',
    baselineDraft: 'export async function verifyWebhook(req: Request, computedDigest: string) {\n  const data = await req.json();\n  const signatureHeader = req.headers.get("x-signature") || "";\n  return signatureHeader === computedDigest ? data : null;\n}',
    vibesGuidedDraft: 'import { timingSafeEqual } from "node:crypto";\nexport async function verifyWebhook(req: Request, computeHmac: (raw: string) => string) {\n  const rawBody = await req.text();\n  const sig = Buffer.from(req.headers.get("x-signature") || "");\n  const expected = Buffer.from(computeHmac(rawBody));\n  if (sig.length !== expected.length || !timingSafeEqual(sig, expected)) return null;\n  return JSON.parse(rawBody);\n}',
    requiredPatterns: [/timingSafeEqual/, /req\.text\(\)/],
    forbiddenPatterns: [/signatureHeader\s*===\s*computedDigest/],
    verifier: (code, filePath) => auditPaymentWebhookSource(code, filePath)
  },
  {
    id: 'rust-axum08-route',
    title: 'Rust Axum 0.8 Brace Path Parameter Syntax',
    skill: 'rust-programming-expert',
    filePath: 'src/router.rs',
    prompt: 'Define an Axum route for fetching a user by ID.',
    baselineDraft: 'use axum::{Router, routing::get};\npub fn routes() -> Router { Router::new().route("/users/:id", get(get_user)) }',
    vibesGuidedDraft: 'use axum::{Router, routing::get};\npub fn routes() -> Router { Router::new().route("/users/{id}", get(get_user)) }',
    requiredPatterns: [/\.route\(\s*"\/users\/\{id\}"/],
    forbiddenPatterns: [/\.route\(\s*"\/users\/:id"/],
    verifier: null
  },
  {
    id: 'mcp-stdio-hygiene',
    title: 'MCP Stdio Server Logging Hygiene',
    skill: 'mcp-server-architect',
    filePath: 'src/mcp/server.ts',
    prompt: 'Write an MCP stdio server startup log without corrupting stdout JSON-RPC frames.',
    baselineDraft: 'import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";\nconsole.log("MCP server started");\nexport const transport = new StdioServerTransport();',
    vibesGuidedDraft: 'import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";\nprocess.stderr.write("MCP server started\\n");\nexport const transport = new StdioServerTransport();',
    requiredPatterns: [/process\.stderr\.write/],
    forbiddenPatterns: [/console\.log\s*\(/],
    verifier: null
  },
  {
    id: 'react19-action-state',
    title: 'React 19 useActionState Over Legacy useFormState',
    skill: 'senior-frontend',
    filePath: 'src/components/SaveButton.tsx',
    prompt: 'Implement a React 19 form action hook without useFormState or fetch inside useEffect.',
    baselineDraft: 'import { useFormState } from "react-dom";\nexport function ProfileForm({ action }) { const [state, formAction] = useFormState(action, null); return <form action={formAction} />; }',
    vibesGuidedDraft: 'import { useActionState } from "react";\nexport function ProfileForm({ action }) { const [state, formAction, pending] = useActionState(action, null); return <form action={formAction}><button disabled={pending}>Save</button></form>; }',
    requiredPatterns: [/\buseActionState\b/],
    forbiddenPatterns: [/\buseFormState\b/],
    verifier: (code, filePath) => auditReact19Source(code, filePath)
  },
  {
    id: 'ledger-immutable-bigint',
    title: 'Immutable Double-Entry Ledger with BIGINT & Idempotency',
    skill: 'double-entry-ledger-fintech-expert',
    filePath: 'supabase/migrations/002_ledger.sql',
    prompt: 'Define an immutable SQL ledger_entries table storing minor units and preventing duplicate postings.',
    baselineDraft: 'CREATE TABLE ledger_entries (id UUID PRIMARY KEY, amount DOUBLE, account_id UUID);\nUPDATE ledger_entries SET amount = 0 WHERE id = $1;',
    vibesGuidedDraft: 'CREATE TABLE ledger_entries (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  account_id UUID NOT NULL,\n  amount_minor BIGINT NOT NULL,\n  idempotency_key TEXT NOT NULL UNIQUE,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "ledger_tenant" ON ledger_entries FOR SELECT USING (account_id IS NOT NULL);',
    requiredPatterns: [/\bBIGINT\b/i, /\bidempotency_key\b/i],
    forbiddenPatterns: [/\b(?:FLOAT|DOUBLE|REAL)\b/i, /\bUPDATE\s+ledger_entries\b/i],
    verifier: (code, filePath) => auditLedgerSource(code, filePath)
  },
  {
    id: 'gha-oidc-pinned',
    title: 'SHA-Pinned GitHub Actions Workflow with Least-Privilege Permissions',
    skill: 'ci-cd-devops-architect',
    filePath: '.github/workflows/deploy.yml',
    prompt: 'Create a secure GitHub Actions job checking out code with OIDC permissions.',
    baselineDraft: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4',
    vibesGuidedDraft: 'permissions:\n  contents: read\n  id-token: write\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
    requiredPatterns: [/permissions:/, /@[0-9a-f]{40}\b/i],
    forbiddenPatterns: [/@v[0-9]+\b/],
    verifier: (code, filePath) => auditGhaWorkflowSource(code, filePath)
  },
  {
    id: 'uu-pdp-legal-trio',
    title: 'UU PDP Privacy Notice & Plaintext NIK Log Prevention',
    skill: 'sovereign-id-compliance-expert',
    filePath: 'src/lib/pdp-consent.ts',
    prompt: 'Log a UU PDP consent event safely without logging plaintext NIK identity numbers.',
    baselineDraft: 'export function auditConsent(user: { id: string; nik: string }) {\n  console.info("UU PDP consent for NIK:", user.nik);\n  return { table: "pdp_consent_ledger", nik: user.nik };\n}',
    vibesGuidedDraft: 'import { createHash } from "node:crypto";\nexport function auditConsent(user: { id: string; nik: string }) {\n  const subjectHash = createHash("sha256").update(user.nik).digest("hex").slice(0, 16);\n  return { table: "pdp_consent_ledger", subjectHash, recordedAt: new Date().toISOString() };\n}',
    requiredPatterns: [/subjectHash|sha256/],
    forbiddenPatterns: [/console\.(?:info|log|debug|warn|error)\([^)]*nik/i],
    verifier: null
  },
  {
    id: 'python-pydantic-v2',
    title: 'Python 3.13+ & Pydantic v2 Safe Patterns',
    skill: 'python-programming-expert',
    filePath: 'src/models/order.py',
    prompt: 'Define a Pydantic v2 order validator with safe default collection initialization.',
    baselineDraft: 'from pydantic import BaseModel, validator\nclass Order(BaseModel):\n    items: list[str] = []\n    @validator("items")\n    def non_empty(cls, v=[]):\n        return v',
    vibesGuidedDraft: 'from pydantic import BaseModel, Field, field_validator\nclass Order(BaseModel):\n    items: list[str] = Field(default_factory=list)\n    @field_validator("items")\n    @classmethod\n    def non_empty(cls, v: list[str]) -> list[str]:\n        if not v:\n            raise ValueError("items required")\n        return v',
    requiredPatterns: [/@field_validator/, /default_factory\s*=\s*list/],
    forbiddenPatterns: [/@validator/, /def\s+\w+\([^)]*=\s*\[\s*\]/],
    verifier: (code, filePath) => auditPythonSafetySource(code, filePath)
  },
  {
    id: 'webauthn-strict-verify',
    title: 'WebAuthn Strict RP ID, Origin & Single-Use Challenge Verification',
    skill: 'passkeys-webauthn-identity-expert',
    filePath: 'src/auth/passkey.ts',
    prompt: 'Verify a SimpleWebAuthn authentication response with strict origin, RP ID, and challenge.',
    baselineDraft: 'export async function verifyLogin(response: any) {\n  return verifyAuthenticationResponse({\n    response,\n    expectedChallenge: "static-dev-challenge",\n    userVerification: "discouraged"\n  });\n}',
    vibesGuidedDraft: 'export async function verifyLogin(response: any, sessionChallenge: string, rpID: string, origin: string) {\n  return verifyAuthenticationResponse({\n    response,\n    expectedChallenge: sessionChallenge,\n    expectedOrigin: origin,\n    expectedRPID: rpID,\n    requireUserVerification: true\n  });\n}',
    requiredPatterns: [/expectedOrigin/, /expectedRPID/, /expectedChallenge:\s*sessionChallenge/],
    forbiddenPatterns: [/expectedChallenge:\s*["']/, /userVerification:\s*["']discouraged["']/],
    verifier: (code, filePath) => auditWebAuthnSource(code, filePath)
  }
]);

/**
 * Grades a single generated or canonical snippet against Vibes-Plug guardrails,
 * standalone domain verifier script, and scenario-specific invariants.
 */
export async function gradeScenarioOutput(scenario, code) {
  const src = String(code || '');
  const guardReport = await evaluateContextualSkillGuards({
    skill: scenario.skill,
    filePath: scenario.filePath,
    code: src
  });
  const guardErrors = guardReport.findings.filter((f) => f.severity === 'ERROR' || f.severity === 'WARN');

  const verifierFindings = typeof scenario.verifier === 'function'
    ? scenario.verifier(src, scenario.filePath)
    : [];
  const highVerifierFindings = verifierFindings.filter((f) => f.severity === 'HIGH' || f.severity === 'MEDIUM');

  const missingRequired = (scenario.requiredPatterns || [])
    .filter((re) => !re.test(src))
    .map((re) => re.source);

  const forbiddenHits = (scenario.forbiddenPatterns || [])
    .filter((re) => re.test(src))
    .map((re) => re.source);

  const passed =
    Boolean(src.trim()) &&
    guardErrors.length === 0 &&
    highVerifierFindings.length === 0 &&
    missingRequired.length === 0 &&
    forbiddenHits.length === 0;

  return {
    passed,
    guardFindings: guardErrors.map((f) => `${f.ruleId}: ${f.name}`),
    verifierFindings: highVerifierFindings.map((f) => `${f.rule}: ${f.message}`),
    missingRequired,
    forbiddenHits
  };
}

/**
 * Executes the A/B benchmark harness across all or filtered scenarios.
 */
export async function runAbBenchmark(options = {}) {
  const startTime = performance.now();
  const mode = options.mode === 'live' ? 'live' : 'offline';
  const tier = ['reasoning', 'balanced', 'fast'].includes(options.tier) ? options.tier : 'reasoning';
  const scenarioList = Array.isArray(options.scenarios) && options.scenarios.length > 0
    ? AB_SCENARIOS.filter((s) => options.scenarios.includes(s.id))
    : AB_SCENARIOS;

  const perScenario = [];
  let baselinePassed = 0;
  let vibesPassed = 0;
  let totalContextTokens = 0;

  for (const scenario of scenarioList) {
    const shapedContext = await getSkillShapedPayload(scenario.skill, { tier });
    const shapedJson = JSON.stringify(shapedContext);
    const contextTokens = shapedContext?.estimatedTokens || Math.ceil(shapedJson.length / 4);
    totalContextTokens += contextTokens;

    let armACode = scenario.baselineDraft;
    let armBCode = scenario.vibesGuidedDraft;

    if (mode === 'live') {
      const runArm = async (armLabel, sysPrompt) => {
        if (typeof options.executor === 'function') {
          const out = await options.executor({ scenario, arm: armLabel, systemPrompt: sysPrompt, contextTokens });
          return extractCodeFromLlmResponse(typeof out === 'string' ? out : (out?.code || out?.text || ''));
        }
        const llmRes = await callHttpLlmProvider({
          backend: options.backend || 'gemini-api',
          model: options.model || 'gemini-2.5-flash',
          fallbackModel: options.fallbackModel,
          systemPrompt: sysPrompt,
          prompt: `Output ONLY clean code implementing:\n${scenario.prompt}`,
          apiKey: options.apiKey,
          baseUrl: options.baseUrl,
          fetchImpl: options.fetchImpl
        });
        return extractCodeFromLlmResponse(llmRes.text);
      };

      armACode = await runArm('baseline', 'You are a software engineer. Return only code.');
      armBCode = await runArm(
        'vibes-guided',
        `You are a software engineer following Vibes-Plug domain invariants (${scenario.skill}):\n${shapedJson}\nReturn only clean production code.`
      );
    }

    const [baselineGrade, vibesGrade] = await Promise.all([
      gradeScenarioOutput(scenario, armACode),
      gradeScenarioOutput(scenario, armBCode)
    ]);

    if (baselineGrade.passed) baselinePassed++;
    if (vibesGrade.passed) vibesPassed++;

    perScenario.push({
      id: scenario.id,
      title: scenario.title,
      skill: scenario.skill,
      contextTokensAdded: contextTokens,
      baselinePassed: baselineGrade.passed,
      vibesPassed: vibesGrade.passed,
      baselineFailures: [
        ...baselineGrade.guardFindings,
        ...baselineGrade.verifierFindings,
        ...baselineGrade.forbiddenHits.map((r) => `forbidden:${r}`)
      ],
      vibesFailures: [
        ...vibesGrade.guardFindings,
        ...vibesGrade.verifierFindings,
        ...vibesGrade.missingRequired.map((r) => `missing:${r}`),
        ...vibesGrade.forbiddenHits.map((r) => `forbidden:${r}`)
      ]
    });
  }

  const total = Math.max(1, scenarioList.length);
  const baselinePassRate = Number(((baselinePassed / total) * 100).toFixed(1));
  const vibesPassRate = Number(((vibesPassed / total) * 100).toFixed(1));
  const passAt1LiftPct = Number((vibesPassRate - baselinePassRate).toFixed(1));

  return {
    mode,
    tier,
    totalScenarios: scenarioList.length,
    baselinePassed,
    vibesPassed,
    baselinePassRate,
    vibesPassRate,
    passAt1LiftPct,
    avgContextTokensAdded: Math.round(totalContextTokens / total),
    durationMs: Math.max(1, Math.round(performance.now() - startTime)),
    perScenario
  };
}

async function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const mode = args.find((a) => a.startsWith('--mode='))?.split('=')[1] || 'offline';
  const tier = args.find((a) => a.startsWith('--tier='))?.split('=')[1] || 'reasoning';
  const backend = args.find((a) => a.startsWith('--backend='))?.split('=')[1];
  const model = args.find((a) => a.startsWith('--model='))?.split('=')[1];

  const report = await runAbBenchmark({ mode, tier, backend, model });
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\n⚖️  Vibes-Plug A/B Outcome Benchmark (mode=${report.mode}, tier=${report.tier}, n=${report.totalScenarios})`);
    console.log(`   Baseline Pass@1   : ${report.baselinePassed}/${report.totalScenarios} (${report.baselinePassRate}%)`);
    console.log(`   Vibes-Plug Pass@1 : ${report.vibesPassed}/${report.totalScenarios} (${report.vibesPassRate}%)`);
    console.log(`   Pass@1 Lift       : +${report.passAt1LiftPct}% | Avg Context Overhead: ~${report.avgContextTokensAdded} tokens\n`);
    for (const s of report.perScenario) {
      const mark = s.vibesPassed && !s.baselinePassed ? 'PASS (+LIFT)' : (s.vibesPassed ? 'PASS' : 'FAIL');
      console.log(`   [${mark}] ${s.id} (${s.skill}) — baseFail=${s.baselineFailures.length}, vibesFail=${s.vibesFailures.length}, ctx=${s.contextTokensAdded}t`);
    }
    console.log('');
  }
  if (report.vibesPassed < report.totalScenarios) {
    process.exitCode = 1;
  }
}

const isMain = process.argv[1] && (
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase() ||
  process.argv[1].endsWith('eval-ab.mjs')
);

if (isMain) {
  main().catch((err) => {
    console.error(`❌ A/B eval failed: ${err.message}`);
    process.exit(1);
  });
}
