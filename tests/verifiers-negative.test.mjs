import test from 'node:test';
import assert from 'node:assert/strict';
import { auditNext16Source } from '../skills/nextjs-app-router-expert/scripts/next16-audit.mjs';
import { auditRlsSql } from '../skills/supabase-security-expert/scripts/rls-audit.mjs';
import { auditTailwindV4Source } from '../skills/tailwind-expert/scripts/tailwind-v4-audit.mjs';
import { auditReact19Source } from '../skills/senior-frontend/scripts/react19-audit.mjs';

test('next16-audit: zero false positives on clean Next.js 16 async page & proxy.ts', () => {
  const cleanPage = `
import Image from 'next/image';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main>
      <Image src="/avatar.png" alt="User" width={64} height={64} />
      <span>{id}</span>
    </main>
  );
}
`;
  const findings = auditNext16Source(cleanPage, 'app/users/[id]/page.tsx');
  assert.equal(findings.length, 0);

  const proxyFile = `export function proxy(request: Request) { return new Response('ok'); }`;
  assert.equal(auditNext16Source(proxyFile, 'proxy.ts').length, 0);

  // Positive control: legacy middleware.ts IS flagged
  assert.ok(auditNext16Source(proxyFile, 'middleware.ts').some((f) => f.rule === 'NEXT16-003'));
});

test('rls-audit: zero false positives on properly locked Supabase SQL migration', () => {
  const cleanSql = `
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners_manage_projects" ON public.projects
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
`;
  const result = auditRlsSql(cleanSql, '001_projects.sql');
  assert.equal(result.findings.length, 0);

  // Positive control: missing RLS IS flagged
  const badSql = `CREATE TABLE public.secrets (id uuid PRIMARY KEY);`;
  assert.ok(auditRlsSql(badSql, '002_secrets.sql').findings.some((f) => f.rule === 'RLS-001'));
});

test('tailwind-v4-audit: zero false positives on CSS-first @theme and accessible focus-visible rings', () => {
  const cleanCss = `
@import "tailwindcss";
@theme {
  --color-brand: #06b6d4;
}
`;
  assert.equal(auditTailwindV4Source(cleanCss, 'app/globals.css').length, 0);

  const cleanButton = `<button className="outline-none focus-visible:ring-2 focus-visible:ring-cyan-500">Save</button>`;
  assert.equal(auditTailwindV4Source(cleanButton, 'components/Button.tsx').length, 0);

  // Positive control: legacy @tailwind directives ARE flagged
  const legacyCss = `@tailwind base;\n@tailwind components;\n@tailwind utilities;`;
  assert.ok(auditTailwindV4Source(legacyCss, 'app/globals.css').some((f) => f.rule === 'TW4-001'));
});

test('react19-audit: zero false positives on React 19 useActionState and ref prop', () => {
  const cleanComponent = `
import { useActionState, useEffect } from 'react';
export function ProfileForm({ action, ref }: { action: any; ref?: React.Ref<HTMLFormElement> }) {
  const [state, submitAction] = useActionState(action, null);
  useEffect(() => {
    document.title = 'Profile';
  }, []);
  return <form ref={ref} action={submitAction}>{String(state ?? '')}</form>;
}
`;
  assert.equal(auditReact19Source(cleanComponent, 'components/ProfileForm.tsx').length, 0);

  // Positive control: deprecated useFormState IS flagged
  const legacyComponent = `import { useFormState } from 'react-dom'; export const x = useFormState;`;
  assert.ok(auditReact19Source(legacyComponent, 'components/Legacy.tsx').some((f) => f.rule === 'R19-002'));
});
