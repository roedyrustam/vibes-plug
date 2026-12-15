# REA Tooling, Optimization, CI Audit & Changelog Guide

Consolidated from `rea-tool-design`, `rea-analysis-optimization`, `rea-ci-tests-audit`, and `rea-changelog-update`.

## Absorbed REA Skill: `rea-tool-design`

# REA tool design

Use the [tool-design guide](../../../docs/tool-design.md) for tool boundaries,
contract semantics, provider ownership, and discoverability. Inspect the current
contract and nearest existing tool relevant to the analyst question; source,
documentation, and live catalogs may describe different versions.

For a design request, return the proposed boundary, input/result shape, Evidence
semantics, nearest alternative, and verification approach. Implement when
requested, preserving the user's scope and existing authorization.

For implementation or verification, consult [testing](../../../docs/testing.md)
for the affected consumer and provider lanes, and
[contributing](../../../CONTRIBUTING.md) for generated-file ownership. Read
provider/workflow guides only as the task requires.

---

## Hard Guardrails (Declarative Invariants)
- **Single Shared Producer Core**: CLI commands (`rea <cmd>`) and MCP tool handlers (`rea_*`) must call the exact same shared core normalization function; never duplicate binary parsing or symbol resolution in transport adapters.
- **Mandatory Evidence Span Provenance**: Every returned fact must attach a `ReaEvidenceSpan` containing the lowercase SHA-256 `artifactDigest`, `provider`, `addressOrPath`, and explicit `'verified' | 'inferred'` confidence.
- **Explicit Examined Scope Reporting**: Every tool response—especially empty results—must populate `examinedScope` (`sectionOrModule`, `startAddress`, `endAddress`, `completeCoverage`) so callers never confuse an unscanned section with absence of evidence.
- **Bounded Pagination & Cursor Discipline**: Never return unbounded decompilation dumps, string tables, or cross-reference arrays; enforce deterministic `maxItems` / `maxInstructions` limits and return a resumable `nextCursor`.
- **Preserve Same-Address Symbol Alternatives**: Never silently drop overloaded or aliased symbols sharing the same virtual address; emit all validated candidates in deterministic order.
- **Strict Zod Schema Validation at Boundary**: Validate both incoming tool arguments and outgoing result envelopes with `.strict()` Zod schemas so undocumented fields fail fast.

---

## Tool Boundary & Ownership Decision Matrix

| Layer / Surface | Primary Responsibility | Prohibited Anti-Pattern |
| :--- | :--- | :--- |
| **Provider Engine (`ghidra`, `lldb`, `static`, `browser`)** | Extract raw facts, virtual addresses, byte ranges, and native symbol tables once. | Formatting CLI prose or dropping alternative symbol matches at the same address. |
| **Shared Application Core** | Normalize facts, attach verifiable `ReaEvidenceSpan` records, and enforce scope/page limits. | Divergent business logic between CLI commands and MCP tool handlers. |
| **CLI Surface (`rea <cmd>`)** | Parse flags, invoke shared core, and render human-readable or `--json` output. | Re-parsing raw binary bytes or mutating `Evidence` confidence levels. |
| **MCP Tool Surface (`rea_*`)** | Enforce strict JSON Schema input/output contracts and deterministic error codes. | Returning unbounded multi-megabyte decompilation dumps without pagination cursors. |

---

## 1. Reference Contract Shape & Evidence Semantics (TypeScript)

```typescript
export interface ReaEvidenceSpan {
  readonly artifactDigest: string;
  readonly provider: 'ghidra' | 'lldb' | 'browser' | 'static';
  readonly addressOrPath: string;
  readonly byteLength?: number;
  readonly confidence: 'verified' | 'inferred';
}

export interface ReaExaminedScope {
  readonly sectionOrModule: string;
  readonly startAddress: string;
  readonly endAddress: string;
  readonly completeCoverage: boolean;
  readonly nextCursor: string | null;
}

export interface ReaToolResult<T> {
  readonly tool: string;
  readonly schemaVersion: string;
  readonly examinedScope: ReaExaminedScope;
  readonly data: T;
  readonly evidence: readonly ReaEvidenceSpan[];
}
```

---

## 2. Strict Zod Contract & MCP Tool Boundary Validator (TypeScript)

```typescript
import { z } from 'zod';

export const ReaEvidenceSpanSchema = z.object({
  artifactDigest: z.string().regex(/^[a-f0-9]{64}$/, 'Must be a lowercase SHA-256 hex digest'),
  provider: z.enum(['ghidra', 'lldb', 'browser', 'static']),
  addressOrPath: z.string().min(1),
  byteLength: z.number().int().positive().optional(),
  confidence: z.enum(['verified', 'inferred'])
}).strict();

export const ReaDecompileRequestSchema = z.object({
  binarySha256: z.string().regex(/^[a-f0-9]{64}$/),
  functionAddressOrSymbol: z.string().min(1),
  maxInstructions: z.number().int().min(16).max(4096).default(512),
  includeCrossReferences: z.boolean().default(true)
}).strict();

export type ReaDecompileRequest = z.infer<typeof ReaDecompileRequestSchema>;
```

---

## 3. Shared Producer-to-MCP Execution Adapter (TypeScript)

```typescript
import crypto from 'node:crypto';
import type { ReaToolResult } from './rea-contracts';

export interface DecompiledFunctionPayload {
  readonly symbol: string;
  readonly entryAddress: string;
  readonly pseudocodeC: string;
  readonly callers: readonly string[];
}

export function buildDecompileToolResult(
  binaryBuffer: Buffer,
  payload: DecompiledFunctionPayload
): ReaToolResult<DecompiledFunctionPayload> {
  const digest = crypto.createHash('sha256').update(binaryBuffer).digest('hex');
  return {
    tool: 'rea_decompile_function',
    schemaVersion: '1.2.0',
    examinedScope: {
      sectionOrModule: '.text',
      startAddress: payload.entryAddress,
      endAddress: payload.entryAddress,
      completeCoverage: true,
      nextCursor: null
    },
    data: payload,
    evidence: [
      {
        artifactDigest: digest,
        provider: 'ghidra',
        addressOrPath: payload.entryAddress,
        confidence: 'verified'
      }
    ]
  };
}
```

---

## 4. Deterministic Cursor Paginator for Cross-References & String Tables (TypeScript)
Prevent MCP transport frame exhaustion by slicing large binary symbol or cross-reference tables with a base64url-encoded offset cursor and explicit `completeCoverage` flag:

