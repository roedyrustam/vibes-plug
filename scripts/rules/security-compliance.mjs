/**
 * Security, Testing, Anti-Slop & REA Guardrails
 * Domain-scoped deterministic AST/Regex guardrails (33 skills).
 */
export const SECURITY_COMPLIANCE_GUARD_RULES = Object.freeze({
  'supabase-security-expert': [
    {
      id: 'SUPABASE_SERVICE_ROLE_CLIENT_EXPOSURE',
      severity: 'ERROR',
      name: 'Supabase Service Role Key Exposed in Client Bundle',
      regex: /NEXT_PUBLIC_SUPABASE_SERVICE_ROLE|VITE_SUPABASE_SERVICE_ROLE/,
      remediation: 'Never expose SUPABASE_SERVICE_ROLE_KEY in NEXT_PUBLIC_* or VITE_* client environment variables.'
    },
    {
      id: 'SUPABASE_SECURITY_DEFINER_WITHOUT_SEARCH_PATH',
      severity: 'ERROR',
      name: 'PostgreSQL SECURITY DEFINER Function Missing Fixed search_path',
      regex: /SECURITY\s+DEFINER(?![\s\S]{0,120}?\bSET\s+search_path\s*=\s*['"]?['"]?)/i,
      remediation: 'All SECURITY DEFINER functions in Supabase/PostgreSQL must explicitly declare SET search_path = \'\' to prevent privilege escalation via schema search path injection.'
    }
  ],
  'zero-trust-secret-vault': [
    {
      id: 'HARDCODED_SECRET_TOKEN',
      severity: 'ERROR',
      name: 'Hardcoded Live API Key or Secret Literal',
      regex: /\b(?:sk_live_[0-9a-zA-Z]{16,}|ghp_[0-9a-zA-Z]{24,}|AIza[0-9A-Za-z-_]{30,})\b/,
      remediation: 'Inject secrets dynamically via Zero-Trust vault (Infisical/Vault) or validated process.env variables.'
    },
    {
      id: 'VAULT_WEAK_UNAUTHENTICATED_CIPHER',
      severity: 'ERROR',
      name: 'Unauthenticated Cipher Mode (AES-CBC / AES-ECB) Used for Secret Encryption',
      regex: /createCipheriv\s*\(\s*['"]aes-\d+-(?:cbc|ecb)['"]/i,
      remediation: 'Encrypt stored secrets exclusively with authenticated encryption (aes-256-gcm or chacha20-poly1305) with unique 12-byte IVs and tenant-bound AAD (cipher.setAAD).'
    }
  ],
  'sbom-supply-chain-security-expert': [
    {
      id: 'SUPPLY_CHAIN_UNPINNED_ACTION',
      severity: 'WARN',
      name: 'Third-Party GitHub Action Not Pinned to Commit SHA',
      regex: /\buses:\s*["']?(?!\.\/)[\w.-]+\/[\w./-]+@(?![0-9a-f]{40}\b)[\w.-]+/,
      remediation: 'Pin every third-party action to a full 40-char commit SHA (uses: owner/action@<sha> # vX.Y.Z) and let Dependabot/Renovate bump it.'
    },
    {
      id: 'SUPPLY_CHAIN_WRITE_ALL_PERMISSIONS',
      severity: 'ERROR',
      name: 'Workflow Grants write-all Token Permissions',
      regex: /\bpermissions:\s*write-all\b/,
      remediation: 'Default to permissions: contents: read and grant id-token/packages/attestations: write only on the release job that needs them.'
    },
    {
      id: 'SUPPLY_CHAIN_CURL_PIPE_SHELL',
      severity: 'ERROR',
      name: 'Remote Script Piped Directly Into Shell',
      regex: /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/,
      remediation: 'Download installers to disk, verify a pinned SHA256 checksum or Sigstore signature, then execute.'
    },
    {
      id: 'SUPPLY_CHAIN_CI_NPM_INSTALL',
      severity: 'WARN',
      name: 'Mutable npm install With Lifecycle Scripts in CI',
      regex: /\brun:\s*npm\s+install\b(?![^\n]*--ignore-scripts)/,
      remediation: 'Use npm ci --ignore-scripts (or pnpm install --frozen-lockfile with onlyBuiltDependencies) so CI installs exactly the lockfile without postinstall execution.'
    }
  ],
  'formal-theorem-verifier-lean4': [
    {
      id: 'LEAN_SORRY_OR_ADMIT',
      severity: 'ERROR',
      name: 'Unfinished Proof (sorry / admit)',
      regex: /(?:^|[^\w'])(?:sorry|admit)(?![\w'])/m,
      remediation: 'Merged proofs must be closed. Decompose the goal into lemmas and discharge them with omega, simp, decide, or bv_decide; CI must fail on any sorry warning.'
    },
    {
      id: 'LEAN_UNCHECKED_AXIOM',
      severity: 'ERROR',
      name: 'Custom axiom Declaration in Specification',
      regex: /^\s*axiom\s+\w+/m,
      remediation: 'Custom axioms can make the whole theory inconsistent. Replace with a def + proved theorem, or model the assumption as an explicit hypothesis.'
    },
    {
      id: 'LEAN_FLOAT_IN_SPEC',
      severity: 'WARN',
      name: 'Float Used in Formal Specification',
      regex: /:\s*Float\b/,
      remediation: 'Float has no useful algebraic laws in Lean proofs. Model money and counters with Nat, Int, or BitVec n for exact fixed-width semantics.'
    }
  ],
  'fga-rebac-authorization-expert': [
    {
      id: 'FGA_CHECK_IN_LOOP',
      severity: 'WARN',
      name: 'N+1 OpenFGA Check Calls Inside a Loop',
      regex: /(?:\bfor\s*(?:await\s*)?\([^)]*\)\s*\{|\.map\s*\(\s*async\b)[\s\S]{0,300}?\.check\s*\(\s*\{[\s\S]{0,200}?\brelation\s*:/,
      remediation: 'Use batchCheck for a known set of objects or listObjects to filter collections in a single round-trip.'
    },
    {
      id: 'FGA_UNPINNED_MODEL_ID',
      severity: 'WARN',
      name: 'OpenFgaClient Without Pinned authorizationModelId',
      regex: /\bnew\s+OpenFgaClient\s*\(\s*\{(?![\s\S]{0,500}?\bauthorizationModelId\b)/,
      remediation: 'Pin authorizationModelId from configuration in production so model writes cannot silently change live authorization semantics.'
    },
    {
      id: 'FGA_PUBLIC_WILDCARD_PRIVILEGED_RELATION',
      severity: 'ERROR',
      name: 'Public Wildcard Granted a Privileged Relation',
      regex: /user\s*:\s*['"`]user:\*['"`][\s\S]{0,120}?relation\s*:\s*['"`](?:owner|admin|editor|writer|member)['"`]/,
      remediation: 'Restrict user:* wildcards to read-only relations (e.g. viewer on public resources); privileged relations require explicit subjects.'
    }
  ],
  'passkeys-webauthn-identity-expert': [
    {
      id: 'WEBAUTHN_STATIC_CHALLENGE',
      severity: 'ERROR',
      name: 'Hardcoded or Non-Cryptographic WebAuthn Challenge',
      regex: /\bchallenge\s*:\s*(?:['"`][^'"`]+['"`]|[^,\n]*Math\.random)/,
      remediation: 'Let generate*Options create a CSPRNG challenge, store it server-side bound to the session with a 5-minute TTL, and consume it atomically (single use).'
    },
    {
      id: 'WEBAUTHN_MISSING_EXPECTED_ORIGIN',
      severity: 'ERROR',
      name: 'WebAuthn Verification Without expectedOrigin',
      regex: /\bverify(?:Registration|Authentication)Response\s*\(\s*\{(?![\s\S]{0,800}?\bexpectedOrigin\b)/,
      remediation: 'Always pass explicit expectedOrigin, expectedRPID, and expectedChallenge to verifyRegistrationResponse / verifyAuthenticationResponse.'
    },
    {
      id: 'WEBAUTHN_WILDCARD_ORIGIN',
      severity: 'ERROR',
      name: 'Wildcard expectedOrigin in WebAuthn Verification',
      regex: /\bexpectedOrigin\s*:\s*['"`]\*['"`]/,
      remediation: 'List exact HTTPS origins (and Related Origin Requests entries) instead of a wildcard.'
    },
    {
      id: 'WEBAUTHN_USER_VERIFICATION_DISABLED',
      severity: 'WARN',
      name: 'User Verification Explicitly Disabled',
      regex: /\brequireUserVerification\s*:\s*false\b/,
      remediation: 'Require user verification for sign-in and credential management; downgrade only with an explicit, documented risk decision.'
    }
  ],
  'biome-linter-formatter-expert': [
    {
      id: 'BIOME_FORMAT_WITH_ERRORS_ENABLED',
      severity: 'ERROR',
      name: 'Biome formatWithErrors Enabled in Configuration',
      regex: /"formatWithErrors"\s*:\s*true\b/,
      remediation: 'Set "formatWithErrors": false in biome.json so syntax-broken files are never reformatted.'
    },
    {
      id: 'BIOME_CI_MUTATING_WRITE_FLAG',
      severity: 'WARN',
      name: 'Mutating biome check --write Used in CI Workflow',
      regex: /\brun:\s*(?:npx\s+@biomejs\/)?biome\s+check\s+--write\b/,
      remediation: 'Use read-only "biome ci ." in CI pipelines so formatting or lint violations fail with exit code 1.'
    }
  ],
  'authentication-identity-expert': [
    {
      id: 'AUTH_WEAK_PASSWORD_HASH',
      severity: 'ERROR',
      name: 'Weak Hash Algorithm (MD5/SHA1/SHA256) Used for Password Hashing',
      regex: /createHash\s*\(\s*['"](?:md5|sha1|sha256)['"]\s*\)[\s\S]{0,120}?password/i,
      remediation: 'Hash passwords exclusively with Argon2id (@node-rs/argon2) or bcrypt (cost >= 12); never use fast general-purpose hashes.'
    },
    {
      id: 'AUTH_JWT_NONE_ALGORITHM',
      severity: 'ERROR',
      name: 'JWT Verification Allowing "none" Algorithm',
      regex: /algorithms\s*:\s*\[[^\]]*['"]none['"]/i,
      remediation: 'Pin explicit asymmetric or HMAC algorithms (e.g. ["EdDSA", "ES256"]) in jwtVerify() and reject "none".'
    }
  ],
  'logging-error-tracking-expert': [
    {
      id: 'LOGGING_UNREDACTED_PII_SECRET',
      severity: 'ERROR',
      name: 'Pino Logger Created Without Sensitive Field Redaction',
      regex: /\bpino\s*\(\s*\{(?![\s\S]{0,400}?\bredact\s*:)/,
      remediation: 'Configure redact: { paths: ["req.headers.authorization", "*.password", "*.token", "*.secret"], censor: "[REDACTED]" } in Pino.'
    },
    {
      id: 'LOGGING_ERROR_MESSAGE_ONLY_DROPPING_STACK',
      severity: 'WARN',
      name: 'Logger Called With err.message String Instead of Structured err Object',
      regex: /\b(?:logger|log)\.error\s*\(\s*(?:err|error)\.message\s*\)/,
      remediation: 'Pass the structured error object first: logger.error({ err }, "Operation failed") so the stack trace and error.cause chain are preserved.'
    }
  ],
  'rea-tool-design': [
    {
      id: 'REA_MISSING_EVIDENCE_SPAN',
      severity: 'WARN',
      name: 'REA Tool Result Constructed Without Evidence Array',
      regex: /\bexaminedScope\s*:[\s\S]{0,200}?\bdata\s*:(?![\s\S]{0,200}?\bevidence\s*:)/,
      remediation: 'Attach a verified ReaEvidenceSpan[] array (artifactDigest, provider, addressOrPath, confidence) to every ReaToolResult.'
    }
  ],
  'error-resilience-expert': [
    {
      id: 'RESILIENCE_RETRY_WITHOUT_JITTER',
      severity: 'WARN',
      name: 'Exponential Backoff Retry Delay Without Random Jitter',
      regex: /\b(?:baseDelay\w*|delay\w*)\s*\*\s*(?:2\s*\*\*\s*attempt|Math\.pow\s*\(\s*2\s*,\s*attempt\s*\))(?![^\n;]*Math\.random)/,
      remediation: 'Add randomized full jitter (+ Math.random() * baseDelayMs) to exponential backoff calculations to prevent thundering-herd retry storms.'
    },
    {
      id: 'RESILIENCE_RAW_ERROR_STACK_IN_RESPONSE',
      severity: 'ERROR',
      name: 'Raw Error Stack Trace Leaked in HTTP JSON Response',
      regex: /Response\.json\s*\(\s*\{[^}]*\bstack\s*:\s*(?:err|error)\.stack\b/,
      remediation: 'Never expose internal error.stack in production API responses; return an RFC 9457 Problem Details payload with an opaque correlation digest.'
    }
  ],
  'rate-limit-abuse-prevention': [
    {
      id: 'RATELIMIT_IN_MEMORY_MAP_COUNTER',
      severity: 'WARN',
      name: 'Process-Local In-Memory Map Used for API Rate Limiting',
      regex: /const\s+(?:rateLimit\w*|requestCounts|ipHits)\s*=\s*new\s+Map\s*[<(]/,
      remediation: 'Do not use process-local Map() for production rate limiting across horizontal replicas; use atomic Redis/Upstash Sliding Window or Lua Token Bucket.'
    },
    {
      id: 'RATELIMIT_429_MISSING_RETRY_AFTER',
      severity: 'WARN',
      name: 'HTTP 429 Too Many Requests Response Missing Retry-After Header',
      regex: /status\s*:\s*429\b(?![\s\S]{0,220}?['"]Retry-After['"])/,
      remediation: 'Include Retry-After and X-RateLimit-Reset headers on every HTTP 429 response so clients back off deterministically.'
    }
  ],
  'compliance-gdpr-privacy-expert': [
    {
      id: 'PRIVACY_UNSALTED_SHA256_PII_HASH',
      severity: 'ERROR',
      name: 'Unsalted SHA-256/MD5 Hash Used for Searchable PII (NIK/SSN/Email)',
      regex: /createHash\s*\(\s*['"](?:sha256|md5|sha1)['"]\s*\)\.update\s*\(\s*(?:email|nik|ssn|phone|nationalId)/i,
      remediation: 'Never hash low-entropy PII (NIK, SSN, email, phone) with unsalted createHash("sha256"); use keyed HMAC-SHA256 (createHmac("sha256", blindIndexKey)) with a 32-byte secret key.'
    },
    {
      id: 'PRIVACY_HARD_DELETE_USER_CASCADE_LEDGER',
      severity: 'WARN',
      name: 'Hard DELETE FROM users CASCADE Destroying Financial/Audit Records',
      regex: /\bDELETE\s+FROM\s+users\b[\s\S]{0,40}?\bCASCADE\b/i,
      remediation: 'Execute Crypto-Shredding and PII column tombstoning (UPDATE users SET email = anonymized, national_id = NULL) while retaining immutable financial ledger entries.'
    }
  ],
  'prompt-injection-firewall': [
    {
      id: 'PROMPT_FIREWALL_RAW_UNTRUSTED_SYSTEM_INTERPOLATION',
      severity: 'ERROR',
      name: 'Raw Untrusted User/RAG Content Interpolated Directly Into System Prompt',
      regex: /role\s*:\s*['"]system['"]\s*,\s*content\s*:\s*`[^`]*\$\{(?:req\.body|userInput|rawInput|untrusted\w*|retrievedChunk)\}/,
      remediation: 'Never interpolate raw user or untrusted RAG strings into a system prompt; normalize with NFKC, strip Unicode tags, and isolate untrusted context in a <untrusted_external_content nonce="..."> user block.'
    },
    {
      id: 'PROMPT_FIREWALL_CLOUD_METADATA_SSRF_FETCH',
      severity: 'ERROR',
      name: 'Direct HTTP Fetch to Cloud Instance Metadata Service (169.254.169.254)',
      regex: /\bfetch\s*\(\s*['"`]https?:\/\/169\.254\.169\.254\b/,
      remediation: 'Block agent tool egress to link-local/metadata (169.254.0.0/16), loopback (127.0.0.0/8), and RFC 1918 private CIDR ranges.'
    }
  ],
  'e2e-testing-expert': [
    {
      id: 'PLAYWRIGHT_ARBITRARY_WAIT_FOR_TIMEOUT',
      severity: 'ERROR',
      name: 'Flaky Hardcoded page.waitForTimeout() Sleep in Playwright Test',
      regex: /\bpage\.waitForTimeout\s*\(\s*\d+\s*\)/,
      remediation: 'Eliminate arbitrary page.waitForTimeout() sleeps; use web-first assertions (await expect(locator).toBeVisible()) or deterministic virtual time (page.clock.fastForward).'
    },
    {
      id: 'PLAYWRIGHT_FRAGILE_XPATH_LOCATOR',
      severity: 'WARN',
      name: 'Fragile Absolute XPath Selector Used in Playwright Locator',
      regex: /\bpage\.locator\s*\(\s*['"`](?:xpath=)?\/\/html\/body\//,
      remediation: 'Replace fragile XPath selectors with resilient user-facing locators: page.getByRole(), page.getByLabel(), or toMatchAriaSnapshot().'
    }
  ],
  'property-mutation-testing-expert': [
    {
      id: 'PROP_TEST_DOUBLE_WITHOUT_NO_NAN',
      severity: 'WARN',
      name: 'fast-check fc.double() / fc.float() Arbitrary Without noNaN: true Constraint',
      regex: /\bfc\.(?:double|float)\s*\(\s*\{\s*(?:min|max)\b(?![^}]*\bnoNaN\s*:\s*true)[^}]*\}\s*\)/,
      remediation: 'Include noNaN: true (and noDefaultInfinity: true) in fc.double() / fc.float() options so IEEE-754 NaN values do not falsify algebraic properties.'
    },
    {
      id: 'MUTATION_STRYKER_BREAK_THRESHOLD_DISABLED',
      severity: 'WARN',
      name: 'Stryker Mutation Testing Configured With break: null or break < 50',
      regex: /"thresholds"\s*:\s*\{[^}]*"break"\s*:\s*(?:null|[0-4]?\d)\b/,
      remediation: 'Set Stryker thresholds.break >= 75 (and >= 95 on financial/auth modules) so surviving mutants fail the CI build.'
    }
  ],
  'accessibility-testing-expert': [
    {
      id: 'A11Y_AXE_COLOR_CONTRAST_RULE_DISABLED',
      severity: 'WARN',
      name: 'AxeBuilder Disabling Critical color-contrast Rule in Accessibility Audit',
      regex: /\.disableRules\s*\(\s*\[\s*['"]color-contrast['"]\s*\]\s*\)/,
      remediation: 'Do not disable the WCAG 2.2 AA color-contrast rule in production AxeBuilder audits; fix low-contrast tokens (>= 4.5:1 body text, >= 3:1 large text).'
    },
    {
      id: 'A11Y_NON_SEMANTIC_DIV_ONCLICK_WITHOUT_ROLE',
      severity: 'ERROR',
      name: 'Non-Semantic <div onClick> Without role="button" and tabIndex={0}',
      regex: /<div\b(?![^>]*\brole=["']button["'])(?![^>]*\btabIndex=)[^>]*\bonClick=/,
      remediation: 'Use a semantic <button type="button"> element instead of <div onClick>, or provide role="button", tabIndex={0}, and onKeyDown (Enter/Space) handlers.'
    }
  ],
  'post-quantum-crypto-migrator': [
    {
      id: 'PQC_INSECURE_STATIC_PRIME_ECDH',
      severity: 'ERROR',
      name: 'Vulnerable Classical Prime256v1 ECDH Without Post-Quantum Hybrid Combiner',
      regex: /createECDH\s*\(\s*['"]prime256v1['"]\s*\)(?![\s\S]{0,250}?\b(?:ML-KEM|mlkem|hybrid|HKDF|hkdf)\b)/i,
      remediation: 'Classical prime256v1 is vulnerable to Harvest Now, Decrypt Later. Combine with FIPS 203 ML-KEM-768 using dual-combiner HKDF-SHA256.'
    },
    {
      id: 'PQC_SIGNATURE_TIMING_NON_CONSTANT',
      severity: 'ERROR',
      name: 'Non-Constant-Time PQC / Classical Digital Signature Comparison',
      regex: /pqcSignature\s*===?\s*\w+|\w+\s*===?\s*pqcSignature/,
      remediation: 'Verify digital signatures and KEM shared secrets using crypto.timingSafeEqual with preliminary byte-length checks.'
    }
  ],
  'ai-code-review-autonomous': [
    {
      id: 'AI_REVIEW_EMPTY_SEVERITY_FINDING',
      severity: 'WARN',
      name: 'Code Review Finding Pushed Without Explicit Severity Classification',
      regex: /findings\.push\s*\(\s*\{[\s\S]{0,120}?(?![\s\S]{0,100}?\bseverity\s*:\s*['"](?:P0|P1|P2|P3|Blocker|Critical|Major|Minor)['"])\bmessage\s*:/,
      remediation: 'Every code review finding must assign an explicit severity level (P0/P1/P2/P3 or Blocker/Critical/Major/Minor).'
    },
    {
      id: 'AI_REVIEW_APPROVE_WITHOUT_SMOKE_TEST',
      severity: 'ERROR',
      name: 'Pull Request Approved Without Verifying AST or Syntax Compilation',
      regex: /function\s+approvePullRequest\s*\([^)]*\)[\s\S]{0,200}?return\s+\{\s*approved\s*:\s*true\s*\}(?![\s\S]{0,200}?\b(?:verifyAst|smokeTest|linter)\b)/,
      remediation: 'Autonomous review agents must run AST / compile smoke tests before marking a pull request as approved.'
    }
  ],
  'app-analyzer-optimizer': [
    {
      id: 'APP_ANALYZER_SYNC_HEAVY_IMPORT',
      severity: 'WARN',
      name: 'Synchronous Top-Level Import of Heavy Library in Client Bundle',
      regex: /import\s+(?:echarts|\*\s+as\s+THREE)\s+from\s+['"](?:echarts|three)['"]/,
      remediation: 'Large libraries (>50KB) in client components must be lazy-loaded via dynamic import (e.g. next/dynamic or React.lazy).'
    },
    {
      id: 'APP_ANALYZER_UNCOMPRESSED_STATIC_ASSET',
      severity: 'WARN',
      name: 'Static JavaScript Asset Served Without Content-Encoding or Cache Headers',
      regex: /headers\.set\s*\(\s*['"]Content-Type['"]\s*,\s*['"]application\/javascript['"]\s*\)(?![\s\S]{0,200}?\b(?:Content-Encoding|Cache-Control)\b)/,
      remediation: 'Static asset responses must declare Content-Encoding (gzip/br/zstd) and explicit Cache-Control headers.'
    }
  ],
  'autonomous-tdd-debugger': [
    {
      id: 'TDD_DEBUGGER_TEST_SKIP_OR_TODO',
      severity: 'ERROR',
      name: 'Test Skipped or Left as Incomplete Todo in Automated TDD Routine',
      regex: /\b(?:test|it)\.(?:skip|todo)\s*\(/,
      remediation: 'Automated TDD debugging must fix failing tests; skipping tests (.skip) or leaving unasserted stubs (.todo) is prohibited.'
    },
    {
      id: 'TDD_DEBUGGER_TAUTOLOGICAL_ASSERTION',
      severity: 'ERROR',
      name: 'Tautological Assertion Created to Fabricate Passing Test Result',
      regex: /\bexpect\s*\(\s*(?:true|1)\s*\)\s*\.\s*(?:toBe|toEqual)\s*\(\s*(?:true|1)\s*\)/,
      remediation: 'Do not fabricate passing tests with tautological assertions (expect(true).toBe(true)); tests must assert actual domain outputs and side effects.'
    }
  ],
  'autonomous-red-teamer': [
    {
      id: 'RED_TEAM_CANARY_LEAK_IN_RESPONSE',
      severity: 'ERROR',
      name: 'Canary Token Leaked in Public HTTP Response Body',
      regex: /return\s+c\.text\s*\(\s*`[^`]*CANARY_[0-9A-Za-z_]+`|res\.json\s*\(\s*\{[^}]*canary/i,
      remediation: 'Canary tokens verify system prompt confidentiality; leaking canary tokens in public HTTP responses indicates successful prompt injection.'
    },
    {
      id: 'RED_TEAM_UNSAFE_INTERNAL_LOOPBACK_FETCH',
      severity: 'ERROR',
      name: 'Unsafe Loopback or Cloud Metadata Address in Fetch Request (SSRF Risk)',
      regex: /fetch\s*\(\s*['"]https?:\/\/(?:127\.0\.0\.1|localhost|169\.254\.169\.254|0\.0\.0\.0|\[::1\])/,
      remediation: 'Red-team validation must block outbound requests to internal loopbacks and cloud metadata endpoints (169.254.169.254) to eliminate SSRF vulnerabilities.'
    }
  ],
  'anti-slop': [
    {
      id: 'ANTI_SLOP_PLACEHOLDER_TOKEN_DETECTED',
      severity: 'ERROR',
      name: 'Slop Placeholder or Truncation Token Detected in Production Routine',
      regex: /\/\/\s*(?:TODO|FIXME|IMPLEMENT|REST OF CODE)|<PLACEHOLDER>/i,
      remediation: 'Production routines must be 100% complete and working on the first try; placeholder comments (// TODO, // REST OF CODE) and mock stubs are banned under Anti-Slop Pillar 2.'
    },
    {
      id: 'ANTI_SLOP_PROHIBITED_AI_TELL_BUZZWORD',
      severity: 'WARN',
      name: 'Generic AI Tell Buzzword / Marketing Fluff Detected in Code or Specification',
      regex: /\b(?:seamlessly\s+empower|where\s+\w+\s+meets\s+\w+|crafting\s+digital\s+experiences)\b/i,
      remediation: 'Eliminate synthetic AI buzzwords ("seamlessly empower", "where X meets Y"); specify concrete technical behavior, PostgreSQL DDL schemas, and typed contracts.'
    }
  ],
  'coderabbit': [
    {
      id: 'CODERABBIT_CRITICAL_BLOCK_DISABLED',
      severity: 'ERROR',
      name: 'CodeRabbit Review Gate With block-on-critical Explicitly Disabled',
      regex: /block-on-critical\s*:\s*false/,
      remediation: 'Set block-on-critical: true in CodeRabbit review configurations to prevent merging pull requests containing P0/critical vulnerabilities.'
    },
    {
      id: 'CODERABBIT_MISSING_LOCKFILE_PATH_FILTERS',
      severity: 'WARN',
      name: 'CodeRabbit Path Filters Missing Lockfile and Minified Asset Exclusions',
      regex: /path_filters\s*:\s*\[(?![\s\S]{0,150}?\*\.lock)/,
      remediation: 'Include lockfiles (*.lock, *-lock.yaml) in path_filters to suppress noisy automated review comments on binary and generated dependency manifests.'
    }
  ],
  'firebase-security-expert': [
    {
      id: 'FIREBASE_WILDCARD_PUBLIC_WRITE',
      severity: 'ERROR',
      name: 'Wildcard Public Write Access in Firebase Security Rules',
      regex: /allow\s+(?:read\s*,\s*)?write\s*:\s*if\s+true\s*;/,
      remediation: 'Never use wildcard open write rules ("allow write: if true;"); always restrict write operations to authenticated owners or admins.'
    },
    {
      id: 'FIREBASE_CALLABLE_MISSING_AUTH_CHECK',
      severity: 'ERROR',
      name: 'Callable Cloud Function Handler Missing Authentication Context Check',
      regex: /onCall\s*\(\s*(?:async\s*)?\([^)]*\)\s*=>\s*\{(?![\s\S]{0,150}?\b(?:context|request)\.auth\b)/,
      remediation: 'Always verify authentication context (if (!context.auth) throw new HttpsError("unauthenticated")) inside onCall Cloud Functions.'
    }
  ],
  'formal-spec-z3-verifier': [
    {
      id: 'Z3_UNBOUNDED_SOLVER_WITHOUT_TIMEOUT',
      severity: 'WARN',
      name: 'SMT / Z3 Solver Instance Created Without Bounded Timeout',
      regex: /const\s+solver\s*=\s*new\s+(?:z3\.Solver|Solver)\s*\((?![\s\S]{0,150}?\b(?:set\s*\(\s*['"]timeout['"]|rlimit)\b)/,
      remediation: 'Always configure a finite timeout or rlimit on Z3 solver instances (e.g. solver.set("timeout", 10000)) to prevent combinatorial explosion hangs.'
    },
    {
      id: 'Z3_VACUOUS_OR_UNCHECKED_ASSERTION',
      severity: 'ERROR',
      name: 'Vacuous Boolean Assumption Bypassing Formal SMT Verification',
      regex: /solver\.add\s*\(\s*z3\.Bool\.val\s*\(\s*true\s*\)\s*\)|assume\s+true\b/,
      remediation: 'Do not introduce vacuous assumptions or trivial boolean constraints (assume true) that bypass formal verification rigor.'
    }
  ],
  'mcp-sampling-critic': [
    {
      id: 'MCP_SAMPLING_UNPARSED_CRITIC_RESPONSE',
      severity: 'WARN',
      name: 'MCP Sampling Message Content Consumed Without Typed JSON Validation',
      regex: /sampling\/createMessage[\s\S]{0,150}?\.then\s*\(\s*(?:res|response)\s*=>\s*(?:res|response)\.content\b(?![\s\S]{0,150}?\b(?:JSON\.parse|parse|schema)\b)/,
      remediation: 'Parse and validate MCP sampling critic responses through structured JSON schemas ({ verdict, score, rationale }) before executing write actions.'
    },
    {
      id: 'MCP_SAMPLING_EMPTY_AUDIT_RULES',
      severity: 'WARN',
      name: 'Critic Sampling Payload Dispatched With Empty Audit Rules',
      regex: /buildCriticSamplingPayload\s*\([^)]*,\s*\[\s*\]\s*\)(?![\s\S]{0,100}?\b(?:findingsSummary|rules)\b)/,
      remediation: 'Supply explicit anti-slop rules, security gates, and AST warnings in Critic sampling prompts; never dispatch empty audit rules.'
    }
  ],
  'rea-analysis-optimization': [
    {
      id: 'REA_OPTIMIZE_UNBOUNDED_IN_MEMORY_COLLECTION',
      severity: 'WARN',
      name: 'Full Binary Section Materialized into Unbounded In-Memory Buffer Array',
      regex: /(?:Buffer\.concat|push\s*\(\s*Buffer\.allocUnsafe)[^)]*(?![\s\S]{0,120}?\b(?:maxAllowedBytes|byteLength\s*<=)\b)/,
      remediation: 'Enforce hard byte boundaries (maxAllowedBytes) on in-memory buffers before decoding multi-megabyte binary sections to prevent Node.js heap OOM.'
    },
    {
      id: 'REA_OPTIMIZE_OMITTED_EXAMINED_SCOPE',
      severity: 'ERROR',
      name: 'Empty Binary Analysis Result Returned Without Examined Scope Metadata',
      regex: /return\s*\{\s*(?:symbols\s*:\s*\[\]|findings\s*:\s*\[\])(?![\s\S]{0,80}?\bexaminedScope\b)/,
      remediation: 'An empty analysis result proves absence only within the examined range; always attach examinedScope coverage metadata to empty findings.'
    }
  ],
  'rea-changelog-update': [
    {
      id: 'REA_CHANGELOG_FABRICATED_HANDLE_ATTRIBUTION',
      severity: 'ERROR',
      name: 'Fabricated or Guessed Contributor Handle String Interpolated in Release Notes',
      regex: /Thanks\s+@\$\{(?:merger|committer|authorName|gitUser)\b/,
      remediation: 'Never guess or interpolate GitHub handles in public thanks; verify identities via the contribution manifest and retain unresolved commits as user: null.'
    },
    {
      id: 'REA_CHANGELOG_EXCEEDING_GITHUB_BODY_LIMIT',
      severity: 'WARN',
      name: 'Release Notes PR Body Generated Without GitHub 65,536-Character Limit Check',
      regex: /generateReleaseBody\s*\([^)]*\)(?![\s\S]{0,150}?\b(?:65536|65_536)\b)/,
      remediation: 'Validate rendered release notes length against GitHub API limit (<= 65,536 characters) before writing or updating the Release Please PR body.'
    }
  ],
  'rea-ci-tests-audit': [
    {
      id: 'REA_CI_BLANKET_RETRY_LOOP_MASKING_FLAKINESS',
      severity: 'ERROR',
      name: 'Blanket Retry Loop Added to Mask Test Flakiness in CI Test Suite',
      regex: /for\s*\(\s*(?:let|var)\s+\w+\s*=\s*0;\s*\w+\s*<\s*(?:[3-9]|\d{2,});\s*\w+\+\+\s*\)\s*\{\s*try\s*\{\s*(?:await\s+)?runTest/,
      remediation: 'Do not mask flaky assertions by wrapping tests in unconditional retry loops; diagnose and eliminate the root timing or state mutation defect.'
    },
    {
      id: 'REA_CI_MOCK_CLAIMED_AS_REAL_ENGINE_COVERAGE',
      severity: 'WARN',
      name: 'Static Mock Fixtures Asserted as Real Ghidra or LLDB Provider Coverage',
      regex: /assert\.(?:ok|strictEqual)\s*\([^)]*mockProvider[\s\S]{0,80}?(?:ghidra|lldb|hopper)[^)]*coverage/i,
      remediation: 'Track boundary mock coverage separately from real-engine test lanes; static mock fixtures do not establish actual provider toolchain behavior.'
    }
  ],
  'reverse-engineer-anything': [
    {
      id: 'REA_BINARY_UNSAFE_HOST_EXECUTION',
      severity: 'ERROR',
      name: 'Untrusted Target Binary Executed Directly on Host OS Instead of Sandbox',
      regex: /(?:execSync|execFile|spawnSync)\s*\(\s*(?:targetBinary|binaryPath|firmwarePath|\.\/[a-zA-Z0-9_-]+)\b/,
      remediation: 'Never execute candidate or untrusted binaries directly on the host operating system; run disassemblers or isolated Docker/WASM sandboxes.'
    },
    {
      id: 'REA_BINARY_MISSING_DIGEST_ANCHOR',
      severity: 'WARN',
      name: 'Binary Analysis Evidence Claim Emitted Without Target SHA-256 Digest',
      regex: /emitEvidence\s*\(\s*\{[\s\S]{0,100}?(?:symbols|functions|offsets)(?![\s\S]{0,100}?\b(?:targetDigest|sha256)\b)[\s\S]{0,100}?\}\s*\)/,
      remediation: 'Always anchor reverse engineering evidence and decompilation claims with the verifiable SHA-256 target artifact digest.'
    }
  ],
  'zero-tech-debt-auditor': [
    {
      id: 'TECH_DEBT_TS_IGNORE_WITHOUT_REASON',
      severity: 'ERROR',
      name: 'Type Safety Suppression (@ts-ignore / @ts-nocheck) Without Explanatory Justification',
      regex: /\/\/\s*@ts-ignore(?!\s*:\s*[A-Z]+-\d+|\s+reason:|\s+TODO:)/,
      remediation: 'Do not suppress compiler errors with raw @ts-ignore without an explanatory issue tracking ticket or reason (e.g. "// @ts-ignore: DEBT-104 - third-party untyped CJS export").'
    },
    {
      id: 'TECH_DEBT_CIRCULAR_DEPENDENCY_CYCLE',
      severity: 'WARN',
      name: 'Circular Dependency Prone Barrel Self-Import in Submodule',
      regex: /import\s+[^;]+from\s+['"]\.\/index(?:\.js|\.ts)?['"]\s*;[\s\S]{0,100}?export\s+/,
      remediation: 'Avoid importing from local "./index" within sibling submodules; import directly from leaf modules to prevent circular initialization deadlocks.'
    }
  ],
  'sovereign-id-compliance-expert': [
    {
      id: 'UUPDP_PLAINTEXT_NIK_LOGGING',
      severity: 'ERROR',
      name: 'Indonesian Sensitive PII (NIK / NPWP / KTP) Printed to Application Logs',
      regex: /(?:console\.(?:log|info|warn|error)|logger\.\w+)\s*\([^)]*\b(?:nik|npwp|no_ktp|ktpNumber)\b/i,
      remediation: 'Never log raw NIK, NPWP, or KTP identifiers in plaintext under UU PDP No. 27/2022; mask or HMAC-SHA256 hash PII before logging.'
    },
    {
      id: 'UUPDP_CONSENT_TABLE_NO_RLS',
      severity: 'ERROR',
      name: 'UU PDP Consent or Breach Ledger Table Created Without PostgreSQL RLS',
      regex: /CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+(?:pdp_|consent_ledger)[\w."]*[\s\S]+?;(?![\s\S]*ENABLE\s+ROW\s+LEVEL\s+SECURITY)/i,
      remediation: 'Enable Row Level Security (ALTER TABLE ... ENABLE ROW LEVEL SECURITY;) and tenant isolation policies on all UU PDP consent and breach ledger tables.'
    }
  ]
});
