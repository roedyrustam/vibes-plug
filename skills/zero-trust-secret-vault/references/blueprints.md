# zero-trust-secret-vault — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Fail-Fast Boot-Time Environment Contract (TypeScript + Zod)

```typescript
// src/config/env.ts
import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().url().startsWith('postgres'),
  DOKU_CLIENT_ID: z.string().min(8),
  DOKU_SECRET_KEY_CURRENT: z.string().min(32),
  DOKU_SECRET_KEY_PREVIOUS: z.string().min(32).optional(),
  ENVELOPE_MASTER_KEY_HEX: z.string().regex(/^[0-9a-fA-F]{64}$/, 'Must be 32-byte hex key (64 chars)'),
  UPSTASH_REDIS_REST_URL: z.string().url(),
});

function validateServerEnv() {
  if (typeof window !== 'undefined') {
    throw new Error('[Zero-Trust] Server environment module imported inside browser client bundle!');
  }
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`[Zero-Trust] Invalid or missing environment variables: ${missing}`);
  }
  return Object.freeze(parsed.data);
}

export const env = validateServerEnv();
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/lib/vault/envelope-crypto.ts
import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

export interface EncryptedSecretRecord {
  ciphertextB64: string;
  ivB64: string;
  authTagB64: string;
  keyVersion: number;
}

export function encryptTenantSecret(
  plaintext: string,
  masterKeyHex: string,
  tenantId: string,
  keyVersion = 1
): EncryptedSecretRecord {
  const key = Buffer.from(masterKeyHex, 'hex');
  if (key.byteLength !== 32) {
    throw new Error('Master key must be exactly 32 bytes (256 bits)');
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  // Bind ciphertext to tenantId via Additional Authenticated Data (AAD) to prevent cross-tenant replay
  cipher.setAAD(Buffer.from(tenantId, 'utf8'));

  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertextB64: encrypted.toString('base64'),
    ivB64: iv.toString('base64'),
    authTagB64: authTag.toString('base64'),
    keyVersion,
  };
}

export function decryptTenantSecret(
  record: EncryptedSecretRecord,
  masterKeyHex: string,
  tenantId: string
): string {
  const key = Buffer.from(masterKeyHex, 'hex');
  const iv = Buffer.from(record.ivB64, 'base64');
  const authTag = Buffer.from(record.authTagB64, 'base64');
  const ciphertext = Buffer.from(record.ciphertextB64, 'base64');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAAD(Buffer.from(tenantId, 'utf8'));
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/lib/vault/dual-key-verifier.ts
import crypto from 'node:crypto';

export function verifyWebhookHmacDualKey(
  rawBody: string,
  providedSignatureHex: string,
  activeSecrets: readonly string[]
): { verified: boolean; matchedKeyIndex: number } {
  const providedBuf = Buffer.from(providedSignatureHex, 'hex');

  for (let i = 0; i < activeSecrets.length; i++) {
    const secret = activeSecrets[i];
    if (!secret) continue;

    const expectedHex = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
    const expectedBuf = Buffer.from(expectedHex, 'hex');

    if (
      providedBuf.byteLength === expectedBuf.byteLength &&
      crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return { verified: true, matchedKeyIndex: i };
    }
  }

  return { verified: false, matchedKeyIndex: -1 };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// src/lib/vault/lease-secret-manager.ts
export interface DynamicSecretLease {
  readonly secretValue: string;
  readonly leaseDurationSeconds: number;
  readonly renewable: boolean;
}

export class ZeroTrustLeaseManager {
  private secretBuffer: Buffer | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly fetchLease: () => Promise<DynamicSecretLease>) {}

  public async initialize(): Promise<void> {
    const lease = await this.fetchLease();
    this.writeToBuffer(lease.secretValue);
    this.scheduleRenewal(lease.leaseDurationSeconds);
  }

  public getSecret(): string {
    if (!this.secretBuffer) {
      throw new Error('VAULT_LEASE_UNINITIALIZED: Secret buffer has not been initialized or was zeroized.');
    }
    return this.secretBuffer.toString('utf8');
  }

  public zeroizeAndStop(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    if (this.secretBuffer) {
      this.secretBuffer.fill(0);
      this.secretBuffer = null;
    }
  }

  private writeToBuffer(nextSecret: string): void {
    if (this.secretBuffer) {
      this.secretBuffer.fill(0);
    }
    this.secretBuffer = Buffer.from(nextSecret, 'utf8');
  }

  private scheduleRenewal(ttlSeconds: number): void {
    const renewAfterMs = Math.max(5_000, Math.floor(ttlSeconds * 0.75 * 1000));
    this.refreshTimer = setTimeout(async () => {
      const nextLease = await this.fetchLease();
      this.writeToBuffer(nextLease.secretValue);
      this.scheduleRenewal(nextLease.leaseDurationSeconds);
    }, renewAfterMs);
    this.refreshTimer.unref();
  }
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 5. Strict `.gitleaks.toml` Pre-Commit Secret & Private-Key Firewall (`toml`)

```toml
# .gitleaks.toml
title = "Vibes-Plug Zero-Trust Gitleaks Configuration"

[extend]
useDefault = true

[[rules]]
id = "vibes-private-key-pem"
description = "Detect PEM-encoded Private Keys"
regex = '''-----BEGIN (?:RSA |EC |OPENSSH |PRIVATE )?PRIVATE KEY-----'''
tags = ["key", "pem", "zero-trust"]

[[rules]]
id = "vibes-doku-stripe-live-secret"
description = "Detect Live Payment Gateway Secret Keys"
regex = '''(?i)(?:sk_live_[0-9a-zA-Z]{24,}|SK-[0-9a-zA-Z]{20,})'''
tags = ["fintech", "payment", "secret"]

[allowlist]
description = "Allow template example files only"
paths = [
  '''^\.env\.example$''',
  '''^\.env\.template$'''
]
```
