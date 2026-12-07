import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import {
  callHttpLlmProvider,
  executeWorkerWithBackend,
  extractCodeFromLlmResponse
} from '../scripts/lib/execution-backends.mjs';
import { dispatchSwarm } from '../scripts/swarm-dispatcher.mjs';
import { renderMcpAppCockpitHtml, renderMcpAppAuditHtml } from '../scripts/lib/mcp-app-ui.mjs';
import { runSkillEval } from '../scripts/eval-skills.mjs';
import { detectInstalledPlatforms, syncBridge } from '../scripts/cross-ide-bridge.mjs';

const execFileAsync = promisify(execFile);

describe('Sprint 3: Real Execution Engines, Interactive MCP App UI & Empirical Eval', () => {
  it('Pluggable HTTP LLM backend performs automatic fallback on 429 and parses OpenAI/Gemini responses', async () => {
    const calls = [];
    const mockFetch = async (url) => {
      calls.push(url);
      if (url.includes('gemini-4-pro')) {
        return new Response('rate limited', { status: 429 });
      }
      return new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: '```js\nexport function ok() { return 42; }\n```' }] } }],
        usageMetadata: { totalTokenCount: 120 }
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };

    const res = await callHttpLlmProvider({
      backend: 'gemini-api',
      model: 'gemini-4-pro',
      fallbackModel: 'gemini-3.8-flash',
      prompt: 'Generate ok()',
      apiKey: 'dummy-test-key',
      fetchImpl: mockFetch
    });

    assert.equal(calls.length, 2);
    assert.equal(res.fallbackTriggered, true);
    assert.equal(res.modelUsed, 'gemini-3.8-flash');
    assert.equal(extractCodeFromLlmResponse(res.text), 'export function ok() { return 42; }');

    const openaiRes = await callHttpLlmProvider({
      backend: 'openai-api',
      model: 'gpt-5-mini',
      prompt: 'Ping',
      apiKey: 'dummy-test-key',
      fetchImpl: async () => new Response(JSON.stringify({
        choices: [{ message: { content: 'export const ping = true;' } }]
      }), { status: 200 })
    });
    assert.equal(openaiRes.fallbackTriggered, false);
    assert.equal(openaiRes.text, 'export const ping = true;');
  });

  it('executeWorkerWithBackend supports mcp-sampling callback and dispatchSwarm supports custom executor', async () => {
    const sampled = await executeWorkerWithBackend({
      workerSpec: { name: 'Backend API', skill: 'api-design-expert' },
      taskDescription: 'Add status endpoint',
      profile: { id: 'balanced', budgetTokens: 2048 },
      modelAssignment: { assignedModel: 'gemini-4-hydrogen-medium', fallbackModel: 'gemini-3.8-flash' },
      prompt: 'Implement status handler',
      options: {
        backend: 'mcp-sampling',
        samplingCallback: async (rpcReq) => {
          assert.equal(rpcReq.method, 'sampling/createMessage');
          return '```js\nexport async function statusHandler() { return { ok: true }; }\n```';
        }
      }
    });
    assert.equal(sampled.backendUsed, 'mcp-sampling');
    assert.match(sampled.codeDraft, /statusHandler/);

    const swarmRes = await dispatchSwarm('Build status endpoint', {
      concurrency: 2,
      reasoning: 'speed',
      recordTelemetry: false,
      executor: async ({ workerSpec }) => ({
        language: 'javascript',
        codeDraft: `export async function run${workerSpec.skill.replace(/[^a-zA-Z0-9]/g, '')}() { return { ok: true }; }`
      })
    });
    assert.equal(swarmRes.executionBackend, 'custom');
    assert.ok(swarmRes.workers.every((w) => w.executionBackend === 'custom' && w.status === 'COMPLETED'));
  });

  it('dispatchSwarm isolates and cleans up ephemeral Git worktrees when isolateWorktrees=true', async () => {
    const tmpRepo = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-s3-wt-'));
    try {
      await execFileAsync('git', ['init'], { cwd: tmpRepo });
      await execFileAsync('git', ['config', 'user.email', 'test@vibes.local'], { cwd: tmpRepo });
      await execFileAsync('git', ['config', 'user.name', 'VibesTest'], { cwd: tmpRepo });
      await fs.writeFile(path.join(tmpRepo, 'README.md'), '# Temp Test Repo\n', 'utf8');
      await execFileAsync('git', ['add', '.'], { cwd: tmpRepo });
      await execFileAsync('git', ['commit', '-m', 'chore: initial commit'], { cwd: tmpRepo });

      const res = await dispatchSwarm('Add health endpoint', {
        cwd: tmpRepo,
        concurrency: 2,
        reasoning: 'speed',
        isolateWorktrees: true,
        writeArtifacts: true,
        cleanupWorktrees: true,
        recordTelemetry: false
      });

      assert.equal(res.worktreeIsolation, true);
      assert.ok(res.workers.length > 0);
      assert.ok(res.workers.every((w) => w.worktree && w.worktree.isolated === true));

      const { stdout: wtList } = await execFileAsync('git', ['worktree', 'list', '--porcelain'], { cwd: tmpRepo });
      assert.equal(wtList.includes('vibes-worker'), false, 'Expected all ephemeral worker worktrees to be cleaned up');
    } finally {
      await fs.rm(tmpRepo, { recursive: true, force: true });
    }
  });

  it('Interactive MCP App UI exposes postMessage bridge, profile controls, and XSS escaping', () => {
    const cockpitHtml = renderMcpAppCockpitHtml({
      activeProfile: 'core',
      toolsCount: 51,
      activeSwarms: { 'swarm<script>alert(1)</script>': { status: 'RUNNING<img src=x>' } }
    });
    assert.match(cockpitHtml, /Vibes-Plug Swarm Cockpit/);
    assert.match(cockpitHtml, /ui\/initialize/);
    assert.match(cockpitHtml, /tools\/call/);
    assert.match(cockpitHtml, /window\.parent\.postMessage/);
    assert.match(cockpitHtml, /data-profile="core"/);
    assert.equal(cockpitHtml.includes('<script>alert(1)</script>'), false);

    const auditHtml = renderMcpAppAuditHtml({
      score: 85,
      violations: ['Warning: <script>xss()</script> detected']
    });
    assert.match(auditHtml, /filterAuditItems/);
    assert.match(auditHtml, /vibes_verify_gate/);
    assert.equal(auditHtml.includes('<script>xss()</script>'), false);
  });

  it('Expanded empirical eval harness runs >= 24 scenarios + negative probes with high IR accuracy', async () => {
    const report = await runSkillEval();
    assert.equal(report.passed, true);
    assert.ok(report.scenarioCount >= 24);
    assert.ok(report.negativeCount >= 5);
    assert.ok(report.overallRecall >= 0.85, `Recall=${report.overallRecall}`);
    assert.ok(report.precisionAt3 >= 0.75, `Precision@3=${report.precisionAt3}`);
    assert.ok(report.mrr >= 0.75, `MRR=${report.mrr}`);
    assert.ok(report.negativeRejectionRate >= 0.8, `NegReject=${report.negativeRejectionRate}`);
    assert.ok(report.perTaskSavingsPct > 80);
  });

  it('Cross-IDE bridge auto-detect mode syncs only installed IDE platforms without cluttering workspace', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-s3-bridge-'));
    try {
      await fs.mkdir(path.join(tmpDir, '.cursor'), { recursive: true });
      await fs.writeFile(path.join(tmpDir, 'CLAUDE.md'), '# Existing Claude Rules\n', 'utf8');

      const detected = await detectInstalledPlatforms(tmpDir);
      assert.deepEqual(detected, ['claude', 'cursor']);

      const syncRes = await syncBridge(tmpDir, { target: 'auto' });
      assert.equal(syncRes.success, true);
      assert.deepEqual(syncRes.detectedPlatforms, ['claude', 'cursor']);

      const files = await fs.readdir(tmpDir);
      assert.ok(files.includes('CLAUDE.md'));
      assert.ok(files.includes('.cursorrules'));
      assert.equal(files.includes('.windsurfrules'), false);
      assert.equal(files.includes('.kimirules'), false);
      assert.equal(files.includes('.kirorules'), false);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