```typescript
// src/rea/cursor-paginator.ts
export interface ReaPageSlice<T> {
  readonly items: readonly T[];
  readonly completeCoverage: boolean;
  readonly nextCursor: string | null;
}

export function paginateReaItems<T>(
  allItems: readonly T[],
  rawCursor: string | null,
  pageSize: number
): ReaPageSlice<T> {
  const safePageSize = Math.max(1, Math.min(500, pageSize));
  const startOffset = rawCursor
    ? Math.max(0, Number.parseInt(Buffer.from(rawCursor, 'base64url').toString('utf8'), 10) || 0)
    : 0;

  const slice = allItems.slice(startOffset, startOffset + safePageSize);
  const nextOffset = startOffset + slice.length;
  const reachedEnd = nextOffset >= allItems.length;

  return {
    items: slice,
    completeCoverage: startOffset === 0 && reachedEnd,
    nextCursor: reachedEnd ? null : Buffer.from(String(nextOffset), 'utf8').toString('base64url'),
  };
}
```

---

## 5. Multi-Provider Same-Address Symbol Preserver (TypeScript)
When Ghidra DWARF symbols, export tables, and synthetic thunks share an address, preserve every candidate rather than overwriting with the last map entry:

```typescript
// src/rea/symbol-normalizer.ts
export interface RawSymbolRecord {
  readonly addressHex: string;
  readonly name: string;
  readonly source: 'export' | 'dwarf' | 'synthetic';
}

export interface NormalizedAddressSymbols {
  readonly addressHex: string;
  readonly primarySymbol: string;
  readonly alternatives: readonly RawSymbolRecord[];
}

const SOURCE_PRIORITY: Record<RawSymbolRecord['source'], number> = {
  dwarf: 1,
  export: 2,
  synthetic: 3,
};

export function groupSymbolsByAddress(records: readonly RawSymbolRecord[]): NormalizedAddressSymbols[] {
  const byAddress = new Map<string, RawSymbolRecord[]>();
  for (const rec of records) {
    const key = rec.addressHex.toLowerCase();
    const bucket = byAddress.get(key) ?? [];
    bucket.push(rec);
    byAddress.set(key, bucket);
  }

  return Array.from(byAddress.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([addressHex, candidates]) => {
      const sorted = [...candidates].sort(
        (x, y) => SOURCE_PRIORITY[x.source] - SOURCE_PRIORITY[y.source] || x.name.localeCompare(y.name)
      );
      return {
        addressHex,
        primarySymbol: sorted[0].name,
        alternatives: sorted,
      };
    });
}
```

---

## 6. Deterministic MCP Error Envelope Mapper (TypeScript)
Translate provider timeouts, unsupported binary formats, and out-of-range virtual addresses into structured machine-actionable error codes:

```typescript
// src/rea/error-envelope.ts
export type ReaErrorCode =
  | 'UNSUPPORTED_BINARY_FORMAT'
  | 'ADDRESS_OUT_OF_RANGE'
  | 'PROVIDER_TIMEOUT'
  | 'INVALID_CURSOR';

export interface ReaErrorEnvelope {
  readonly isError: true;
  readonly errorCode: ReaErrorCode;
  readonly message: string;
  readonly retryable: boolean;
}

export function createReaErrorEnvelope(code: ReaErrorCode, detail: string): ReaErrorEnvelope {
  return {
    isError: true,
    errorCode: code,
    message: `[REA:${code}] ${detail}`,
    retryable: code === 'PROVIDER_TIMEOUT',
  };
}
```

---

## Pre-Release Verification Checklist

- [ ] **Single Producer Interpretation**: Both CLI and MCP entrypoints invoke the exact same shared core function without re-interpreting raw engine output.
- [ ] **Explicit Examined Scope**: Empty results explicitly report `examinedScope` so callers know whether the entire binary or only a single section was searched.
- [ ] **Bounded Output & Pagination**: Tools returning symbols, strings, or cross-references enforce deterministic `maxItems` and emit `nextCursor` when truncated.

## Orchestration & Integration

**English & Bahasa Indonesia:** Design boundaries and Evidence semantics for REA CLI/MCP tools. / Batas desain dan semantik Evidence untuk tool CLI/MCP REA.

- `reverse-engineer-anything` — parent workflow that consumes the tools / alur induk pemakai tool.
- `mcp-server-architect` — MCP tool schema and transport conventions / konvensi skema dan transport tool MCP.
- `structured-output-contracts` — strict result-shape contracts / kontrak bentuk hasil yang ketat.
- `spec-driven-development-expert` — contract-first design before implementation / desain contract-first sebelum implementasi.
- `rea-ci-tests-audit` — verifies provider and consumer test lanes / memverifikasi lane test provider dan consumer.
- `brainstorming`, `deep-research-analyst` — ideation routing and evidence review / perutean ideasi dan tinjauan bukti.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `rea-analysis-optimization`, `rea-changelog-update`

---

## Absorbed REA Skill: `rea-analysis-optimization`

# REA analysis optimization

Find a concrete source of unnecessary work, change it at its owner, and verify
equivalent completed investigations. A useful outcome can also be a measured
decision to leave an implementation alone.

Follow the checkout's [performance priorities](../../../AGENTS.md#performance),
[tool design](../../../docs/tool-design.md), and
[testing guide](../../../docs/testing.md). This skill supplies an optimization
workflow, not additional permission to execute targets, publish, or merge.
Use the current contracts, provider prerequisites, and user authorization.

Read [the Kuna case study](references/kuna-case-study.md) when selecting a
reuse strategy or interpreting a benchmark. Its pinned observations illustrate
tradeoffs; they are not current-provider guarantees or universal speedups.

## Hard Guardrails (Declarative Invariants)
- **Independent Correctness Oracle**: Verify every optimization against an oracle independent of the modified code path (source-built fixtures, raw byte mappings, or verified native output) before claiming a speedup.
- **Content-Addressed Cache Keys**: Include target artifact SHA-256, provider engine ID/version, architecture/load-map options, and schema version in every analysis cache key.
- **Isolated Waiter Cancellation**: When multiple callers await a shared in-flight analysis producer, cancelling one caller's `AbortSignal` must never abort or corrupt the shared producer for remaining peers.
- **Bounded Process-Family Memory**: Enforce hard byte budgets on retained caches and subprocess outputs before allocation; never trade a transport buffer cap for an unbounded in-memory inventory.
- **Early Selection & Projection at Producer**: Push address-range and section filters down to the native provider boundary rather than materializing multi-megabyte full-binary reports and slicing them in CLI/MCP wrappers.
- **Preserve Examined Scope & Same-Address Candidates**: Optimizations must never drop alternative symbols at the same address or omit `examinedScope` coverage metadata.

