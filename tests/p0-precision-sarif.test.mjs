import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toSarifReport,
  guardReportToFindings,
  normalizeVerifierFindings,
  toGithubAnnotations,
  SARIF_VERSION,
  SARIF_SCHEMA_URI
} from '../scripts/lib/sarif-reporter.mjs';
import { applySafeAutoFixes, formatUnifiedDiff } from '../scripts/lib/guard-autofix.mjs';
import {
  analyzeCodeAstStructure,
  evaluateContextualSkillGuards,
  stripCodeComments
} from '../scripts/skill-rules-engine.mjs';

test('SARIF v2.1.0 reporter emits valid schema, deduplicated rules, line numbers, and fixes', () => {
  const findings = [
    {
      ruleId: 'AST_NEXTJS_SYNC_PARAMS_ACCESS',
      severity: 'ERROR',
      name: 'Synchronous params access',
      remediation: 'Await params before reading properties.',
      filePath: 'app\\users\\[id]\\page.tsx',
      line: 14,
      skill: 'nextjs-app-router-expert',
      source: 'structural-ast',
      fixDescription: 'Await params',
      fixReplacement: 'const { id } = await params;'
    },
    {
      ruleId: 'AST_NEXTJS_SYNC_PARAMS_ACCESS',
      severity: 'ERROR',
      name: 'Synchronous params access',
      remediation: 'Await params before reading properties.',
      filePath: 'app/posts/[id]/page.tsx',
      line: 9,
      skill: 'nextjs-app-router-expert',
      source: 'structural-ast'
    },
    {
      ruleId: 'AST_SQL_TABLE_WITHOUT_RLS',
      severity: 'WARN',
      name: "SQL Table 'public.audit_logs' Lacks Per-Table ENABLE ROW LEVEL SECURITY",
      remediation: 'Add ENABLE ROW LEVEL SECURITY.',
      filePath: 'supabase/migrations/001.sql',
      line: 22
    }
  ];

  const sarif = toSarifReport(findings);
  assert.equal(sarif.$schema, SARIF_SCHEMA_URI);
  assert.equal(sarif.version, SARIF_VERSION);
  assert.equal(sarif.runs.length, 1);

  const run = sarif.runs[0];
  // Deduplicated rules: 2 unique rule IDs across 3 findings
  assert.equal(run.tool.driver.rules.length, 2);
  assert.equal(run.results.length, 3);

  // Normalized POSIX path and exact line number
  assert.equal(run.results[0].locations[0].physicalLocation.artifactLocation.uri, 'app/users/[id]/page.tsx');
  assert.equal(run.results[0].locations[0].physicalLocation.region.startLine, 14);
  assert.equal(run.results[0].level, 'error');
  assert.ok(Array.isArray(run.results[0].fixes));
  assert.equal(run.results[0].fixes[0].artifactChanges[0].replacements[0].insertedContent.text, 'const { id } = await params;');

  assert.equal(run.results[2].level, 'warning');
});

test('guardReportToFindings and toGithubAnnotations format failures accurately', () => {
  const report = {
    passed: false,
    stages: [
      { id: 'audit-graph', passed: true, durationMs: 40 },
      { id: 'anti-slop-strict', passed: false, durationMs: 120, error: 'Line 1\nLine 2: forbidden stub' }
    ]
  };
  const findings = guardReportToFindings(report);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].ruleId, 'VIBES_GUARD_ANTI_SLOP_STRICT');

  const annotations = toGithubAnnotations(findings);
  assert.ok(annotations.startsWith('::error file=package.json,line=1,title=VIBES_GUARD_ANTI_SLOP_STRICT::'));
  assert.ok(annotations.includes('%0A'));
});

test('Negative tests: valid Next.js 16 async params & Client use(params) produce zero AST errors', () => {
  const serverPage = `
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const resolved = await params;
  const query = await searchParams;
  return <div>{resolved.id} - {query.tab}</div>;
}
`;
  const serverResult = analyzeCodeAstStructure(serverPage, 'app/users/[id]/page.tsx');
  assert.equal(serverResult.findings.length, 0);

  const clientPage = `
import { use } from 'react';
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <div>{id}</div>;
}
`;
  const clientResult = analyzeCodeAstStructure(clientPage, 'app/users/[id]/client-page.tsx');
  assert.equal(clientResult.findings.length, 0);
});

test('Negative test: nested function/component inside if block with braces does NOT trigger AST_REACT_HOOK_IN_CONDITIONAL', () => {
  const code = `
import { useState } from 'react';
export function Wrapper({ enabled }: { enabled: boolean }) {
  if (enabled) {
    const InnerCard = () => {
      const [open, setOpen] = useState(false);
      const toggle = () => {
        if (open) { setOpen(false); } else { setOpen(true); }
      };
      return <button onClick={toggle}>{String(open)}</button>;
    };
    return <InnerCard />;
  }
  return null;
}
`;
  const result = analyzeCodeAstStructure(code, 'components/Wrapper.tsx');
  const hookErrors = result.findings.filter((f) => f.ruleId === 'AST_REACT_HOOK_IN_CONDITIONAL');
  assert.equal(hookErrors.length, 0);
});

test('Negative test: Supabase SQL schema-qualified CREATE TABLE + unqualified ALTER TABLE RLS produces zero false positives', () => {
  const sql = `
CREATE TABLE public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL
);

CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id)
);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
`;
  const result = analyzeCodeAstStructure(stripCodeComments(sql, '001.sql'), '001.sql');
  const rlsWarnings = result.findings.filter((f) => f.ruleId === 'AST_SQL_TABLE_WITHOUT_RLS');
  assert.equal(rlsWarnings.length, 0);
});

