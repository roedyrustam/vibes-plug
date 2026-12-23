import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import {
  TOOLS,
  TOOL_PROFILES,
  handleRpcRequest,
  getLoadedEngines,
  resetLoadedEnginesForTest,
  startSseServer,
  isLoopbackHost
} from '../cli/mcp-server.mjs';
import { TOOLS as REGISTRY_TOOLS, TOOL_PROFILES as REGISTRY_PROFILES } from '../scripts/mcp/tool-registry.mjs';
import { isLoopbackHost as transportIsLoopbackHost } from '../scripts/mcp/transport-http.mjs';
import {
  SKILL_GUARD_RULES,
  RULE_DOMAINS,
  FRONTEND_GUARD_RULES,
  BACKEND_GUARD_RULES,
  AI_MCP_GUARD_RULES,
  SECURITY_COMPLIANCE_GUARD_RULES,
  DATA_CLOUD_FINTECH_GUARD_RULES
} from '../scripts/rules/index.mjs';
import {
  SKILL_GUARD_RULES as ENGINE_GUARD_RULES,
  evaluateContextualSkillGuards
} from '../scripts/skill-rules-engine.mjs';
import { DOMAIN_CATEGORIES, SKILL_DOMAIN_MAP, SKILL_ALIASES, resolveSkillAlias, getDomainSkillMap, NATIVE_AGENTS } from '../scripts/lib/domain-catalog.mjs';
import { ECOSYSTEM_META } from '../scripts/lib/metadata.mjs';
import { extractSkillCode, inspectSkillCapabilities, dispatchSkillAction } from '../scripts/skill-dispatcher.mjs';