### Domain-Specific Non-Functional Requirements (NFRs)
- **Bounded Heap & Process Memory**: Retained in-memory cache and subprocess outputs capped at $\le 512\text{ MB}$.
- **Content-Addressed Cache Hit Rate**: Shared in-flight deduplication and cache hit rate $\ge 80\%$ on repeated analysis queries.
- **Cancellation Safety**: $0$ leaked subprocesses or corrupted shared promises when individual callers trigger `AbortSignal`.

## Pin the question and the correctness oracle

Describe the analyst's completed task, including the facts and relationships
needed to answer it, requested detail, source access, and meaningful unknowns.
Choose a representative real artifact and a small or empty case. Record the
baseline revision, target digest, engine identity, options, host, and entrypoint.
Use a separate checkout for changes without disturbing other work.

Establish an oracle independent of the changed implementation: source-built
fixture expectations, independently mapped file bytes, or a native producer
paired with checks of its interpretation. Comparing two wrappers around the
same faulty decoder does not establish correctness. Preserve address widths,
same-address alternatives, unresolved endpoints, coverage, and source linkage.
An empty result proves absence only within the actually examined scope.

## Locate the earliest unnecessary work

Trace one public CLI or MCP task through shared application code to its producer.
Measure relevant phases: admission and identity checks, native analysis,
decoding, lookup, projection, serialization, Evidence retention, and cleanup.
Include catalog discovery and extra calls when they affect the completed task.

Use the evidence to choose the smallest structural correction:

| Observed cost                     | Candidate correction                                       | Condition to establish                                                               |
| --------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Repeated scans of validated facts | Reuse existing order or lookup structure                   | The owner establishes ordering and identity; every matching alternative survives     |
| Repeated equivalent engine work   | Share a validated result or in-flight producer             | Inputs, freshness, lifetime, and per-caller outcomes remain explicit                 |
| Full reports for selected facts   | Push selection or projection to the earliest capable owner | Required facts and evidence remain reachable; examined coverage is reported          |
| Large temporary transport buffers | Decode incrementally or use bounded source reads           | Validate the whole admitted document; retained facts and copies still consume memory |
| Many repeated homogeneous reads   | Share admission, decoding, or batch work                   | Preserve item identity, order where required, and individual failures                |

Do not introduce an index, generic cache, batch endpoint, or orchestration layer
without identifying the work it removes and its maintenance/resource cost.
Projection after materializing a full report may reduce output while leaving
analysis time and peak memory unchanged. Fix missing or incorrect facts before
benchmarking an alternative composition against a better-covered workflow.

## Keep one interpretation and a defined reuse lifetime

Let the producer boundary validate and normalize facts once. Consumers query
that representation through the shared CLI/MCP implementation; adapters should
not rebuild relationships or independently reinterpret raw reports. Keep lookup
identity separate from display formatting. Reuse contracts when their intent
matches, honoring requested detail and complete Evidence access.

For every cache or shared producer, state its key, owner, invalidation, retained
size, and lifetime. Account for result-affecting target bytes, engine contents,
analysis options, architecture/load mapping, and parser/schema versions where
they affect reuse. Validate live state before calling a cached observation
current. Cache a refusal only when it is deterministic for that validated key;
malformed, partial, transient, or cancelled attempts need explicit retry policy.

One cancelled waiter must not invalidate a successful peer. Preserve producer
failure context and each caller's cancellation reason. Retain ownership and
capacity charges until shared work and cleanup settle; preserve completed
observations when cleanup fails. Exercise invalidation, concurrent consumers,
last-waiter cancellation, close, and cleanup retry when those paths change.

Bound the process family and retained state, not just a parent heap or worker
count. Account for decoding and serialization expansion before allocation.
Choose CPU, memory, concurrency, and disk limits from the host and workload;
stop before OOM and verify owned cleanup. A guard-stopped task is incomplete.
Do not replace a transport buffer cap with an unbounded retained inventory or
hide partial results behind a success status.

## Compare completed tasks and limit the claim

Run the affected real public workflow before and after with equivalent inputs,
results, coverage, and Evidence semantics. Include small inputs so setup costs
and regressions are visible. Distinguish fresh sessions, warm runtime caches,
and OS file caches. Alternate or repeat runs when variance affects the decision.
Choose meaningful boundary regressions for cases the actual engine cannot
reliably reproduce; a fake engine does not qualify a real provider.

Report task outcome, relevant phase timings, total elapsed and CPU time, peak
process-family memory and its accounting method, resource stops, and cleanup.
Check the payload exit status as well as the profiler's. Keep failed attempts
and identify unmeasured costs; a passing retry does not explain a failure.

For token claims, count schemas/discovery, arguments, replies, retries, and
continuations needed to finish the task. Label tokenizer estimates separately
from actual model usage and record the client/catalog behavior. Smaller JSON
alone establishes neither fewer model tokens nor better investigation quality.
Do not claim a complex-software advantage without completed representative
investigations and comparable correctness/coverage.

Finish with the bottleneck, owning change, preserved semantics, executed
checks, before/after measurements, and remaining limits. Keep any integration
record current with its tested revision and distinguish merged production work
from experiment-only code. Stop when the demonstrated bottleneck is resolved
or further benefit remains speculative.

## 1. Bounded Cache Key & Benchmark Record (TypeScript)

```typescript
export interface ReaAnalysisCacheKey {
  readonly targetSha256: string;
  readonly engineId: string;
  readonly engineVersion: string;
  readonly archAndLoadMap: string;
  readonly schemaVersion: string;
}

export function formatReaCacheKey(k: ReaAnalysisCacheKey): string {
  return `${k.engineId}@${k.engineVersion}:${k.schemaVersion}:${k.archAndLoadMap}:${k.targetSha256}`;
}
```

## 2. In-Flight Producer Coalescing with Isolated Waiter Cancellation (TypeScript)

