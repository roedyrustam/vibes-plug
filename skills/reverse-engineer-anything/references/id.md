# reverse-engineer-anything — Referensi Bahasa Indonesia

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
