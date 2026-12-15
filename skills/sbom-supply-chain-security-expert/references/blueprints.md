# sbom-supply-chain-security-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```yaml
# .github/workflows/supply-chain-release.yml
name: Supply Chain Hardened Release
on:
  push:
    tags: ["v*.*.*"]

permissions:
  contents: read
  packages: write
  id-token: write
  attestations: write

jobs:
  build-sign-attest:
    runs-on: ubuntu-24.04
    steps:
      - name: Checkout repository
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - name: Install dependencies with lifecycle scripts disabled
        run: npm ci --ignore-scripts

      - name: Verify npm registry cryptographic signatures
        run: npm audit signatures

      - name: Build and push container image by digest
        id: build
        uses: docker/build-push-action@14487ce63c7a62a4a324b0bfb37086795e31c6c1 # v6.10.0
        with:
          context: .
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.ref_name }}

      - name: Install Cosign & Syft
        uses: sigstore/cosign-installer@dc72c7d5c4d10cd6bcb8cf6e3fd625a9e5e537da # v3.7.0

      - name: Generate CycloneDX SBOM and attest with Cosign OIDC
        env:
          COSIGN_EXPERIMENTAL: "1"
        run: |
          IMAGE_URI="ghcr.io/${{ github.repository }}@${{ steps.build.outputs.digest }}"
          syft "$IMAGE_URI" -o cyclonedx-json=sbom.cdx.json
          cosign sign --yes "$IMAGE_URI"
          cosign attest --yes --predicate sbom.cdx.json --type cyclonedx "$IMAGE_URI"
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/security/verify-lockfile-integrity.ts
import { readFileSync } from 'node:fs';

interface LockfilePackage {
  version?: string;
  resolved?: string;
  integrity?: string;
  hasInstallScript?: boolean;
}

interface PackageLockJson {
  lockfileVersion: number;
  packages: Record<string, LockfilePackage>;
}

export function auditLockfileIntegrity(
  lockfilePath: string,
  allowedRegistries: readonly string[] = ['https://registry.npmjs.org/']
): { valid: boolean; violations: string[] } {
  const raw = readFileSync(lockfilePath, 'utf8');
  const parsed = JSON.parse(raw) as PackageLockJson;
  const violations: string[] = [];

  for (const [pkgPath, meta] of Object.entries(parsed.packages)) {
    if (pkgPath === '') continue; // root workspace

    if (!meta.integrity || !meta.integrity.startsWith('sha512-')) {
      violations.push(`Missing SHA-512 integrity hash for package: ${pkgPath}`);
    }

    if (meta.resolved) {
      const isAllowedRegistry = allowedRegistries.some((reg) => meta.resolved!.startsWith(reg));
      if (!isAllowedRegistry) {
        violations.push(`Untrusted registry URL for ${pkgPath}: ${meta.resolved}`);
      }
    }

    if (meta.hasInstallScript) {
      violations.push(`Package ${pkgPath} declares an install script; review or block via ignore-scripts.`);
    }
  }

  return {
    valid: violations.length === 0,
    violations,
  };
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 4. CycloneDX v1.6 SBOM Parser & Sigstore Cosign Attestation Verifier (TypeScript)

```typescript
// src/security/verify-sbom-attestation.ts
export interface CycloneDxComponent {
  name: string;
  version: string;
  purl?: string;
  licenses?: { license: { id?: string; name?: string } }[];
  hashes?: { alg: string; content: string }[];
}

export interface CycloneDxBom {
  bomFormat: 'CycloneDX';
  specVersion: string;
  metadata: {
    component: { name: string; version: string };
    timestamp: string;
  };
  components: readonly CycloneDxComponent[];
}

export interface VerificationResult {
  verified: boolean;
  componentCount: number;
  flaggedGplLicenses: string[];
  missingHashes: string[];
}

const BANNED_COPYLEFT_LICENSES = new Set(['GPL-2.0', 'GPL-3.0', 'AGPL-3.0']);

export function verifyCycloneDxSbom(rawJson: string): VerificationResult {
  const bom = JSON.parse(rawJson) as CycloneDxBom;
  if (bom.bomFormat !== 'CycloneDX') {
    throw new Error(`[SBOM] Unsupported BOM format: ${bom.bomFormat}`);
  }

  const flaggedGplLicenses: string[] = [];
  const missingHashes: string[] = [];

  for (const comp of bom.components ?? []) {
    if (!comp.hashes || comp.hashes.length === 0) {
      missingHashes.push(comp.name);
    }

    for (const licWrap of comp.licenses ?? []) {
      const licId = licWrap.license.id;
      if (licId && BANNED_COPYLEFT_LICENSES.has(licId)) {
        flaggedGplLicenses.push(`${comp.name}@${comp.version} (${licId})`);
      }
    }
  }

  return {
    verified: flaggedGplLicenses.length === 0 && missingHashes.length === 0,
    componentCount: bom.components?.length ?? 0,
    flaggedGplLicenses,
    missingHashes,
  };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: 5. GitHub Artifact Attestations & npm Provenance Publishing Workflow

```yaml
# .github/workflows/attest-and-publish.yml
name: Attest Build Provenance & Publish Package
on:
  release:
    types: [published]

permissions:
  contents: read

jobs:
  release-attest:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      id-token: write
      attestations: write
      packages: write
    steps:
      - name: Checkout source
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - name: Setup Node.js 22 LTS
        uses: actions/setup-node@39370e3970a6d050c480ffad4ff0ed4d3fdee5af # v4.1.0
        with:
          node-version: "22.14.0"
          registry-url: "https://registry.npmjs.org"

      - name: Clean install without lifecycle scripts
        run: npm ci --ignore-scripts

      - name: Generate CycloneDX 1.6 SBOM
        run: npx @cyclonedx/cyclonedx-npm --output-file dist/sbom.cdx.json --spec-version 1.6

      - name: Publish to npm with cryptographic provenance
        run: npm publish --provenance --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_PUBLISH_TOKEN }}

      - name: Attest build provenance for release tarball
        uses: actions/attest-build-provenance@1c608d11d69870c2092266b3f9a6f3abbf17002c # v2.1.0
        with:
          subject-path: "dist/*.tgz"

      - name: Attest CycloneDX SBOM for release tarball
        uses: actions/attest-sbom@03beab58f2ec4fb4eb4fb2e53dc01fc7bd5c6c0a # v2.1.0
        with:
          subject-path: "dist/*.tgz"
          sbom-path: "dist/sbom.cdx.json"