```typescript
export class BoundedReaProducerCache<V> {
  private readonly store = new Map<string, { value: V; byteEstimate: number }>();
  private readonly inFlight = new Map<string, Promise<V>>();
  private retainedBytes = 0;

  constructor(private readonly maxRetainedBytes: number = 64 * 1024 * 1024) {}

  async getOrCompute(
    key: string,
    signal: AbortSignal,
    producer: () => Promise<{ value: V; byteEstimate: number }>
  ): Promise<V> {
    if (signal.aborted) {
      throw new Error('Caller aborted before analysis admission');
    }
    const cached = this.store.get(key);
    if (cached) return cached.value;

    let sharedPromise = this.inFlight.get(key);
    if (!sharedPromise) {
      sharedPromise = producer()
        .then(({ value, byteEstimate }) => {
          if (byteEstimate <= this.maxRetainedBytes) {
            while (this.retainedBytes + byteEstimate > this.maxRetainedBytes && this.store.size > 0) {
              const oldestKey = this.store.keys().next().value;
              if (!oldestKey) break;
              const removed = this.store.get(oldestKey);
              this.store.delete(oldestKey);
              this.retainedBytes -= removed?.byteEstimate ?? 0;
            }
            this.store.set(key, { value, byteEstimate });
            this.retainedBytes += byteEstimate;
          }
          return value;
        })
        .finally(() => {
          this.inFlight.delete(key);
        });
      this.inFlight.set(key, sharedPromise);
    }

    return new Promise<V>((resolve, reject) => {
      const onAbort = () => reject(new Error('Caller waiter cancelled without invalidating shared producer'));
      signal.addEventListener('abort', onAbort, { once: true });
      sharedPromise!
        .then((val) => {
          signal.removeEventListener('abort', onAbort);
          resolve(val);
        })
        .catch((err) => {
          signal.removeEventListener('abort', onAbort);
          reject(err);
        });
    });
  }
}
```

## 3. Token-Budgeted Call-Graph & Evidence Pager (TypeScript)

```typescript
export interface CallGraphNode {
  readonly address: string;
  readonly symbol: string;
  readonly callers: readonly string[];
  readonly callees: readonly string[];
}

export interface PaginatedCallGraphSlice {
  readonly nodes: readonly CallGraphNode[];
  readonly examinedCount: number;
  readonly totalAvailable: number;
  readonly nextCursor: string | null;
}

export function paginateCallGraphByTokenBudget(
  sortedNodes: readonly CallGraphNode[],
  cursorAddress: string | null,
  maxTokenBudget: number = 1200
): PaginatedCallGraphSlice {
  const startIndex = cursorAddress
    ? Math.max(0, sortedNodes.findIndex((n) => n.address === cursorAddress))
    : 0;

  const selected: CallGraphNode[] = [];
  let usedTokens = 0;
  let idx = startIndex;

  while (idx < sortedNodes.length) {
    const candidate = sortedNodes[idx];
    const estimatedNodeTokens = Math.ceil(JSON.stringify(candidate).length / 4);
    if (selected.length > 0 && usedTokens + estimatedNodeTokens > maxTokenBudget) {
      return {
        nodes: selected,
        examinedCount: selected.length,
        totalAvailable: sortedNodes.length,
        nextCursor: candidate.address
      };
    }
    selected.push(candidate);
    usedTokens += estimatedNodeTokens;
    idx += 1;
  }

  return {
    nodes: selected,
    examinedCount: selected.length,
    totalAvailable: sortedNodes.length,
    nextCursor: null
  };
}
```

## 4. Phase-Instrumented Analysis Profiler & Memory High-Water Tracker (TypeScript)
Measure admission, native provider execution, decoding, and projection phases along with RSS memory delta so optimizations target proven bottlenecks:

```typescript
// src/rea/phase-profiler.ts
export interface PhaseMeasurement {
  readonly phase: string;
  readonly durationMs: number;
  readonly rssDeltaBytes: number;
}

export class ReaPhaseProfiler {
  private readonly measurements: PhaseMeasurement[] = [];

  public async measurePhase<T>(phase: string, fn: () => Promise<T>): Promise<T> {
    const startRss = process.memoryUsage().rss;
    const startNs = process.hrtime.bigint();
    try {
      return await fn();
    } finally {
      const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
      const rssDeltaBytes = process.memoryUsage().rss - startRss;
      this.measurements.push({
        phase,
        durationMs: Math.round(durationMs * 100) / 100,
        rssDeltaBytes,
      });
    }
  }

  public summary(): { totalMs: number; peakRssDeltaBytes: number; phases: readonly PhaseMeasurement[] } {
    let totalMs = 0;
    let peakRssDeltaBytes = 0;
    for (const m of this.measurements) {
      totalMs += m.durationMs;
      if (m.rssDeltaBytes > peakRssDeltaBytes) {
        peakRssDeltaBytes = m.rssDeltaBytes;
      }
    }
    return {
      totalMs: Math.round(totalMs * 100) / 100,
      peakRssDeltaBytes,
      phases: this.measurements,
    };
  }
}
```

## 5. Streaming Bounded Binary Section Reader (TypeScript)
Read and scan only the requested ELF/PE virtual section range from disk without loading multi-hundred-megabyte binaries into the V8 heap:

```typescript
// src/rea/bounded-section-reader.ts
import fs from 'node:fs/promises';

export interface SectionSliceRequest {
  readonly filePath: string;
  readonly fileOffset: number;
  readonly byteLength: number;
  readonly maxAllowedBytes?: number;
}

export async function readBoundedSectionSlice(req: SectionSliceRequest): Promise<Buffer> {
  const maxBytes = req.maxAllowedBytes ?? 16 * 1024 * 1024;
  if (req.byteLength <= 0 || req.byteLength > maxBytes) {
    throw new Error(`Requested section slice (${req.byteLength}B) exceeds safety cap (${maxBytes}B)`);
  }

  const handle = await fs.open(req.filePath, 'r');
  try {
    const buffer = Buffer.allocUnsafe(req.byteLength);
    const { bytesRead } = await handle.read(buffer, 0, req.byteLength, req.fileOffset);
    return bytesRead === req.byteLength ? buffer : buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}
```

## Orchestration & Integration

**English & Bahasa Indonesia:** Latency, CPU, memory, and agent-context optimization for REA analysis paths. / Optimasi latensi, CPU, memori, dan konteks agen untuk jalur analisis REA.

- `reverse-engineer-anything`, `rea-tool-design` — providers and contracts being optimized / provider dan kontrak yang dioptimasi.
- `rea-ci-tests-audit` — owns CI/test-suite efficiency; hand off there / pemilik efisiensi CI; serahkan ke sana.
- `app-analyzer-optimizer` — profiling and bottleneck detection / profiling dan deteksi bottleneck.
- `context-window-engineer`, `kv-cache-prefix-optimizer` — agent context budget and cache reuse / budget konteks agen dan reuse cache.
- `brainstorming`, `deep-research-analyst` — ideation routing and evidence review / perutean ideasi dan tinjauan bukti.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `rea-changelog-update`, `performance-web-vitals`

