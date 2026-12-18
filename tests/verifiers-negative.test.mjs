import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVerifierFindings } from '../scripts/lib/sarif-reporter.mjs';
import { auditNext16Source } from '../skills/nextjs-app-router-expert/scripts/next16-audit.mjs';
import { auditRlsSql } from '../skills/supabase-security-expert/scripts/rls-audit.mjs';
import { auditTailwindV4Source } from '../skills/tailwind-expert/scripts/tailwind-v4-audit.mjs';
import { auditReact19Source } from '../skills/senior-frontend/scripts/react19-audit.mjs';
import { auditDockerfile } from '../skills/docker-container-expert/scripts/dockerfile-audit.mjs';
import { auditGhaWorkflowSource } from '../skills/ci-cd-devops-architect/scripts/gha-oidc-audit.mjs';
import { auditLedgerSource } from '../skills/double-entry-ledger-fintech-expert/scripts/ledger-audit.mjs';
import { auditA11ySource } from '../skills/global-a11y-i18n-expert/scripts/a11y-static-audit.mjs';
import { auditGoSafetySource } from '../skills/go-programming-expert/scripts/go-safety-audit.mjs';
import { auditPythonSafetySource } from '../skills/python-programming-expert/scripts/python-safety-audit.mjs';
import { auditRustSource } from '../skills/rust-programming-expert/scripts/rust-safety-audit.mjs';
import { auditPaymentWebhookSource } from '../skills/payment-gateway-expert/scripts/webhook-security-audit.mjs';
import { auditOpenFgaSource } from '../skills/fga-rebac-authorization-expert/scripts/openfga-audit.mjs';
import { auditWebAuthnSource } from '../skills/passkeys-webauthn-identity-expert/scripts/webauthn-audit.mjs';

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
  assert.equal(normalizeVerifierFindings(auditNext16Source(cleanPage, 'app/users/[id]/page.tsx')).length, 0);
  const proxyFile = `export function proxy(request: Request) { return new Response('ok'); }`;
  assert.equal(normalizeVerifierFindings(auditNext16Source(proxyFile, 'proxy.ts')).length, 0);
  assert.ok(normalizeVerifierFindings(auditNext16Source(proxyFile, 'middleware.ts')).some((f) => f.ruleId === 'NEXT16-003'));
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
  assert.equal(normalizeVerifierFindings(auditRlsSql(cleanSql, '001_projects.sql')).length, 0);
  const badSql = `CREATE TABLE public.secrets (id uuid PRIMARY KEY);`;
  assert.ok(normalizeVerifierFindings(auditRlsSql(badSql, '002_secrets.sql')).some((f) => f.ruleId === 'RLS-001'));
});

test('tailwind-v4-audit: zero false positives on CSS-first @theme and accessible focus-visible rings', () => {
  const cleanCss = `@import "tailwindcss";\n@theme {\n  --color-brand: #06b6d4;\n}\n`;
  assert.equal(normalizeVerifierFindings(auditTailwindV4Source(cleanCss, 'app/globals.css')).length, 0);
  const cleanButton = `<button className="outline-none focus-visible:ring-2 focus-visible:ring-cyan-500">Save</button>`;
  assert.equal(normalizeVerifierFindings(auditTailwindV4Source(cleanButton, 'components/Button.tsx')).length, 0);
  const legacyCss = `@tailwind base;\n@tailwind components;\n@tailwind utilities;`;
  assert.ok(normalizeVerifierFindings(auditTailwindV4Source(legacyCss, 'app/globals.css')).some((f) => f.ruleId === 'TW4-001'));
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
  assert.equal(normalizeVerifierFindings(auditReact19Source(cleanComponent, 'components/ProfileForm.tsx')).length, 0);
  const legacyComponent = `import { useFormState } from 'react-dom'; export const x = useFormState;`;
  assert.ok(normalizeVerifierFindings(auditReact19Source(legacyComponent, 'components/Legacy.tsx')).some((f) => f.ruleId === 'R19-002'));
});

