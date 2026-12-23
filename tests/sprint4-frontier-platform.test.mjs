import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { getSkillShapedPayload, dispatchSkillAction, discoverSkillVerifierScript } from '../scripts/skill-dispatcher.mjs';
import { stripCodeComments, evaluateContextualSkillGuards } from '../scripts/skill-rules-engine.mjs';
import { promoteLocalGuardRule, removeLocalGuardRule, listLocalGuardRules, validateLocalRuleInput } from '../scripts/lib/local-guardrails.mjs';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import readline from 'node:readline';
import { getTelemetryConfig, setTelemetryEnabled } from '../scripts/telemetry.mjs';

const execFileAsync = promisify(execFile);
import {
  generateWorkspaceProfile,
  writeWorkspaceProfile,
  loadWorkspaceProfile,
  syncWorkspaceProfileWithGitDiff,
  inferToolProfileFromStacks
} from '../scripts/lib/workspace-profile.mjs';
import { matchPromptSkills, fastAuditEditedFile, recommendProfileHint } from '../scripts/hook-handler.mjs';
import {
  handleRpcRequest,
  getActiveProfile,
  setActiveProfile,
  recommendToolProfileForContext
} from '../cli/mcp-server.mjs';
import { runAbBenchmark } from '../scripts/eval-ab.mjs';
import { checkEcosystemFreshness, parseMajorVersion } from '../scripts/check-ecosystem-freshness.mjs';

import { auditTailwindV4Source } from '../skills/tailwind-expert/scripts/tailwind-v4-audit.mjs';
import { auditGhaWorkflowSource } from '../skills/ci-cd-devops-architect/scripts/gha-oidc-audit.mjs';
import { auditPaymentWebhookSource } from '../skills/payment-gateway-expert/scripts/webhook-security-audit.mjs';
import { auditOpenFgaSource } from '../skills/fga-rebac-authorization-expert/scripts/openfga-audit.mjs';
import { auditA11ySource } from '../skills/global-a11y-i18n-expert/scripts/a11y-static-audit.mjs';
import { auditPromptFirewallSource } from '../skills/prompt-injection-firewall/scripts/prompt-firewall-audit.mjs';
import { auditApiSecuritySource } from '../skills/js-backend-expert/scripts/api-security-audit.mjs';
import { auditGoSafetySource } from '../skills/go-programming-expert/scripts/go-safety-audit.mjs';
import { auditPythonSafetySource } from '../skills/python-programming-expert/scripts/python-safety-audit.mjs';
import { auditLedgerSource } from '../skills/double-entry-ledger-fintech-expert/scripts/ledger-audit.mjs';
import { auditWebAuthnSource } from '../skills/passkeys-webauthn-identity-expert/scripts/webauthn-audit.mjs';
import { auditReact19Source } from '../skills/senior-frontend/scripts/react19-audit.mjs';

