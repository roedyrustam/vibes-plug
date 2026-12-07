/**
 * Pluggable Execution Backends for Vibes-Plug Swarm Dispatcher
 * Supports custom callbacks, MCP sampling/createMessage, live HTTP LLM providers
 * (Gemini API, Anthropic API, OpenAI API, local Ollama) with automatic availability
 * fallback, and deterministic offline heuristic contracts.
 */

export const EXECUTION_BACKENDS = Object.freeze([
  'auto',
  'heuristic',
  'mcp-sampling',
  'gemini-api',
  'anthropic-api',
  'openai-api',
  'ollama',
  'custom'
]);

const RETRYABLE_HTTP_STATUS = new Set([404, 429, 500, 502, 503, 529]);

/**
 * Extracts code from a fenced Markdown block when present, otherwise returns trimmed text.
 */
export function extractCodeFromLlmResponse(rawText = '') {
  const text = String(rawText || '').trim();
  const fenced = text.match(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/);
  if (fenced) {
    return fenced[1].trim();
  }
  return text;
}

/**
 * Resolves the execution backend for a swarm dispatch run.
 * Keeps offline/CI/default dispatch deterministic ('heuristic') unless explicitly configured.
 */
export function resolveExecutionBackend(options = {}) {
  if (typeof options.executor === 'function') return 'custom';
  if (typeof options.samplingCallback === 'function' || options.backend === 'mcp-sampling') return 'mcp-sampling';

  const explicit = String(options.backend || process.env.VIBES_LLM_BACKEND || '').toLowerCase().trim();
  if (explicit && explicit !== 'auto' && EXECUTION_BACKENDS.includes(explicit)) {
    return explicit;
  }

  if (options.allowLiveLlm) {
    if (process.env.GEMINI_API_KEY) return 'gemini-api';
    if (process.env.ANTHROPIC_API_KEY) return 'anthropic-api';
    if (process.env.OPENAI_API_KEY) return 'openai-api';
  }

  return 'heuristic';
}

function resolveProviderApiKey(backend, explicitKey) {
  if (explicitKey) return explicitKey;
  if (backend === 'gemini-api') return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (backend === 'anthropic-api') return process.env.ANTHROPIC_API_KEY || '';
  if (backend === 'openai-api') return process.env.OPENAI_API_KEY || '';
  return process.env.OLLAMA_API_KEY || '';
}

