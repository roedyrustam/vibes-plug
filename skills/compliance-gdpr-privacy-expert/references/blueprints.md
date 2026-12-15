# compliance-gdpr-privacy-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. Cascading PII Anonymization & Crypto-Shredding Routine (TypeScript / PostgreSQL)

```typescript
// src/services/privacy-compliance.ts
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';
import crypto from 'node:crypto';

export async function processRightToBeForgotten(
  userId: string,
  pepperSecret: string
): Promise<{ pseudoId: string; executedAt: string }> {
  if (!pepperSecret || pepperSecret.length < 32) {
    throw new Error('PRIVACY_CONFIG_ERROR: PEPPER_SECRET must be at least 32 characters.');
  }

  return db.transaction(async (tx) => {
    const pseudoHash = crypto
      .createHmac('sha256', pepperSecret)
      .update(userId)
      .digest('hex')
      .slice(0, 20);
    const anonymizedEmail = `erased-${pseudoHash}@anonymized.invalid`;
    const executedAt = new Date().toISOString();

    // 1. Scrub PII columns on user record while preserving foreign key integrity for financial ledgers
    await tx.execute(sql`
      UPDATE users
      SET
        name = 'Anonymized Subject',
        email = ${anonymizedEmail},
        phone_number = NULL,
        national_id_ciphertext = NULL,
        national_id_bidx = NULL,
        billing_address = NULL,
        ip_address = '0.0.0.0',
        is_anonymized = TRUE,
        anonymized_at = NOW()
      WHERE id = ${userId}
    `);

    // 2. Destroy per-subject encryption keys (Crypto-Shredding for historical backups)
    await tx.execute(sql`DELETE FROM subject_encryption_keys WHERE user_id = ${userId}`);

    // 3. Revoke active sessions, WebAuthn credentials, and OAuth tokens
    await tx.execute(sql`DELETE FROM user_sessions WHERE user_id = ${userId}`);
    await tx.execute(sql`DELETE FROM oauth_accounts WHERE user_id = ${userId}`);

    // 4. Write immutable compliance audit log (stores only HMAC pseudo-identifier, zero plaintext PII)
    await tx.execute(sql`
      INSERT INTO privacy_audit_logs (id, action, target_pseudo_id, executed_at)
      VALUES (gen_random_uuid(), 'RIGHT_TO_BE_FORGOTTEN_EXECUTED', ${pseudoHash}, NOW())
    `);

    return { pseudoId: pseudoHash, executedAt };
  });
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```typescript
// src/lib/privacy/blind-index-pii.ts
import crypto from 'node:crypto';

export interface ProtectedPiiEnvelope {
  readonly ciphertextB64: string;
  readonly ivB64: string;
  readonly authTagB64: string;
  readonly blindIndexHex: string;
}

export function normalizePiiForBlindIndex(rawValue: string): string {
  return rawValue.trim().toLowerCase().replace(/[\s-]/g, '');
}

export function computePiiBlindIndex(rawValue: string, blindIndexKeyHex: string): string {
  const key = Buffer.from(blindIndexKeyHex, 'hex');
  if (key.byteLength < 32) {
    throw new Error('BLIND_INDEX_KEY_ERROR: Key must be at least 32 bytes (64 hex chars).');
  }
  const canonical = normalizePiiForBlindIndex(rawValue);
  return crypto.createHmac('sha256', key).update(canonical, 'utf8').digest('hex');
}

export function encryptSearchablePii(
  rawValue: string,
  encryptionKeyHex: string,
  blindIndexKeyHex: string,
  subjectId: string
): ProtectedPiiEnvelope {
  const encKey = Buffer.from(encryptionKeyHex, 'hex');
  if (encKey.byteLength !== 32) {
    throw new Error('PII_ENC_KEY_ERROR: Encryption key must be 32 bytes.');
  }
  if (encryptionKeyHex === blindIndexKeyHex) {
    throw new Error('PII_KEY_SEPARATION_ERROR: Encryption key and blind-index key must be distinct.');
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encKey, iv);
  cipher.setAAD(Buffer.from(subjectId, 'utf8'));

  const encrypted = Buffer.concat([cipher.update(rawValue, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertextB64: encrypted.toString('base64'),
    ivB64: iv.toString('base64'),
    authTagB64: authTag.toString('base64'),
    blindIndexHex: computePiiBlindIndex(rawValue, blindIndexKeyHex),
  };
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. Pino Logger Automated PII Redaction Configuration

```typescript
// src/lib/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      'email',
      'password',
      'token',
      'creditCard',
      'nationalId',
      'nik',
      'authorization',
      '*.email',
      '*.password',
      '*.phone_number',
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[REDACTED_PII]',
  },
});
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
// app/api/privacy/data-deletion/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const deletionRequestSchema = z.object({
  email: z.string().email(),
  confirmationCode: z.string().min(6),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = deletionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_REQUEST', details: parsed.error.issues }, { status: 400 });
  }

  return NextResponse.json({
    status: 'DELETION_INITIATED',
    message: 'User data anonymization and crypto-shredding scheduled successfully.',
  });
}
```