---

## Absorbed REA Skill: `rea-ci-tests-audit`

# REA CI and tests audit

Establish which checks still catch real regressions and which costs can be
removed without losing that protection. The outcome may be a verified fix,
an evidence-backed recommendation, or an explicit decision to stop.

Follow the checkout's `AGENTS.md`, [testing guide](../../../docs/testing.md),
and [contribution rules](../../../CONTRIBUTING.md). Use their current commands
and pinned toolchain, rather than commands remembered from an earlier audit.
Preserve the requested scope: investigation alone does not authorize edits;
this skill does not grant permission to publish issues, push, or merge. Existing
user authorization still applies. Keep audit notes and raw results outside the
tracked tree, normally in a task-specific `/tmp` directory.

## Hard Guardrails (Declarative Invariants)
- **Pin Baseline Revision & Isolated Worktree**: Always record the exact git commit SHA, toolchain version, and command arguments before running a CI audit; never mutate another task's working directory.
- **Perturbation Proof for Suspicious Green Tests**: Prove that a test gate actually catches regressions by perturbing the target behavior in an isolated copy and verifying the assertion fails for the expected reason.
- **Separate Fake-Producer Mocks from Real-Engine Coverage**: Never claim Ghidra, LLDB, or browser provider coverage based solely on static mock fixtures; track boundary mocks and real-engine lanes separately.
- **Zero Blanket Retries or Timeout Inflation**: Never mask flaky tests or broken assertions by adding unconditional retry loops, raising timeouts without measurement, or deleting failing test cases.
- **Verify Required Discovery & Negative Paths**: Ensure test discovery fails loudly if a required test file or report artifact is missing, and preserve malformed-input rejection fixtures.
- **Compare Equivalent Completed Workloads**: Only claim a CI speedup when comparing identical completed test coverage with separated setup, build, and execution timings.

### Domain-Specific Non-Functional Requirements (NFRs)
- **Test Suite Flakiness Floor**: False-positive/flaky test failure rate $\le 0.01\%$ across CI matrix runs.
- **Regression Catch Rate**: $100\%$ detection of perturbed behavioral regressions before pull request merge.
- **Audit Overhead Ceiling**: Local audit discovery overhead $< 60\text{ seconds}$ without executing full rebuilds needlessly.

## Establish the executed baseline

Fetch when the user asks for latest main. Pin the baseline SHA and inspected
workflow revision; use an isolated worktree when changing or comparing code.
Do not modify another task's checkout. Record dirty changes and the exact
command, toolchain, host, selected tests, instrumentation, and prerequisites.
An old run is evidence for its executed revision, even if main advances.

Trace workflow triggers, changed-path selection, job dependencies, reusable
actions, package scripts, test discovery, artifact producers, and report gates
through to the commands that actually execute. Include scripts, generated data,
runtime registration, and subprocess boundaries missing from import graphs.
Check positive and negative selection paths: required files must be discovered
once per intended test configuration; deliberate platform/configuration repeats
are separate coverage. A missing explicit test or missing required report must
not turn green. Optional lanes may skip; preserve their stated prerequisites.

Use existing timing and failure artifacts to select suspicious families. Run
relevant checks to establish a baseline; reserve a full local suite for broad
CI diagnosis or uncertainty that focused checks cannot resolve. Do not rebuild
or rerun an unchanged complete suite after every documentation edit.

## Prove the failure or protection

For each candidate, state the expected observable behavior and its owner,
then construct the smallest reproduction against production behavior. Follow
the producer and affected consumers before deciding where to fix it.

- For drift, compare fixtures with current admission requirements, protocol
  replies, named contracts, tool versions, and actual public entrypoints. A
  plausible-looking mock can fail before the behavior its test claims to cover.
  Search the whole affected fixture family, including other version strings.
  Preserve intentionally malformed fixtures and test their intended rejection.
- For a suspicious green test, perturb the relevant behavior in an isolated
  copy or inject a controlled failure. Verify that the existing assertion or
  gate detects it. A test may merely repeat its mock, import abandoned code,
  or hide a subprocess/checker failure. Restore mutations after the experiment.
- For shared setup or pruning, map distinct assertions to their retained
  scenarios. Preserve malformed inputs, cancellation, cleanup failure,
  permissions, capacity, identity, and meaningful concurrency interactions.
  A faster run that skips a case or weakens its oracle is not an improvement.
- For provider coverage, separate fake-producer, boundary, and actual-engine
  evidence. Inspect named skips and prerequisites; fixtures do not establish
  real Ghidra, LLDB, browser, or other provider behavior.

Classify findings as reproduced defects, supported costs, hypotheses, or
unavailable evidence. Record the baseline command, observed output/exit status,
expected result, affected scope, and competing explanation. A failure on main
may be pre-existing; that does not by itself make it irrelevant to a CI audit.
Attribute PR failures using the executed revision and a clean baseline, not
just their resemblance to a previous failure. Retry only to test a specific
transient explanation; retain the original failure and stop when repetition
adds no evidence. A passing retry does not establish a root cause or a fix.

## Assess efficiency without losing the gate

Read [measurement and CI checks](references/measurement-and-ci.md) when
investigating slowness, caching, runner waits, shared artifacts, or log noise.
Compare equivalent completed work before claiming a speedup. Distinguish
setup/build time, test execution, coverage instrumentation, dependency waits,
and runner scheduling; state which costs remain unmeasured.

Prefer removing proven duplicate preparation, reusing immutable setup, and
reducing repeated subprocess work before shrinking correctness coverage.
Preserve independent sessions where lifecycle or concurrency is the oracle.
Keep live tests fresh; a cached previous pass cannot validate current host,
installed provider contents, permissions, or external state.

## Fix, verify, and hand off within scope

If implementation is authorized, make the smallest structural change at the
owning boundary and add a regression that fails on the baseline for the right
reason. Retest affected consumers and meaningful negative paths; verify cache
invalidation or discovery when those mechanisms change. Read the installed
Turbo documentation before changing its configuration or commands.

Run the repository's applicable checks and inspect complete current-head CI
results before an authorized merge. Preserve required coverage and discovery
gates. Do not suppress a failure, add blanket retries, raise timeouts, or delete
distinct assertions solely to make CI green. Changes to these controls need
their own demonstrated reason and retained failure detection.