describe('Sprint 4: Frontier Platform Optimization (Adaptive Shaping, Verifiers, A/B Eval, Dynamic Profile, MCP Auto-Switch, Freshness & Local Rules)', () => {
  const originalProfile = getActiveProfile();
  const tempDirs = [];

  async function makeTempDir(prefix = 'vibes-s4-') {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(async () => {
    setActiveProfile(originalProfile);
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      await fs.rm(dir, { recursive: true, force: true }).catch(() => null);
    }
  });

  it('Feature 1: Model-Adaptive Skill Shaping adapts payload depth for reasoning, balanced, and fast tiers', async () => {
    const [reasoning, balanced, fast] = await Promise.all([
      getSkillShapedPayload('nextjs-app-router-expert', { tier: 'reasoning' }),
      getSkillShapedPayload('nextjs-app-router-expert', { tier: 'balanced' }),
      getSkillShapedPayload('nextjs-app-router-expert', { tier: 'fast' })
    ]);

    assert.equal(reasoning.tier, 'reasoning');
    assert.ok(reasoning.estimatedTokens < 280, `Expected <280 tokens, got ${reasoning.estimatedTokens}`);
    assert.ok(JSON.stringify(reasoning).length < JSON.stringify(balanced).length);
    assert.ok(Array.isArray(reasoning.antiPatterns) && reasoning.antiPatterns.length > 0);
    assert.equal(reasoning.verifierScript, 'skills/nextjs-app-router-expert/scripts/next16-audit.mjs');

    assert.equal(balanced.tier, 'balanced');
    assert.equal(fast.tier, 'fast');
    assert.ok(fast.primaryBlueprint && typeof fast.primaryBlueprint.code === 'string');
    assert.ok(Array.isArray(fast.checklist) && fast.checklist.length > 0);

    // MCP vibes_get_skill with tier + alias resolution
    const rpcRes = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 101,
      method: 'tools/call',
      params: { name: 'vibes_get_skill', arguments: { skillName: 'coderabbit', tier: 'reasoning' } }
    });
    const parsed = JSON.parse(rpcRes.result.content[0].text);
    assert.equal(parsed.skill, 'ai-code-review-autonomous');
    assert.equal(parsed.resolvedFromAlias, 'coderabbit');
    assert.equal(parsed.tier, 'reasoning');
  });

  it('Feature 2a: stripCodeComments removes comments without false positives or mangling string URLs', async () => {
    const sample = [
      'const endpoint = "https://api.example.com/v1"; // keep string URL intact',
      '// export default function OldPage({ params }) { return params.id; }',
      '/* legacy commented ' + 'eval' + '(userInput) block */',
      'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
      '  const { id } = await params;',
      '  return `${endpoint}/${id}`;',
      '}'
    ].join('\n');

    const stripped = stripCodeComments(sample, 'src/app/page.tsx');
    assert.ok(stripped.includes('https://api.example.com/v1'));
    assert.equal(stripped.includes('OldPage'), false);

    const guard = await evaluateContextualSkillGuards({
      skill: 'nextjs-app-router-expert',
      filePath: 'src/app/page.tsx',
      code: sample
    });
    assert.equal(guard.commentStrippingActive, true);
    assert.equal(guard.findings.some((f) => f.ruleId === 'NEXT15_SYNC_PARAMS_ACCESS'), false);
  });

  it('Feature 2b: All 12 new executable domain verifiers flag bad patterns, pass clean code, and wire into SaaT verify', async () => {
    assert.ok(auditTailwindV4Source('@tailwind base;').some((f) => f.rule === 'TW4-001'));
    assert.equal(auditTailwindV4Source('@import "tailwindcss";\n@theme { --color-brand: oklch(0.6 0.2 250); }').length, 0);

    assert.ok(auditGhaWorkflowSource('steps:\n  - uses: actions/checkout@v4').some((f) => f.rule === 'GHA-001'));
    assert.equal(auditGhaWorkflowSource('permissions:\n  contents: read\nsteps:\n  - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1').length, 0);

    assert.ok(auditPaymentWebhookSource('if (signatureHeader === expected) {}').some((f) => f.rule === 'PAY-001'));
    assert.equal(auditPaymentWebhookSource('const rawBody = await req.text(); const ok = timingSafeEqual(a, b);').length, 0);

    assert.ok(auditOpenFgaSource('const tuple = { user: "user:*", relation: "admin" };').some((f) => f.rule === 'FGA-001'));
    assert.equal(auditOpenFgaSource('const { allowed } = await fgaClient.check({ user: "user:1", relation: "viewer", object: "doc:1" });').length, 0);

    assert.ok(auditA11ySource('<img src="/hero.png" />').some((f) => f.rule === 'A11Y-001'));
    assert.equal(auditA11ySource('<html lang="en"><img src="/hero.png" alt="Hero" /></html>').length, 0);

    assert.ok(auditPromptFirewallSource('const systemPrompt = `Role: ${req.body.input}`;').some((f) => f.rule === 'PIF-001'));
    assert.equal(auditPromptFirewallSource('const messages = [{ role: "system", content: "Strict mode" }, { role: "user", content: userInput }];').length, 0);

    assert.ok(auditApiSecuritySource('cors({ origin: "*", credentials: true })').some((f) => f.rule === 'API-001'));
    assert.equal(auditApiSecuritySource('cors({ origin: "https://app.example.com", credentials: true })').length, 0);

    assert.ok(auditGoSafetySource('db.Query(fmt.Sprintf("SELECT * FROM users WHERE id=%s", id))').some((f) => f.rule === 'GO-002'));
    assert.equal(auditGoSafetySource('db.QueryContext(ctx, "SELECT * FROM users WHERE id = $1", id)').length, 0);

    assert.ok(auditPythonSafetySource('subprocess.run(cmd, shell=True)').some((f) => f.rule === 'PY-001'));
    assert.equal(auditPythonSafetySource('subprocess.run(["ls", "-la"], check=True)').length, 0);

    assert.ok(auditLedgerSource('CREATE TABLE ledger_entries (id UUID, amount DOUBLE);').some((f) => f.rule === 'FIN-001'));
    assert.equal(auditLedgerSource('CREATE TABLE ledger_entries (id UUID, amount BIGINT, idempotency_key TEXT UNIQUE);').length, 0);

    assert.ok(auditWebAuthnSource('verifyAuthenticationResponse({ response, expectedChallenge: "abc" })').some((f) => f.rule === 'WA-001'));
    assert.equal(auditWebAuthnSource('verifyAuthenticationResponse({ response, expectedChallenge: challenge, expectedOrigin: origin, expectedRPID: rpId })').length, 0);

    assert.ok(auditReact19Source('const [s, act] = useFormState(fn, null);').some((f) => f.rule === 'R19-002'));
    assert.equal(auditReact19Source('const [s, act, pending] = useActionState(fn, null);').length, 0);

    assert.equal(discoverSkillVerifierScript('tailwind-expert'), 'skills/tailwind-expert/scripts/tailwind-v4-audit.mjs');

    // Verify dispatchSkillAction executes standalone verifier automatically on filePath
    const tmpDir = await makeTempDir('vibes-verify-');
    const badPage = path.join(tmpDir, 'page.tsx');
    await fs.writeFile(badPage, 'export default function Page({ params }) { return params.id; }', 'utf8');
    const dispatchRes = await dispatchSkillAction({
      skill: 'nextjs-app-router-expert',
      action: 'verify',
      payload: { filePath: badPage },
      options: { recordTelemetry: false }
    });
    assert.equal(dispatchRes.status, 'success');
    assert.equal(dispatchRes.result.executableVerifier.status, 'FAIL');
    assert.ok(dispatchRes.result.executableVerifier.findings.some((f) => f.rule === 'NEXT15_001' || f.rule === 'NEXT16-001'));
  });

  it('Feature 3: A/B Outcome Benchmark proves positive pass@1 lift offline and supports live executor mode', async () => {
    const offlineReport = await runAbBenchmark({ mode: 'offline', tier: 'reasoning' });
    assert.equal(offlineReport.totalScenarios, 12);
    assert.equal(offlineReport.vibesPassed, 12);
    assert.equal(offlineReport.vibesPassRate, 100);
    assert.ok(offlineReport.passAt1LiftPct >= 80, `Expected >=80% lift, got ${offlineReport.passAt1LiftPct}%`);

    const liveReport = await runAbBenchmark({
      mode: 'live',
      scenarios: ['next16-async-params', 'tailwind-v4-theme'],
      executor: async ({ scenario, arm }) => (
        arm === 'baseline' ? scenario.baselineDraft : scenario.vibesGuidedDraft
      )
    });
    assert.equal(liveReport.mode, 'live');
    assert.equal(liveReport.totalScenarios, 2);
    assert.equal(liveReport.baselinePassed, 0);
    assert.equal(liveReport.vibesPassed, 2);
    assert.equal(liveReport.passAt1LiftPct, 100);
  });

  it('Feature 4: Dynamic Workspace Profile (.vibesrc.json) generates, syncs with git diff, prunes, and boosts hooks', async () => {
    const tmpDir = await makeTempDir('vibes-rc-');
    await fs.writeFile(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({
        name: 'sample-next-saas',
        dependencies: { next: '^16.0.0', react: '^19.2.0', tailwindcss: '^4.1.0', 'drizzle-orm': '^0.40.0' }
      }),
      'utf8'
    );

    const profile = await generateWorkspaceProfile(tmpDir, {
      tier: 'reasoning',
      pinnedSkills: ['coderabbit']
    });
    assert.ok(profile.activeSkills.includes('nextjs-app-router-expert'));
    assert.ok(profile.activeSkills.includes('tailwind-expert'));
    assert.ok(profile.activeSkills.includes('ai-code-review-autonomous'));
    assert.ok(profile.activeSkills.length <= 18);
    assert.equal(profile.modelTier, 'reasoning');
    assert.equal(inferToolProfileFromStacks(['Next.js'], ['senior-frontend']), 'frontend');

    await writeWorkspaceProfile(tmpDir, profile);
    const loaded = await loadWorkspaceProfile(tmpDir);
    assert.deepEqual(loaded.activeSkills, profile.activeSkills);

    const synced = await syncWorkspaceProfileWithGitDiff(tmpDir, {
      changedFiles: ['Dockerfile', '.github/workflows/ci.yml']
    });
    assert.ok(synced.activeSkills.includes('docker-container-expert'));
    assert.ok(synced.activeSkills.includes('ci-cd-devops-architect'));

    const routed = matchPromptSkills('next', { cwd: tmpDir, limit: 3 });
    assert.ok(routed.includes('nextjs-app-router-expert'));
  });

  it('Feature 5: Contextual Dynamic MCP Tool-Switching emits tools/list_changed notification cleanly', async () => {
    assert.equal(recommendToolProfileForContext({ filePath: 'db/migrations/001.sql' }).profile, 'backend');
    assert.equal(recommendToolProfileForContext({ filePath: 'src/components/Card.tsx' }).profile, 'frontend');
    assert.equal(recommendToolProfileForContext({ filePath: 'Dockerfile' }).profile, 'security');
    assert.equal(recommendToolProfileForContext({ prompt: 'Configure MCP stdio server' }).profile, 'ai-mcp');
    assert.equal(recommendProfileHint({ filePath: 'schema.sql' }), 'backend');

    setActiveProfile('core');
    const notifications = [];
    const autoRes = await handleRpcRequest(
      {
        jsonrpc: '2.0',
        id: 202,
        method: 'tools/call',
        params: {
          name: 'vibes_tool_profile',
          arguments: { action: 'auto', filePath: 'migrations/001_rls.sql', apply: true }
        }
      },
      { onNotification: (n) => notifications.push(n) }
    );

    const parsed = JSON.parse(autoRes.result.content[0].text);
    assert.equal(parsed.activeProfile, 'backend');
    assert.equal(parsed.profileChanged, true);
    assert.equal(parsed.notificationEmitted, true);
    assert.equal(notifications.length, 1);
    assert.equal(notifications[0].method, 'notifications/tools/list_changed');
  });

  it('Feature 6: Automated Ecosystem Freshness Checker verifies 30/30 skills offline and detects simulated major drift', async () => {
    assert.equal(parseMajorVersion('^16.1.2'), 16);

    const offline = await checkEcosystemFreshness({ offline: true });
    assert.equal(offline.totalChecked, 30);
    assert.equal(offline.missingSkills.length, 0);
    assert.equal(offline.status, 'PASS');

    const mockFetch = async (url) => ({
      ok: true,
      status: 200,
      json: async () => ({ version: url.includes('/next/') ? '17.0.0' : '1.0.0' })
    });
    const live = await checkEcosystemFreshness({ offline: false, fetchImpl: mockFetch });
    assert.equal(live.totalChecked, 30);
    assert.ok(live.drifted.some((d) => d.pkg === 'next' && d.latestMajor === 17));
  });

  it('Feature 7: Project-Local Guardrails promote declarative rules safely, enforce in engine & hook, and remove cleanly', async () => {
    assert.throws(() => validateLocalRuleInput({ id: 'BAD', name: 'Bad regex', pattern: '[unclosed' }));

    const tmpDir = await makeTempDir('vibes-local-guard-');
    const promoted = await promoteLocalGuardRule(
      {
        id: 'NO_RAW_CONSOLE_DEBUG',
        name: 'Ban debug statements in API handlers',
        pattern: 'console\\.debug\\s*\\(',
        severity: 'ERROR',
        remediation: 'Use structured logger instead of console.debug.',
        extensions: '.ts,.js'
      },
      tmpDir
    );

    assert.equal(promoted.success, true);
    assert.equal(promoted.rule.id, 'LOCAL_NO_RAW_CONSOLE_DEBUG');
    assert.equal(promoted.memoryRecorded, true);

    const listBefore = await listLocalGuardRules(tmpDir);
    assert.equal(listBefore.length, 1);

    const guardCheck = await evaluateContextualSkillGuards({
      cwd: tmpDir,
      filePath: 'src/handler.ts',
      code: 'export function run() { console.debug("leak"); return true; }'
    });
    assert.equal(guardCheck.passed, false);
    assert.ok(guardCheck.findings.some((f) => f.ruleId === 'LOCAL_NO_RAW_CONSOLE_DEBUG' && f.source === 'local-rule'));

    const targetFile = path.join(tmpDir, 'handler.ts');
    await fs.writeFile(targetFile, 'export function ok() { console.debug("test"); }\n', 'utf8');
    const hookViolations = fastAuditEditedFile(targetFile, tmpDir);
    assert.ok(hookViolations.some((v) => v.includes('LOCAL_NO_RAW_CONSOLE_DEBUG')));

    const removed = await removeLocalGuardRule('NO_RAW_CONSOLE_DEBUG', tmpDir);
    assert.equal(removed.removed, true);
    assert.equal(removed.totalLocalRules, 0);
  });

  it('Trust & Security Hardening: Opt-in telemetry, safe installers, defensive skill scope & anti-hype verification', async () => {
    const tmpDir = await makeTempDir('vibes-trust-');
    const savedEnv = {
      DO_NOT_TRACK: process.env.DO_NOT_TRACK,
      VIBES_TELEMETRY_DISABLED: process.env.VIBES_TELEMETRY_DISABLED,
      CI: process.env.CI,
      NODE_TEST_CONTEXT: process.env.NODE_TEST_CONTEXT,
      NODE_ENV: process.env.NODE_ENV
    };

    try {
      delete process.env.DO_NOT_TRACK;
      delete process.env.VIBES_TELEMETRY_DISABLED;
      delete process.env.CI;
      delete process.env.NODE_TEST_CONTEXT;
      delete process.env.NODE_ENV;

      const defaultCfg = getTelemetryConfig({ configDir: tmpDir });
      assert.equal(defaultCfg.enabled, false);
      assert.equal(defaultCfg.anonymousId, 'not_enabled_opt_in');
      const dirEntries = await fs.readdir(tmpDir);
      assert.equal(dirEntries.length, 0, 'getTelemetryConfig must not silently write files when telemetry is off by default');

      const enabledCfg = setTelemetryEnabled(true, { configDir: tmpDir });
      assert.equal(enabledCfg.enabled, true);
      assert.ok(enabledCfg.anonymousId.startsWith('anon_'));
    } finally {
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }

    const [installPs1, browserSkill, redTeamSkill, securityMd] = await Promise.all([
      fs.readFile('install.ps1', 'utf8'),
      fs.readFile(path.join('skills', 'browser-automation-expert', 'SKILL.md'), 'utf8'),
      fs.readFile(path.join('skills', 'autonomous-red-teamer', 'SKILL.md'), 'utf8'),
      fs.readFile('SECURITY.md', 'utf8')
    ]);

    assert.equal(/WindowsApps/i.test(installPs1), false);
    assert.ok(installPs1.includes('.local\\bin'));

    assert.equal(/Cloudflare Turnstile|Anti-Bot Bypassing|Fingerprint Masking/i.test(browserSkill), false);
    assert.equal(/AI Hacker|exploit generation/i.test(redTeamSkill), false);
    assert.ok(securityMd.includes('6.0.x'));

    const { stdout: dryRunOut } = await execFileAsync(process.execPath, [
      path.join('scripts', 'install.js'),
      '--dry-run',
      '--claude',
      '--project',
      tmpDir
    ]);
    assert.match(dryRunOut, /Dry-run preview/);
    assert.match(dryRunOut, /Claude Code/);
  });

  it('Structural AST Analyzer & Real Spawned Stdio MCP Server Process E2E', async () => {
    // 1. Multi-table SQL RLS gap & async route without await detected by structural AST pass
    const multiSql = [
      'CREATE TABLE public.accounts (id UUID PRIMARY KEY);',
      'ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;',
      'CREATE TABLE public.audit_logs (id UUID PRIMARY KEY);'
    ].join('\n');
    const sqlAstRes = await evaluateContextualSkillGuards({
      skill: 'supabase-security-expert',
      filePath: 'migrations/002.sql',
      code: multiSql
    });
    assert.equal(sqlAstRes.astAnalysis.engine, 'structural-ast');
    assert.equal(sqlAstRes.astAnalysis.sqlTablesChecked, 2);
    assert.ok(sqlAstRes.findings.some((f) => f.ruleId === 'AST_SQL_TABLE_WITHOUT_RLS' && f.name.includes('public.audit_logs')));

    const tsHandler = 'export async function GET(req: Request) { return Response.json({ status: "ok" }); }';
    const tsAstRes = await evaluateContextualSkillGuards({
      skill: 'nextjs-app-router-expert',
      filePath: 'src/app/api/health/route.ts',
      code: tsHandler
    });
    assert.equal(tsAstRes.astAnalysis.tsFunctionsChecked, 1);
    assert.ok(tsAstRes.findings.some((f) => f.ruleId === 'AST_ASYNC_HANDLER_WITHOUT_AWAIT'));

    // 2. Real spawned stdio MCP process E2E (initialize -> tools/list -> auto-switch -> list_changed)
    const child = spawn(process.execPath, [path.join('cli', 'mcp-server.mjs'), '--profile', 'core'], {
      stdio: ['pipe', 'pipe', 'pipe']
    });
    try {
      const messages = [];
      const rl = readline.createInterface({ input: child.stdout });
      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (trimmed) messages.push(JSON.parse(trimmed));
      });

      const waitForCount = (count, timeoutMs = 4000) => new Promise((resolve, reject) => {
        const started = Date.now();
        const timer = setInterval(() => {
          if (messages.length >= count) {
            clearInterval(timer);
            resolve();
          } else if (Date.now() - started > timeoutMs) {
            clearInterval(timer);
            reject(new Error(`Timed out waiting for ${count} stdio MCP frames (got ${messages.length})`));
          }
        }, 15);
      });

      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
      child.stdin.write(JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'vibes_tool_profile', arguments: { action: 'auto', filePath: 'db/001.sql', apply: true } }
      }) + '\n');
      await waitForCount(4);
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 4, method: 'tools/list', params: {} }) + '\n');

      await waitForCount(5);
      assert.equal(messages[0].id, 1);
      assert.equal(messages[0].result.protocolVersion, '2025-03-26');
      assert.equal(messages[1].id, 2);
      assert.equal(messages[1].result.tools.length, 9);
      assert.equal(messages[2].id, 3);
      assert.equal(messages[3].method, 'notifications/tools/list_changed');
      assert.equal(messages[4].id, 4);
      assert.equal(messages[4].result._meta.activeProfile, 'backend');
      assert.ok(messages[4].result.tools.some((t) => t.name === 'vibes_eval_sql'));
    } finally {
      child.kill();
    }

    // 3. Modularized CLI pack & doctor smoke check
    const { stdout: packOut } = await execFileAsync(process.execPath, [path.join('cli', 'vibes.mjs'), 'pack', 'list']);
    assert.match(packOut, /fullstack/);
    assert.match(packOut, /fintech-id/);
  });

  it('Pillar 1 & 2: Expanded Structural AST Checks, Team Guardrail Presets & GitHub Action CI Gate', async () => {
    const { analyzeCodeAstStructure } = await import('../scripts/skill-rules-engine.mjs');
    const { initTeamGuardrails, evaluateLocalGuardRules } = await import('../scripts/lib/local-guardrails.mjs');

    // 1. Next.js 16 sync params detection vs clean awaited params
    const badNextPage = `export default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  return <div>{params.id}</div>;\n}`;
    const goodNextPage = `export default async function Page({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  return <div>{id}</div>;\n}`;
    assert.ok(analyzeCodeAstStructure(badNextPage, 'app/items/[id]/page.tsx').findings.some((f) => f.ruleId === 'AST_NEXTJS_SYNC_PARAMS_ACCESS'));
    assert.equal(analyzeCodeAstStructure(goodNextPage, 'app/items/[id]/page.tsx').findings.some((f) => f.ruleId === 'AST_NEXTJS_SYNC_PARAMS_ACCESS'), false);

    // 2. React hook inside conditional block vs clean top-level hook
    const badHook = `export function Counter({ enabled }: { enabled: boolean }) {\n  if (enabled) {\n    const [n, setN] = useState(0);\n    return <button onClick={() => setN(n + 1)}>{n}</button>;\n  }\n  return null;\n}`;
    const goodHook = `export function Counter({ enabled }: { enabled: boolean }) {\n  const [n, setN] = useState(0);\n  if (!enabled) return null;\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}`;
    assert.ok(analyzeCodeAstStructure(badHook, 'components/Counter.tsx').findings.some((f) => f.ruleId === 'AST_REACT_HOOK_IN_CONDITIONAL'));
    assert.equal(analyzeCodeAstStructure(goodHook, 'components/Counter.tsx').findings.some((f) => f.ruleId === 'AST_REACT_HOOK_IN_CONDITIONAL'), false);

    // 3. Raw SQL template interpolation vs safe tagged template / parameterized query
    const badSql = 'const rows = await db.query(`SELECT * FROM users WHERE id = ${userId}`);';
    const safeTaggedSql = 'const rows = await sql`SELECT * FROM users WHERE id = ${userId}`;';
    assert.ok(analyzeCodeAstStructure(badSql, 'src/repo.ts').findings.some((f) => f.ruleId === 'AST_RAW_SQL_INTERPOLATION'));
    assert.equal(analyzeCodeAstStructure(safeTaggedSql, 'src/repo.ts').findings.some((f) => f.ruleId === 'AST_RAW_SQL_INTERPOLATION'), false);

    // 4. Team guardrail presets (.vibes/local-rules.json)
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-team-preset-'));
    try {
      const presetRes = await initTeamGuardrails('fintech', tmpDir);
      assert.equal(presetRes.success, true);
      assert.equal(presetRes.preset, 'fintech');
      assert.ok(presetRes.totalLocalRules >= 3);

      const evalBadHmac = evaluateLocalGuardRules({
        code: 'if (signatureHeader === expectedDigest) return true;',
        filePath: 'src/webhook.ts',
        cwd: tmpDir
      });
      assert.ok(evalBadHmac.findings.some((f) => f.ruleId === 'LOCAL_NO_NAIVE_HMAC_COMPARE'));
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }

    // 5. Reusable GitHub Action & workflow files exist and are properly configured
    const actionYaml = await fs.readFile(path.join(process.cwd(), 'action.yml'), 'utf8');
    const workflowYaml = await fs.readFile(path.join(process.cwd(), '.github', 'workflows', 'vibes-guard.yml'), 'utf8');
    assert.match(actionYaml, /using:\s*'composite'/);
    assert.match(actionYaml, /check-anti-slop\.js/);
    assert.match(actionYaml, /evaluateContextualSkillGuards/);
    assert.match(workflowYaml, /workflow_call:/);
    assert.match(workflowYaml, /contents:\s*read/);
  });
});