```

<a name="blueprint-5"></a>
## Blueprint 5: Blueprint 5

```json
{
  "@context": "https://openvex.dev/ns/v0.2.0",
  "@id": "https://vibes-platform.io/vex/2026-01-release",
  "author": "Vibes Security Engineering <security@vibes-platform.io>",
  "timestamp": "2026-11-11T00:00:00Z",
  "version": 1,
  "statements": [
    {
      "vulnerability": {
        "@id": "https://nvd.nist.gov/vuln/detail/CVE-2026-1042",
        "name": "CVE-2026-1042"
      },
      "products": [
        {
          "@id": "pkg:oci/vibes-api@sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
          "subcomponents": [
            {
              "@id": "pkg:npm/xml-parser-lib@3.2.1"
            }
          ]
        }
      ],
      "status": "not_affected",
      "justification": "vulnerable_code_not_in_execute_path",
      "impact_statement": "The vulnerable DTD entity expansion routine is never invoked; XML parsing is disabled in production configuration."
    }
  ]
}
```

<a name="blueprint-6"></a>
## Blueprint 6: 7. Kyverno ClusterPolicy for Keyless Cosign Signature & SBOM Admission Gate

```yaml
# k8s/security/kyverno-verify-cosign-sbom.yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-cosign-signature-and-sbom
spec:
  validationFailureAction: Enforce
  background: false
  webhookTimeoutSeconds: 15
  rules:
    - name: verify-github-oidc-signature-and-cdx-attestation
      match:
        any:
          - resources:
              kinds:
                - Pod
              namespaces:
                - production
      verifyImages:
        - imageReferences:
            - "ghcr.io/org/*"
          mutateDigest: true
          verifyDigest: true
          required: true
          attestors:
            - entries:
                - keyless:
                    issuer: "https://token.actions.githubusercontent.com"
                    subjectRegExp: "^https://github\\.com/org/.+/.github/workflows/supply-chain-release\\.yml@refs/tags/v.+$"
                    rekor:
                      url: https://rekor.sigstore.dev
          attestations:
            - type: https://cyclonedx.org/bom
              attestors:
                - entries:
                    - keyless:
                        issuer: "https://token.actions.githubusercontent.com"
                        subjectRegExp: "^https://github\\.com/org/.+$"
              conditions:
                - all:
                    - key: "{{ bomFormat }}"
                      operator: Equals
                      value: "CycloneDX"
```