Report each confirmed issue with exact revision, reproduction, consequence,
proposed correction, and validation limits. Report performance with workload
and measurements, not just a percentage. Use English issue/PR records when
requested; follow the user's assignment, commit identity, review, and merge
preferences without assuming them for other users. Open ready-for-review PRs
only when that lifecycle is authorized. Resolve necessary review findings and
check final main against the tested tree after merging.

Stop when the authorized work is verified, remaining benefits are unproven,
or further changes would trade correctness for speculative speed. List genuine
uncertainties without turning them into additional optimization rounds.

## 1. Audit Finding Record (TypeScript)

```typescript
export type ReaCiFindingKind =
  | 'reproduced-defect'
  | 'supported-cost'
  | 'hypothesis'
  | 'unavailable-evidence';

export interface ReaCiAuditFinding {
  readonly id: string;
  readonly revisionSha: string;
  readonly kind: ReaCiFindingKind;
  readonly command: string;
  readonly exitStatus: number;
  readonly expectedOracle: string;
  readonly observedBehavior: string;
}
```

## 2. Fixture SHA-256 Admission & Protocol Drift Auditor (TypeScript)

```typescript
import fs from 'node:fs/promises';
import crypto from 'node:crypto';

export interface FixtureExpectation {
  readonly fixturePath: string;
  readonly expectedSha256: string;
  readonly schemaVersion: string;
}

export interface FixtureDriftResult {
  readonly fixturePath: string;
  readonly status: 'VALID' | 'MISSING' | 'DIGEST_DRIFT' | 'SCHEMA_DRIFT';
  readonly actualSha256: string | null;
}

export async function auditFixtureManifest(
  expectations: readonly FixtureExpectation[],
  currentSchemaVersion: string
): Promise<FixtureDriftResult[]> {
  return Promise.all(
    expectations.map(async (exp) => {
      try {
        const bytes = await fs.readFile(exp.fixturePath);
        const actualSha256 = crypto.createHash('sha256').update(bytes).digest('hex');
        if (actualSha256 !== exp.expectedSha256) {
          return { fixturePath: exp.fixturePath, status: 'DIGEST_DRIFT', actualSha256 };
        }
        if (exp.schemaVersion !== currentSchemaVersion) {
          return { fixturePath: exp.fixturePath, status: 'SCHEMA_DRIFT', actualSha256 };
        }
        return { fixturePath: exp.fixturePath, status: 'VALID', actualSha256 };
      } catch {
        return { fixturePath: exp.fixturePath, status: 'MISSING', actualSha256: null };
      }
    })
  );
}
```

## 3. Suspicious Green-Test & Vacuous Assertion Scanner (TypeScript)

```typescript
export interface VacuousTestFinding {
  readonly testName: string;
  readonly reason: 'NO_ASSERTION_CALL' | 'TRIVIAL_TAUTOLOGY' | 'SWALLOWED_SUBPROCESS_EXIT';
}

export function detectVacuousTestBlocks(testFileSource: string): VacuousTestFinding[] {
  const findings: VacuousTestFinding[] = [];
  const testBlockRegex = /(?:it|test)\(\s*['"`]([^'"`]+)['"`]\s*,\s*(?:async\s*)?\([^)]*\)\s*=>\s*\{([\s\S]*?)\}\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = testBlockRegex.exec(testFileSource)) !== null) {
    const testName = match[1];
    const body = match[2];

    const hasAssertion = /\b(?:assert|expect)\b/.test(body);
    if (!hasAssertion) {
      findings.push({ testName, reason: 'NO_ASSERTION_CALL' });
      continue;
    }
    if (/expect\(\s*true\s*\)\.toBe\(\s*true\s*\)|assert\.ok\(\s*true\s*\)/.test(body)) {
      findings.push({ testName, reason: 'TRIVIAL_TAUTOLOGY' });
    }
    if (/spawnSync|execFile/.test(body) && !/status|exitCode|rejects|throws/.test(body)) {
      findings.push({ testName, reason: 'SWALLOWED_SUBPROCESS_EXIT' });
    }
  }

  return findings;
}
```

## 4. Test Discovery & Required Lane Completeness Verifier (TypeScript)
Ensure CI never turns green when a required test lane silently skips or discovers zero test files:

```typescript
// src/rea/ci-lane-completeness.ts
export interface CiLaneExecutionReport {
  readonly laneId: string;
  readonly required: boolean;
  readonly discoveredTestFiles: number;
  readonly executedAssertions: number;
  readonly exitCode: number;
}

export function verifyCiLaneCompleteness(
  lanes: readonly CiLaneExecutionReport[]
): { passed: boolean; failures: string[] } {
  const failures: string[] = [];

  for (const lane of lanes) {
    if (lane.exitCode !== 0) {
      failures.push(`Lane "${lane.laneId}" exited with status ${lane.exitCode}`);
      continue;
    }
    if (lane.required && lane.discoveredTestFiles === 0) {
      failures.push(`Required lane "${lane.laneId}" discovered 0 test files (vacuous green pass)`);
    }
    if (lane.required && lane.executedAssertions === 0) {
      failures.push(`Required lane "${lane.laneId}" executed 0 assertions`);
    }
  }

  return {
    passed: failures.length === 0,
    failures,
  };
}
```

## 5. Phase-Segmented CI Timing Delta Comparator (TypeScript)
Compare baseline vs. candidate CI runs across separated `setupMs`, `buildMs`, and `testExecMs` phases while enforcing identical test counts:

```typescript
// src/rea/ci-timing-comparator.ts
export interface CiPhaseMetrics {
  readonly revisionSha: string;
  readonly setupMs: number;
  readonly buildMs: number;
  readonly testExecMs: number;
  readonly passedTestCount: number;
}

