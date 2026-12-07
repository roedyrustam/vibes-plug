# legacy-code-translator — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Hulu & Rekayasa Balik**: `prd-architect` (dokumentasi aturan bisnis ke `PRD.md`), `brainstorming`, `session-memory-manager`.
- **AST & Inteligensi Basis Kode**: `living-codebase-ast-graph` (dependensi modul & radius dampak), `scalability-clean-code` (batas Clean Architecture), `typescript-expert` (kontrak tipe ketat).
- **Migrasi Backend & Database**: `database-orm-expert` (SQL lama ke skema Prisma/Drizzle), `mvc-expert` (modernisasi codebase PHP MVC), `js-backend-expert` (target Bun/Hono), `go-programming-expert` / `rust-programming-expert`.
- **Pengujian & Gerbang Anti-Slop**: `autonomous-tdd-debugger` (suite komparasi shadow execution), `anti-slop` (nol pemotongan kode, tanpa stub pura-pura), `zero-tech-debt-auditor`.

### Deskripsi
Metodologi rekayasa sistematis bagi agen AI untuk memigrasikan basis kode warisan (*legacy codebase*) skala besar (PHP 5/7, Python 2, jQuery, React Class Component lawas) ke stack modern 2026 (Next.js 16, TypeScript 5.8+, Bun, Rust, Go) tanpa gangguan operasional (*zero downtime*) menggunakan pola *Strangler Fig*, *Shadow Execution*, dan *Golden Master Testing*.

### Checklist Verifikasi Produksi
- [ ] **Golden Master Fixtures**: Rekam minimal 50 pasang input/output asli dari sistem lama sebagai pengujian regresi sebelum menulis kode baru.
- [ ] **Dilarang Menimpa File Asli Secara Langsung**: Bangun modul baru secara berdampingan agar kode lama tetap menjadi acuan kebenaran selama masa transisi.
- [ ] **Pecah File Raksasa (Token Slicing)**: Terjemahkan per fungsi/subrutin (`<= 400` baris per giliran) untuk menghindari pemotongan kode.
- [ ] **Verifikasi Shadow Testing**: Pastikan hasil keluaran fungsi baru 100% identik dengan fungsi lama sebelum memindahkan trafik utama.

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Konstruksi Berdampingan Non-Destruktif**: Berkas legacy DILARANG KERAS ditimpa langsung atau dihapus prematur; modul modern wajib dibangun berdampingan (`order.legacy.php` $\rightarrow$ `order.service.ts`) guna mempertahankan acuan kebenaran untuk uji komparasi.
- **Invarian Re-Authoring Arketipe (Pola Stardust)**: Modernisasi tampilan template warisan skala besar wajib menetapkan dan meloloskan arketipe bersih terlebih dahulu sebelum menerapkannya ke template saudara; menyalin mentah struktur template lama dilarang.
- **Gerbang Uji Regresi Golden Master**: Sebelum memigrasikan fungsi lama, minimal 50 rekaman input/output nyata wajib dibuat dan diuji terhadap kode baru dengan tingkat paritas 100%.
- **Paritas Canary Shadow Execution**: Migrasi trafik nyata wajib lolos $\ge 1.000$ eksekusi bayangan (*shadow run*) dengan 0 diskrepansi sebelum memindahkan trafik baca/tulis utama.
- **Batasan Token Slicing ($\le 400\text{ baris/giliran}$)**: Berkas monolitik raksasa wajib dipecah berdasarkan batas fungsi AST compiler; prompt migrasi tidak boleh melebihi 400 baris per giliran untuk meniadakan slop pemotongan kode.

### Non-Functional Requirements (NFR)
- **Tingkat Regresi Nol**: 100% kecocokan dengan fixture golden master perilaku sistem warisan.
- **Overhead Shadow Parity**: Latensi pengecekan perbandingan shadow $\le 15\text{ms}$.
- **Zero Cutover Downtime**: Transisi mulus tanpa downtime melalui proxy canary fleksibel.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec legacy-code-translator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

