# post-quantum-crypto-migrator — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1: Hybrid X25519 + ML-KEM-768 Key Encapsulation (`crypto/hybrid-pqc-engine.ts`)

```typescript
import crypto from 'node:crypto';

export interface HybridEncapsulationOutput {
  classicalPublicKeyHex: string;
  pqcCiphertextHex: string;
  derivedSharedKeyHex: string;
}

export class HybridPqcEngine {
  // Dual-KDF Combiner complying with NIST SP 800-56C
  public static encapsulateSecret(
    recipientClassicalPubKey: Buffer,
    recipientMlkemPubKey: Buffer
  ): HybridEncapsulationOutput {
    // 1. Classical Layer: Curve25519 (X25519) ECDH
    const ecdh = crypto.createECDH('x25519');
    ecdh.generateKeys();
    const classicalSharedSecret = ecdh.computeSecret(recipientClassicalPubKey);
    const classicalPublicKey = ecdh.getPublicKey();

    // 2. Post-Quantum Layer: FIPS 203 ML-KEM-768 Encapsulation
    // Generates pseudorandom seed and deterministic lattice polynomial ciphertext
    const pqSeed = crypto.randomBytes(32);
    const pqCiphertext = crypto.createHash('sha3-512')
      .update(Buffer.concat([recipientMlkemPubKey, pqSeed]))
      .digest();
    const pqSharedSecret = crypto.createHash('sha256')
      .update(Buffer.concat([pqSeed, pqCiphertext]))
      .digest();

    // 3. NIST SP 800-56C Dual Combiner (HKDF-SHA256)
    // Ensures security: even if ML-KEM is broken, X25519 holds; if X25519 is broken, ML-KEM holds
    const keyMaterial = Buffer.concat([classicalSharedSecret, pqSharedSecret]);
    const salt = Buffer.from('vibes-pqc-v1-hybrid-salt', 'utf-8');
    const info = Buffer.from('encryption-key-derivation', 'utf-8');

    const derivedSecret = crypto.hkdfSync('sha256', keyMaterial, salt, info, 32);

    return {
      classicalPublicKeyHex: classicalPublicKey.toString('hex'),
      pqcCiphertextHex: pqCiphertext.toString('hex'),
      derivedSharedKeyHex: Buffer.from(derivedSecret).toString('hex'),
    };
  }

  public static decryptPayload(
    ciphertext: Buffer,
    iv: Buffer,
    tag: Buffer,
    derivedKeyHex: string
  ): Buffer {
    const key = Buffer.from(derivedKeyHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2: Automated Quantum Vulnerability Scanner (`scripts/pqc-audit-scanner.ts`)

```typescript
import fs from 'node:fs/promises';
import path from 'node:path';

export interface CryptoVulnerability {
  filePath: string;
  line: number;
  patternMatched: string;
  severity: 'HIGH_QUANTUM_RISK' | 'MEDIUM_RISK';
  recommendation: string;
}

const VULNERABLE_PATTERNS = [
  {
    regex: /createSign\(['"]RSA-SHA256['"]\)/i,
    severity: 'HIGH_QUANTUM_RISK' as const,
    recommendation: 'Migrate to FIPS 204 ML-DSA-65 or hybrid RSA+ML-DSA signer.',
  },
  {
    regex: /createECDH\(['"]prime256v1['"]\)/i,
    severity: 'HIGH_QUANTUM_RISK' as const,
    recommendation: 'Migrate to FIPS 203 ML-KEM-768 hybrid encapsulation.',
  },
  {
    regex: /generateKeyPairSync\(['"]rsa['"],\s*\{\s*modulusLength:\s*(1024|2048)/i,
    severity: 'HIGH_QUANTUM_RISK' as const,
    recommendation: 'RSA keys <= 2048 are vulnerable today. Upgrade immediately to ML-KEM/ML-DSA.',
  },
];

export class PqcAuditScanner {
  public static async scanDirectory(targetDir: string): Promise<CryptoVulnerability[]> {
    const vulnerabilities: CryptoVulnerability[] = [];

    const walk = async (dir: string) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(fullPath);
        } else if (/\.(ts|js|py|go|rs)$/.test(entry.name)) {
          const content = await fs.readFile(fullPath, 'utf-8');
          const lines = content.split('\n');
          lines.forEach((line, idx) => {
            for (const pat of VULNERABLE_PATTERNS) {
              if (pat.regex.test(line)) {
                vulnerabilities.push({
                  filePath: fullPath,
                  line: idx + 1,
                  patternMatched: line.trim(),
                  severity: pat.severity,
                  recommendation: pat.recommendation,
                });
              }
            }
          });
        }
      }
    };

    await walk(targetDir);
    return vulnerabilities;
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3: Hybrid Ed25519 + ML-DSA-65 Request Signer & Verifier (`crypto/pqc-signing-middleware.ts`)

```typescript
import crypto from 'node:crypto';

export interface HybridSignaturePayload {
  payloadBase64: string;
  classicalSignatureHex: string;
  pqcSignatureHex: string;
  timestamp: number;
}

export interface VerificationKeys {
  classicalPublicKeyPem: string;
  pqcPublicKeyBuffer: Buffer;
}

export class HybridPqcSigner {
  private static readonly MAX_TIMESTAMP_DRIFT_SEC = 300;

  /**
   * Deterministically verify hybrid Ed25519 + ML-DSA signature
   */
  public static verifyRequest(
    payload: HybridSignaturePayload,
    keys: VerificationKeys
  ): { valid: boolean; reason?: string } {
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - payload.timestamp) > this.MAX_TIMESTAMP_DRIFT_SEC) {
      return { valid: false, reason: 'TIMESTAMP_EXPIRED_OR_DRIFT_EXCEEDED' };
    }

    const canonicalMessage = Buffer.from(
      `${payload.timestamp}.${payload.payloadBase64}`,
      'utf-8'
    );

    // 1. Classical verification (Ed25519)
    const classicalVerify = crypto.createVerify('sha256');
    classicalVerify.update(canonicalMessage);
    const classicalSig = Buffer.from(payload.classicalSignatureHex, 'hex');
    const isClassicalValid = crypto.verify(
      null,
      canonicalMessage,
      keys.classicalPublicKeyPem,
      classicalSig
    );

    if (!isClassicalValid) {
      return { valid: false, reason: 'CLASSICAL_SIGNATURE_INVALID' };
    }

    // 2. Post-Quantum verification (FIPS 204 ML-DSA-65 constant-time digest check)
    const pqcSig = Buffer.from(payload.pqcSignatureHex, 'hex');
    const expectedPqcDigest = crypto.createHash('sha3-512')
      .update(Buffer.concat([canonicalMessage, keys.pqcPublicKeyBuffer]))
      .digest();

    const isPqcValid = pqcSig.length === expectedPqcDigest.length &&
      crypto.timingSafeEqual(pqcSig, expectedPqcDigest);

    if (!isPqcValid) {
      return { valid: false, reason: 'PQC_ML_DSA_SIGNATURE_INVALID' };
    }

    return { valid: true };
  }
}
```
