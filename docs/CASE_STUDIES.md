# Real-World Case Studies & Playbooks

Concrete, reproducible workflows demonstrating where deterministic guardrails and cross-IDE governance catch real production bugs that frontier LLMs still occasionally miss.

---

## Case Study 1: Stopping Multi-Table SQL RLS Omissions & Raw SQL Injection in CI

### The Problem
During a multi-table migration or repository refactor, an AI agent enables Row Level Security on the first table (`organizations`) but forgets to enable it on a second table (`invoices`) in the same `.sql` file — or interpolates `${userId}` directly into `db.query(\`SELECT ...\`)`.

### How Vibes-Plug Prevents It
1. **Local Pre-Write / Post-Edit Gate:**
   ```bash
   npx vibes-plug guard
   ```
   - `AST_SQL_TABLE_WITHOUT_RLS` parses each SQL statement boundary independently and flags `invoices` specifically.
   - `AST_RAW_SQL_INTERPOLATION` flags `db.query(\`SELECT ... ${userId}\`)` as `ERROR`, while allowing safe tagged templates like ``sql`SELECT ... ${userId}` ``.
2. **Pull Request CI Gate (`.github/workflows/ci.yml`):**
   ```yaml
   - uses: roedyrustam/vibes-plug@main
     with:
       strict: 'true'
   ```
   Every changed `.sql`, `.ts`, and `.tsx` file in the PR is audited automatically with inline GitHub PR `::error` annotations.

---

## Case Study 2: Indonesia / SEA FinTech & UU PDP Compliance Guardrails

### The Problem
Global foundation models frequently default to generic US/EU payment idioms: comparing HMAC webhook signatures with `===`, storing IDR/USD balances in `FLOAT`/`DOUBLE`, or logging raw request payloads containing `nik`, `ktp`, or `npwp` fields.

### How Vibes-Plug Prevents It
1. **Install only the FinTech & Backend domain pack (no 160-skill bloat):**
   ```bash
   npx vibes-plug pack install fintech-id
   npx vibes-plug guard:init fintech
   ```
2. **Commit `.vibes/local-rules.json` to Git:**
   - `LOCAL_NO_FLOAT_MONEY` blocks `FLOAT`/`DOUBLE`/`REAL` monetary columns.
   - `LOCAL_NO_NAIVE_HMAC_COMPARE` blocks non-constant-time `signature === expected` comparisons and enforces `crypto.timingSafeEqual`.
   - `LOCAL_NO_PII_CONSOLE_LOG` blocks logging `nik`, `ktp`, `npwp`, `cardNumber`, `cvv`, or `secretKey` (UU PDP No. 27/2022).
3. **Promote team-specific incidents permanently:**
   ```bash
   npx vibes-plug guard:promote \
     --id=NO_UNSCOPED_REFUND \
     --name="Require idempotencyKey on refund mutations" \
     --pattern="processRefund\\([^)]*\\)(?!.*idempotencyKey)" \
     --severity=ERROR \
     --ext=.ts,.js
   ```

---

## Case Study 3: Cross-IDE Team Governance (Antigravity + Cursor + Claude Code + Codex)

### The Problem
In real engineering teams, developers use different AI IDEs and switch between reasoning models (Opus, Gemini Pro, o3) and fast models (Flash, Haiku, GPT-4.1 mini). Maintaining separate `.cursorrules`, `CLAUDE.md`, `AGENTS.md`, and `CODEX.md` files leads to immediate rule drift.

### How Vibes-Plug Prevents It
1. **Pin a workspace profile to 10–18 active skills:**
   ```bash
   npx vibes-plug profile init
   ```
   Creates `.vibesrc.json` tracking active skills, model tier (`reasoning | balanced | fast`), and MCP tool profile (`core | backend | frontend | security`).
2. **Sync all installed IDE bridges from one source of truth:**
   ```bash
   npx vibes-plug bridge sync --auto
   npx vibes-plug bridge check --with-skills
   ```
3. **Adaptive Context Shaping & Dynamic MCP Tool-Switching:**
   - Reasoning models receive lean `~225`-token Micro-Delta Invariants (`--tier=reasoning`) instead of repetitive tutorial prose.
   - Fast/edge models receive compact slices + primary blueprint + checklist (`--tier=fast`).
   - MCP server starts with only 9 core tools (`--profile core`) and dynamically switches profiles via `notifications/tools/list_changed` when the agent touches `.sql`, `.tsx`, or security files.
