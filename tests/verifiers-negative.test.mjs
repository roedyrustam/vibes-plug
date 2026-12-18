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
import { auditSandboxPolicy } from '../skills/ai-cloud-sandbox-expert/scripts/sandbox-policy-audit.mjs';
import { auditApiSecuritySource } from '../skills/js-backend-expert/scripts/api-security-audit.mjs';
import { auditK8sManifest } from '../skills/kubernetes-gitops-platform-expert/scripts/k8s-manifest-audit.mjs';
import { auditMcpAppUi } from '../skills/mcp-apps-ui-expert/scripts/mcp-app-ui-audit.mjs';
import { auditPromptFirewallSource } from '../skills/prompt-injection-firewall/scripts/prompt-firewall-audit.mjs';
import { auditPdpProject } from '../skills/sovereign-id-compliance-expert/scripts/pdp-audit.mjs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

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

test('sandbox-policy-audit: zero false positives on scoped timeout & safe egress allowlist', () => {
  const cleanSandbox = `
const egressAllowlist = ['api.github.com'];
const sandbox = await Sandbox.create({ envs: { TOKEN: scopedToken }, timeoutMs: 30000 });
`;
  assert.equal(normalizeVerifierFindings(auditSandboxPolicy(cleanSandbox, 'sandbox.ts')).length, 0);
  const badSandbox = `const egressAllowlist = ['169.254.169.254'];`;
  assert.ok(normalizeVerifierFindings(auditSandboxPolicy(badSandbox, 'sandbox.ts')).some((f) => f.ruleId === 'SBX-001'));
});

test('api-security-audit: zero false positives on strict CORS, parameterized SQL, and Zod validation', () => {
  const cleanApi = `
const corsConfig = { origin: 'https://app.example.com', credentials: true };
export async function findUser(db: any, id: string, req: any) {
  const parsed = UserSchema.parse(req.body);
  await db.create(parsed);
  return db.query('SELECT id FROM users WHERE id = $1', [id]);
}
`;
  assert.equal(normalizeVerifierFindings(auditApiSecuritySource(cleanApi, 'server.ts')).length, 0);
  const badApi = `const cors = { origin: '*', credentials: true };`;
  assert.ok(normalizeVerifierFindings(auditApiSecuritySource(badApi, 'server.ts')).some((f) => f.ruleId === 'API-001'));
});

test('k8s-manifest-audit: zero false positives on pinned non-root Deployment manifest', () => {
  const cleanK8s = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  template:
    spec:
      securityContext:
        runAsNonRoot: true
      containers:
        - name: api
          image: ghcr.io/org/api:1.4.2
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
          resources:
            limits:
              cpu: "500m"
              memory: "256Mi"
`;
  assert.equal(normalizeVerifierFindings(auditK8sManifest(cleanK8s, 'deploy.yaml')).length, 0);
  const badK8s = `apiVersion: v1\nkind: Secret\nstringData:\n  token: abc\n`;
  assert.ok(normalizeVerifierFindings(auditK8sManifest(badK8s, 'secret.yaml')).some((f) => f.ruleId === 'K8S-001'));
});

test('mcp-app-ui-audit: zero false positives on compact self-contained XSS-safe UI', () => {
  const cleanUi = `
<style>:root { color-scheme: light dark; }</style>
<div id="status"></div>
<script>
const el = document.getElementById('status');
if (el) el.textContent = 'Ready';
</script>
`;
  assert.equal(normalizeVerifierFindings(auditMcpAppUi(cleanUi, 'widget.html')).length, 0);
  const badUi = `<script src="https://cdn.example.com/lib.js"></script>`;
  assert.ok(normalizeVerifierFindings(auditMcpAppUi(badUi, 'widget.html')).some((f) => f.ruleId === 'MCPUI-002'));
});

test('prompt-firewall-audit: zero false positives on delimited roles and SSRF-validated fetch', () => {
  const cleanAgent = `
const messages = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: userInput }
];
export async function safeFetch(url: string) {
  if (!isPrivateIp(url) && allowedHosts.includes(new URL(url).hostname)) {
    return fetch(url);
  }
  throw new Error('Blocked');
}
`;
  assert.equal(normalizeVerifierFindings(auditPromptFirewallSource(cleanAgent, 'agent.ts')).length, 0);
  const badAgent = `const x = eval(llmOutput);`;
  assert.ok(normalizeVerifierFindings(auditPromptFirewallSource(badAgent, 'agent.ts')).some((f) => f.ruleId === 'PIF-002'));
});

test('pdp-audit: passes compliant project with legal trio and zero raw PII logs', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vibes-pdp-clean-'));
  try {
    await fs.mkdir(path.join(tmpDir, 'app', 'privacy'), { recursive: true });
    await fs.mkdir(path.join(tmpDir, 'app', 'terms'), { recursive: true });
    await fs.mkdir(path.join(tmpDir, 'app', 'delete-account'), { recursive: true });
    await fs.writeFile(path.join(tmpDir, 'app', 'privacy', 'page.tsx'), 'export default function P() { return null; }');
    await fs.writeFile(path.join(tmpDir, 'app', 'terms', 'page.tsx'), 'export default function T() { return null; }');
    await fs.writeFile(path.join(tmpDir, 'app', 'delete-account', 'page.tsx'), 'export default function D() { return null; }');
    const res = auditPdpProject(tmpDir);
    assert.equal(res.legalTrio.privacy, true);
    assert.equal(res.legalTrio.terms, true);
    assert.equal(res.legalTrio.deleteAccount, true);
    assert.equal(res.piiLogFindings.length, 0);
    assert.equal(normalizeVerifierFindings(res).length, 0);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