test('dockerfile-audit: zero false positives on multi-stage pinned non-root Dockerfile', () => {
  const cleanDockerfile = `
FROM node:22.14.0-alpine3.21 AS builder
WORKDIR /app
COPY . .
RUN npm ci

FROM node:22.14.0-alpine3.21 AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
RUN addgroup -S app && adduser -S app -G app
USER app
HEALTHCHECK --interval=30s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "dist/server.js"]
`;
  assert.equal(normalizeVerifierFindings(auditDockerfile(cleanDockerfile, 'Dockerfile')).length, 0);
  const badDockerfile = `FROM node:latest\nCMD ["node", "server.js"]\n`;
  assert.ok(normalizeVerifierFindings(auditDockerfile(badDockerfile, 'Dockerfile')).length > 0);
});

test('gha-oidc-audit: zero false positives on SHA-pinned minimal-permission workflow', () => {
  const cleanWorkflow = `
name: CI
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
`;
  assert.equal(normalizeVerifierFindings(auditGhaWorkflowSource(cleanWorkflow, '.github/workflows/ci.yml')).length, 0);
});

test('ledger-audit: zero false positives on BIGINT minor-unit balanced ledger SQL', () => {
  const cleanLedger = `
CREATE TABLE ledger_entries (
  id uuid PRIMARY KEY,
  idempotency_key uuid NOT NULL UNIQUE,
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency char(3) NOT NULL
);
`;
  assert.equal(normalizeVerifierFindings(auditLedgerSource(cleanLedger, 'ledger.sql')).length, 0);
});

test('a11y-static-audit: zero false positives on accessible JSX markup', () => {
  const cleanJsx = `
export function ActionCard() {
  return (
    <section>
      <img src="/logo.png" alt="VibesPlug" />
      <button type="button" onClick={() => {}}>Continue</button>
    </section>
  );
}
`;
  assert.equal(normalizeVerifierFindings(auditA11ySource(cleanJsx, 'Card.tsx')).length, 0);
});

test('go-safety-audit: zero false positives on explicit Go error handling', () => {
  const cleanGo = `
package main
import "net/http"
func handler(w http.ResponseWriter, r *http.Request) {
  ctx := r.Context()
  _ = ctx
  w.WriteHeader(http.StatusOK)
}
`;
  assert.equal(normalizeVerifierFindings(auditGoSafetySource(cleanGo, 'main.go')).length, 0);
});

test('python-safety-audit: zero false positives on Pydantic v2 model_dump', () => {
  const cleanPy = `
from pydantic import BaseModel
class Item(BaseModel):
    name: str
def serialize(item: Item) -> dict:
    return item.model_dump()
`;
  assert.equal(normalizeVerifierFindings(auditPythonSafetySource(cleanPy, 'schemas.py')).length, 0);
  const badPy = `from pydantic import BaseModel, validator\nclass Item(BaseModel):\n    name: str\n    @validator("name")\n    def check(cls, v): return v\n`;
  assert.ok(normalizeVerifierFindings(auditPythonSafetySource(badPy, 'schemas.py')).some((f) => f.ruleId === 'PY-004'));
});

test('rust-safety-audit: zero false positives on safe Result propagation', () => {
  const cleanRs = `
pub fn parse_port(raw: &str) -> Result<u16, std::num::ParseIntError> {
    raw.parse::<u16>()
}
`;
  assert.equal(normalizeVerifierFindings(auditRustSource(cleanRs, 'config.rs')).length, 0);
});

test('webhook-security-audit: zero false positives on constant-time HMAC verification', () => {
  const cleanWebhook = `
import crypto from 'node:crypto';
export function verifySig(body: Buffer, sig: string, secret: string) {
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}
`;
  assert.equal(normalizeVerifierFindings(auditPaymentWebhookSource(cleanWebhook, 'webhook.ts')).length, 0);
});

test('openfga-audit & webauthn-audit: zero false positives on valid domain snippets', () => {
  const cleanFga = `
model
  schema 1.1
type user
type document
  relations
    define viewer: [user]
`;
  assert.equal(normalizeVerifierFindings(auditOpenFgaSource(cleanFga, 'model.fga')).length, 0);

  const cleanWebAuthn = `
import { verifyAuthenticationResponse } from '@simplewebauthn/server';
export const verify = (opts: any) => verifyAuthenticationResponse({
  response: opts.response,
  expectedChallenge: opts.challenge,
  expectedOrigin: 'https://example.com',
  expectedRPID: 'example.com',
  requireUserVerification: true
});
`;
  assert.equal(normalizeVerifierFindings(auditWebAuthnSource(cleanWebAuthn, 'auth.ts')).length, 0);
});