export function compareCiBenchmarkRuns(
  baseline: CiPhaseMetrics,
  candidate: CiPhaseMetrics
): { equivalentCoverage: boolean; totalSavedMs: number; phaseDeltaMs: Record<string, number> } {
  const equivalentCoverage = candidate.passedTestCount >= baseline.passedTestCount;
  const baselineTotal = baseline.setupMs + baseline.buildMs + baseline.testExecMs;
  const candidateTotal = candidate.setupMs + candidate.buildMs + candidate.testExecMs;

  return {
    equivalentCoverage,
    totalSavedMs: baselineTotal - candidateTotal,
    phaseDeltaMs: {
      setup: candidate.setupMs - baseline.setupMs,
      build: candidate.buildMs - baseline.buildMs,
      testExec: candidate.testExecMs - baseline.testExecMs,
    },
  };
}
```

## Orchestration & Integration

**English & Bahasa Indonesia:** Evidence-first CI and test-suite auditing for REA. / Audit CI dan test suite REA berbasis bukti.

- `reverse-engineer-anything`, `rea-tool-design` — owners of the behavior under test / pemilik perilaku yang diuji.
- `rea-analysis-optimization` — handoff for analysis-path (non-CI) performance work / serah terima untuk optimasi jalur analisis.
- `github-actions-expert`, `ci-cd-devops-architect` — workflow triggers, caching, and job graphs / trigger workflow, cache, dan graf job.
- `autonomous-tdd-debugger`, `property-mutation-testing-expert` — failure reproduction and mutation-based gate verification / reproduksi kegagalan dan verifikasi gate via mutasi.
- `brainstorming`, `deep-research-analyst` — ideation routing and evidence review / perutean ideasi dan tinjauan bukti.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `rea-changelog-update`, `e2e-testing-expert`

---

## Absorbed REA Skill: `rea-changelog-update`

# REA changelog update

Use this for release-note preparation and contributor attribution. Read
[docs/releasing.md](../../../docs/releasing.md) from the repository root for
publication authority and the existing checkpoint checks. This skill prepares
notes; it does not authorize merging, tagging, or publishing.

## Hard Guardrails (Declarative Invariants)
- **Inventory Before Prose**: Always build the machine-verified contribution manifest (`docs/releases/VERSION.contributions.json`) from the pinned base-branch SHA before writing release notes.
- **Zero Fabricated Handle Attribution**: Keep unresolved commit identities as `user: null` in the inventory; never guess a GitHub handle or credit the PR merger in place of the author.
- **Exclude Bot & Agent Accounts from Public Thanks**: Filter out `@claude`, `@cursoragent`, `@codex`, `dependabot[bot]`, `github-actions[bot]`, and `release-please[bot]` from public `Thanks @...` clauses while preserving their provenance metadata.
- **Single-Entry Credit Deduplication**: Credit each human contributor and confirmed closing-issue reporter once per work item; never duplicate thanks across Highlights and Changes or credit reverted commits.
- **Mandatory Finalization Label Guard**: Apply `rea:release-notes-finalized` to the open Release Please PR before editing its branch or body so bot refreshes do not overwrite curated notes.
- **Ancestry & 65,536-Char Body Gate**: Verify that the inventory target SHA matches the release PR base branch HEAD and that the rendered PR body stays within GitHub's 65,536-character limit.

### Domain-Specific Non-Functional Requirements (NFRs)
- **100% Verified Attribution**: $0$ hallucinated or guessed GitHub contributor handles in release notes.
- **Payload Size Boundary**: PR body length strictly capped at $\le 65.536\text{ characters}$ to prevent GitHub API rejection.
- **Provenance Deduplication**: Every individual commit author and closing reporter credited exactly once per section.

## Inventory before prose

Fetch complete history and tags. Select the published baseline tag from
`.release-please-manifest.json` on the release PR's **base branch**, and pin that
branch's exact SHA as the editorial target. REA tags are `rea-agents-VERSION`.
Use the proposed version, including its prerelease suffix; do not change the
`always-bump-minor` strategy to imitate OpenClaw's calendar versions.

```bash
node scripts/release-notes.mjs inventory \
  --repository morluto/rea --base rea-agents-PREVIOUS \
  --target FULL_BASE_BRANCH_SHA --version VERSION \
  --manifest /tmp/rea-VERSION.contributions.json
node scripts/release-notes.mjs record \
  --manifest /tmp/rea-VERSION.contributions.json \
  --summary \
  --output /tmp/rea-VERSION.record.md
```

Read the inventory, not just the existing bot draft. It includes side-branch
commits, GitHub-associated PRs whose merge commits are in the range, commit
authors/co-authors, and confirmed closing issues with their reporters. GitHub
connections are paginated. Network errors stop generation; rerun into a new
output file after recovery. Existing output files are never overwritten.

Unresolved commit identities are retained as names/emails with `user: null`;
never guess a handle or thank the merger as a substitute. The report preserves
unknowns. This is a reviewed metadata snapshot, not independent proof that a
human authored a patch. For unattributed identities, unusual merge strategies,
backports, reversions, or references that GitHub did not associate, inspect
the source PRs and diffs and report the limitation. The current collector uses
confirmed PR-closing relationships for issue-reporter credit; unrelated issue
mentions are not automatically credited. Do not claim that merely inventoried
work still ships after a revert.

## Write for users and retain credit

Rewrite only the newest `## [VERSION]` section in `CHANGELOG.md`, preserving its
version/date/link heading. Use single-line Markdown list items under:

- `### Highlights`: a few release-defining user outcomes; no quota for small releases.
- `### Changes`: capabilities and meaningful behavior changes.
- `### Fixes`: reliability, correctness, compatibility, and safety fixes.
- `### ⚠ BREAKING CHANGES`: retain when applicable, with migrations and original
  PR/commit references required by the existing checkpoint validator.

Group related work by analyst workflow or user impact. Explain the resulting
behavior in short, concrete entries. Highlights summarize the release; avoid
repeating their full descriptions in Changes. Internal cleanup, tests, CI, and
routine documentation generally belong only in the provenance file. Read ambiguous PRs/diffs before making
claims. Distinguish simulated-provider checks from real-provider verification.

Credit each represented contribution once in the public notes with its link
and `Thanks @...` for its verified human author, known co-authors, and confirmed
closing-issue reporters. Grouping preserves all those credits in one line.
When Highlights, detailed entries or migrations reference the same work,
put its thanks in one of those entries, not all of them. Include issue links.
Direct-commit bullets carry the commit link and known human credit.
Exclude GitHub bots and known agent accounts. REA's observed Anthropic, Cursor
and Codex co-author trailers resolve to `@claude`, `@cursoragent` and `@codex`
with GitHub type `User`; the credit policy excludes them while retaining their metadata.
At the REA maintainer's request, omit `@morluto` self-thanks while preserving
authorship in the inventory. Other human contributors remain eligible.
Use explicit GitHub links for cross-repository references to avoid ambiguous
`#NNN` numbers. Unknown handles stay unknown; they are not fabricated credit.

Append the generated `record --summary` provenance link verbatim at the end
of this release. The linked inventory accounts for every discovered in-range
PR and direct contribution, including internal work omitted from the prose.
Do not paste the full `record` output into public notes: it duplicates thanks
and obscures the user-facing changes. Full records remain available for review.
Do not hand-edit generated credits to make validation pass. Refresh the inventory
when product history changes; a prose-only correction can reuse the snapshot.

## Finalize with Release Please

