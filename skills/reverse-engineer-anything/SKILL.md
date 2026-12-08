---
name: reverse-engineer-anything
description: "Reverse-engineer binaries, firmware, and web apps with REA AgentEnv / Rekayasa balik biner, firmware, dan web apps dengan REA AgentEnv."
author: "morluto"
version: "4.8.0"
---

# REA

Use REA when a claim depends on a shipped binary or package, decompilation,
requested runtime evidence, or comparison with
behavior not established by available source. For ordinary analysis of a
complete source repository, use normal repository tools and do not run REA
readiness or provider commands.

## Hard Guardrails (Declarative Invariants)
1. **Isolated Sandbox & Safe Binary Execution Invariant**: Untrusted or candidate binaries, firmware blobs, and stripped executables MUST NEVER be executed directly on the host OS. Binary execution, dynamic tracing, or unpacker scripts must run in isolated containerized sandboxes or read-only disassembly mode.
2. **Deterministic Evidence Attribution & Digest Invariant**: Every factual reverse-engineering claim (exported symbols, function offsets, strings, cryptographic constants) MUST be anchored by the target artifact SHA-256 digest, provider engine ID/version (e.g., Ghidra 11.x, LLDB, Hopper), and virtual address range.
3. **Strict Non-Destructive Inspection**: Original binary files and filesystem firmware images must be treated as strictly immutable/read-only. Decompiled source, AST representations, or memory dumps must be output into isolated workspace artifacts.
4. **Preserve Examined Scope & Negative Proof Bound**: An empty symbol or missing function string is proof of absence ONLY within the inspected byte range/section. The agent must never declare an entire binary clean or unstripped without explicit section coverage metadata.

### Domain-Specific Non-Functional Requirements (NFRs)
- **Static Triage Latency**: Initial header and symbol triage completed in $\le 15.000\text{ ms}$ for binaries $\le 50\text{ MB}$.
- **Cryptographic Digest Integrity**: $100\%$ verifiable SHA-256 content addressing across all extracted Evidence blocks.
- **Zero Host Boundary Breach**: $0$ unconfined binary subprocess executions outside quarantined sandbox boundaries.

## Progressive Disclosure Playbook
Full connection/recovery steps, target routing matrix (ASAR/Electron, ZIP/APK/IPA/DMG/PyInstaller, Ghidra/LLDB/Hopper, AgentEnv), summary-first pagination rules, and production blueprints live in [references/workflow-and-routing.md](references/workflow-and-routing.md).

**Quick Dispatch Rules:**
- **Connect only when needed**: If REA MCP tools are live, proceed directly. If missing/blocked, run `npx -y rea-agents@latest doctor --client <id> --json` and consult [references/connection-and-recovery.md](references/connection-and-recovery.md).
- **JS/Electron/ASAR CLI Fallback**:
```bash
npx -y rea-agents@latest analyze-javascript-application /abs/path/to/app --json
```
- **Route by target**: ASAR/JS -> `analyze_javascript_application` | Native/Archive/PyInstaller -> `open_binary` + `inspect_artifact` (`detail: "summary"` first) | Live Web -> AgentEnv capture.
- **Domain Guides**: [native-and-artifacts.md](references/native-and-artifacts.md), [javascript-applications.md](references/javascript-applications.md), [android-applications.md](references/android-applications.md), [runtime-observation.md](references/runtime-observation.md), [evidence-workflows.md](references/evidence-workflows.md).

## Orchestration & Integration

**English & Bahasa Indonesia:** Entry skill for REA work inside vibes-plug. / Skill utama untuk pekerjaan REA di vibes-plug.

| Connected skill | Role / Peran |
| --- | --- |
| `brainstorming` | Routes binary/package/firmware analysis requests here / Merutekan permintaan analisis biner ke skill ini |
| `deep-research-analyst` | Evidence-graph synthesis and citation discipline for findings / Sintesis grafik bukti dan disiplin sitasi |
| `autonomous-red-teamer` | Consumes decompiled attack surface for exploit validation / Memakai permukaan serangan hasil dekompilasi |
| `legacy-code-translator` | Reconstruction guidance when source is lost / Panduan rekonstruksi saat source hilang |
| `website-design-cloner` | AgentEnv captures of live web apps / Penangkapan AgentEnv dari aplikasi web live |
| `rea-tool-design` | Designing new REA tools or Evidence contracts / Desain tool REA atau kontrak Evidence baru |
| `rea-analysis-optimization` | Analysis latency, cache, and context budget tuning / Optimasi latensi, cache, dan budget konteks |
| `rea-ci-tests-audit` | REA CI and test-suite audits / Audit CI dan test suite REA |
| `rea-changelog-update` | REA release notes / Catatan rilis REA |
- **Cross-Domain Synergy & Subagent Swarm Integration**: `formal-spec-z3-verifier`, `sbom-supply-chain-security-expert`

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec reverse-engineer-anything <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **NFR & Anti-Slop Invariants** | Zero OWASP Top 10 vectors, 0 hardcoded secrets, >= 90% branch coverage on domain logic, 0 Anti-Slop violations; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec reverse-engineer-anything <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
1. **Invarian Eksekusi Biner Aman & Sandbox Terisolasi**: Berkas biner yang belum dipercaya, blob firmware, dan executable tanpa simbol DILARANG KERAS dieksekusi langsung pada OS host. Eksekusi biner, tracing dinamis, atau script pembuka arsip wajib berjalan di sandbox kontainer terisolasi atau mode disassembler read-only.
2. **Invarian Atribusi Bukti Deterministik & Digest**: Setiap klaim faktual rekayasa balik (simbol yang diekspor, offset fungsi, string, konstanta kriptografi) WAJIB dilandasi oleh digest SHA-256 berkas target, ID/versi engine provider (misal Ghidra 11.x, LLDB, Hopper), dan rentang alamat virtualnya.
3. **Inspeksi Non-Destruktif Ketat**: Berkas biner asli dan citra sistem berkas firmware harus diperlakukan sebagai entitas read-only yang tidak boleh diubah. Kode hasil dekompilasi, representasi AST, atau dump memori harus diarahkan ke artefak workspace terpisah.
4. **Preservasi Cakupan yang Diperiksa & Batasan Bukti Negatif**: Simbol kosong atau ketiadaan string fungsi HANYA membuktikan ketiadaan dalam rentang byte/seksi yang diperiksa. Agen dilarang menyatakan suatu biner sepenuhnya bersih atau bebas malware tanpa metadata cakupan seksi yang eksplisit.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Latensi Triage Statis**: Triage header awal dan simbol selesai dalam waktu $\le 15.000\text{ ms}$ untuk biner berukuran $\le 50\text{ MB}$.
- **Integritas Digest Kriptografis**: 100% penomoran konten SHA-256 yang dapat diverifikasi di setiap blok Evidence yang diekstrak.
- **Nol Pelanggaran Batas Host**: 0 eksekusi subprocess biner tanpa isolasi di luar batas karantina sandbox.
- **Formal Mathematical Proof Gating**: Connects to `formal-theorem-verifier-lean4` and `formal-spec-z3-verifier` to mathematically prove state invariants and eliminate edge-case exploits.