async function invokeSingleHttpCall({
  backend,
  model,
  prompt,
  systemPrompt,
  apiKey,
  baseUrl,
  fetchImpl,
  timeoutMs
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let url = '';
    let headers = { 'Content-Type': 'application/json' };
    let bodyPayload = {};

    if (backend === 'gemini-api') {
      const root = (baseUrl || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
      url = `${root}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      if (apiKey) headers['x-goog-api-key'] = apiKey;
      bodyPayload = {
        ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      };
    } else if (backend === 'anthropic-api') {
      const root = (baseUrl || 'https://api.anthropic.com').replace(/\/$/, '');
      url = `${root}/v1/messages`;
      if (apiKey) headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2023-06-01';
      bodyPayload = {
        model,
        max_tokens: 2048,
        ...(systemPrompt ? { system: systemPrompt } : {}),
        messages: [{ role: 'user', content: prompt }]
      };
    } else {
      const defaultRoot = backend === 'ollama' ? 'http://127.0.0.1:11434/v1' : 'https://api.openai.com/v1';
      const root = (baseUrl || defaultRoot).replace(/\/$/, '');
      url = `${root}/chat/completions`;
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      bodyPayload = {
        model,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt }
        ]
      };
    }

    const res = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyPayload),
      signal: controller.signal
    });

    if (!res.ok) {
      const errBody = await res.text().catch((readErr) => String(readErr?.message || ''));
      const err = new Error(`HTTP ${res.status} from ${backend} (${model}): ${errBody.slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }

    const json = await res.json();
    let text = '';
    let usage = null;

    if (backend === 'gemini-api') {
      text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
      usage = json?.usageMetadata || null;
    } else if (backend === 'anthropic-api') {
      text = json?.content?.map((c) => c.text || '').join('\n') || '';
      usage = json?.usage || null;
    } else {
      text = json?.choices?.[0]?.message?.content || '';
      usage = json?.usage || null;
    }

    return { text, usage };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Calls an HTTP LLM provider with automatic primary -> fallback model retry on transient/404 errors.
 */
export async function callHttpLlmProvider({
  backend,
  model,
  fallbackModel,
  prompt,
  systemPrompt = '',
  apiKey,
  baseUrl,
  fetchImpl = globalThis.fetch,
  timeoutMs = 20_000
}) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('No fetch implementation available for HTTP LLM backend.');
  }

  const resolvedKey = resolveProviderApiKey(backend, apiKey);
  if (backend !== 'ollama' && !resolvedKey && !baseUrl) {
    throw new Error(`Missing API key for '${backend}'. Set provider key or pass custom baseUrl/apiKey.`);
  }

  try {
    const primaryRes = await invokeSingleHttpCall({
      backend,
      model,
      prompt,
      systemPrompt,
      apiKey: resolvedKey,
      baseUrl,
      fetchImpl,
      timeoutMs
    });
    return {
      text: primaryRes.text,
      usage: primaryRes.usage,
      modelUsed: model,
      fallbackTriggered: false
    };
  } catch (err) {
    if (fallbackModel && fallbackModel !== model && RETRYABLE_HTTP_STATUS.has(err.status)) {
      const fallbackRes = await invokeSingleHttpCall({
        backend,
        model: fallbackModel,
        prompt,
        systemPrompt,
        apiKey: resolvedKey,
        baseUrl,
        fetchImpl,
        timeoutMs
      });
      return {
        text: fallbackRes.text,
        usage: fallbackRes.usage,
        modelUsed: fallbackModel,
        fallbackTriggered: true
      };
    }
    throw err;
  }
}

function buildHeuristicDraft(workerSpec) {
  if (workerSpec.name.includes('Frontend')) {
    return {
      language: 'tsx',
      codeDraft: `<button className="rounded-lg border border-border/50 px-4 py-2 hover:bg-muted focus-visible:ring-2 active:scale-[0.99] disabled:opacity-50 font-medium tabular-nums transition-colors">Action: ${workerSpec.name}</button>`
    };
  }
  if (workerSpec.name.includes('Database')) {
    const tbl = `tbl_${workerSpec.skill.replace(/-/g, '_')}`;
    return {
      language: 'sql',
      codeDraft: `CREATE TABLE IF NOT EXISTS ${tbl} (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id UUID NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()); ALTER TABLE ${tbl} ENABLE ROW LEVEL SECURITY;`
    };
  }
  return {
    language: 'javascript',
    codeDraft: `export async function handle${workerSpec.name.replace(/[^a-zA-Z0-9]/g, '')}(req, res) { return { status: 200, success: true, domain: "${workerSpec.name}" }; }`
  };
}

/**
 * Executes a swarm worker using the resolved backend (custom, mcp-sampling, HTTP LLM, or heuristic).
 */
export async function executeWorkerWithBackend({
  workerSpec,
  taskDescription,
  profile,
  modelAssignment,
  prompt,
  language,
  options = {}
}) {
  const backend = resolveExecutionBackend(options);
  const heuristic = buildHeuristicDraft(workerSpec);
  const effectiveLang = language || heuristic.language;

  if (backend === 'custom') {
    const customRes = await options.executor({
      workerSpec,
      taskDescription,
      profile,
      modelAssignment,
      prompt,
      language: effectiveLang
    });
    const rawCode = typeof customRes === 'string' ? customRes : (customRes?.codeDraft || customRes?.code || '');
    return {
      codeDraft: extractCodeFromLlmResponse(rawCode || heuristic.codeDraft),
      language: customRes?.language || effectiveLang,
      backendUsed: 'custom',
      modelUsed: customRes?.modelUsed || modelAssignment.assignedModel,
      fallbackTriggered: Boolean(customRes?.fallbackTriggered),
      tokenUsage: customRes?.usage || null
    };
  }

  if (backend === 'mcp-sampling') {
    const samplingPayload = {
      jsonrpc: '2.0',
      method: 'sampling/createMessage',
      params: {
        messages: [{ role: 'user', content: { type: 'text', text: prompt } }],
        maxTokens: Math.min(4096, Number(profile?.budgetTokens) || 2048)
      }
    };
    if (typeof options.samplingCallback === 'function') {
      const sampled = await options.samplingCallback(samplingPayload, workerSpec);
      const rawText = typeof sampled === 'string'
        ? sampled
        : (sampled?.content?.text || sampled?.text || sampled?.codeDraft || '');
      return {
        codeDraft: extractCodeFromLlmResponse(rawText || heuristic.codeDraft),
        language: effectiveLang,
        backendUsed: 'mcp-sampling',
        modelUsed: sampled?.model || modelAssignment.assignedModel,
        fallbackTriggered: false,
        tokenUsage: sampled?.usage || null
      };
    }
    return {
      codeDraft: heuristic.codeDraft,
      language: effectiveLang,
      backendUsed: 'mcp-sampling',
      modelUsed: modelAssignment.assignedModel,
      fallbackTriggered: false,
      samplingPending: true,
      tokenUsage: null
    };
  }

  if (backend === 'gemini-api' || backend === 'anthropic-api' || backend === 'openai-api' || backend === 'ollama') {
    const targetModel = backend === 'anthropic-api'
      ? (modelAssignment.anthropicModel || 'claude-opus-4-6')
      : (options.model || modelAssignment.assignedModel);
    const targetFallback = backend === 'anthropic-api'
      ? (modelAssignment.anthropicFallback || 'claude-opus-4-6')
      : (modelAssignment.fallbackModel || 'gemini-3.8-flash');

    const llmRes = await callHttpLlmProvider({
      backend,
      model: targetModel,
      fallbackModel: targetFallback,
      prompt,
      systemPrompt: `You are ${workerSpec.name} enforcing Sovereign Anti-Slop rules. Output complete code without placeholders.`,
      apiKey: options.apiKey,
      baseUrl: options.baseUrl,
      fetchImpl: options.fetchImpl,
      timeoutMs: options.timeoutMs
    });

    return {
      codeDraft: extractCodeFromLlmResponse(llmRes.text || heuristic.codeDraft),
      language: effectiveLang,
      backendUsed: backend,
      modelUsed: llmRes.modelUsed,
      fallbackTriggered: llmRes.fallbackTriggered,
      tokenUsage: llmRes.usage
    };
  }

  return {
    codeDraft: heuristic.codeDraft,
    language: heuristic.language,
    backendUsed: 'heuristic',
    modelUsed: modelAssignment.assignedModel,
    fallbackTriggered: false,
    tokenUsage: null
  };
}