Before changing the live release PR, have authorization for that PR update.
Local preparation and validation can proceed independently.

1. Add `rea:release-notes-finalized` to the selected open release PR **before**
   editing its branch/body. Main proposal pushes respect this label. This is
   our workflow guard, not Release Please's `autorelease: snooze` mechanism.
   A proposal already running must finish before editing. Do not dispatch
   manual preparation over finalized notes.
2. On that release branch, save the reviewed inventory as
   `docs/releases/VERSION.contributions.json`. This is durable public release
   provenance, not a temporary planning file. Do not add credentials or local
   environment dumps. Keep the existing version artifacts aligned.
3. Run the existing checkpoint validator and the new checker:

   ```bash
   node scripts/release-notes.mjs check \
     --manifest docs/releases/VERSION.contributions.json
   node scripts/release-notes.mjs render \
     --manifest docs/releases/VERSION.contributions.json \
     --output /tmp/rea-VERSION.notes.md
   ```

   The checker supports inline PR bodies, including their surrounding metadata,
   up to GitHub's 65,536-character limit. It fails on larger notes rather than
   truncating credit; Release Please's overflow-link bodies are not integrated.

4. Update the release PR body with the rendered section while preserving its
   Release Please header/footer and component/version structure. Use a body
   file for `gh pr edit --body-file`; changing only `CHANGELOG.md` does not
   change Release Please's release body. Push only authorized changes.
5. Freshly fetch the PR body to a file and run `check --pr-body FILE`. Review
   the complete diff and wait for current CI. Publication checks the body
   again before release creation. Avoid further body edits while publishing.

The finalization label freezes bot refreshes, not main. New product changes
after the inventory target require refreshing the notes before publication.
The workflow checks target ancestry and allows only release metadata paths
after that target. It also requires the inventory target to equal the reviewed
merge's first parent, so intervening main commits require a fresh inventory.
Review diffs within the allowed release metadata paths too: the path guard does
not prove that package dependency/script edits are version-only changes.
To resume automatic proposals, remove the finalization label and let the bot
regenerate; expect editorial changes to be replaced.

Existing releases without a contribution inventory retain their current
publication path. Never retag or republish a package to correct release prose.

---

## 1. Contributor Attribution & Bot-Exclusion Policy Engine (TypeScript)

```typescript
export interface RawContributionRecord {
  readonly prOrCommitUrl: string;
  readonly authorHandles: readonly string[];
  readonly issueReporterHandles: readonly string[];
  readonly revertedInRange: boolean;
}

const EXCLUDED_HANDLES = new Set([
  'claude',
  'cursoragent',
  'codex',
  'dependabot[bot]',
  'github-actions[bot]',
  'release-please[bot]',
  'morluto'
]);

export function formatVerifiedThanksClause(record: RawContributionRecord): string | null {
  if (record.revertedInRange) {
    return null;
  }
  const eligible = new Set<string>();
  for (const raw of [...record.authorHandles, ...record.issueReporterHandles]) {
    const clean = raw.replace(/^@/, '').trim();
    if (clean && !EXCLUDED_HANDLES.has(clean.toLowerCase())) {
      eligible.add(`@${clean}`);
    }
  }
  if (eligible.size === 0) {
    return null;
  }
  return `Thanks ${Array.from(eligible).join(', ')}`;
}
```

## 2. Release Please PR Body & Ancestry Guard Validator (TypeScript)

```typescript
export interface ReleasePrValidationInput {
  readonly prBodyText: string;
  readonly labels: readonly string[];
  readonly inventoryTargetSha: string;
  readonly baseBranchHeadSha: string;
}

export interface ReleasePrValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export function validateReleasePleaseFinalization(
  input: ReleasePrValidationInput
): ReleasePrValidationResult {
  const errors: string[] = [];
  const GITHUB_MAX_BODY_CHARS = 65536;

  if (!input.labels.includes('rea:release-notes-finalized')) {
    errors.push('Missing mandatory "rea:release-notes-finalized" workflow guard label on release PR.');
  }
  if (input.inventoryTargetSha !== input.baseBranchHeadSha) {
    errors.push(
      `Inventory target SHA (${input.inventoryTargetSha}) does not match base branch HEAD (${input.baseBranchHeadSha}). Refresh inventory before publishing.`
    );
  }
  if (input.prBodyText.length > GITHUB_MAX_BODY_CHARS) {
    errors.push(
      `Release PR body length (${input.prBodyText.length}) exceeds GitHub 65,536-character limit.`
    );
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
```

## 3. Single-Section Changelog Splicer & Provenance Footer Attacher (TypeScript)
Update only the target `## [VERSION]` block inside `CHANGELOG.md` and append the mandatory `record --summary` provenance link without altering historical release entries:

```typescript
// src/rea/changelog-splicer.ts
export interface ChangelogUpdateSpec {
  readonly version: string;
  readonly releaseDateIso: string;
  readonly highlights: readonly string[];
  readonly changes: readonly string[];
  readonly fixes: readonly string[];
  readonly provenanceRecordPath: string;
}

export function renderVersionChangelogSection(spec: ChangelogUpdateSpec): string {
  const lines: string[] = [`## [${spec.version}] (${spec.releaseDateIso})`, ''];

  if (spec.highlights.length > 0) {
    lines.push('### Highlights', ...spec.highlights.map((h) => `- ${h}`), '');
  }
  if (spec.changes.length > 0) {
    lines.push('### Changes', ...spec.changes.map((c) => `- ${c}`), '');
  }
  if (spec.fixes.length > 0) {
    lines.push('### Fixes', ...spec.fixes.map((f) => `- ${f}`), '');
  }

  lines.push(`Full contribution provenance: [\`${spec.provenanceRecordPath}\`](${spec.provenanceRecordPath})`);
  return lines.join('\n');
}
```

## Orchestration & Integration

**English & Bahasa Indonesia:** Release changelogs and GitHub release notes for REA. / Changelog rilis dan catatan rilis GitHub untuk REA.

- `reverse-engineer-anything` — product whose releases are documented / produk yang rilisnya didokumentasikan.
- `prd-architect` — continuous documentation sync after code changes / sinkronisasi dokumentasi kontinu pasca perubahan kode.
- `github-actions-expert` — Release Please workflow integration / integrasi workflow Release Please.
- `brainstorming`, `deep-research-analyst` — ideation routing and verification of pinned Git history / perutean ideasi dan verifikasi riwayat Git.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `rea-tool-design`, `rea-analysis-optimization`, `rea-ci-tests-audit`
