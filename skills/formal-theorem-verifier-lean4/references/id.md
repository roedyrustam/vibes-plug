# formal-theorem-verifier-lean4 — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Mandat Pembuktian Formal
Pengujian unit (*unit test*) dan rangkaian uji integrasi hanya mampu membuktikan adanya bug pada alur yang diuji; mereka tidak pernah bisa menjamin secara matematis ketiadaan total bug pada kondisi batas (*edge cases*). Pada sistem bisnis bertaruh tinggi (buku besar fintech, smart contract, protokol kriptografi, state machine billing otonom), pengujian probabilistik semata tidak lagi memadai.

**Formal Theorem Verifier Lean 4** berfungsi sebagai gerbang verifikasi matematis tanpa kompromi:
1. **Interactive Theorem Proving (ITP)**: Memetakan invarian bisnis kritis ke dalam teorema formal dan tipe induktif Lean 4.
2. **Otomasi Taktik Verifikasi**: Menjalankan subprocess compiler Lean 4 untuk memverifikasi keabsahan pembuktian dengan taktik formal (`simp`, `omega`, `linarith`, `induction`).
3. **Penerjemahan Invarian Formal**: Menjembatani model state machine TypeScript/Rust ke dalam lemma Dafny dan Lean 4, serta menolak perubahan kode jika bukti formal gagal atau mengandung stub `sorry`.

---

### Guardrail Wajib (Invarian Deklaratif)
- **Nol Stub Sorry atau Admit**: Dilarang menggabungkan file Lean 4 yang mengandung `sorry`, `admit`, atau bukti yang belum tuntas; CI wajib menjalankan `-DwarningAsError=true`.
- **Nol Deklarasi Axiom Tanpa Bukti**: Dilarang membuat deklarasi `axiom` kustom untuk melewati kewajiban pembuktian; modelkan asumsi secara eksplisit sebagai hipotesis teorema.
- **Aritmetika Integer & BitVector Eksak**: Dilarang memodelkan saldo uang atau penghitung protokol dengan tipe `Float` di spesifikasi formal; gunakan `Int`, `Nat`, atau `BitVec n`.
- **Pinning Toolchain & Revisi Mathlib**: Kunci versi compiler di `lean-toolchain` dan revisi Git `mathlib` di `lakefile.toml`.
- **Utamakan Prosedur Keputusan Deterministik**: Gunakan taktik `omega`, `bv_decide`, dan `decide` untuk menjaga pembuktian tetap cepat dan deterministik.
- **Jembatan Konformansi Spesifikasi ke Implementasi**: Pasangkan setiap teorema domain Lean 4 dengan pengujian berbasis properti (`fast-check` / `proptest`) pada kode produksi.

### Integrasi Orkestrasi
- **Multi-Agen & Sintesis Kode**: `formal-spec-z3-verifier`, `neurosymbolic-genetic-synthesizer`, `speculative-multi-draft-synthesizer`.
- **Buku Besar & FinTech Bertaruh Tinggi**: `double-entry-ledger-fintech-expert`, `agentic-m2m-settlement`, `saas-billing`.
- **Pengujian & Pengerasan**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `production-ready-hardener`, `anti-slop`.
- **Orkestrator Utama**: `brainstorming`, `zero-to-prod-orchestrator`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec formal-theorem-verifier-lean4 <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

