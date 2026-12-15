/**
 * Data, Cloud, DevOps & FinTech Guardrails
 * Domain-scoped deterministic AST/Regex guardrails (40 skills).
 */
export const DATA_CLOUD_FINTECH_GUARD_RULES = Object.freeze({
  'database-orm-expert': [
    {
      id: 'DB_MISSING_RLS_ON_TABLE',
      severity: 'ERROR',
      name: 'PostgreSQL Table Created Without Row Level Security',
      regex: /CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+[\w."]+[\s\S]+?;(?![\s\S]*ENABLE\s+ROW\s+LEVEL\s+SECURITY)/i,
      remediation: 'Enable Row Level Security (ALTER TABLE <name> ENABLE ROW LEVEL SECURITY;) and define tenant isolation policies.'
    },
    {
      id: 'DB_DEEP_OFFSET_PAGINATION',
      severity: 'WARN',
      name: 'Deep OFFSET Pagination on Large Relational Table',
      regex: /prisma\.\w+\.findMany\s*\(\s*\{[\s\S]{0,150}?\bskip\s*:\s*(?:input\.page|page|\d{3,})[\s\S]{0,150}?\btake\s*:/,
      remediation: 'Use cursor-based keyset pagination ({ cursor: { id }, skip: 1, take }) instead of offset-based skip on large relational tables.'
    }
  ],
  'doku-payment-gateway': [
    {
      id: 'DOKU_NON_TIMING_SAFE_SIGNATURE',
      severity: 'ERROR',
      name: 'Non-Constant-Time Webhook Signature Comparison',
      regex: /signature\s*===?\s*expected|expectedSignature\s*===?\s*signature/i,
      remediation: 'Use crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) when verifying SNAP BI / DOKU HMAC-SHA256 or asymmetric signatures.'
    },
    {
      id: 'DOKU_CHECKOUT_WRONG_HMAC_SHA512',
      severity: 'ERROR',
      name: 'HMAC-SHA512 Used on Non-SNAP DOKU Checkout Endpoint (/checkout/v1/payment)',
      regex: /\/checkout\/v1\/payment[\s\S]{0,300}?createHmac\s*\(\s*['"]sha512['"]/i,
      remediation: 'Non-SNAP DOKU Checkout (/checkout/v1/payment) requires HMAC-SHA256 (HMACSHA256=...), whereas SNAP BI Direct APIs require HMAC-SHA512.'
    },
    {
      id: 'DOKU_MCP_HARDCODED_SECRET_KEY',
      severity: 'ERROR',
      name: 'DOKU Secret Key Literal Hardcoded in MCP Server Code',
      regex: /(?:DOKU_SECRET_KEY|secretKey)\s*=\s*['"](?:SK-[a-zA-Z0-9_-]{10,}|[a-zA-Z0-9]{24,})['"]/,
      remediation: 'Never hardcode DOKU Secret Keys in MCP tool source code; load exclusively from process.env.DOKU_SECRET_KEY.'
    },
    {
      id: 'DOKU_MCP_DIGEST_ON_GET_REQUEST',
      severity: 'ERROR',
      name: 'Digest Header Included on DOKU GET Transaction Status Request',
      regex: /headers\s*:\s*generateNonSnapHeaders\s*\([^)]*,\s*(?:true|body|payload)\s*\)[\s\S]{0,100}?method\s*:\s*['"]GET['"]/i,
      remediation: 'Do not generate or attach a Digest header on GET requests (/orders/v1/status); doing so produces 401 Signature Mismatch.'
    }
  ],
  'double-entry-ledger-fintech-expert': [
    {
      id: 'FINTECH_FLOATING_POINT_MONEY',
      severity: 'ERROR',
      name: 'Floating-Point Type Used for Monetary Balance/Amount',
      regex: /\b(?:amount|balance|price|credit|debit)\s*:\s*float\b|\b(?:amount|balance)\s+(?:FLOAT|DOUBLE\s+PRECISION|REAL)\b/i,
      remediation: 'Represent all monetary values as integer minor units (BIGINT cents/sen) or exact NUMERIC(19, 4). Never use IEEE 754 floats for currency.'
    },
    {
      id: 'LEDGER_MUTABLE_UPDATE_OR_DELETE',
      severity: 'ERROR',
      name: 'Mutable UPDATE or DELETE Executed on Append-Only Double-Entry Ledger Table',
      regex: /\b(?:UPDATE|DELETE\s+FROM)\s+(?:ledger_entries|journal_entries|account_postings)\b/i,
      remediation: 'Double-entry ledger tables are strictly append-only; never UPDATE or DELETE posted entries—append a compensating reversal entry instead.'
    }
  ],
  'docker-container-expert': [
    {
      id: 'DOCKER_MUTABLE_LATEST_TAG',
      severity: 'WARN',
      name: 'Mutable :latest Image Tag in Dockerfile',
      regex: /^\s*FROM\s+[^\s:@]+:latest\b/im,
      remediation: 'Pin container base images to explicit semantic versions and SHA256 digests (e.g., node:22.14.0-alpine@sha256:...).'
    },
    {
      id: 'DOCKER_EXPOSED_SECRET_IN_ARG_OR_ENV',
      severity: 'ERROR',
      name: 'Sensitive Token or Secret Baked Into Dockerfile ARG/ENV Layer',
      regex: /^\s*(?:ARG|ENV)\s+[A-Z0-9_]*(?:SECRET|PASSWORD|PRIVATE_KEY|NPM_TOKEN|GITHUB_TOKEN|API_KEY)\b/im,
      remediation: 'Never pass secrets via Dockerfile ARG or ENV (which persist in image layer history); use BuildKit secret mounts (--mount=type=secret,id=npmrc).'
    }
  ],
  'olap-columnar-analytics-expert': [
    {
      id: 'OLAP_INTERPOLATED_SQL_LITERAL',
      severity: 'ERROR',
      name: 'User Value Interpolated Into Analytical SQL String',
      regex: /`[^`]*\bWHERE\b[^`]*'\$\{[^}]+\}'[^`]*`/,
      remediation: 'Bind values with typed parameters: ClickHouse {tenantId: UUID} + query_params, or DuckDB prepared statements ($1) via @duckdb/node-api. Never quote ${...} into SQL.'
    },
    {
      id: 'OLAP_UNBOUNDED_SELECT_STAR',
      severity: 'WARN',
      name: 'Unbounded SELECT * on Columnar Table',
      regex: /\bSELECT\s+\*\s+FROM\s+[\w.`"]+(?:(?!\bLIMIT\b)[^;])*(?:;|$)/i,
      remediation: 'Columnar engines read only referenced columns. Project explicit columns and add LIMIT / time-range predicates to avoid full wide-table scans.'
    },
    {
      id: 'OLAP_FINAL_WITHOUT_FILTER',
      severity: 'WARN',
      name: 'ClickHouse FINAL Without Partition/Tenant Filter',
      regex: /\bFROM\s+[\w.`"]+\s+FINAL\b(?![\s\S]{0,200}?\bWHERE\b)/i,
      remediation: 'FINAL forces merge-on-read across all parts. Restrict it with WHERE tenant_id / partition-key predicates, or deduplicate with argMax(col, version) GROUP BY key.'
    },
    {
      id: 'OLAP_HOT_PATH_MUTATION',
      severity: 'WARN',
      name: 'ClickHouse ALTER TABLE UPDATE/DELETE Mutation',
      regex: /\bALTER\s+TABLE\s+[\w.`"]+\s+(?:ON\s+CLUSTER\s+\S+\s+)?(?:UPDATE|DELETE)\b/i,
      remediation: 'Mutations rewrite whole data parts. Model updates with ReplacingMergeTree(version, is_deleted) or CollapsingMergeTree; reserve mutations for rare GDPR erasure jobs.'
    }
  ],
  'realtime-collaboration-expert': [
    {
      id: 'COLLAB_UNAUTHENTICATED_HOCUSPOCUS',
      severity: 'ERROR',
      name: 'Hocuspocus Server Without onAuthenticate Hook',
      regex: /(?:\bServer\.configure|\bnew\s+(?:Server|Hocuspocus))\s*\(\s*\{(?![\s\S]{0,3000}?\bonAuthenticate\b)/,
      remediation: 'Verify the JWT and per-document permission in onAuthenticate (set connection.readOnly for viewers) before a client joins a document room.'
    },
    {
      id: 'COLLAB_JSON_SNAPSHOT_PER_UPDATE',
      severity: 'WARN',
      name: 'Full JSON Snapshot Persisted on Every CRDT Update',
      regex: /\.on\(\s*['"]update['"][\s\S]{0,300}?JSON\.stringify\s*\(/,
      remediation: 'Persist binary Yjs/Loro updates (Uint8Array) incrementally with debounce, and compact via Y.mergeUpdates / snapshots instead of serializing the whole document per keystroke.'
    },
    {
      id: 'COLLAB_UNBOUNDED_WS_PAYLOAD',
      severity: 'WARN',
      name: 'WebSocketServer Without maxPayload Limit',
      regex: /\bnew\s+WebSocketServer\s*\(\s*\{(?![^}]*\bmaxPayload\b)/,
      remediation: 'Set maxPayload (e.g. 1-5 MiB) and rate-limit incoming updates so a single client cannot exhaust server memory with oversized CRDT frames.'
    }
  ],
  'kubernetes-gitops-platform-expert': [
    {
      id: 'K8S_LATEST_IMAGE_TAG',
      severity: 'ERROR',
      name: 'Container Image Uses Mutable :latest Tag',
      regex: /^\s*(?:-\s*)?image:\s*["']?[^\s"'@]+:latest\b/m,
      remediation: 'Pin images to an immutable version plus digest (registry/app:1.4.2@sha256:...) so GitOps rollouts and rollbacks are reproducible.'
    },
    {
      id: 'K8S_PRIVILEGED_CONTAINER',
      severity: 'ERROR',
      name: 'Privileged Container or Privilege Escalation Enabled',
      regex: /\b(?:privileged|allowPrivilegeEscalation):\s*true\b/,
      remediation: 'Comply with Pod Security "restricted": privileged: false, allowPrivilegeEscalation: false, capabilities.drop: [ALL], seccompProfile.type: RuntimeDefault.'
    },
    {
      id: 'K8S_HOST_NAMESPACE_SHARING',
      severity: 'ERROR',
      name: 'Pod Shares Host Network/PID/IPC Namespace',
      regex: /\bhost(?:Network|PID|IPC):\s*true\b/,
      remediation: 'Remove hostNetwork/hostPID/hostIPC; expose traffic through Services and Gateway API routes instead.'
    },
    {
      id: 'K8S_PLAINTEXT_SECRET_MANIFEST',
      severity: 'ERROR',
      name: 'Plain Kubernetes Secret Manifest Committed to Git',
      regex: /\bkind:\s*Secret\b[\s\S]{0,400}?\b(?:data|stringData):/,
      remediation: 'Never commit Secret data. Use External Secrets Operator (ExternalSecret -> Vault/AWS SM/Infisical) or Sealed Secrets.'
    },
    {
      id: 'K8S_WORKLOAD_MISSING_LIMITS',
      severity: 'WARN',
      name: 'Workload Manifest Without Resource Limits',
      regex: /\bkind:\s*(?:Deployment|StatefulSet|DaemonSet|Rollout)\b(?![\s\S]*\blimits:)/,
      remediation: 'Declare resources.requests and resources.limits (at minimum memory) for every container so the scheduler, HPA, and Karpenter can bin-pack safely.'
    },
    {
      id: 'K8S_WORKLOAD_MISSING_RUN_AS_NON_ROOT',
      severity: 'WARN',
      name: 'Workload Manifest Without runAsNonRoot',
      regex: /\bkind:\s*(?:Deployment|StatefulSet|DaemonSet|Rollout)\b(?![\s\S]*\brunAsNonRoot:\s*true)/,
      remediation: 'Set securityContext.runAsNonRoot: true with an explicit non-zero runAsUser and readOnlyRootFilesystem: true.'
    }
  ],
  'sse-websocket-streaming-expert': [
    {
      id: 'SSE_MISSING_ACCEL_BUFFERING_HEADER',
      severity: 'WARN',
      name: 'SSE Stream Missing X-Accel-Buffering: no Header',
      regex: /\bstreamSSE\s*\((?![\s\S]{0,300}?X-Accel-Buffering)/,
      remediation: 'Set X-Accel-Buffering: no and Cache-Control: no-cache, no-transform before calling streamSSE() so reverse proxies do not buffer chunks.'
    },
    {
      id: 'SSE_HEARTBEAT_INTERVAL_LEAK',
      severity: 'ERROR',
      name: 'SSE Heartbeat setInterval Without clearInterval Cleanup',
      regex: /\bstreamSSE\s*\([\s\S]{0,600}?\bsetInterval\s*\((?![\s\S]{0,600}?\bclearInterval\s*\()/,
      remediation: 'Always clear SSE heartbeat intervals inside stream.onAbort() and a finally {} block to prevent server timer leaks.'
    }
  ],
  'saas-multi-tenant': [
    {
      id: 'SAAS_TENANT_QUERY_WITHOUT_TENANT_FILTER',
      severity: 'WARN',
      name: 'Multi-Tenant Query Missing tenantId Scope',
      regex: /prisma\.(?:invoice|subscription|project|member|document)\.findMany\s*\(\s*\{\s*\}\s*\)/,
      remediation: 'Scope every multi-tenant query by tenantId and enforce PostgreSQL Row Level Security (current_setting("app.current_tenant_id")).'
    },
    {
      id: 'SAAS_SHARED_TABLE_MISSING_TENANT_ID',
      severity: 'ERROR',
      name: 'Multi-Tenant Entity Table Created Without tenant_id Column',
      regex: /CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+(?:projects|documents|invoices|members|workspaces_data)\s*\((?![\s\S]{0,400}?\btenant_id\b)/i,
      remediation: 'Every shared multi-tenant table MUST declare a tenant_id UUID NOT NULL column with an index and RLS policy.'
    }
  ],
  'data-pipeline-etl-expert': [
    {
      id: 'ETL_INCREMENTAL_MISSING_UNIQUE_KEY',
      severity: 'WARN',
      name: 'dbt Incremental Model Configured Without unique_key Idempotency Contract',
      regex: /materialized\s*=\s*['"]incremental['"](?![\s\S]{0,240}?\bunique_key\b)/,
      remediation: 'Declare an explicit unique_key and incremental_strategy = "merge" in dbt incremental models so partition reruns are idempotent.'
    },
    {
      id: 'ETL_UNEXPORTED_RAW_CSV_DUMP',
      severity: 'WARN',
      name: 'Uncompressed CSV Output in Analytical Lakehouse Pipeline',
      regex: /\bCOPY\b[\s\S]{0,240}?\bFORMAT\s+CSV\b/i,
      remediation: 'Write analytical lakehouse outputs in columnar PARQUET format with ZSTD compression (FORMAT PARQUET, CODEC "ZSTD").'
    }
  ],
  'search-engine-expert': [
    {
      id: 'SEARCH_LEADING_WILDCARD_ILIKE',
      severity: 'WARN',
      name: 'Unindexed Leading-Wildcard SQL LIKE/ILIKE Full-Table Scan',
      regex: /\bI?LIKE\s+['"]%\$\{[^}]+\}%['"]/i,
      remediation: 'Replace leading-wildcard LIKE "%query%" scans with PostgreSQL tsvector GIN indexes (websearch_to_tsquery), pg_trgm, or Typesense/Meilisearch.'
    },
    {
      id: 'SEARCH_RAW_SCORE_SUM_WITHOUT_RRF',
      severity: 'WARN',
      name: 'Naive Raw Addition of Lexical BM25 and Cosine Vector Scores',
      regex: /\bbm25Score\s*\+\s*(?:vectorScore|cosineSimilarity)\b/,
      remediation: 'Merge lexical and vector rankings using Reciprocal Rank Fusion: 1 / (60 + lexicalRank) + 1 / (60 + vectorRank).'
    }
  ],
  'ci-cd-devops-architect': [
    {
      id: 'CICD_UNFROZEN_LOCKFILE_INSTALL',
      severity: 'WARN',
      name: 'CI Pipeline Running pnpm/yarn Install Without --frozen-lockfile',
      regex: /\brun:\s*pnpm\s+install\b(?![^\n]*--frozen-lockfile)/,
      remediation: 'Always pass --frozen-lockfile (or npm ci) in CI workflows so lockfile drift fails the build deterministically.'
    },
    {
      id: 'CICD_STATIC_AWS_SECRET_KEYS_IN_WORKFLOW',
      severity: 'ERROR',
      name: 'Static Long-Lived Cloud Access Keys Used in GitHub Actions',
      regex: /\baws-secret-access-key\s*:\s*\$\{\{\s*secrets\./,
      remediation: 'Replace static cloud access keys with keyless OIDC federation (role-to-assume + permissions: id-token: write).'
    },
    {
      id: 'GITHUB_ACTIONS_SECRET_INTERPOLATION_IN_RUN',
      severity: 'ERROR',
      name: 'Repository Secret Interpolated Directly Into Shell Script Run Block',
      regex: /run\s*:\s*[\s\S]{0,100}?\$\{\{\s*secrets\.[A-Z0-9_]+\s*\}\}/,
      remediation: 'Do not interpolate secrets directly into run shell scripts (${{ secrets.X }}); pass them as environment variables (env: X: ${{ secrets.X }}) to prevent command injection and leakage.'
    },
    {
      id: 'GITHUB_ACTIONS_WRITE_ALL_PERMISSIONS',
      severity: 'ERROR',
      name: 'Overly Permissive "write-all" Permission Block in GitHub Actions Workflow',
      regex: /permissions\s*:\s*['"]?write-all['"]?/,
      remediation: 'Do not use "permissions: write-all"; enforce the principle of least privilege by explicitly declaring only required scopes (e.g. contents: read).'
    }
  ],
  'feature-flag-analytics-expert': [
    {
      id: 'FLAG_NON_DETERMINISTIC_MATH_RANDOM',
      severity: 'ERROR',
      name: 'Non-Deterministic Math.random() Used for Feature Flag Rollout Bucketing',
      regex: /Math\.random\s*\(\s*\)\s*<\s*(?:rollout|percentage|flag)/i,
      remediation: 'Bucket users deterministically by hashing (flagKey + ":" + distinctId) with SHA-256 or Murmur3 so users never flip variants on refresh.'
    },
    {
      id: 'FLAG_EVALUATION_MISSING_FALLBACK',
      severity: 'WARN',
      name: 'Feature Flag Evaluation Without Explicit Default Fallback Value',
      regex: /\b(?:getFeatureFlag|isFeatureEnabled|evaluateFlag)\s*\(\s*['"][^'"]+['"]\s*\)/,
      remediation: 'Always pass an explicit safe fallback/default value and distinct user/tenant context when evaluating feature flags to prevent outage cascades.'
    }
  ],
  'data-telemetry-expert': [
    {
      id: 'TELEMETRY_UNENDED_ACTIVE_SPAN',
      severity: 'ERROR',
      name: 'OpenTelemetry startActiveSpan Block Missing span.end()',
      regex: /\.startActiveSpan\s*\([^,]+,\s*async\s*\(\s*span\s*\)\s*=>\s*\{(?![\s\S]{0,500}?\bspan\.end\s*\(\s*\))/,
      remediation: 'Always call span.end() inside a finally {} block when using tracer.startActiveSpan() to prevent memory and trace context leaks.'
    },
    {
      id: 'TELEMETRY_HIGH_CARDINALITY_METRIC_LABEL',
      severity: 'WARN',
      name: 'High-Cardinality User/Request Identifier Passed to Metric Counter/Histogram',
      regex: /\b(?:counter|histogram)\.(?:add|record)\s*\([^,]+,\s*\{[^}]*\b(?:user_id|userId|email|request_id|requestId|session_id)\s*:/,
      remediation: 'Do not attach unbounded high-cardinality IDs (userId, email, requestId) to OTel Metrics; place them on Trace Spans or Logs instead.'
    }
  ],
  'saas-billing': [
    {
      id: 'BILLING_WEBHOOK_PARSED_JSON_BEFORE_SIGNATURE',
      severity: 'ERROR',
      name: 'Stripe constructEvent Called With Parsed req.json() Object Instead of Raw Body',
      regex: /stripe\.webhooks\.constructEvent\s*\(\s*(?:await\s+req\.json\(\)|JSON\.stringify\()/,
      remediation: 'Pass the exact unparsed raw request body (await req.text()) to stripe.webhooks.constructEvent() so HMAC signature verification succeeds.'
    },
    {
      id: 'BILLING_INSECURE_MATH_RANDOM_PAYMENT_CODE',
      severity: 'ERROR',
      name: 'Insecure Math.random() Used for Unique Payment Code Generation',
      regex: /\b(?:uniqueCode|paymentCode)\s*=\s*Math\.floor\s*\(\s*Math\.random\s*\(\s*\)/,
      remediation: 'Generate unique payment codes using cryptographically secure crypto.randomInt(1, 1000) instead of predictable Math.random().'
    }
  ],
  'agentic-m2m-settlement': [
    {
      id: 'M2M_SETTLEMENT_UNLOCKED_BALANCE_MUTATION',
      severity: 'ERROR',
      name: 'Agent Wallet Balance Mutation Without Pessimistic Row Lock',
      regex: /UPDATE\s+agent_wallets\s+SET\s+balance_minor\s*=(?![\s\S]{0,400}?FOR\s+UPDATE)/i,
      remediation: 'Execute balance mutations within a transaction locking the target wallet row (SELECT ... FOR UPDATE) to eliminate race conditions and double-spending.'
    },
    {
      id: 'M2M_SETTLEMENT_FLOAT_ARITHMETIC',
      severity: 'ERROR',
      name: 'M2M Settlement Using Floating Point Currency Math',
      regex: /(?:parseFloat|Number)\s*\(\s*(?:amount|balance|fee|tariff)\s*\)\s*(?:\*|\/|\+|-)/,
      remediation: 'Perform all agentic financial calculations in integer minor units (BigInt or NUMERIC(20, 0)) to avoid IEEE 754 precision loss.'
    }
  ],
  'saas-architect': [
    {
      id: 'SAAS_SUPERADMIN_UNPROTECTED_SUBDOMAIN',
      severity: 'ERROR',
      name: 'Super Admin Route Handler Missing Role / MFA Gate',
      regex: /export\s+async\s+function\s+(?:GET|POST|PUT|DELETE)\s*\([^)]*\)[\s\S]{0,300}?\/super-admin(?![\s\S]{0,300}?\b(?:isSuperAdmin|requireSuperAdmin|role\s*===?\s*['"]super_admin['"])\b)/,
      remediation: 'Gate all super-admin endpoints with strict role checks (isSuperAdmin) and multi-factor authentication on dedicated admin subdomains.'
    },
    {
      id: 'SAAS_MISSING_PRIVACY_TERMS_LEGAL_TRIO',
      severity: 'WARN',
      name: 'SaaS App Scaffold Missing Mandatory Privacy / Data Deletion Routes',
      regex: /createSaaSApp\s*\(\s*\{(?![\s\S]{0,300}?\b(?:privacyPolicy|termsOfService|dataDeletion)\b)/,
      remediation: 'Implement the mandatory legal trio (/terms, /privacy, and /delete-account) required by UU PDP, GDPR Art. 17, and app store policies.'
    }
  ],
  'browser-automation-expert': [
    {
      id: 'BROWSER_AUTOMATION_ORPHANED_BROWSER_INSTANCE',
      severity: 'ERROR',
      name: 'Browser Instance Launched Without Deterministic finally { close() }',
      regex: /const\s+browser\s*=\s*await\s+(?:chromium|firefox|webkit|puppeteer)\.launch\s*\([^)]*\);(?![\s\S]{0,500}?\bfinally\s*\{[\s\S]{0,100}?browser\.close\(\))/,
      remediation: 'Always close browser instances inside a finally block (finally { await browser.close(); }) to prevent memory leaks and zombie processes.'
    },
    {
      id: 'BROWSER_AUTOMATION_RAW_STRING_EXTRACTION',
      severity: 'WARN',
      name: 'Web Data Extraction Without Strict Zod Schema Validation',
      regex: /await\s+page\.extract\s*\(\s*\{(?![\s\S]{0,150}?\bschema\b)[\s\S]{0,150}?instruction\s*:/,
      remediation: 'Provide a strict Zod schema in page.extract({ instruction, schema: z.object(...) }) to ensure structured type-safe extraction.'
    },
    {
      id: 'SCRAPER_UNBOUNDED_PROMISE_ALL',
      severity: 'ERROR',
      name: 'Unbounded Promise.all Scraping Queue Lacking Concurrency Throttling',
      regex: /Promise\.all\s*\(\s*(?:urls|links|targets|pages)\.map\s*\(\s*(?:async\s*)?\([^)]*\)\s*=>\s*(?:scrape|fetch|crawl|crawler\.arun)\s*\(/,
      remediation: 'Replace unbounded Promise.all with a throttled queue (e.g. p-limit, async.queue, or concurrency pool <= 5) to prevent socket exhaustion and anti-bot bans.'
    },
    {
      id: 'SCRAPER_DEFAULT_AUTOMATION_USER_AGENT',
      severity: 'WARN',
      name: 'Unmasked Default Automation User-Agent or Raw Requests',
      regex: /(?:headers\s*:\s*\{[\s\S]{0,80}?['"]User-Agent['"]\s*:\s*['"](?:axios|python-requests|node-fetch)[\s\S]{0,30}?['"]|\buserAgent\s*:\s*['"](?:HeadlessChrome|Playwright|Puppeteer)[\s\S]{0,30}?['"])/,
      remediation: 'Mask scraper user-agent headers with modern browser fingerprints or use stealth plugins (Crawl4AI / playwright-stealth) to prevent anti-bot detection.'
    }
  ],
  'ecommerce-expert': [
    {
      id: 'ECOMMERCE_UNPROTECTED_STOCK_DECREMENT',
      severity: 'ERROR',
      name: 'Unconditional Stock Decrement Without Available Quantity Check',
      regex: /UPDATE\s+(?:products|inventory|variants)\s+SET\s+stock\s*=\s*stock\s*-\s*\$1(?![\s\S]{0,100}?WHERE[\s\S]{0,100}?stock\s*>=\s*\$1)/i,
      remediation: 'Include an atomic condition (WHERE stock >= $1) or acquire a pessimistic row lock (SELECT ... FOR UPDATE) when decrementing inventory.'
    },
    {
      id: 'ECOMMERCE_FLOAT_CURRENCY_OPERATION',
      severity: 'WARN',
      name: 'Cart Total Computed Using Floating Point Arithmetic',
      regex: /(?:totalPrice|cartTotal|subtotal)\s*=\s*(?:parseFloat|Number)\s*\(/,
      remediation: 'Compute shopping cart totals, shipping fees, and taxes using integer minor units (cents / sen) rather than floating-point numbers.'
    }
  ],
  'cloud-hosting-expert': [
    {
      id: 'CLOUD_HOSTING_LOCAL_STORAGE_IN_EDGE',
      severity: 'ERROR',
      name: 'Browser LocalStorage / SessionStorage Referenced in Edge Runtime Context',
      regex: /(?:export\s+const\s+runtime\s*=\s*['"]edge['"]|export\s+default\s+caches\.default)[\s\S]{0,300}?\b(?:localStorage|sessionStorage)\b/,
      remediation: 'Edge runtime environments cannot use browser-only localStorage/sessionStorage; use distributed stores like Cloudflare KV/D1 or Upstash Redis.'
    },
    {
      id: 'CLOUD_HOSTING_DOCKER_BAKED_ENV_SECRET',
      severity: 'ERROR',
      name: 'Sensitive .env File Baked Directly Into Container Image',
      regex: /COPY\s+\.env(?:\.local|\.production)?\s+/i,
      remediation: 'Do not bake .env files into production Docker images; inject environment variables at runtime via platform secrets.'
    }
  ],
  'email-notification-expert': [
    {
      id: 'EMAIL_UNESCAPED_HTML_INTERPOLATION',
      severity: 'ERROR',
      name: 'Untrusted Variable Interpolated Directly Into Raw HTML Email Body',
      regex: /html\s*:\s*`[\s\S]{0,100}?<\w+>[^<]*\$\{(?:req|body|input|user)\.[^}]+?\}[^<]*<\/\w+>/,
      remediation: 'Do not interpolate untrusted variables directly into raw HTML strings; use React Email components or escape HTML entities to prevent email injection.'
    },
    {
      id: 'EMAIL_TRANSACTIONAL_NO_IDEMPOTENCY_KEY',
      severity: 'WARN',
      name: 'Transactional Email Dispatch Without Idempotency Key',
      regex: /resend\.emails\.send\s*\(\s*\{(?![\s\S]{0,200}?\b(?:headers\s*:\s*\{[^}]*['"]Idempotency-Key['"]|idempotencyKey)\b)[\s\S]{0,200}?\bto\s*:/,
      remediation: 'Attach an explicit Idempotency-Key header or parameter when dispatching transactional emails to avoid double delivery upon network retries.'
    }
  ],
  'file-upload-media-expert': [
    {
      id: 'FILE_UPLOAD_CLIENT_EXTENSION_ONLY',
      severity: 'ERROR',
      name: 'File Upload Validation Relying Solely on Filename Extension',
      regex: /function\s+validateFile\s*\([^)]*\)[\s\S]{0,200}?\bfile\.name\.endsWith\s*\([^)]*\)(?![\s\S]{0,200}?\b(?:fileTypeFromBuffer|magic|file-type)\b)/,
      remediation: 'Do not rely solely on filename extensions for upload validation; verify file magic bytes using file-type or binary buffer inspection.'
    },
    {
      id: 'FILE_UPLOAD_S3_PUBLIC_READ_POLICY',
      severity: 'ERROR',
      name: 'Wildcard Public Read Access Policy Declared on Storage Bucket',
      regex: /"Effect"\s*:\s*"Allow"[\s\S]{0,100}?"Principal"\s*:\s*"\*"[\s\S]{0,100}?"Action"\s*:\s*"s3:GetObject"/,
      remediation: 'Do not grant wildcard public-read access ("Principal": "*") on S3 buckets; serve private assets via presigned URLs or CDN authentication.'
    }
  ],
  'data-visualization-expert': [
    {
      id: 'DATAVIZ_FIXED_PIXEL_WIDTH_OVERFLOW',
      severity: 'WARN',
      name: 'Fixed Pixel Width (>1000px) on Chart Component Causing Viewport Overflow',
      regex: /<ResponsiveContainer\s+[^>]*width\s*=\s*\{\s*(?:1[0-9]{3}|[2-9][0-9]{3})\s*\}/,
      remediation: 'Use fluid percentage widths (e.g. width="100%") in ResponsiveContainer instead of fixed pixel numbers (>1000px) that cause mobile layout overflow.'
    },
    {
      id: 'DATAVIZ_METRIC_LABEL_MISSING_TABULAR_NUMS',
      severity: 'WARN',
      name: 'Large Live Metric Display Missing tabular-nums Class',
      regex: /<span\s+className=['"][^'"]*text-[2345]xl[^'"]*['"]>\s*\{?\s*(?:needleAngle|chartValue|liveMetric)\b(?![\s\S]{0,60}?tabular-nums)/,
      remediation: 'Declare tabular-nums on live data visualization metrics and readouts to prevent layout shifts during continuous updates.'
    }
  ],
  'chatbot-messaging-expert': [
    {
      id: 'CHATBOT_SYNCHRONOUS_LLM_IN_WEBHOOK',
      severity: 'ERROR',
      name: 'Synchronous LLM Generation Inside Inbound Webhook Handler',
      regex: /app\.post\s*\(\s*['"][^'"]*webhook[^'"]*['"]\s*,\s*async\s*\([^)]*\)\s*=>\s*\{[\s\S]{0,300}?await\s+(?:generateText|ai\.chat|openai\.)(?![\s\S]{0,300}?\b(?:waitUntil|queue|enqueue)\b)/,
      remediation: 'Acknowledge inbound messaging webhooks immediately (<3s HTTP 200) and dispatch heavy LLM generation asynchronously via queues or waitUntil.'
    },
    {
      id: 'CHATBOT_UNVERIFIED_WEBHOOK_HANDLER',
      severity: 'ERROR',
      name: 'Inbound Webhook Endpoint Lacking Cryptographic Signature Verification',
      regex: /app\.post\s*\(\s*['"][^'"]*webhook[^'"]*['"]\s*,\s*async\s*\([^)]*\)\s*=>\s*\{(?![\s\S]{0,250}?\b(?:verifySignature|x-hub-signature|x-slack-signature|crypto\.createHmac)\b)/,
      remediation: 'Verify HMAC-SHA256 signatures (X-Hub-Signature-256 / X-Slack-Signature) before processing messaging payloads to prevent webhook spoofing.'
    }
  ],
  'dependency-upgrade-migrator': [
    {
      id: 'DEPENDENCY_BLIND_AUDIT_FIX_FORCE',
      severity: 'ERROR',
      name: 'Unconstrained Blind "npm audit fix --force" Execution',
      regex: /npm\s+audit\s+fix\s+--force\b/,
      remediation: 'Do not run npm audit fix --force; review breaking changes manually and upgrade vulnerable major packages individually.'
    },
    {
      id: 'DEPENDENCY_UNFROZEN_LOCKFILE_INSTALL',
      severity: 'WARN',
      name: 'Package Manager Install in CI Script Missing Frozen Lockfile Flag',
      regex: /(?:npm\s+install|pnpm\s+install)(?!\s+--frozen-lockfile)/,
      remediation: 'Always specify --frozen-lockfile (pnpm install --frozen-lockfile or npm ci) in CI and migration pipelines to guarantee deterministic reproducibility.'
    }
  ],
  'geospatial-maps-expert': [
    {
      id: 'GEOSPATIAL_UNINDEXED_SPATIAL_COLUMN',
      severity: 'ERROR',
      name: 'PostGIS Geometry / Geography Column Created Without GiST Spatial Index',
      regex: /CREATE\s+TABLE\s+[^;]+\bgeom(?:etry)?\s+(?:geometry|geography)\b(?![\s\S]{0,300}?\bUSING\s+GIST\b)/i,
      remediation: 'Declare an explicit GiST index (CREATE INDEX ... USING GIST (geom)) on geometry/geography columns to avoid full table scans in spatial queries.'
    },
    {
      id: 'GEOSPATIAL_INVERTED_COORDINATES_ST_MAKEPOINT',
      severity: 'ERROR',
      name: 'Inverted Lat/Lng Coordinates in PostGIS ST_MakePoint Constructor',
      regex: /ST_MakePoint\s*\(\s*(?:lat|latitude)\s*,\s*(?:lng|lon|longitude)\s*\)/i,
      remediation: 'PostGIS ST_MakePoint requires (longitude, latitude) order (X, Y). Swap arguments to ST_MakePoint(lng, lat).'
    }
  ],
  'headless-cms-expert': [
    {
      id: 'HEADLESS_CMS_UNPROTECTED_REVALIDATE_ROUTE',
      severity: 'ERROR',
      name: 'Cache Revalidation Webhook Route Invoking revalidateTag Without Secret Verification',
      regex: /export\s+async\s+function\s+POST\s*\([^)]*req[^)]*\)[\s\S]{0,150}?\brevalidateTag\s*\((?![\s\S]{0,250}?\b(?:secret|REVALIDATION_SECRET|headers\.get)\b)/,
      remediation: 'Revalidation webhook routes must verify an authorization secret or header before calling revalidateTag/revalidatePath.'
    },
    {
      id: 'HEADLESS_CMS_OPEN_PREVIEW_REDIRECT',
      severity: 'ERROR',
      name: 'Open Redirect Vulnerability in CMS Draft Mode Enablement Route',
      regex: /draftMode\(\)\.enable\(\);[\s\S]{0,100}?redirect\s*\(\s*(?:req\.url|searchParams\.get\(['"]redirect['"]\))\s*\)/,
      remediation: 'Sanitize preview redirect destinations to relative internal paths (e.g. redirect(`/posts/${slug}`)) to prevent open-redirect vulnerabilities.'
    },
    {
      id: 'WP_HEADLESS_EXPOSED_APP_PASSWORD',
      severity: 'ERROR',
      name: 'WordPress Application Password Exposed to Public Frontend Bundle',
      regex: /\b(?:NEXT_PUBLIC_|VITE_|PUBLIC_)(?:WORDPRESS_)?(?:APP_PASSWORD|AUTH_SECRET|ADMIN_TOKEN|APPLICATION_PASSWORD)\b/,
      remediation: 'Never prefix WordPress application passwords or admin secrets with NEXT_PUBLIC_ or VITE_; store credentials strictly in server-only environment variables.'
    },
    {
      id: 'WP_HEADLESS_UNAUTHENTICATED_WEBHOOK_REVALIDATION',
      severity: 'WARN',
      name: 'Unauthenticated WordPress On-Demand Revalidation Webhook Handler',
      regex: /(?:export\s+(?:async\s+)?function\s+POST|app\.post)\s*\([^)]*\)[\s\S]{0,120}?(?:revalidateTag|revalidatePath)\s*\([\s\S]{0,60}?(?!\b(?:secret|token|signature|crypto\.timingSafeEqual)\b)/,
      remediation: 'Verify WordPress webhook signatures or shared secret tokens before triggering on-demand cache revalidation (revalidateTag / revalidatePath) to prevent cache invalidation DoS.'
    }
  ],
  'payment-gateway-expert': [
    {
      id: 'PAYMENT_PARSED_BODY_BEFORE_SIGNATURE',
      severity: 'ERROR',
      name: 'Payment Webhook Signature Checked Against Parsed JSON Instead of Raw Buffer',
      regex: /const\s+body\s*=\s*(?:await\s+req\.json\(\)|JSON\.parse\([^)]+\));[\s\S]{0,100}?stripe\.webhooks\.constructEvent\s*\(\s*body\b/,
      remediation: 'Stripe webhook verification requires the raw, unparsed string buffer (req.text() or req.rawBody), not a parsed JSON object.'
    },
    {
      id: 'PAYMENT_UNGUARDED_DOUBLE_FULFILLMENT',
      severity: 'ERROR',
      name: 'Payment Webhook Mutation Without Atomic Status Guard',
      regex: /await\s+db\.order\.update\s*\(\s*\{[\s\S]{0,80}?data\s*:\s*\{[\s\S]{0,40}?status\s*:\s*['"]PAID['"](?![\s\S]{0,120}?\bwhere\s*:\s*\{[^}]*status\s*:\s*['"]PENDING['"])/,
      remediation: 'Guard payment updates with an atomic condition (where: { id, status: "PENDING" }) to prevent double fulfillment on duplicate webhook deliveries.'
    }
  ],
  'pdf-document-generation-expert': [
    {
      id: 'PDF_TEMPORARY_DISK_WRITE_SPILL',
      severity: 'ERROR',
      name: 'Temporary PDF Document Written Directly to Disk Path in Serverless Routine',
      regex: /fs\.writeFileSync\s*\(\s*['"]\/tmp\/[^'"]+\.pdf['"]/,
      remediation: 'Do not write temporary PDF files to disk in serverless functions; render directly to an in-memory buffer using renderToBuffer() or pipe streams.'
    },
    {
      id: 'PDF_UNAUTHENTICATED_INVOICE_ENDPOINT',
      severity: 'ERROR',
      name: 'Sensitive PDF Invoice Endpoint Lacking Authentication or Tenant Check',
      regex: /export\s+async\s+function\s+GET\s*\([^)]*req[^)]*\)[\s\S]{0,100}?generateInvoicePdfBuffer\((?![\s\S]{0,250}?\b(?:session|auth|userId|tenantId)\b)/,
      remediation: 'PDF invoice endpoints must authenticate the requesting user and verify tenant authorization before generating and serving documents.'
    }
  ],
  'production-ready-hardener': [
    {
      id: 'HARDENER_PRODUCTION_CONSOLE_LOG_LEAK',
      severity: 'WARN',
      name: 'Debug console.log Statement Leaked in Production Routine',
      regex: /console\.log\s*\(\s*['"](?:DEBUG|TEST|DEV|FIXME):/,
      remediation: 'Remove debug console.log statements before production release; use structured loggers (Pino) at appropriate log levels.'
    },
    {
      id: 'HARDENER_UNPROTECTED_CORS_WILDCARD_ORIGIN',
      severity: 'ERROR',
      name: 'Wildcard CORS Origin (*) Configured Alongside credentials: true',
      regex: /origin\s*:\s*['"]\*['"]\s*,\s*credentials\s*:\s*true/i,
      remediation: 'Do not configure CORS with wildcard origin ("*") combined with credentials: true; specify explicit trusted domain origins.'
    }
  ],
  'seo': [
    {
      id: 'SEO_MULTIPLE_OR_MISSING_H1',
      severity: 'WARN',
      name: 'Multiple <h1> Elements Rendered on Single Page View',
      regex: /<h1[^>]*>[\s\S]{0,100}?<\/h1>[\s\S]{0,250}?<h1\b/i,
      remediation: 'Pages must have exactly one <h1> heading for optimal search engine and accessibility indexing.'
    },
    {
      id: 'SEO_MISSING_CANONICAL_URL_META',
      severity: 'WARN',
      name: 'Next.js Metadata Export Missing Canonical Alternates URL',
      regex: /export\s+const\s+metadata\s*:\s*Metadata\s*=\s*\{(?![\s\S]{0,250}?\b(?:alternates|canonical)\b)[\s\S]{0,250}?\btitle\s*:/,
      remediation: 'Every Next.js page metadata definition must declare an explicit alternates.canonical URL to prevent duplicate content indexing.'
    }
  ],
  'app-promo-media-expert': [
    {
      id: 'PROMO_MEDIA_NON_STANDARD_SCREENSHOT_DIMENSION',
      severity: 'WARN',
      name: 'App Store Screenshot Export With Non-Standard Screen Resolution',
      regex: /(?:width|height)\s*:\s*(?:800|600|1024|768)\s*,\s*(?:width|height)\s*:\s*(?:800|600|1024|768)[\s\S]{0,100}?AppStoreScreenshot/i,
      remediation: 'App Store screenshots must match canonical native device resolutions (e.g., 1290x2796 for 6.7" iPhone, 1242x2688 for 6.5" iPhone).'
    },
    {
      id: 'PROMO_MEDIA_REMOTION_NON_DETERMINISTIC_RANDOM',
      severity: 'ERROR',
      name: 'Nondeterministic Math.random or Date.now In Remotion Composition',
      regex: /const\s+\w+\s*=\s*(?:Math\.random\(\)|Date\.now\(\))[\s\S]{0,200}?useCurrentFrame\(\)/,
      remediation: 'Remotion video timelines must be pure deterministic functions of frame index; use Remotion random(seed) instead of Math.random().'
    }
  ],
  'documentation-site-expert': [
    {
      id: 'DOCS_SKIPPED_HEADING_LEVEL_ORDER',
      severity: 'WARN',
      name: 'Documentation Skips Heading Hierarchy Level (H1 Directly to H3)',
      regex: /^#\s+[^\r\n]+\r?\n+(?:(?!^##\s)[\s\S]){0,400}?^###\s+/m,
      remediation: 'Documentation headings must follow semantic hierarchy order without skipping levels (e.g. # H1 -> ## H2 -> ### H3).'
    },
    {
      id: 'DOCS_UNVALIDATED_UNTYPED_CODE_BLOCK',
      severity: 'WARN',
      name: 'Documentation Code Snippet Contains Lazy Untyped Placeholder',
      regex: /```(?:ts|tsx|typescript)\r?\n[\s\S]{0,100}?\/\/\s*(?:your\s+code\s+here|todo\s+implement)/i,
      remediation: 'Provide 100% concrete, type-safe, runnable code examples in documentation without lazy placeholder comments.'
    }
  ],
  'n8n-automation-expert': [
    {
      id: 'N8N_UNAUTHENTICATED_WEBHOOK_TRIGGER',
      severity: 'ERROR',
      name: 'n8n Webhook Node Configured Without Authentication or Signature Verification',
      regex: /"type"\s*:\s*"n8n-nodes-base\.webhook"[\s\S]{0,120}?"authentication"\s*:\s*"none"/,
      remediation: 'Never deploy public n8n webhooks with authentication: "none"; enforce headerAuth or HMAC signature verification via crypto.timingSafeEqual.'
    },
    {
      id: 'N8N_SQLITE_IN_PRODUCTION_ENV',
      severity: 'ERROR',
      name: 'SQLite Database Configured in Production n8n Environment',
      regex: /DB_TYPE\s*=\s*(?:sqlite|sqlite3)(?![\s\S]{0,80}?test|dev|local)/i,
      remediation: 'Do not use SQLite in production n8n environments; configure PostgreSQL (DB_TYPE=postgresdb) with Redis BullMQ Queue Mode for high concurrency.'
    }
  ],
  'self-healing-cloud-orchestrator': [
    {
      id: 'SELF_HEALING_DIRECT_MAIN_BRANCH_HOTFIX',
      severity: 'ERROR',
      name: 'Automated Hotfix Committed Directly to Main or Production Branch',
      regex: /git\s+(?:checkout\s+(?:main|master|production)|commit)[^\n]*?(?:main|master|production)/,
      remediation: 'Never commit auto-remediation patches directly to main or production branches; isolate changes on hotfix/auto-* branches or ephemeral worktrees.'
    },
    {
      id: 'SELF_HEALING_UNTESTED_HOTFIX_PUSH',
      severity: 'ERROR',
      name: 'Automated Hotfix Pushed to Remote Without Prior Local Test Execution',
      regex: /git\s+push\s+origin\s+hotfix(?![\s\S]{0,200}?\b(?:npm\s+test|vitest|pytest)\b)/,
      remediation: 'Always execute and verify the local test suite (npm test / Vitest) before pushing automated hotfix branches to remote repositories.'
    },
    {
      id: 'PROACTIVE_WATCHER_BLOCKING_SHELL_SLEEP',
      severity: 'ERROR',
      name: 'Blocking Shell Sleep Command Used for Agent Waiting Instead of Schedule Tool',
      regex: /\b(?:sleep\s+\d+|Start-Sleep\s+-(?:Seconds|s)\s+\d+)\b/,
      remediation: 'Never use blocking shell sleep commands to wait for background tasks; schedule an asynchronous timer via the schedule tool and let the reactive wakeup resume turn.'
    },
    {
      id: 'PROACTIVE_WATCHER_UNBOUNDED_CRON_WITHOUT_DAEMON',
      severity: 'WARN',
      name: 'Recurring Cron Schedule Configured Without MaxIterations or IsDaemon Flag',
      regex: /schedule\s*\(\s*\{[\s\S]{0,120}?CronExpression(?![\s\S]{0,120}?\b(?:MaxIterations|IsDaemon)\b)[\s\S]{0,120}?\}\s*\)/,
      remediation: 'Always specify either a finite MaxIterations bound or explicitly set IsDaemon: true when scheduling recurring cron jobs to prevent runaway background tasks.'
    }
  ],
  'brainstorming': [
    {
      id: 'BRAINSTORMING_DIRECT_CODE_GENERATION',
      severity: 'ERROR',
      name: 'Direct Code Implementation Output While in Brainstorming Discovery Mode',
      regex: /(?:export\s+default\s+function\s+\w+\s*\([^)]*\)\s*\{|app\.(?:get|post)\s*\(\s*['"]\/api\/)/,
      remediation: 'Do not output production implementation code while brainstorming mode is active; focus on structured user dialogue, trade-offs, and PRD specifications.'
    },
    {
      id: 'BRAINSTORMING_SPECULATIVE_YAGNI_FEATURE',
      severity: 'WARN',
      name: 'Speculative Enterprise Abstraction Layer Introduced Without Documented Scale',
      regex: /class\s+\w+FactoryBuilderSingletonProvider\b/,
      remediation: 'Avoid speculative abstraction layers or enterprise pattern factories during ideation; adhere to YAGNI and simple baseline architectures.'
    }
  ],
  'prd-architect': [
    {
      id: 'PRD_MISSING_LEGAL_PRIVACY_TRIO',
      severity: 'ERROR',
      name: 'Product Requirements Document Missing Mandatory Legal & Privacy Trio Specification',
      regex: /#\s+Product\s+Requirements\s+Document(?![\s\S]{0,1500}?\b(?:Privacy\s+Policy|Terms\s+(&|and)\s+Conditions|delete-account)\b)/i,
      remediation: 'Every customer-facing PRD must include explicit functional requirements and routes for Privacy Policy (/privacy), Terms & Conditions (/terms), and User Data Deletion (/delete-account).'
    },
    {
      id: 'PRD_MARKETING_BUZZWORD_SLOP',
      severity: 'ERROR',
      name: 'Marketing Buzzword AI Slop Found in Technical Requirements Document',
      regex: /\b(?:revolutionary\s+new\s+paradigm|game-changing\s+platform|unleash\s+the\s+power\s+of|cutting-edge\s+synergy)\b/i,
      remediation: 'Eliminate marketing hype and AI slop from technical specifications; state concrete functional requirements, verifiable SLA numbers, and database schemas.'
    }
  ],
  'session-memory-manager': [
    {
      id: 'SESSION_MEMORY_RAW_CODE_DUMP',
      severity: 'ERROR',
      name: 'Multi-Line Raw Implementation Code Body Dumped into Memory Context Map',
      regex: /CONTEXT_MAP[\s\S]{0,100}?```(?:typescript|javascript|tsx|jsx)[\s\S]{120,}?```/,
      remediation: 'Do not dump full source code blocks into CONTEXT_MAP.md; keep memory maps ultra-compact using file paths and 1-sentence architectural responsibilities.'
    },
    {
      id: 'SESSION_MEMORY_OVERSIZED_CHECKPOINT',
      severity: 'WARN',
      name: 'Handoff Checkpoint YAML Block Exceeds 300-Token Token Efficiency Budget',
      regex: /#\s*CHECKPOINT[\s\S]{1500,}?notes\s*:/,
      remediation: 'Keep session handoff checkpoints ultra-compact (<300 tokens / 1500 characters) to avoid bloating subsequent agent context windows.'
    }
  ],
  'website-design-cloner': [
    {
      id: 'DESIGN_CLONER_HARDCODED_PIXEL_CONTAINER',
      severity: 'ERROR',
      name: 'Hardcoded Desktop Pixel Width on Container Element Without Responsive Breakpoints',
      regex: /(?:style\s*=\s*\{\{\s*width\s*:\s*['"](?:1280px|1440px|1920px|1024px)['"]\s*\}\}|className\s*=\s*['"][^'"]*?\bw-\[(?:1280px|1440px|1920px)\](?![\s\S]{0,80}?(?:max-w|sm:|md:|lg:|xl:)))/,
      remediation: 'Replace hardcoded desktop pixel widths (e.g., 1440px) with responsive Tailwind containers (max-w-7xl, w-full, or container query units) to support all viewport sizes.'
    },
    {
      id: 'DESIGN_CLONER_MONOLITHIC_DIV_SOUP',
      severity: 'WARN',
      name: 'Monolithic Div-Soup Root Lacking Semantic HTML5 Landmarks',
      regex: /export\s+default\s+function\s+[a-zA-Z0-9_]+\s*\([^)]*\)\s*\{[\s\S]{0,100}?return\s*\(\s*<div\b[^>]*>(?:[\s\S]{0,150}?<div\b[^>]*>){4,}(?![\s\S]{0,300}?<main\b|<header\b|<section\b)/,
      remediation: 'Deconstruct cloned pages using semantic HTML5 landmarks (<header>, <nav>, <main>, <section>, <footer>) instead of unsemantic monolithic nested <div> structures.'
    },
    {
      id: 'DESIGN_CLONER_RAW_DOM_DUMP_SLOP',
      severity: 'ERROR',
      name: 'Raw Unmaintained CMS/Vendor DOM Wrapper Dump Instead of Clean Archetype Re-Authoring',
      regex: /class(?:Name)?\s*=\s*['"][^'"]*?\b(?:cms-block-wrap-[a-z0-9_-]+|wp-block-group__inner-container|elementor-element-[a-z0-9]+|sqs-block-content)\b/i,
      remediation: 'Follow Stardust Re-Authoring Invariant: never copy-paste raw source vendor DOM wrappers or legacy CMS classes; re-author clean semantic components from lifted DESIGN.json tokens.'
    },
    {
      id: 'SCREENSHOT_TO_CODE_LOREM_IPSUM_SLOP',
      severity: 'ERROR',
      name: 'AI Slop Dummy Placeholder Text Generated in Visual Component',
      regex: /\b(?:Lorem\s+ipsum|lorem\s+ipsum|Sample\s+Text|Insert\s+Text\s+Here|placeholder\s+title)\b/i,
      remediation: 'Never output generic placeholder dummy copy in generated UI components; faithfully extract and render the real text and tabular data from the mockup.'
    },
    {
      id: 'SCREENSHOT_TO_CODE_HARDCODED_VIEWPORT_WIDTH',
      severity: 'WARN',
      name: 'Rigid Hardcoded Viewport Width Used Instead of Responsive Container',
      regex: /style\s*=\s*\{\{\s*width\s*:\s*['"](?:1440|1920|1280)px['"]\s*\}\}|class(?:Name)?\s*=\s*['"][^'"]*w-\[(?:1440|1920|1280)px\][^'"]*['"]/,
      remediation: 'Avoid hardcoded pixel desktop container widths; use fluid responsive classes (w-full max-w-7xl mx-auto) and container queries (@container).'
    },
    {
      id: 'VIDEO_CLONER_HARDCODED_EASE_IN_OUT_OVERRIDE',
      severity: 'WARN',
      name: 'Generic easeInOut Timing Used on Cloned Spatial Motion Component',
      regex: /transition\s*:\s*\{\s*ease\s*:\s*['"]easeInOut['"]\s*,\s*duration\s*:\s*\d+(?:\.\d+)?\s*\}/,
      remediation: 'Use physical harmonic spring parameters ({ type: "spring", stiffness, damping, mass }) fitted from video keyframes instead of generic easeInOut transitions.'
    },
    {
      id: 'VIDEO_CLONER_MISSING_REDUCED_MOTION_GUARD',
      severity: 'WARN',
      name: 'Framer Motion Spring Component Missing Accessibility Reduced-Motion Guard',
      regex: /<motion\.[a-z0-9]+\b(?![\s\S]{0,250}?\b(?:useReducedMotion|prefers-reduced-motion|shouldReduceMotion)\b)[\s\S]{0,150}?animate\s*=\s*\{/,
      remediation: 'Wrap motion animations in a reduced-motion check (useReducedMotion()) to respect user accessibility preferences (WCAG 2.2 AA).'
    }
  ],
  'zero-to-prod-orchestrator': [
    {
      id: 'ORCHESTRATOR_SKIPPED_PHASE_GATE',
      severity: 'ERROR',
      name: 'Production Deployment Invoked While Skipping Verification or Test Phase Gates',
      regex: /(?:phase\s*:\s*['"](?:8|deploy|production)['"]|deployToProduction\s*\()[\s\S]{0,120}?(?:skipTests\s*:\s*true|runVerification\s*:\s*false|bypassAudit\s*:\s*true)/,
      remediation: 'Never skip testing (Phase 6) or hardening (Phase 7) before production deployment (Phase 8); all verification gates must run to completion.'
    },
    {
      id: 'ORCHESTRATOR_UNPRUNED_FANOUT_PAYLOAD',
      severity: 'WARN',
      name: 'Subagent Invocation Payload Dumps Full Session Transcript Instead of Targeted Slice',
      regex: /invoke_subagent\s*\(\s*\{[\s\S]{0,100}?prompt\s*:\s*(?:conversationHistory|transcript|JSON\.stringify\s*\(\s*session\s*\))/,
      remediation: 'Prune subagent context payloads during Fan-Out to targeted task slices (CONTEXT_MAP.md slice) rather than dumping full conversation history or transcripts.'
    }
  ]
});
