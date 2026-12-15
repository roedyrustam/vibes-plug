/**
 * Backend, Systems & API Guardrails
 * Domain-scoped deterministic AST/Regex guardrails (29 skills).
 */
export const BACKEND_GUARD_RULES = Object.freeze({
  'rust-programming-expert': [
    {
      id: 'RUST_UNSAFE_WITHOUT_SAFETY_DOC',
      severity: 'ERROR',
      name: 'Undocumented unsafe Block in Rust',
      regex: /(?!\/\/\s*SAFETY:[\s\S]{0,120})\bunsafe\s*\{/,
      remediation: 'Every unsafe block in Rust 2024 must be preceded by a // SAFETY: comment proving pointer validity, aliasing, and lifetime invariants.'
    },
    {
      id: 'RUST_UNWRAP_IN_PRODUCTION',
      severity: 'WARN',
      name: 'Unhandled .unwrap() Call in Rust',
      regex: /\.unwrap\s*\(\s*\)/,
      remediation: 'Propagate errors idiomatically with the ? operator and thiserror/anyhow context instead of panicking via .unwrap().'
    },
    {
      id: 'RUST_LEGACY_AXUM_COLON_ROUTE_PARAM',
      severity: 'WARN',
      name: 'Legacy Axum 0.7 :param Route Syntax Used Instead of Axum 0.8 {param}',
      regex: /\.route\s*\(\s*["']\/[^"']*:[a-zA-Z_]\w*[^"']*["']/,
      remediation: 'Update Axum 0.8 route path parameters from legacy ":id" syntax to brace syntax "{id}" (e.g., .route("/api/v1/accounts/{id}", get(handler))).'
    }
  ],
  'go-programming-expert': [
    {
      id: 'GO_SWALLOWED_ERROR',
      severity: 'ERROR',
      name: 'Ignored Error Return in Go (_ = err)',
      regex: /\b_\s*=\s*\w+\s*\(|,\s*_\s*:?=\s*\w+\.\w+\(/,
      remediation: 'Explicitly check if err != nil and wrap with fmt.Errorf("context: %w", err).'
    },
    {
      id: 'GO_UNBOUNDED_GOROUTINE',
      severity: 'WARN',
      name: 'Goroutine Launched Without Context Cancellation',
      regex: /\bgo\s+func\s*\(\s*\)\s*\{(?![\s\S]{0,200}?\bctx\.Done\(\))/m,
      remediation: 'Bind concurrent goroutines to context.Context cancellation or errgroup.WithContext(ctx) to prevent goroutine leaks.'
    },
    {
      id: 'GO_HTTP_LISTEN_WITHOUT_TIMEOUTS',
      severity: 'ERROR',
      name: 'Direct http.ListenAndServe Call Without ReadHeaderTimeout / ReadTimeout (Slowloris Risk)',
      regex: /\bhttp\.ListenAndServe\s*\(/,
      remediation: 'Configure &http.Server{ Addr, Handler, ReadHeaderTimeout: 5*time.Second, ReadTimeout: 15*time.Second, WriteTimeout: 30*time.Second } instead of bare http.ListenAndServe.'
    }
  ],
  'python-programming-expert': [
    {
      id: 'PYTHON_PYDANTIC_V1_DEPRECATED',
      severity: 'ERROR',
      name: 'Deprecated Pydantic v1 Method (.dict / .parse_obj / @validator)',
      regex: /\.(?:parse_obj|parse_raw)\s*\(|@validator\s*\(/,
      remediation: 'Upgrade to Pydantic v2 APIs: use .model_dump(), .model_validate(), .model_validate_json(), and @field_validator.'
    },
    {
      id: 'PYTHON_MUTABLE_DEFAULT_ARG',
      severity: 'ERROR',
      name: 'Mutable Default Argument in Python Function',
      regex: /\bdef\s+\w+\s*\([^)]*=\s*(?:\[\s*\]|\{\s*\})/,
      remediation: 'Use None as default and initialize mutable list/dict inside the function body, or use dataclasses.field(default_factory=...).'
    },
    {
      id: 'PYTHON_BLOCKING_IO_IN_ASYNC_DEF',
      severity: 'ERROR',
      name: 'Blocking requests.get/post or time.sleep Called Inside async def Function',
      regex: /\basync\s+def\s+\w+[\s\S]{0,300}?\b(?:requests\.(?:get|post|put|delete)|time\.sleep)\s*\(/,
      remediation: 'Never block the asyncio event loop with requests.* or time.sleep() inside async def; use httpx.AsyncClient and await asyncio.sleep().'
    }
  ],
  'graphql-apollo-expert': [
    {
      id: 'GRAPHQL_PROD_INTROSPECTION_ENABLED',
      severity: 'WARN',
      name: 'GraphQL Introspection Explicitly Enabled',
      regex: /\bintrospection\s*:\s*true\b/,
      remediation: 'Set introspection: false in production (or gate behind authenticated developer roles) and enforce query depth/complexity limits.'
    },
    {
      id: 'GRAPHQL_RESOLVER_N_PLUS_ONE_QUERY',
      severity: 'WARN',
      name: 'Direct Database Lookup Inside Field Resolver Without DataLoader',
      regex: /@ResolveField\s*\([^)]*\)[\s\S]{0,240}?\.(?:findUnique|findFirst|findMany|findOne|query)\s*\(/,
      remediation: 'Batch nested @ResolveField lookups through a request-scoped DataLoader instance to eliminate N+1 database queries.'
    }
  ],
  'event-driven-architect': [
    {
      id: 'EDA_DUAL_WRITE_BROKER_IN_DB_TX',
      severity: 'ERROR',
      name: 'Direct Message Broker Publish Inside Database Transaction (Dual-Write Anomaly)',
      regex: /db\.transaction\s*\([\s\S]{0,500}?\b(?:kafkaProducer\.send|producer\.send|channel\.publish|rabbit\.publish)\s*\(/,
      remediation: 'Never publish directly to a message broker inside a DB transaction; insert into outbox_events in the same SQL transaction and relay asynchronously.'
    },
    {
      id: 'EDA_OUTBOX_POLL_WITHOUT_SKIP_LOCKED',
      severity: 'WARN',
      name: 'Outbox Table Polling Query Missing FOR UPDATE SKIP LOCKED',
      regex: /SELECT[\s\S]{0,200}?FROM\s+outbox_events[\s\S]{0,160}?WHERE\s+status\s*=\s*['"]PENDING['"](?![\s\S]{0,120}?FOR\s+UPDATE\s+SKIP\s+LOCKED)/i,
      remediation: 'Append FOR UPDATE SKIP LOCKED when polling outbox_events so concurrent relay workers never publish duplicate events.'
    }
  ],
  'domain-driven-design-expert': [
    {
      id: 'DDD_INFRASTRUCTURE_IMPORT_IN_DOMAIN',
      severity: 'ERROR',
      name: 'ORM or HTTP Framework Imported Inside Pure Domain Layer',
      regex: /\/\/\s*src\/domain\/[\s\S]{0,240}?import\s+[\s\S]{0,80}?from\s+['"](?:@prisma\/client|drizzle-orm|typeorm|express|hono|next\/server)['"]/,
      remediation: 'Keep src/domain/ 100% pure: move ORM mappers and HTTP adapters to src/infrastructure/ and depend only on domain interfaces.'
    },
    {
      id: 'DDD_FLOAT_NUMBER_CURRENCY_VO',
      severity: 'WARN',
      name: 'Floating-Point number Used for Monetary Value Object Amount',
      regex: /class\s+Money\b[\s\S]{0,200}?\bamount\s*:\s*number\b/,
      remediation: 'Represent monetary amounts in Value Objects as bigint minor units (amountMinor: bigint) to eliminate IEEE-754 rounding drift.'
    }
  ],
  'api-gateway-proxy-expert': [
    {
      id: 'PROXY_SPOOFABLE_XFF_FIRST_HOP',
      severity: 'WARN',
      name: 'Spoofable Leftmost X-Forwarded-For Hop Used for Client IP',
      regex: /headers(?:\.get)?\s*\(\s*['"]x-forwarded-for['"]\s*\)[\s\S]{0,40}?\.split\s*\(\s*['"],['"]\s*\)\s*\[\s*0\s*\]/i,
      remediation: 'Do not trust the leftmost X-Forwarded-For entry directly; parse right-to-left skipping only verified trusted proxy CIDR hops.'
    },
    {
      id: 'PROXY_SSE_BUFFERING_ON',
      severity: 'ERROR',
      name: 'NGINX proxy_buffering on Configured on Streaming Location',
      regex: /location\s+[^\n{]*(?:stream|sse|events)[^\n{]*\{[\s\S]{0,300}?proxy_buffering\s+on\s*;/i,
      remediation: 'Set proxy_buffering off; and proxy_cache off; on SSE and AI streaming locations so chunks flush immediately.'
    }
  ],
  'async-queue-temporal-expert': [
    {
      id: 'BULLMQ_MISSING_MAX_RETRIES_NULL',
      severity: 'ERROR',
      name: 'BullMQ ioredis Connection Created Without maxRetriesPerRequest: null',
      regex: /new\s+Redis\s*\([^)]*\)\s*;[\s\S]{0,180}?new\s+(?:Queue|Worker)\b(?![\s\S]{0,180}?maxRetriesPerRequest\s*:\s*null)/,
      remediation: 'Configure new Redis(url, { maxRetriesPerRequest: null }) on all ioredis instances shared with BullMQ Workers and Queues.'
    },
    {
      id: 'TEMPORAL_NON_DETERMINISTIC_WORKFLOW_API',
      severity: 'ERROR',
      name: 'Non-Deterministic Date.now() or Math.random() Inside Temporal Workflow',
      regex: /from\s+['"]@temporalio\/workflow['"][\s\S]{0,600}?\b(?:Math\.random|process\.env)\b/,
      remediation: 'Never call Math.random() or read process.env directly inside a @temporalio/workflow file; move non-deterministic calls into Activities.'
    }
  ],
  'bun-runtime-expert': [
    {
      id: 'BUN_SQL_UNSAFE_INTERPOLATION',
      severity: 'ERROR',
      name: 'Unparameterized String Concatenation in Bun sql.unsafe() Call',
      regex: /\bsql\.unsafe\s*\(\s*`[^`]*\$\{/,
      remediation: 'Use Bun tagged template parameterization (await sql`SELECT * FROM users WHERE id = ${id}`) instead of interpolating values into sql.unsafe().'
    },
    {
      id: 'BUN_SERVE_RAW_ERROR_MESSAGE_LEAK',
      severity: 'WARN',
      name: 'Raw error.message Interpolated in Bun.serve HTTP 500 Response',
      regex: /new\s+Response\s*\(\s*`Internal Server Error:\s*\$\{error\.message\}`/,
      remediation: 'Log internal errors on the server and return a structured RFC 9457 Problem Details JSON response without leaking error.message.'
    }
  ],
  'cloudflare-workers-expert': [
    {
      id: 'CF_D1_UNBOUND_INTERPOLATED_SQL',
      severity: 'ERROR',
      name: 'Unparameterized Template String Passed to Cloudflare D1 .prepare() / .exec()',
      regex: /\.DB\.(?:prepare|exec)\s*\(\s*`[^`]*\$\{/,
      remediation: 'Always use positional "?" placeholders with .prepare("SELECT ... WHERE id = ?").bind(id) on Cloudflare D1 to prevent SQL injection.'
    },
    {
      id: 'CF_HONO_OBJECT_SPREAD_LOSING_FETCH',
      severity: 'ERROR',
      name: 'Spreading Hono Instance ({ ...app, queue }) Loses Prototype app.fetch Handler',
      regex: /export\s+default\s+\{\s*\.\.\.app\s*,/,
      remediation: 'Export { fetch: app.fetch, queue(batch, env, ctx) { ... } } instead of spreading { ...app } so the Hono fetch prototype method is preserved.'
    }
  ],
  'wasm-edge-computing-expert': [
    {
      id: 'WASM_UNBOUNDED_MEMORY_WITHOUT_MAXIMUM',
      severity: 'WARN',
      name: 'WebAssembly.Memory Instantiated Without Explicit maximum Page Limit',
      regex: /new\s+WebAssembly\.Memory\s*\(\s*\{\s*initial\s*:\s*\d+\s*\}\s*\)/,
      remediation: 'Specify an explicit maximum page cap in new WebAssembly.Memory({ initial, maximum }) to prevent unbounded linear memory growth.'
    },
    {
      id: 'WASM_SYNC_INSTANTIATE_ON_MAIN_THREAD',
      severity: 'WARN',
      name: 'Synchronous new WebAssembly.Instance / Module Compilation on Main Thread',
      regex: /\bnew\s+WebAssembly\.(?:Instance|Module)\s*\(/,
      remediation: 'Compile and instantiate WASM asynchronously via WebAssembly.instantiateStreaming() inside a dedicated Web Worker.'
    }
  ],
  'api-design-expert': [
    {
      id: 'API_DESIGN_RAW_ERROR_MESSAGE_LEAK',
      severity: 'WARN',
      name: 'API Error Response Leaking Raw Error Message Instead of RFC 9457',
      regex: /res\.status\s*\(\s*(?:500|400|404|422)\s*\)\.json\s*\(\s*\{\s*(?:error|message)\s*:\s*err\.message\s*\}\s*\)/,
      remediation: 'Wrap error responses in RFC 9457 Problem Details ({ type, title, status, detail }) and avoid leaking raw err.message or stack traces.'
    },
    {
      id: 'API_DESIGN_MISSING_IDEMPOTENCY_KEY_ON_MUTATION',
      severity: 'WARN',
      name: 'Payment/Mutation Route Handler Missing Idempotency-Key Check',
      regex: /app\.post\s*\(\s*['"]\/(?:api\/v\d+\/)?(?:payments|charges|transfers|payouts)['"][\s\S]{0,250}?\((?:req|request),\s*(?:res|response)\)[\s\S]{0,250}?\{(?![\s\S]{0,300}?idempotency-key)/i,
      remediation: 'Verify and validate the Idempotency-Key header on critical mutation and financial transaction endpoints.'
    }
  ],
  'spec-driven-development-expert': [
    {
      id: 'SPEC_DRIVEN_UNVALIDATED_REQUEST_BODY',
      severity: 'WARN',
      name: 'Route Handler Consuming Request Body Without Schema Parse',
      regex: /(?:const|let)\s+\w+\s*=\s*await\s+req\.json\(\);(?![\s\S]{0,150}?\.(?:parse|safeParse)\()/,
      remediation: 'Parse request payloads through generated TypeSpec / Zod contract schemas (.parse(body)) before accessing entity properties.'
    },
    {
      id: 'SPEC_DRIVEN_TYPE_CAST_BYPASS',
      severity: 'ERROR',
      name: 'Contract Specification Bypassed With Force Type-Casting',
      regex: /\bas\s+unknown\s+as\s+[A-Z]\w*|\bas\s+any\b/,
      remediation: 'Do not bypass generated OpenAPI / TypeSpec type contracts with "as any" or "as unknown as T"; ensure data conform to schemas.'
    }
  ],
  'cron-scheduler-expert': [
    {
      id: 'CRON_SCHEDULE_WITHOUT_IDEMPOTENCY_KEY',
      severity: 'WARN',
      name: 'Repeatable / Cron Job Added Without Deterministic jobId Deduplication',
      regex: /scheduledQueue\.add\s*\(\s*['"][^'"]+['"]\s*,\s*\{[^}]*\}\s*,\s*\{(?![\s\S]{0,150}?\bjobId\s*:)/,
      remediation: 'Declare a deterministic jobId on repeatable BullMQ/cron jobs to prevent duplicate execution across service restarts.'
    },
    {
      id: 'CRON_SCHEDULE_UNLOCKED_EXECUTION',
      severity: 'WARN',
      name: 'Cron Job Handler Mutating State Without Distributed Mutex Lock',
      regex: /export\s+async\s+function\s+GET\s*\([^)]*\)[\s\S]{0,150}?performDailyCleanup\s*\((?![\s\S]{0,250}?\b(?:acquireCronLock|cron-lock|NX|pg_try_advisory_lock)\b)/,
      remediation: 'Acquire a distributed lock (e.g. acquireCronLock or SET NX) before executing state mutations inside cron API endpoints.'
    }
  ],
  'autonomous-api-drift-healer': [
    {
      id: 'API_DRIFT_SILENT_FIELD_DELETION',
      severity: 'ERROR',
      name: 'Silent Deletion of Legacy Schema Field Without Deprecation Telemetry',
      regex: /delete\s+normalized\[rule\.legacyField\];(?![\s\S]{0,100}?\b(?:driftedFields|deprecated|Sunset)\b)/,
      remediation: 'Do not silently delete legacy API fields in adapters without recording drift telemetry and emitting Sunset/Deprecation headers.'
    },
    {
      id: 'API_DRIFT_UNVALIDATED_PAYLOAD_NORMALIZATION',
      severity: 'WARN',
      name: 'API Payload Normalization Casting Return to "as any" Without Schema Verification',
      regex: /export\s+function\s+adaptLegacyPayload[\s\S]{0,100}?as\s+any\b/,
      remediation: 'Do not cast normalized payloads to "as any"; validate normalized responses against the target Zod/TypeSpec schema to preserve contract safety.'
    }
  ],
  'composable-mach-architect': [
    {
      id: 'MACH_CROSS_SERVICE_DB_JOIN',
      severity: 'ERROR',
      name: 'Direct Cross-Service Database Join Across Microservice Boundaries',
      regex: /FROM\s+\w+\.\w+[\s\S]{0,100}?JOIN\s+(?:foreign_|remote_|external_)\w+\.\w+/i,
      remediation: 'Enforce database-per-service isolation in MACH topologies; services must communicate via versioned APIs or event choreography rather than direct database joins.'
    },
    {
      id: 'MACH_PRESENTATION_DIRECT_ORM_ACCESS',
      severity: 'ERROR',
      name: 'Direct Backend Database ORM Instantiation in Client/Presentation Component',
      regex: /['"]use client['"][\s\S]{0,200}?\b(?:new\s+PrismaClient|drizzle\(|createClient\()/i,
      remediation: 'Presentation layers must consume headless APIs or BFF endpoints; instantiating database ORM clients directly in client components is strictly prohibited.'
    }
  ],
  'js-backend-expert': [
    {
      id: 'JS_BACKEND_UNHANDLED_RAW_BODY_ACCESS',
      severity: 'WARN',
      name: 'Direct Mutation Body Access Without Prior Schema Parsing or Validation',
      regex: /app\.(?:post|put|patch)\s*\(\s*['"][^'"]+['"]\s*,\s*async\s*\([^)]*\)\s*=>\s*\{[\s\S]{0,100}?const\s+\w+\s*=\s*req\.body(?![\s\S]{0,150}?\b(?:parse|validate|safeParse|validateBody)\b)/,
      remediation: 'Validate incoming request bodies with a schema parser (e.g. schema.parse(req.body) or zValidator) before accessing properties.'
    },
    {
      id: 'JS_BACKEND_MISSING_GRACEFUL_SHUTDOWN',
      severity: 'WARN',
      name: 'Express / Node HTTP Server Listening Without SIGTERM Graceful Shutdown Handler',
      regex: /app\.listen\s*\(\s*(?:port|\d+)[^)]*\)(?![\s\S]{0,400}?\bprocess\.on\s*\(\s*['"](?:SIGTERM|SIGINT)['"]\b)/,
      remediation: 'Register graceful shutdown handlers (process.on("SIGTERM", ...)) to close database connections and finish in-flight HTTP requests gracefully.'
    }
  ],
  'fullstack-expert': [
    {
      id: 'FULLSTACK_UNVALIDATED_CLIENT_INPUT_PERSISTENCE',
      severity: 'ERROR',
      name: 'Unvalidated Input Directly Passed to Database Mutation',
      regex: /export\s+async\s+function\s+create(?:User|Order|Item)\s*\(\s*input\s*:\s*any\s*\)[\s\S]{0,100}?\bdb\.(?:insert|create)\(/,
      remediation: 'Fullstack mutation routines must validate input payloads with Zod or TypeSpec before database insertion; avoid input: any.'
    },
    {
      id: 'FULLSTACK_UNPROTECTED_SUPERADMIN_EXPORT',
      severity: 'ERROR',
      name: 'SuperAdmin Dashboard View Exported Without RBAC/MFA Guard',
      regex: /export\s+default\s+function\s+SuperAdmin(?:Dashboard|Panel)\s*\([^)]*\)\s*\{(?![\s\S]{0,250}?\b(?:checkSuperAdmin|requireRole|useSession)\b)/,
      remediation: 'Super-admin dashboard views must be guarded with explicit RBAC/MFA checks (e.g. checkSuperAdmin or requireRole).'
    }
  ],
  'typescript-expert': [
    {
      id: 'TS_EXPERT_PROHIBITED_TS_IGNORE',
      severity: 'ERROR',
      name: 'Prohibited @ts-ignore Comment Suppressing TypeScript Diagnostic',
      regex: /\/\/\s*@ts-ignore\b/,
      remediation: 'Do not use // @ts-ignore to suppress errors; resolve the underlying type mismatch or use // @ts-expect-error with a descriptive justification.'
    },
    {
      id: 'TS_EXPERT_UNSAFE_TYPE_ASSERTION_AS_ANY',
      severity: 'ERROR',
      name: 'Unsafe Type Assertion Casting Expression to "as any"',
      regex: /\bas\s+any\b/,
      remediation: 'Avoid unsafe type assertions (as any); use unknown with type guards or parse payloads with Zod schemas.'
    }
  ],
  'openapi-swagger-codegen-expert': [
    {
      id: 'OPENAPI_OPERATION_MISSING_OPERATION_ID',
      severity: 'WARN',
      name: 'OpenAPI Endpoint Operation Missing Unique operationId',
      regex: /(?:get|post|put|delete|patch)\s*:\s*\n(?![\s\S]{0,100}?\boperationId\s*:)/,
      remediation: 'Every OpenAPI path operation must declare a unique operationId to ensure deterministic SDK codegen.'
    },
    {
      id: 'OPENAPI_MANUAL_UNTYPED_FETCH_CALL',
      severity: 'WARN',
      name: 'Manual Untyped fetch() Call to OpenAPI Endpoint Without Generated SDK',
      regex: /const\s+res\s*=\s*await\s+fetch\s*\(\s*['"]\/api\/[a-zA-Z0-9_-]+['"]\s*\);(?![\s\S]{0,100}?\b(?:as\s+ApiResponse|schema\.parse)\b)/,
      remediation: 'Do not write raw untyped fetch() calls for OpenAPI endpoints; consume typed SDK clients generated via openapi-fetch or Orval.'
    }
  ],
  'scalability-clean-code': [
    {
      id: 'CLEAN_CODE_EXCESSIVE_METHOD_PARAMS',
      severity: 'WARN',
      name: 'Method Parameter Count Exceeds Clean Code Arity Limit (>= 5 Parameters)',
      regex: /function\s+[a-zA-Z0-9_]+\s*\(\s*(?:\w+\s*:\s*[^,)]+,\s*){4,}\w+\s*:\s*[^,)]+\s*\)/,
      remediation: 'Functions with 4 or more parameters violate clean code principles; bundle arguments into a typed Parameter Object (e.g. { user, options, context }).'
    },
    {
      id: 'CLEAN_CODE_ZOMBIE_COMMENTED_BLOCK',
      severity: 'WARN',
      name: 'Commented-Out Zombie Code Block Detected',
      regex: /\/\/\s*(?:const|let|var|function|class|import)\s+[a-zA-Z0-9_]+/,
      remediation: 'Purge commented-out zombie code permanently; rely on Git history for code retrieval instead of cluttering active files.'
    }
  ],
  'ephemeral-wasm-sandbox-executor': [
    {
      id: 'WASM_SANDBOX_MISSING_FUEL_LIMIT',
      severity: 'ERROR',
      name: 'WASM Sandbox Invocation Missing Explicit Fuel Limit or Timeout',
      regex: /(?:extism|wasmtime|wasmRunner)\.call\s*\([^)]*\)(?![\s\S]{0,200}?\b(?:fuel|maxFuel|fuelUnits|timeoutMs)\b)/,
      remediation: 'Set an explicit fuel unit limit or strict timeout (<= 500ms) on WASM sandbox executions to prevent CPU exhaustion and infinite loops.'
    },
    {
      id: 'WASM_SANDBOX_UNROLLBACKED_SQL_MUTATION',
      severity: 'WARN',
      name: 'PGlite WASM Dry-Run Query Executed Without Transaction Rollback',
      regex: /await\s+db\.query\s*\(\s*['"](?:CREATE|ALTER|DROP|INSERT|UPDATE)\b[\s\S]{0,200}?(?!await\s+db\.query\s*\(\s*['"]ROLLBACK)/,
      remediation: 'Wrap ephemeral database dry-runs in an explicit BEGIN ... ROLLBACK transaction block to guarantee zero persistent mutations.'
    }
  ],
  'legacy-code-translator': [
    {
      id: 'LEGACY_IN_PLACE_OVERWRITE_DESTRUCTION',
      severity: 'ERROR',
      name: 'Legacy File Overwritten In-Place or Deleted Before Parity Verified',
      regex: /(?:fs\.unlinkSync|fs\.rmSync|rimraf)\s*\([^)]*(?:\.legacy|\.old|\.bak)\b/,
      remediation: 'Do not delete or overwrite legacy source files prematurely; preserve original implementations side-by-side until 100% parity is verified.'
    },
    {
      id: 'LEGACY_SHADOW_EXECUTION_UNLOGGED_DISCREPANCY',
      severity: 'WARN',
      name: 'Shadow Testing Harness Lacks Discrepancy Logging Callback',
      regex: /executeWithShadowTesting\s*\([^)]*,\s*(?:\(\)\s*=>\s*\{\}|null|undefined)\s*\)/,
      remediation: 'Always provide an onDiscrepancy callback to shadow execution harnesses to log and alert on parity differences between legacy and modern code.'
    }
  ],
  'living-codebase-ast-graph': [
    {
      id: 'AST_GRAPH_REGEX_FOR_SEMANTIC_ANALYSIS',
      severity: 'WARN',
      name: 'Regex Text Scanning Used for Code Semantics Instead of Native Compiler AST',
      regex: /(?:const|let|var)\s+\w+\s*=\s*code\.match\s*\(\s*\/(?:function|class|interface)\s+\[a-zA-Z0-9_\]\+\//,
      remediation: 'Never use regex text scanning to resolve symbol definitions or caller references; utilize native compiler AST parsers (ts.createProgram, ast.parse, syn).'
    },
    {
      id: 'AST_GRAPH_UNCHECKED_CIRCULAR_DEPENDENCY',
      severity: 'ERROR',
      name: 'Topological Sort Executed Without Tarjan Cycle Detection Gate',
      regex: /topologicalSort\s*\([^)]*\)(?![\s\S]{0,150}?\b(?:hasCycle|isAcyclic|tarjan|detectCycles)\b)/,
      remediation: 'Always execute cycle detection (Tarjan SCC) before running topological sort on dependency graphs to avoid infinite recursion on circular dependencies.'
    }
  ],
  'monorepo-architect': [
    {
      id: 'MONOREPO_NON_WORKSPACE_INTERNAL_DEPENDENCY',
      severity: 'WARN',
      name: 'Internal Monorepo Package Reference Using Hardcoded Semver Instead of workspace:*',
      regex: /"@(?:myapp|repo|acme)\/[a-zA-Z0-9_-]+"\s*:\s*['"](?:\^|~)?\d+\.\d+\.\d+['"]/,
      remediation: 'Use the "workspace:*" or "workspace:^" protocol for internal package dependencies in pnpm/turborepo monorepos instead of hardcoded npm versions.'
    },
    {
      id: 'MONOREPO_TURBO_MISSING_TASK_DEPENDS_ON',
      severity: 'WARN',
      name: 'Turborepo Build Task Missing Topological ^build Dependency',
      regex: /"build"\s*:\s*\{(?![\s\S]{0,120}?"dependsOn"\s*:\s*\[[^\]]*"\^build"[^\]]*\])/,
      remediation: 'Monorepo build tasks in turbo.json must declare "dependsOn": ["^build"] to guarantee that dependent packages are compiled in topological order.'
    }
  ],
  'mvc-expert': [
    {
      id: 'MVC_CONTROLLER_DIRECT_ECHO_HTML',
      severity: 'ERROR',
      name: 'HTML Rendered Directly With echo in Controller Layer',
      regex: /class\s+\w+Controller\b[\s\S]{0,350}?\b(?:echo\s+['"]<|print\s+['"]<)/,
      remediation: 'Controllers must never echo HTML directly; delegate presentation rendering to View templates (e.g. render_view("users/index", $data)).'
    },
    {
      id: 'MVC_RAW_MYSQLI_OR_UNPREPARED_QUERY',
      severity: 'ERROR',
      name: 'Raw mysqli_query or SQL Concatenation Detected in Model',
      regex: /(?:mysqli_query\s*\(|mysql_query\s*\(|\$db->query\s*\(\s*['"]\s*SELECT[^\n'"]*\.\s*\$)/i,
      remediation: 'Never use raw mysqli_query or string concatenation in queries; use PDO prepared statements with bound parameters to prevent SQL injection.'
    }
  ],
  'structured-output-contracts': [
    {
      id: 'STRUCTURED_OUTPUT_LOOSE_MARKDOWN_REGEX',
      severity: 'ERROR',
      name: 'Structured Data Extracted via Fragile Markdown Regex Instead of Schema Parser',
      regex: /const\s+\w+\s*=\s*JSON\.parse\s*\(\s*rawText\.replace\s*\(\s*\/```(?:json)?\//,
      remediation: 'Use native grammar-constrained decoding (response_format: { type: "json_schema", strict: true }) or Zod schema parsers instead of fragile markdown regex replacements.'
    },
    {
      id: 'STRUCTURED_OUTPUT_SCHEMA_MISSING_ADDITIONAL_PROPERTIES_FALSE',
      severity: 'WARN',
      name: 'JSON Schema Contract Missing additionalProperties: false Guard',
      regex: /\{\s*type\s*:\s*['"]object['"]\s*,\s*(?![\s\S]{0,120}?\badditionalProperties\s*:\s*false\b)properties\s*:/,
      remediation: 'Always declare additionalProperties: false in structured output JSON Schema contracts to reject hallucinated or injected payload properties.'
    }
  ],
  'web-game-engine-expert': [
    {
      id: 'GAME_ENGINE_VARIABLE_DELTA_PHYSICS',
      severity: 'ERROR',
      name: 'Variable requestAnimationFrame Delta Passed Directly to Physics Step',
      regex: /(?:physics|world|physicsWorld)\.step\s*\(\s*(?:deltaTime|delta|dt|frameTime)\s*\)(?![\s\S]{0,60}?accumulator)/,
      remediation: 'Never pass variable frame delta time directly to physics.step(); use a fixed-timestep accumulator loop with interpolation alpha to eliminate physics tunneling and jitter on 120/144Hz displays.'
    },
    {
      id: 'GAME_ENGINE_HEAP_ALLOCATION_IN_RENDER_LOOP',
      severity: 'WARN',
      name: 'Heap Allocation (Vector3/Quaternion) Instantiated in Render Loop',
      regex: /(?:requestAnimationFrame|function\s+animate|function\s+render|useFrame\s*\(\s*\([^)]*\)\s*=>)\s*\{[\s\S]{0,150}?\bnew\s+(?:THREE\.)?(?:Vector3|Quaternion|Matrix4|Color)\s*\(/,
      remediation: 'Avoid allocating new Vector3, Quaternion, or Matrix4 objects inside the animation tick; pre-allocate scratch instances in module scope or an object pool to prevent GC stalls.'
    }
  ],
  'ai-cloud-sandbox-expert': [
    {
      id: 'SANDBOX_SSRF_METADATA_EGRESS',
      severity: 'ERROR',
      name: 'Cloud Metadata or Loopback IP Allowed in Agent Sandbox Egress Allowlist',
      regex: /(?:egressAllowlist|allowedHosts|allowlist)\s*[:=]\s*\[[^\]]*(?:169\.254\.169\.254|metadata\.google\.internal|127\.0\.0\.1)[^\]]*\]/i,
      remediation: 'Block RFC1918, loopback, and cloud metadata endpoints (169.254.169.254, metadata.google.internal) from agent sandbox egress allowlists.'
    },
    {
      id: 'SANDBOX_HOST_ENV_PASSTHROUGH',
      severity: 'ERROR',
      name: 'Host process.env Passed Directly Into Cloud MicroVM Sandbox',
      regex: /(?:Sandbox\.create|createSandbox|daytona\.\w+|modal\.\w+)\s*\([^)]*\benvs?\s*:\s*process\.env\b/,
      remediation: 'Never pass host process.env into untrusted AI sandboxes; inject only scoped, short-lived credentials through a host-side broker.'
    },
    {
      id: 'SANDBOX_UNBOUNDED_EXEC_TIMEOUT',
      severity: 'WARN',
      name: 'Unbounded Execution Timeout Configured for Cloud Sandbox',
      regex: /(?:Sandbox|sandbox|execPolicy)[\s\S]{0,120}?\btimeout(?:Ms)?\s*:\s*(?:0|Infinity|null)\b/,
      remediation: 'Enforce strict wall-clock timeouts (<= 60,000ms per command, <= 15m TTL) on every cloud sandbox execution.'
    }
  ]
});