test('Negative test: parameterized SQL query produces zero AST_RAW_SQL_INTERPOLATION findings', () => {
  const code = `
export async function getUser(db: any, id: string) {
  return await db.query('SELECT id, email FROM users WHERE id = $1', [id]);
}
`;
  const result = analyzeCodeAstStructure(code, 'lib/users.ts');
  assert.equal(result.findings.length, 0);
});

test('Positive precision test: exact line numbers reported for Next.js sync params and missing SQL RLS', async () => {
  const badPage = [
    '// line 1',
    '// line 2',
    'export default async function Page({ params }: { params: Promise<{ id: string }> }) {',
    '  const id = params.id;',
    '  return <div>{id}</div>;',
    '}'
  ].join('\n');

  const res = await evaluateContextualSkillGuards({
    filePath: 'app/items/[id]/page.tsx',
    code: badPage
  });
  const syncFinding = res.findings.find((f) => f.ruleId === 'AST_NEXTJS_SYNC_PARAMS_ACCESS');
  assert.ok(syncFinding);
  assert.equal(syncFinding.line, 4);
  assert.equal(syncFinding.filePath, 'app/items/[id]/page.tsx');

  const badSql = [
    'CREATE TABLE public.orders (id uuid PRIMARY KEY);',
    'CREATE TABLE public.invoices (id uuid PRIMARY KEY);',
    'ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;'
  ].join('\n');

  const sqlRes = await evaluateContextualSkillGuards({
    filePath: 'migrations/002.sql',
    code: badSql
  });
  const rlsFinding = sqlRes.findings.find((f) => f.ruleId === 'AST_SQL_TABLE_WITHOUT_RLS');
  assert.ok(rlsFinding);
  assert.equal(rlsFinding.line, 2);
});

test('Safe auto-fixer is deterministic, produces unified diffs, and is idempotent', () => {
  // Tailwind v3 -> v4
  const twBefore = `@tailwind base;\n@tailwind components;\n@tailwind utilities;\nbody { margin: 0; }\n`;
  const twFix1 = applySafeAutoFixes(twBefore, 'src/app.css', []);
  assert.equal(twFix1.changed, true);
  assert.ok(twFix1.code.includes('@import "tailwindcss";'));
  assert.ok(twFix1.diff.includes('--- a/src/app.css'));
  const twFix2 = applySafeAutoFixes(twFix1.code, 'src/app.css', []);
  assert.equal(twFix2.changed, false);

  // Pydantic v1 .dict() -> .model_dump() and .parse_obj() -> .model_validate()
  const pyBefore = `from pydantic import BaseModel\nclass User(BaseModel):\n    name: str\npayload = User.parse_obj({"name": "a"}).dict()\n`;
  const pyFix1 = applySafeAutoFixes(pyBefore, 'app/schemas.py', []);
  assert.equal(pyFix1.changed, true);
  assert.ok(pyFix1.code.includes('.model_validate('));
  assert.ok(pyFix1.code.includes('.model_dump()'));
  assert.equal(applySafeAutoFixes(pyFix1.code, 'app/schemas.py', []).changed, false);

  // React 19 useFormState -> useActionState
  const r19Before = `import { useFormState } from 'react-dom';\nexport function Form(action: any) { return useFormState(action, null); }\n`;
  const r19Fix1 = applySafeAutoFixes(r19Before, 'app/Form.tsx', []);
  assert.equal(r19Fix1.changed, true);
  assert.ok(r19Fix1.code.includes("from 'react'"));
  assert.ok(r19Fix1.code.includes('useActionState('));
  assert.equal(applySafeAutoFixes(r19Fix1.code, 'app/Form.tsx', []).changed, false);

  // SQL missing RLS auto-fix
  const sqlBefore = `CREATE TABLE public.orders (id uuid);\nCREATE TABLE public.invoices (id uuid);\nALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;\n`;
  const sqlFindings = [{ ruleId: 'AST_SQL_TABLE_WITHOUT_RLS', name: "SQL Table 'public.invoices' Lacks Per-Table ENABLE ROW LEVEL SECURITY" }];
  const sqlFix1 = applySafeAutoFixes(sqlBefore, 'migrations/002.sql', sqlFindings);
  assert.equal(sqlFix1.changed, true);
  assert.ok(sqlFix1.code.includes('ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;'));
  assert.equal(applySafeAutoFixes(sqlFix1.code, 'migrations/002.sql', sqlFindings).changed, false);

  // Unified diff returns empty string when unchanged
  assert.equal(formatUnifiedDiff('a.ts', 'const x = 1;', 'const x = 1;'), '');
});

test('normalizeVerifierFindings unifies array and object verifier outputs for SARIF', () => {
  const fromArray = normalizeVerifierFindings([
    { rule: 'NEXT16-003', severity: 'MEDIUM', file: 'middleware.ts', message: 'Use proxy.ts' }
  ]);
  assert.equal(fromArray.length, 1);
  assert.equal(fromArray[0].ruleId, 'NEXT16-003');
  assert.equal(fromArray[0].filePath, 'middleware.ts');

  const fromObject = normalizeVerifierFindings({
    createdTables: ['secrets'],
    rlsEnabledTables: [],
    findings: [{ rule: 'RLS-001', severity: 'HIGH', file: '002.sql', message: 'Missing RLS' }]
  });
  assert.equal(fromObject.length, 1);
  assert.equal(fromObject[0].ruleId, 'RLS-001');

  const sarif = toSarifReport([...fromArray, ...fromObject]);
  assert.equal(sarif.runs[0].results.length, 2);
  assert.equal(sarif.runs[0].tool.driver.rules.length, 2);
});
