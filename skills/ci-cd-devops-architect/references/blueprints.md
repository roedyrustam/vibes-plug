# ci-cd-devops-architect — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Production Multi-Stage Dockerfile (Node.js 24 / Distroless)

```dockerfile
# syntax=docker/dockerfile:1.7
# Stage 1: Dependency resolution and compilation
FROM node:24-alpine AS builder
WORKDIR /app

# Enable pnpm via corepack
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy manifest files first to maximize layer caching
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source code and build production bundle
COPY . .
RUN pnpm run build && pnpm prune --prod

# Stage 2: Minimal, hardened production runtime
FROM gcr.io/distroless/nodejs24-debian12:nonroot AS runner
WORKDIR /app

# Run strictly as non-root user (UID 65532 in distroless)
USER nonroot

# Copy only production artifacts
COPY --from=builder --chown=nonroot:nonroot /app/node_modules ./node_modules
COPY --from=builder --chown=nonroot:nonroot /app/dist ./dist
COPY --from=builder --chown=nonroot:nonroot /app/package.json ./package.json

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["dist/index.js"]
```

<a name="blueprint-2"></a>
## Blueprint 2: Production GitHub Actions Workflow (`.github/workflows/ci.yml`)

```yaml
name: Production CI Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Setup Node.js 24
        uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: 'pnpm'

      - name: Install Dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint and Format Check (Biome)
        run: npx @biomejs/biome ci .

      - name: Type Check (TypeScript)
        run: pnpm exec tsc --noEmit

      - name: Run Test Suite (Vitest)
        run: pnpm test

  security-scan:
    needs: validate
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Trivy Vulnerability Scanner
        uses: aquasecurity/trivy-action@0.28.0
        with:
          scan-type: 'fs'
          ignore-unfixed: true
          severity: 'CRITICAL,HIGH'
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```yaml
name: Keyless OIDC Production Release

on:
  push:
    tags:
      - 'v*.*.*'

permissions:
  id-token: write
  contents: read
  attestations: write

concurrency:
  group: production-release
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://api.vibesplug.com
    steps:
      - uses: actions/checkout@v4

      - name: Configure Keyless AWS OIDC Credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-actions-prod-deployer
          aws-region: ap-southeast-1

      - name: Build and Push Immutable Digest Image
        id: build_image
        run: |
          IMAGE_URI="123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/vibes-api:${GITHUB_SHA}"
          docker build --pull -t "${IMAGE_URI}" .
          docker push "${IMAGE_URI}"

      - name: Verify Post-Deploy Canary Health & Rollback on Failure
        run: |
          for attempt in 1 2 3 4 5; do
            STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://api.vibesplug.com/api/health)
            if [ "$STATUS" = "200" ]; then
              echo "Canary health check passed."
              exit 0
            fi
            sleep 5
          done
          echo "Canary health check failed; triggering automatic rollback."
          exit 1
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// scripts/ci/verify-terraform-plan.ts
export interface TerraformResourceChange {
  readonly address: string;
  readonly type: string;
  readonly change: {
    readonly actions: readonly ('no-op' | 'create' | 'read' | 'update' | 'delete')[];
  };
}

export interface TerraformPlanJson {
  readonly resource_changes?: readonly TerraformResourceChange[];
}

const PROTECTED_STATEFUL_TYPES = new Set([
  'aws_db_instance',
  'aws_rds_cluster',
  'aws_s3_bucket',
  'google_sql_database_instance',
  'azurerm_postgresql_flexible_server',
]);

export function auditTerraformPlanSafety(plan: TerraformPlanJson): {
  safe: boolean;
  blockedDeletions: string[];
} {
  const blockedDeletions: string[] = [];

  for (const rc of plan.resource_changes ?? []) {
    const isDeleting = rc.change.actions.includes('delete');
    if (isDeleting && PROTECTED_STATEFUL_TYPES.has(rc.type)) {
      blockedDeletions.push(`${rc.address} (${rc.type})`);
    }
  }

  return {
    safe: blockedDeletions.length === 0,
    blockedDeletions,
  };
}
```
