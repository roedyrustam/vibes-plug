---
name: reverse-engineer-anything
description: "Reverse-engineer binaries, firmware, web apps, and REA tools/CI/changelogs with Ghidra, LLDB & Evidence / Rekayasa balik biner, firmware, web apps, serta tooling/CI/changelog REA dengan Ghidra, LLDB & Evidence."
author: "morluto"
version: "5.2.0"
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
- **Cross-Domain Synergy & Subagent Swarm Integration**: `formal-spec-z3-verifier`, `sbom-supply-chain-security-expert`

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `reverse-engineer-anything` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
