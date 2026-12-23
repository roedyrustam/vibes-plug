# Vibes-Plug Reliability & Verification Benchmarks (`v6.0.0`)

**20 Core Deterministic Verifiers — < 2% False Positive, UU PDP Ready, Vendor-Agnostic PR Gate.**

> Canonical benchmark copy synchronized with [`docs/BENCHMARKS.md`](docs/BENCHMARKS.md). Every metric below is reproducible locally with zero external SaaS dependencies.

---

## 1. Executive Reliability Snapshot

| Verification Gate | Command | Verified Result | What It Proves |
| :--- | :--- | :--- | :--- |
| **False-Positive Hygiene (Clean Repo)** | `npm run anti-slop:strict` | **0 Errors / 0 Warnings** (`1,066` files) | `0.0%` false positive rate across the repository itself (target budget: `< 2%`). |
| **Full Ecosystem & Security Test Suite** | `npm test` | **32 / 32 PASS** (`0` fail) | Studio security, rate limiting, MCP JSON-RPC, Cross-IDE Policy Compiler, mutations, CLI, graph (`2,033` edges), and skill validation (`160/160`). |
| **A/B Outcome Trap Harness** | `npm run eval:ab` | **12 / 12 (100%)** (`+225t` avg, `90ms`) | Catches 12 real framework & security traps (`0%` baseline vs `100%` guarded), including UU PDP PII redaction & DOKU SNAP BI HMAC. |
| **Routing Precision & Negative Rejection** | `npm run bench:skills` | **100.0% Recall / 100.0% Reject** | `28/28` domain scenarios, `94.0%` Precision@3, `1.0` MRR, `8/8` off-topic negative probes rejected, `95.9%` token savings. |
| **Unified Doctor Gate** | `npm run doctor` | **6 / 6 PASS** | Manifest SSOT sync, dependency graph, skill gate, Anti-Slop strict, bloat audit, and tarball security audit. |
| **Supply-Chain & Tarball Integrity** | `npm run audit:tarball` | **2.03 MB / 0 Violations** | `757` packed files (`2,125,545` bytes), `0` npm lifecycle hooks (`preinstall`/`postinstall`), `0` forbidden files. |
| **Cross-IDE Policy Parity** | `vibes bridge policy check` | **Deterministic SHA-256** | Verifies `.vibesrc.json` + `.vibes/local-rules.json` match Cursor (`.mdc`), Claude Code, Codex, and Antigravity (`AGENTS.md`). |

---

## 2. The 20 Core Deterministic Verifiers

See [`docs/BENCHMARKS.md`](docs/BENCHMARKS.md#2-the-20-core-deterministic-verifiers) for the full verifier table covering:
- **Compliance & FinTech:** `pdp-audit.mjs` (UU PDP No. 27/2022), `snap-signature-verify.mjs` (DOKU / SNAP BI), `ledger-audit.mjs`, `webhook-security-audit.mjs`
- **Database & Auth:** `rls-audit.mjs`, `migration-lint.mjs`, `api-security-audit.mjs`, `webauthn-audit.mjs`, `openfga-audit.mjs`
- **AI & Runtime Safety:** `prompt-firewall-audit.mjs`, `sandbox-policy-audit.mjs`, `mcp-contract-check.mjs`, `mcp-app-ui-audit.mjs`
- **CI/CD & Cloud:** `gha-oidc-audit.mjs`, `dockerfile-audit.mjs`, `k8s-manifest-audit.mjs`
- **Frontend & A11y:** `next16-audit.mjs`, `react19-audit.mjs`, `tailwind-v4-audit.mjs`, `a11y-static-audit.mjs`

*(Plus `rust-safety-audit.mjs`, `go-safety-audit.mjs`, `python-safety-audit.mjs`, and `visual-ui-auditor/scripts/audit.mjs`.)*

---

## 3. Reproduce Everything Locally

```bash
npm run build
npm test
npm run doctor
npm run eval:ab
npm run bench:skills
npm run audit:tarball
npx vibes-plug bridge policy check
```
