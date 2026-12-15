/**
 * Frontier AI, LLM & MCP Guardrails
 * Domain-scoped deterministic AST/Regex guardrails (33 skills).
 */
export const AI_MCP_GUARD_RULES = Object.freeze({
  'mcp-server-architect': [
    {
      id: 'MCP_STDIO_CONSOLE_LOG_CORRUPTION',
      severity: 'ERROR',
      name: 'stdout Pollution via console.log in MCP Stdio Transport',
      regex: /StdioServerTransport[\s\S]{0,400}?console\.log\s*\(/m,
      remediation: 'Never write diagnostic logs to stdout (console.log) in MCP stdio servers as it corrupts JSON-RPC frames; use console.error or process.stderr.write.'
    },
    {
      id: 'MCP_TOOL_MISSING_INPUT_SCHEMA',
      severity: 'ERROR',
      name: 'MCP Tool Registration Missing Explicit Input Schema',
      regex: /server\.tool\s*\(\s*['"][^'"]+['"]\s*,\s*(?:async\s*)?\(/,
      remediation: 'Always declare an explicit Zod or JSON Schema inputSchema parameter on every MCP tool definition before the handler callback.'
    }
  ],
  'durable-agent-execution-expert': [
    {
      id: 'DURABLE_WORKFLOW_SETINTERVAL_POLLING',
      severity: 'WARN',
      name: 'In-Memory setInterval Polling Inside Durable Workflow',
      regex: /\bsetInterval\s*\(/,
      remediation: 'Use durable step.sleep() or step.waitForEvent() / Temporal signals instead of in-memory setInterval loops.'
    },
    {
      id: 'DURABLE_UNJOURNALED_FETCH',
      severity: 'WARN',
      name: 'Direct fetch() Outside Durable step.do() Boundary',
      regex: /export\s+async\s+function\s+run\w*Workflow[\s\S]{0,300}?(?<!step\.do\([^{]+)\bfetch\s*\(/,
      remediation: 'Wrap every external fetch() or LLM call inside a journaled step.do() / Activity block so replays are deterministic.'
    }
  ],
  'computer-use-os-agent-expert': [
    {
      id: 'CUA_UNCLAMPED_RAW_COORDINATES',
      severity: 'WARN',
      name: 'Unclamped Normalized [0..1000] Screen Coordinate Division',
      regex: /\/\s*1000\s*\*\s*viewport\.(?:width|height)(?![\s\S]{0,120}?Math\.(?:min|max))/,
      remediation: 'Clamp normalized [0, 1000] coordinates with Math.max(0, Math.min(viewport.widthPx - 1, xPx)) before dispatching OS mouse events.'
    },
    {
      id: 'CUA_DESTRUCTIVE_HOST_EXEC',
      severity: 'ERROR',
      name: 'Unfiltered Shell Execution in Computer-Use Agent',
      regex: /\bexecSync\s*\(\s*`[^`]*\$\{/,
      remediation: 'Never pass interpolated model strings to execSync on the host; execute inside an ephemeral microVM/container behind an action policy gate.'
    }
  ],
  'a2a-agent-protocol-expert': [
    {
      id: 'A2A_UNBOUNDED_DELEGATION_HOP',
      severity: 'WARN',
      name: 'A2A Task Delegation Without Hop-Depth Check',
      regex: /method\s*:\s*['"]tasks\/send['"](?![\s\S]{0,400}?\b(?:hopDepth|maxHops|delegationDepth)\b)/,
      remediation: 'Propagate and enforce a maximum delegation hop count (maxHops <= 4) on federated tasks/send calls to prevent agent ping-pong loops.'
    },
    {
      id: 'A2A_INSECURE_HTTP_AGENT_CARD_URL',
      severity: 'WARN',
      name: 'Non-HTTPS URL in Production A2A Agent Card',
      regex: /\bFINTECH_AUDITOR_AGENT_CARD[\s\S]{0,200}?\burl\s*:\s*['"]http:\/\/(?!localhost|127\.0\.0\.1)/,
      remediation: 'Publish A2A Agent Card endpoints over HTTPS with Bearer OAuth2 or MutualTLS authentication.'
    }
  ],
  'graph-rag-knowledge-expert': [
    {
      id: 'GRAPHRAG_MUTATING_CYPHER_EXECUTION',
      severity: 'ERROR',
      name: 'Mutating Cypher Clause Executed in GraphRAG Query Path',
      regex: /session\.run\s*\(\s*[`'"]\s*(?:CREATE|MERGE|DELETE|DETACH\s+DELETE|DROP)\b/i,
      remediation: 'Enforce read-only access (defaultAccessMode: neo4j.session.READ) and validate Text2Cypher queries through a deterministic read-only firewall.'
    },
    {
      id: 'GRAPHRAG_UNBOUNDED_VARIABLE_HOP',
      severity: 'WARN',
      name: 'Unbounded Variable-Length Cypher Path Traversal [*]',
      regex: /-\[\s*[a-zA-Z0-9_]*\s*\*\s*\]->/,
      remediation: 'Cap multi-hop Cypher traversals to explicit bounds (e.g., -[*1..3]->) and include a LIMIT clause to prevent combinatorial graph explosion.'
    }
  ],
  'ai-safety-governance-expert': [
    {
      id: 'AI_GOVERNANCE_PROHIBITED_SOCIAL_SCORING',
      severity: 'ERROR',
      name: 'EU AI Act Prohibited Risk Category (social_scoring / subliminal_manipulation) Enabled',
      regex: /\bsystemPurpose\s*:\s*['"](?:social_scoring|subliminal_manipulation)['"]\s*,\s*enabled\s*:\s*true\b/,
      remediation: 'Systems classified as UNACCEPTABLE_RISK under the EU AI Act (social_scoring, subliminal_manipulation) must be hard-blocked before execution.'
    },
    {
      id: 'AI_GOVERNANCE_HIGH_RISK_WITHOUT_HITL',
      severity: 'WARN',
      name: 'EU AI Act High-Risk Decision Executed Without Human-in-the-Loop Reviewer',
      regex: /\briskTier\s*:\s*['"]HIGH_RISK['"]\s*,\s*requireHumanReview\s*:\s*false\b/,
      remediation: 'High-risk AI decisions (credit_scoring, employment, biometrics) require human-in-the-loop verification under GDPR Art. 22 and the EU AI Act.'
    }
  ],
  'llm-observability-expert': [
    {
      id: 'LLM_OBS_UNSCRUBBED_API_KEY_IN_TRACE_INPUT',
      severity: 'ERROR',
      name: 'Raw Authorization Header or Secret Passed Into Langfuse/OTel Trace Input',
      regex: /langfuse\.trace\s*\(\s*\{[\s\S]{0,200}?\binput\s*:\s*\{[^}]*\b(?:authorization|apiKey|secretKey)\b/i,
      remediation: 'Scrub PII, Bearer tokens, and API keys before passing prompt/input payloads to Langfuse or OpenTelemetry spans.'
    },
    {
      id: 'LLM_OBS_EMPTY_METRICS_DIVISION_BY_ZERO',
      severity: 'WARN',
      name: 'Unchecked Division by metrics.length Without Empty-Array Guard',
      regex: /metrics\.reduce\s*\([^)]+\)\s*\/\s*metrics\.length\b/,
      remediation: 'Guard against empty metric arrays (if (metrics.length === 0) return [];) before dividing by metrics.length to avoid NaN alerts.'
    }
  ],
  'vercel-ai-sdk-expert': [
    {
      id: 'VERCEL_AI_TOOLS_WITHOUT_MAX_STEPS',
      severity: 'WARN',
      name: 'Vercel AI SDK streamText/generateText With tools Missing Bounded maxSteps',
      regex: /\b(?:streamText|generateText)\s*\(\s*\{(?![\s\S]{0,450}?\bmaxSteps\s*:)[\s\S]{0,280}?\btools\s*:\s*\{/,
      remediation: 'Specify an explicit maxSteps ceiling (e.g., maxSteps: 5..10) when passing tools to streamText/generateText to bound agentic tool-calling loops.'
    },
    {
      id: 'VERCEL_AI_DEPRECATED_STREAMING_TEXT_RESPONSE',
      severity: 'ERROR',
      name: 'Deprecated AI SDK v2 StreamingTextResponse Class Used',
      regex: /\bnew\s+StreamingTextResponse\s*\(/,
      remediation: 'Replace legacy new StreamingTextResponse() with result.toDataStreamResponse() or result.toTextStreamResponse() from the modern Vercel AI SDK.'
    }
  ],
  'pydantic-ai-expert': [
    {
      id: 'PYDANTIC_AI_RUN_WITHOUT_USAGE_LIMITS',
      severity: 'WARN',
      name: 'Pydantic AI AgentConfigured With Excessive Retries (> 5)',
      regex: /\bAgent\b[\s\S]{0,240}?\bretries\s*=\s*(?:[6-9]|\d{2,})\b/,
      remediation: 'Keep Pydantic AI Agent retries <= 5 and pass UsageLimits(request_limit=..., total_tokens_limit=...) to agent.run() to prevent runaway token loops.'
    },
    {
      id: 'PYDANTIC_AI_RAW_VALUE_ERROR_IN_VALIDATOR',
      severity: 'WARN',
      name: 'Raw ValueError Raised Inside @agent.result_validator Instead of ModelRetry',
      regex: /@\w+\.result_validator[\s\S]{0,300}?\braise\s+ValueError\s*\(/,
      remediation: 'Raise ModelRetry("actionable correction message") inside @agent.result_validator so Pydantic AI feeds the validation error back to the LLM for self-healing.'
    }
  ],
  'ai-llm-integration-expert': [
    {
      id: 'AI_LLM_PROMPT_INJECTION_UNSANITIZED_INTERPOLATION',
      severity: 'WARN',
      name: 'Unsanitized Variable Interpolation in LLM Prompt Template',
      regex: /messages\s*:\s*\[\s*\{[\s\S]{0,60}?role\s*:\s*['"](?:user|system)['"]\s*,\s*content\s*:\s*`[^`]*\$\{[^}]+\}/,
      remediation: 'Pass variables as discrete structured parameters or filter through prompt-injection-firewall before string interpolation.'
    },
    {
      id: 'AI_LLM_MISSING_STRUCTURED_OUTPUT_SCHEMA',
      severity: 'WARN',
      name: 'LLM Structured Output Generation Without Schema / Grammar Mask',
      regex: /\b(?:generateObject|generateText)\s*\(\s*\{(?![\s\S]{0,300}?\b(?:schema|response_format|json_schema)\b)[\s\S]{0,300}?model\s*:/,
      remediation: 'Attach an explicit Zod schema or response_format: { type: "json_schema" } to guarantee structured LLM outputs via token-level grammar masks.'
    }
  ],
  'agentic-memory-architect': [
    {
      id: 'AGENTIC_MEMORY_UNSCOPED_LOOKUP',
      severity: 'ERROR',
      name: 'Agentic Memory Search Executed Without Tenancy / User Scope',
      regex: /\b(?:mem0|zep|letta)\.(?:search|get|getMemory)\s*\(\s*['"][^'"]+['"]\s*\)(?![\s\S]{0,100}?user_id)/,
      remediation: 'Scope memory lookups explicitly with a user_id or tenant_id (e.g. mem0.search(query, { user_id })) to prevent cross-tenant data leakage.'
    },
    {
      id: 'AGENTIC_MEMORY_UNRESTRICTED_COSINE_SIMILARITY',
      severity: 'WARN',
      name: 'Vector Memory Retrieval Without Minimum Similarity Threshold',
      regex: /ORDER\s+BY\s+[\w.]+\s*<\s*=>\s*[\w$]+(?:\s+ASC)?\s+LIMIT(?![\s\S]{0,200}?similarity\s*(?:>|>=)\s*0\.\d+)/i,
      remediation: 'Enforce a minimum cosine similarity threshold (e.g. similarity >= 0.70) to prevent low-relevance hallucinations from polluting the context window.'
    }
  ],
  'agentic-micro-economy-architect': [
    {
      id: 'MICRO_ECONOMY_MISSING_KILLSWITCH',
      severity: 'WARN',
      name: 'Micro-Economy Treasury Dispatch Without Emergency Killswitch',
      regex: /class\s+\w*Treasury\w*[\s\S]{0,400}?(?![\s\S]{0,400}?\b(?:killswitch|halt|freeze|circuitBreaker)\b)allocateBudget\s*\(/,
      remediation: 'Include an automated killswitch check in the root treasury manager to halt agent spending immediately upon budget breach or anomaly detection.'
    },
    {
      id: 'MICRO_ECONOMY_HTTP_402_NO_EXPIRATION',
      severity: 'WARN',
      name: 'HTTP 402 Payment Challenge Without Strict Expiration Window',
      regex: /create402Challenge\s*\(\s*\{(?![\s\S]{0,250}?\b(?:expiresAt|expiry|maxAge)\b)/,
      remediation: 'Include a cryptographically signed expiresAt timestamp (max 30 seconds) on HTTP 402 challenges to prevent payment replay attacks.'
    }
  ],
  'multi-agent-orchestration': [
    {
      id: 'MULTI_AGENT_UNBOUNDED_SUBAGENT_RECURSION',
      severity: 'ERROR',
      name: 'Subagent Invocation Without Recursion / Hop Depth Limit',
      regex: /function\s+dispatchSubagent\s*\([^)]*\)\s*\{(?![\s\S]{0,300}?\b(?:maxDepth|depth\s*>|hopCount)\b)/,
      remediation: 'Enforce a strict maximum recursion depth (maxDepth <= 4) on subagent delegation to prevent infinite agent dispatch loops.'
    },
    {
      id: 'MULTI_AGENT_DESTRUCTIVE_TOOL_WITHOUT_HITL',
      severity: 'ERROR',
      name: 'Subagent Granted Destructive Tool Execution Without Human-in-the-Loop',
      regex: /tools\s*:\s*\[[^\]]*(?:dropDatabase|deleteProductionData|executeRawShell)[^\]]*\](?![\s\S]{0,200}?\b(?:human_input\s*:\s*true|requireApproval\s*:\s*true)\b)/,
      remediation: 'Enforce human_input: true or explicit HITL approval gates before granting subagents destructive file, database, or shell tools.'
    }
  ],
  'vector-db-rag-expert': [
    {
      id: 'VECTOR_RAG_NAIVE_SCORE_SUMMATION',
      severity: 'WARN',
      name: 'Naive Addition of BM25 Lexical and Vector Cosine Scores Without RRF',
      regex: /\bbm25Score\s*\+\s*(?:vectorScore|cosineSimilarity)\b/,
      remediation: 'Combine lexical and vector search scores using Reciprocal Rank Fusion (RRF: 1 / (60 + rank)) or normalized score distributions.'
    },
    {
      id: 'VECTOR_RAG_MISSING_TENANT_ISOLATION',
      severity: 'ERROR',
      name: 'Vector Search Query Missing Tenant / Workspace Scope',
      regex: /SELECT\s+[\s\S]+?FROM\s+(?:document_embeddings|vector_store|embeddings)[\s\S]{0,120}?(?![\s\S]{0,150}?\btenant_id\b)ORDER\s+BY/i,
      remediation: 'Scope vector similarity queries with a tenant_id or workspace_id WHERE filter to prevent cross-tenant vector leakage.'
    }
  ],
  'frontier-ai-models-expert': [
    {
      id: 'FRONTIER_AI_UNBOUNDED_REASONING_BUDGET',
      severity: 'WARN',
      name: 'Extended Thinking Enabled Without Explicit Budget Tokens Limit',
      regex: /thinking\s*:\s*\{\s*type\s*:\s*['"]enabled['"]\s*\}(?![\s\S]{0,50}?\bbudget_tokens\b)/,
      remediation: 'Specify budget_tokens when enabling extended thinking on frontier models (e.g. Claude Sonnet 5.5) to control latency and token costs.'
    },
    {
      id: 'FRONTIER_AI_HARDCODED_UNFALLBACKABLE_MODEL',
      severity: 'WARN',
      name: 'Hardcoded Frontier Model Call Without Availability Fallback',
      regex: /model\s*:\s*['"](?:gemini-4-(?:argon|hydrogen|neon|carbon|pro)|claude-(?:opus|sonnet)-5[.-]5(?:-medium|-high)?)['"](?![\s\S]{0,150}?\b(?:fallback|fallbackModel)\b)/,
      remediation: 'Configure an explicit availability fallback (e.g. gemini-3.8-flash or claude-opus-4.6) for frontier models that may be unprovisioned.'
    }
  ],
  'ai-prompt-engineering-expert': [
    {
      id: 'PROMPT_ENG_UNENCLOSED_USER_VARIABLE',
      severity: 'WARN',
      name: 'Untrusted User Variable Injected Without XML Structural Tag',
      regex: /prompt\s*:\s*`[\s\S]{0,100}?User question:\s*\$\{[^}]+\}`/,
      remediation: 'Enclose untrusted user inputs in explicit XML structural tags (<user_input>...</user_input>) and instruct the model to treat contents strictly as data.'
    },
    {
      id: 'PROMPT_ENG_REGEX_JSON_EXTRACTION',
      severity: 'WARN',
      name: 'Brittle Regex Markdown Parsing Instead of Structured Output Schema',
      regex: /JSON\.parse\s*\(\s*(?:text|res|response|output)\.match\s*\(\s*\/```json/,
      remediation: 'Use native token-level grammar masks (response_format: { type: "json_schema" }) or structured tool calling rather than brittle regex markdown parsing.'
    },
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
  'llm-finops-router': [
    {
      id: 'FINOPS_UNTRACKED_MODEL_CALL',
      severity: 'WARN',
      name: 'Outbound LLM Call Executed Without Cost Telemetry Tracking',
      regex: /\b(?:openai|anthropic|litellm)\.(?:chat\.completions|messages)\.create\s*\(\s*\{(?![\s\S]{0,250}?\b(?:trackAndCheckBudget|calculateCost|metadata|user_id)\b)/,
      remediation: 'Record cost telemetry (user_id, model, tokens, costUSD) on all LLM calls and verify budget caps before dispatch.'
    },
    {
      id: 'FINOPS_FLOAT_BUDGET_CALCULATION',
      severity: 'WARN',
      name: 'Financial Budget Accumulation Using Floating Point Arithmetic',
      regex: /dailySpent\s*\+=\s*(?:parseFloat|Number)\s*\(/,
      remediation: 'Track token budgets and financial expenses in minor units or using deterministic decimal arithmetic to prevent floating-point drift.'
    },
    {
      id: 'MODEL_CASCADE_UNSCORED_ROUTING',
      severity: 'WARN',
      name: 'Model Routing Direct to Flagship Reasoning Tier Without Complexity Scoring',
      regex: /function\s+routeModel\s*\([^)]*\)[\s\S]{0,150}?return\s+['"](?:claude-opus-5\.5|gemini-4-pro)['"](?![\s\S]{0,200}?\bscoreComplexity\b)/,
      remediation: 'Evaluate task complexity with scoreComplexity() before routing directly to top-tier reasoning models.'
    },
    {
      id: 'MODEL_CASCADE_MISSING_FALLBACK_CHAIN',
      severity: 'ERROR',
      name: 'Cascade Tier Definition Missing Fallback Model Configuration',
      regex: /CASCADE_TIERS\s*=\s*\[[\s\S]{0,250}?\{\s*tier\s*:\s*['"]\w+['"]\s*,\s*modelId\s*:\s*['"][^'"]+['"]\s*(?![\s\S]{0,80}?\bfallbackModelId\b)[^}]*\}\s*\]/,
      remediation: 'Define an explicit fallbackModelId in cascade tier definitions to prevent outages when frontier models are unprovisioned or rate-limited.'
    }
  ],
  'agentic-coding-workflow-expert': [
    {
      id: 'AGENTIC_WORKFLOW_DIRECT_MAIN_BRANCH_MUTATION',
      severity: 'ERROR',
      name: 'Agentic Workflow Checking Out or Pushing Directly to Main/Master Branch',
      regex: /git\s+(?:checkout\s+(?:main|master)|push\s+origin\s+(?:main|master))\b/,
      remediation: 'Coding agents must operate in dedicated feature branches or isolated git worktrees; direct checkouts/pushes to main/master are prohibited.'
    },
    {
      id: 'AGENTIC_WORKFLOW_UNBOUNDED_SELF_HEAL_LOOP',
      severity: 'WARN',
      name: 'Unbounded Self-Healing Loop Without Explicit Maximum Retry Limit',
      regex: /while\s*\(\s*true\s*\)[\s\S]{0,150}?(?:run_tests|self_heal|refine_code)(?![\s\S]{0,200}?\b(?:retries\s*>=\s*[123]|break)\b)/,
      remediation: 'Enforce a bounded maximum retry limit (<= 2 attempts) in autonomous self-healing loops to prevent infinite token consumption.'
    }
  ],
  'deep-research-analyst': [
    {
      id: 'DEEP_RESEARCH_UNVERIFIED_SINGLE_SOURCE',
      severity: 'WARN',
      name: 'Research Fact Marked Confirmed Without Corroborating Source Triangulation',
      regex: /validationStatus\s*:\s*['"]confirmed['"](?![\s\S]{0,100}?\bcorroboratingSources?\b)/,
      remediation: 'Mark research findings as confirmed only when backed by at least two distinct corroborating sources to eliminate single-source bias.'
    },
    {
      id: 'DEEP_RESEARCH_SYNTHETIC_PLACEHOLDER_CITATION',
      severity: 'ERROR',
      name: 'Synthetic Placeholder or Generic Example Domain Used as Citation Source',
      regex: /\[(?:Source|Reference)\]\s*\(\s*https?:\/\/(?:example\.com|test\.com|placeholder)/i,
      remediation: 'Provide verified, reachable source citations with retrieval timestamps; placeholder example.com URLs are prohibited.'
    }
  ],
  'gemini-agent-booster': [
    {
      id: 'GEMINI_UNBOUNDED_THINKING_BUDGET',
      severity: 'WARN',
      name: 'Gemini Reasoning Model Called With Empty or Unbounded Thinking Config',
      regex: /thinkingConfig\s*:\s*\{(?![\s\S]{0,100}?\bthinkingBudget\s*:\s*\d+)/,
      remediation: 'Declare an explicit numeric thinkingBudget (e.g. thinkingBudget: 8192) in thinkingConfig to control test-time compute allocation.'
    },
    {
      id: 'GEMINI_LARGE_PAYLOAD_WITHOUT_CACHE',
      severity: 'WARN',
      name: 'Massive Context Ingested Directly Without Gemini Context Caching',
      regex: /ai\.models\.generateContent\s*\(\s*\{[\s\S]{0,120}?contents\s*:\s*\[[\s\S]{0,60}?(?:fullCodebase|entireRepoDump|largeContext)\b(?![\s\S]{0,200}?\bcachedContent\b)/,
      remediation: 'Large payloads exceeding 32K tokens must use Gemini native context caching (cachedContent) to achieve 75-90% token cost reduction.'
    }
  ],
  'affective-computing-emotion-ai': [
    {
      id: 'AFFECTIVE_TRANSCRIBED_TEXT_EMOTION_DEPENDENCY',
      severity: 'WARN',
      name: 'Emotion Detection Dependent on Transcribed Text Instead of Raw Waveform',
      regex: /transcribe(?:Audio|Speech|Whisper)\([^)]*\)[\s\S]{0,150}?\.then\s*\([^)]*detect(?:Emotion|Sentiment|Affect)/,
      remediation: 'Extract acoustic features (pitch variance, jitter, shimmer) directly from raw audio waveforms or multimodal embeddings, never from transcribed text.'
    },
    {
      id: 'AFFECTIVE_PERSISTENT_BIOMETRIC_AUDIO_STORAGE',
      severity: 'ERROR',
      name: 'Raw Biometric Audio Stream Written to Persistent Disk or Database',
      regex: /(?:fs\.writeFileSync|db\.(?:insert|save)|s3\.upload)\s*\([^)]*(?:rawAudio|voiceWaveform|faceFrames|biometricStream)/,
      remediation: 'Never persist raw biometric voice or video streams to disk or database; process in ephemeral RAM and log only anonymized numeric AffectVectors.'
    }
  ],
  'ai-media-generation-expert': [
    {
      id: 'AI_MEDIA_BLOCKING_SYNC_HTTP_HANDLER',
      severity: 'WARN',
      name: 'Synchronous Long-Running Media Generation Inside Web Handler',
      regex: /export\s+async\s+function\s+POST\s*\([^)]*\)[\s\S]{0,250}?(?:await\s+replicate\.run|await\s+openai\.images\.generate)(?![\s\S]{0,250}?\b(?:queue|bullmq|inngest|webhook)\b)/,
      remediation: 'Offload media generation taking >2s to an async queue (BullMQ/Inngest) or webhook architecture instead of blocking synchronous HTTP handlers.'
    },
    {
      id: 'AI_MEDIA_EPHEMERAL_VENDOR_URL_LEAK',
      severity: 'WARN',
      name: 'Ephemeral AI Vendor Media URL Exposed Directly to Client',
      regex: /return\s+res(?:ponse)?\.json\s*\(\s*\{\s*(?:imageUrl|mediaUrl|videoUrl)\s*:\s*(?:output|prediction|response)\b[^\n;]*replicate\.delivery/,
      remediation: 'Download generated media assets and stream to private S3/R2 object storage with a CDN domain rather than serving ephemeral vendor URLs.'
    }
  ],
  'kv-cache-prefix-optimizer': [
    {
      id: 'KV_CACHE_VOLATILE_TIMESTAMP_IN_SYSTEM_PROMPT',
      severity: 'WARN',
      name: 'Dynamic Volatile Timestamp Injected Into Pinned System Prompt',
      regex: /(?:systemPrompt|systemInstructions)\s*:\s*`[\s\S]{0,250}?\$\{\s*(?:new\s+Date\(\)|Date\.now\(\)|new\s+Date\(\)\.toISOString\(\))\s*\}/,
      remediation: 'Never place dynamic dates or timestamps in the system prompt prefix; move timestamps exclusively to the final user turn message.'
    },
    {
      id: 'KV_CACHE_UNSORTED_DYNAMIC_TOOL_MAP',
      severity: 'WARN',
      name: 'LLM Tools Serialized From Unsorted Object Values Busting KV-Cache',
      regex: /tools\s*:\s*Object\.values\s*\(\s*\w+\s*\)(?!\.sort\()/,
      remediation: 'Sort tool definitions alphabetically by name and schema keys (.sort((a, b) => a.name.localeCompare(b.name))) to preserve byte-identical KV-cache prefixes.'
    },
    {
      id: 'CONTEXT_WINDOW_UNCHECKED_INJECTION',
      severity: 'ERROR',
      name: 'Unchecked Bulk Codebase Dump in System Context Prompt',
      regex: /messages\s*:\s*\[[\s\S]{0,60}?role\s*:\s*['"]system['"][\s\S]{0,60}?content\s*:\s*(?:entireCodebase|allFilesContent|rawRepoDump)\b/,
      remediation: 'Do not dump unbounded raw file contents into system prompts; partition context into structured zones with relevance scoring and token budgets.'
    },
    {
      id: 'CONTEXT_WINDOW_UNBOUNDED_HISTORY_APPEND',
      severity: 'WARN',
      name: 'Unbounded Conversation History Accumulation Without Sliding Window',
      regex: /history\.push\s*\(\s*\{[\s\S]{0,50}?role[\s\S]{0,50}?content[\s\S]{0,50}?\}\s*\);(?![\s\S]{0,200}?(?:slice|prune|summarize|slidingWindow))/,
      remediation: 'Apply a sliding window or summarization strategy before appending unbounded conversation turns to prevent context window exhaustion.'
    }
  ],
  'local-slm-edge-ai-expert': [
    {
      id: 'LOCAL_SLM_MISSING_WEBGPU_DETECTION',
      severity: 'WARN',
      name: 'In-Browser WebGPU Model Initialized Without Browser Feature Check',
      regex: /(?:CreateMLCEngine|pipeline\s*\(\s*['"]feature-extraction['"])[^)]*device\s*:\s*['"]webgpu['"](?![\s\S]{0,250}?\b(?:navigator\.gpu|'gpu'\s+in\s+navigator)\b)/,
      remediation: 'Check for WebGPU availability in navigator ("gpu" in navigator) and provide a fallback path before initializing WebGPU models in the browser.'
    },
    {
      id: 'LOCAL_SLM_UNCACHED_REMOTE_WEIGHTS_FETCH',
      severity: 'WARN',
      name: 'In-Browser Model Pipeline Explicitly Disables Browser Weight Cache',
      regex: /pipeline\s*\([^)]*useBrowserCache\s*:\s*false/,
      remediation: 'Always enable browser model caching (useBrowserCache: true or IndexedDB persistence) to avoid re-downloading model weights on every page load.'
    }
  ],
  'neurosymbolic-genetic-synthesizer': [
    {
      id: 'NEURO_GENETIC_DIRECT_HOST_EVAL',
      severity: 'ERROR',
      name: 'Genetic Mutation Evaluated via Direct Host eval Instead of Sandbox',
      regex: /(?:eval|new\s+Function)\s*\(\s*(?:candidateCode|mutatedCode|genome\.code|candidate\.sourceCode)\b/,
      remediation: 'Never evaluate evolved code mutations directly in the host agent runtime; execute inside an isolated WebAssembly or subprocess sandbox (executeInSandbox).'
    },
    {
      id: 'NEURO_GENETIC_UNBOUNDED_FEATURE_DESCRIPTORS',
      severity: 'WARN',
      name: 'MAP-Elites Grid Key Built Without Descriptor Boundary Clamping',
      regex: /getCellKey\s*\([^)]*\)\s*\{[\s\S]{0,120}?(?:descriptor\[0\]\s*\*\s*this\.gridSize|descriptor\[1\]\s*\*\s*this\.gridSize)(?![\s\S]{0,80}?\bMath\.(?:max|min)\b)/,
      remediation: 'Always clamp feature descriptors into [0, 1] using Math.max(0, Math.min(gridSize - 1, ...)) to prevent out-of-bounds matrix indexing.'
    }
  ],
  'parallel-tool-orchestrator': [
    {
      id: 'PARALLEL_TOOL_FRAGILE_PROMISE_ALL',
      severity: 'ERROR',
      name: 'Parallel Batch Tool Dispatcher Uses Fragile Promise.all Instead of Promise.allSettled',
      regex: /executeParallelBatch[\s\S]{0,150}?Promise\.all\s*\(/,
      remediation: 'Use Promise.allSettled() instead of Promise.all() when executing parallel tool batches so individual tool failures do not abort sibling invocations.'
    },
    {
      id: 'PARALLEL_TOOL_MUTATING_CONCURRENCY',
      severity: 'WARN',
      name: 'Mutating or Write Tool Invocations Dispatched in Unchecked Parallel Batch',
      regex: /executeParallelBatch\s*\([^)]*(?:delete|remove|write|update|charge|payout)\b/i,
      remediation: 'Do not run state-mutating operations concurrently without two-phase locking or explicit transaction isolation; reserve parallel batching for idempotent read/query tools.'
    }
  ],
  'speculative-multi-draft-synthesizer': [
    {
      id: 'SPECULATIVE_SYNTHESIS_HOMOGENEOUS_MODELS',
      severity: 'ERROR',
      name: 'Speculative Drafting Dispatch Uses Identical Model Replicas Instead of Diverse Tiers',
      regex: /dispatchDrafters\s*\(\s*\{[\s\S]{0,150}?modelA\s*:\s*['"]([^'"]+)['"]\s*,\s*modelB\s*:\s*['"]\1['"]/,
      remediation: 'Speculative multi-draft batches must dispatch to heterogeneous model tiers (speed, rigor, spec-adherent); identical model replicas reproduce the same blind spots.'
    },
    {
      id: 'SPECULATIVE_SYNTHESIS_UNVALIDATED_MERGE',
      severity: 'ERROR',
      name: 'Candidate Drafts Concatenated Textually Without AST Reconciliation',
      regex: /mergeDrafts\s*\([^)]*\)\s*\{[\s\S]{0,120}?return\s+draftA\s*\+\s*['"]\\n['"]\s*\+\s*draftB/,
      remediation: 'Never concatenate candidate code drafts textually; reconcile candidate implementations at the AST node level via the Frontier Arbiter.'
    }
  ],
  'synthetic-data-finetuning-expert': [
    {
      id: 'SYNTHETIC_DATA_UNFILTERED_RAW_GENERATION',
      severity: 'ERROR',
      name: 'Raw Synthetic Instruction Pairs Ingested Directly into Fine-Tuning Pipeline',
      regex: /trainModel\s*\(\s*\{[\s\S]{0,120}?(?:dataset\s*:\s*rawInstructions|data\s*:\s*rawGenerated)(?![\s\S]{0,120}?\b(?:filter|curated|dedup)\b)/,
      remediation: 'Curate raw synthetic instruction pairs using LLM-as-a-judge scoring and MinHash deduplication before passing them to the training dataset.'
    },
    {
      id: 'SYNTHETIC_DATA_LEAKED_TEST_SET_CONTAMINATION',
      severity: 'ERROR',
      name: 'Training Split Combined Directly with Holdout Evaluation Benchmark',
      regex: /trainDataset\s*=\s*concatDatasets\s*\(\s*\[[^\]]*\b(?:evalSet|testBenchmark|holdoutSplit)\b/,
      remediation: 'Never combine evaluation or test benchmarks with the synthetic training dataset; verify zero n-gram leakage between splits.'
    }
  ],
  'test-time-compute-optimizer': [
    {
      id: 'TEST_TIME_COMPUTE_UNBOUNDED_TREE_EXPANSION',
      severity: 'ERROR',
      name: 'Inference-Time Tree Search Configured Without Bounded Rollout Limit',
      regex: /runTreeSearch\s*\(\s*\{[\s\S]{0,120}?(?:mcts|beamSearch)(?![\s\S]{0,120}?\b(?:maxRollouts|maxDepth|maxIterations)\s*:\s*(?:[1-9]|1[0-6])\b)/,
      remediation: 'Enforce a hard bounded rollout ceiling (maxRollouts <= 16, maxDepth <= 4) on inference-time tree search algorithms to eliminate runaway compute loops.'
    },
    {
      id: 'TEST_TIME_COMPUTE_PRM_STEP_UNVERIFIED',
      severity: 'WARN',
      name: 'Multi-Step Reasoning Trajectory Evaluated Without Intermediate PRM Scoring',
      regex: /evaluateTrajectory\s*\([^)]*\)\s*\{[\s\S]{0,120}?return\s+terminalScore(?![\s\S]{0,80}?\bstepScores\b)/,
      remediation: 'Score intermediate reasoning transitions using a Process Reward Model (stepScores) rather than evaluating only the final terminal outcome.'
    },
    {
      id: 'THINKING_BUDGET_STATIC_OVERSPEND_TRIVIAL',
      severity: 'ERROR',
      name: 'Excessive Extended Thinking Budget Allocated to Trivial Deterministic Task',
      regex: /resolveThinkingBudget\s*\(\s*['"]trivial['"]\s*\)[\s\S]{0,100}?return\s+(?:32768|65536)/,
      remediation: 'Cap thinking budget for trivial/deterministic tasks to speed envelope (<= 1024 tokens) to prevent massive token waste.'
    },
    {
      id: 'THINKING_BUDGET_ZERO_ON_MISSION_CRITICAL',
      severity: 'ERROR',
      name: 'Thinking Budget Disabled on Mission-Critical Security or FinTech Task',
      regex: /resolveThinkingBudget\s*\(\s*['"](?:critical|fintech|security|crypto)['"]\s*\)[\s\S]{0,100}?(?:thinkingBudget\s*:\s*0|budgetTokens\s*:\s*0)/,
      remediation: 'Never disable thinking tokens on mission-critical security, cryptographic, or fintech billing tasks; enforce a minimum budget floor of >= 32,768 tokens.'
    }
  ],
  'voice-ai-realtime-agent': [
    {
      id: 'VOICE_AI_SEQUENTIAL_LATENCY_VIOLATION',
      severity: 'ERROR',
      name: 'Blocking Sequential Speech Chain (STT -> LLM -> TTS) Violating Realtime Voice Pipeline',
      regex: /(?:await\s+stt\.[a-zA-Z0-9_]+\s*\([\s\S]{0,100}?await\s+llm\.[a-zA-Z0-9_]+\s*\([\s\S]{0,100}?await\s+tts\.[a-zA-Z0-9_]+|speechToText[\s\S]{0,80}?generateResponse[\s\S]{0,80}?textToSpeech)/,
      remediation: 'Replace sequential STT ➔ LLM ➔ TTS chains with direct WebRTC streaming audio sessions or full-duplex WebSocket models (e.g., Gemini Multimodal Live, OpenAI Realtime API) to stay under <300ms latency.'
    },
    {
      id: 'VOICE_AI_UNBOUNDED_AUDIO_CONCAT_VIOLATION',
      severity: 'WARN',
      name: 'Blocking Synchronous Buffer Concat on Streaming Audio Frames',
      regex: /(?:audioChunks|rawFrames)\.push\s*\([^)]+\)[\s\S]{0,80}?Buffer\.concat\s*\(\s*(?:audioChunks|rawFrames)\s*\)/,
      remediation: 'Stream audio frames chunk-by-chunk through WebRTC MediaStreamTrack or audio pipe rather than accumulating in raw arrays and executing synchronous Buffer.concat on the event loop.'
    }
  ],
  'xerj-search-expert': [
    {
      id: 'XERJ_MISSING_DRY_RUN_ON_AUTOINDEX',
      severity: 'ERROR',
      name: 'Automated xerj autoindex Invocations Missing Mandatory --dry-run Inspection',
      regex: /\bxerj\s+autoindex\s+(?!--dry-run|--help|-h|map\b)[^\s&|;]+(?!\s+--dry-run)/,
      remediation: 'Always execute "xerj autoindex <dir> --dry-run" before committing an index run to preview scanned types, estimate disk size, and verify ignore rules.'
    },
    {
      id: 'XERJ_UNSANITIZED_MEMORY_NAMESPACE',
      severity: 'WARN',
      name: 'Unsanitized or Path-Traversed Namespace Identifier in Agent Memory Route',
      regex: /(?:post|get)\s*\(\s*['"]\/_memory\/\$\{?(?:req\.(?:params|query|body)\.[a-zA-Z0-9_]+|namespace)\b|\/_memory\/[^'"]*?\.\.\//,
      remediation: 'Sanitize namespace strings in "/_memory/{ns}" to alphanumeric characters and dashes ([a-zA-Z0-9_-]+); reject directory traversal tokens ("..") and raw request inputs.'
    }
  ],
  'mcp-apps-ui-expert': [
    {
      id: 'MCP_APP_UNSAFE_INNERHTML',
      severity: 'ERROR',
      name: 'Unescaped innerHTML Assignment Inside MCP App UI Bridge',
      regex: /(?:ui:\/\/|addEventListener\s*\(\s*['"]message['"])[\s\S]{0,240}?\.innerHTML\s*=\s*(?![\s\S]{0,60}?\b(?:esc|escapeHtml|DOMPurify\.sanitize)\b)/,
      remediation: 'Never assign raw postMessage or tool output strings to innerHTML in ui:// MCP App views; use textContent or HTML-escape every interpolated field.'
    },
    {
      id: 'MCP_APP_WILDCARD_POSTMESSAGE',
      severity: 'WARN',
      name: 'Wildcard Origin (*) Used in MCP App postMessage Bridge',
      regex: /(?:parent|window)\.postMessage\s*\([^,]+,\s*['"]\*['"]\s*\)/,
      remediation: 'Restrict postMessage targetOrigin to the verified host origin and validate event.source and jsonrpc: "2.0" on incoming messages.'
    },
    {
      id: 'MCP_APP_EXTERNAL_CDN_SCRIPT',
      severity: 'ERROR',
      name: 'External CDN Script Loaded Inside Self-Contained ui:// MCP App',
      regex: /(?:ui:\/\/|resourceUri)[\s\S]{0,240}?<script\s+[^>]*src\s*=\s*['"]https?:\/\//i,
      remediation: 'Keep ui:// MCP App payloads self-contained with strict CSP (default-src \'none\'; script-src \'unsafe-inline\') and zero external CDN script tags.'
    }
  ],
  'agent-evals-benchmark-expert': [
    {
      id: 'EVAL_NONDETERMINISTIC_MATH_RANDOM',
      severity: 'WARN',
      name: 'Non-Deterministic Math.random() Used in Agent Eval Grader',
      regex: /(?:gradeTrajectory|evalCases|benchmarkSuite|evalHarness)[\s\S]{0,240}?\bMath\.random\s*\(/,
      remediation: 'Use deterministic seeded PRNGs and fixed golden fixtures in agent eval suites so CI pass@k metrics remain reproducible.'
    },
    {
      id: 'EVAL_MISSING_NEGATIVE_PROBES',
      severity: 'WARN',
      name: 'Agent Routing Eval Suite Missing Negative / Forbidden Tool Probes',
      regex: /evalCases\s*[:=]\s*\[[\s\S]{0,200}?\bexpectedTools\b(?![\s\S]{0,300}?\b(?:forbiddenTools|negativeProbes|shouldReject)\b)/,
      remediation: 'Include explicit negative/out-of-scope probes (forbiddenTools) in every routing benchmark to measure false-positive trigger rate (FPR <= 5%).'
    }
  ]
});