describe('Sprint 2: Modularization, Lazy MCP Loading, Domain Unification & Tier-2 Compression', () => {
  beforeEach(() => {
    resetLoadedEnginesForTest();
  });

  it('MCP server defers loading heavy engines during initialize and tools/list, loading only on tool call', async () => {
    assert.deepEqual(getLoadedEngines(), []);

    const initRes = await handleRpcRequest({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.equal(initRes.result.protocolVersion, '2025-03-26');
    assert.deepEqual(getLoadedEngines(), []);

    const listRes = await handleRpcRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: { profile: 'core' } });
    assert.ok(listRes.result.tools.length > 0);
    assert.deepEqual(getLoadedEngines(), []);

    const astRes = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'vibes_ast_query',
        arguments: { action: 'symbols', filePath: path.join('scripts', 'lib', 'metadata.mjs') }
      }
    });
    assert.equal(Boolean(astRes.error), false);
    const loaded = getLoadedEngines();
    assert.deepEqual(loaded, ['ast-query']);
  });

  it('cli/mcp-server.mjs cleanly re-exports modular registry and HTTP transport primitives', () => {
    assert.equal(TOOLS.length, 51);
    assert.strictEqual(TOOLS, REGISTRY_TOOLS);
    assert.strictEqual(TOOL_PROFILES, REGISTRY_PROFILES);
    assert.strictEqual(isLoopbackHost, transportIsLoopbackHost);
    assert.equal(typeof startSseServer, 'function');
  });

  it('Modular scripts/rules/*.mjs preserves all canonical skill rules and contextual guardrails', async () => {
    const unionCount =
      Object.keys(FRONTEND_GUARD_RULES).length +
      Object.keys(BACKEND_GUARD_RULES).length +
      Object.keys(AI_MCP_GUARD_RULES).length +
      Object.keys(SECURITY_COMPLIANCE_GUARD_RULES).length +
      Object.keys(DATA_CLOUD_FINTECH_GUARD_RULES).length;

    assert.equal(Object.keys(SKILL_GUARD_RULES).length, unionCount);
    assert.equal(Object.keys(SKILL_GUARD_RULES).length, ECOSYSTEM_META.skillCount);
    assert.strictEqual(SKILL_GUARD_RULES, ENGINE_GUARD_RULES);
    assert.deepEqual(Object.keys(RULE_DOMAINS).sort(), [
      'ai-mcp',
      'backend',
      'data-cloud-fintech',
      'frontend',
      'security-compliance'
    ]);

    const guardRes = await evaluateContextualSkillGuards({
      filePath: 'src/app/page.tsx',
      code: '@tailwind base;\nexport default function Page({ params }) { return <div>{params.id}</div>; }'
    });
    assert.ok(guardRes.findings.some((v) => v.ruleId === 'NEXT15_SYNC_PARAMS_ACCESS'));
    assert.ok(guardRes.findings.some((v) => v.ruleId === 'TAILWIND_V4_LEGACY_DIRECTIVES'));
  });

  it('scripts/lib/domain-catalog.mjs serves unified domain categories, skill map, and 9 native subagents', () => {
    assert.equal(Object.keys(DOMAIN_CATEGORIES).length, 6);
    assert.equal(NATIVE_AGENTS.length, 9);
    assert.equal(Object.keys(SKILL_DOMAIN_MAP).length, ECOSYSTEM_META.skillCount);
    assert.equal(SKILL_DOMAIN_MAP['senior-frontend'], 'frontend');
    assert.equal(SKILL_DOMAIN_MAP['doku-payment-gateway'], 'saas');
    assert.equal(SKILL_DOMAIN_MAP['reverse-engineer-anything'], 'security');

    const grouped = getDomainSkillMap();
    const totalGrouped = Object.values(grouped).reduce((sum, arr) => sum + arr.length, 0);
    assert.equal(totalGrouped, ECOSYSTEM_META.skillCount);
  });

  it('Backward-compatible SKILL_ALIASES resolve merged skills across MCP and SaaT dispatcher', async () => {
    assert.equal(Object.keys(SKILL_ALIASES).length, 23);
    assert.deepEqual(resolveSkillAlias('coderabbit'), {
      canonical: 'ai-code-review-autonomous',
      aliased: true,
      original: 'coderabbit'
    });
    assert.deepEqual(resolveSkillAlias('senior-frontend'), {
      canonical: 'senior-frontend',
      aliased: false,
      original: 'senior-frontend'
    });

    const mcpGet = await handleRpcRequest({
      jsonrpc: '2.0',
      id: 42,
      method: 'tools/call',
      params: {
        name: 'vibes_get_skill',
        arguments: { skillName: 'coderabbit', mode: 'compact' }
      }
    });
    assert.equal(Boolean(mcpGet.error), false);
    const slice = JSON.parse(mcpGet.result.content[0].text);
    assert.equal(slice.skill, 'ai-code-review-autonomous');
    assert.equal(slice.resolvedFromAlias, 'coderabbit');

    const dispatchRes = await dispatchSkillAction({
      skill: 'github-actions-expert',
      action: 'blueprint'
    });
    assert.equal(dispatchRes.status, 'success');
    assert.equal(dispatchRes.skill, 'ci-cd-devops-architect');
    assert.equal(dispatchRes.resolvedFromAlias, 'github-actions-expert');
  });

  it('Tier-2 Progressive Disclosure offloads heavy blueprints while preserving full blueprint extraction', async () => {
    const sfSkillMd = await fs.readFile(path.join(process.cwd(), 'skills', 'senior-frontend', 'SKILL.md'), 'utf8');
    const sfBlueprintsMd = await fs.readFile(path.join(process.cwd(), 'skills', 'senior-frontend', 'references', 'blueprints.md'), 'utf8');

    assert.match(sfSkillMd, /references\/blueprints\.md#blueprint-1/);
    assert.ok(Math.ceil(sfSkillMd.length / 4) < 5000, 'Expected compacted senior-frontend SKILL.md to be < 5000 approx tokens');
    assert.match(sfBlueprintsMd, /## Blueprint 1:/);

    const extracted = await extractSkillCode('senior-frontend');
    assert.ok(extracted.totalBlocks >= 10, `Expected >= 10 code blocks across SKILL.md + references/blueprints.md, got ${extracted.totalBlocks}`);

    const caps = await inspectSkillCapabilities('senior-frontend');
    assert.ok(caps.codeBlueprintsCount >= 10);

    const slicesRaw = await fs.readFile(path.join(process.cwd(), '.skill-slices.json'), 'utf8');
    const slicesJson = JSON.parse(slicesRaw);
    assert.ok(slicesJson.metrics.avgTokensPerSlice < 350, `Expected avgTokensPerSlice < 350, got ${slicesJson.metrics.avgTokensPerSlice}`);
  });
});
