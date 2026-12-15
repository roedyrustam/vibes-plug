# wasm-edge-computing-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Bahasa & Toolchain Hulu**: `rust-programming-expert`, `go-programming-expert`, `bun-runtime-expert`
- **Target Deployment Edge**: `cloudflare-workers-expert`, `cloud-hosting-expert`, `api-gateway-proxy-expert`
- **Sandbox & Eksekusi**: `ephemeral-wasm-sandbox-executor`, `local-slm-edge-ai-expert`
- **Performa Klien**: `performance-web-vitals`, `web-3d-graphics-expert`, `anti-slop`
- **Siklus Hidup & Tata Kelola**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `web-game-engine-expert`

### Deskripsi
Panduan rekayasa khusus untuk menulis, mengompilasi, dan men-deploy komponen **WebAssembly (WASM)** di runtime Edge maupun Web Worker browser. Mencakup **WASI 0.2 (Preview 2) Component Model** (`WIT`), eksekusi serverless sub-milidetik (**Cloudflare Workers**, **Fermyon Spin**), pertukaran memori linear tanpa salinan (*zero-copy*) dengan `wasm-bindgen`, serta pemrosesan paralel `SharedArrayBuffer`.

### Panduan Arsitektur Inti
1. **Minimalkan Boundary Crossing**: Kirim buffer biner (`Uint8Array`) sekali ke dalam memori linear WASM, jalankan seluruh komputasi di dalam Rust, dan kembalikan hasil akhirnya.
2. **Optimasi Ukuran Biner**: Aktifkan `opt-level = "z"`, `lto = true`, dan `panic = "abort"` pada `Cargo.toml` agar ukuran `.wasm` di bawah 300 KB setelah kompresi Brotli.
3. **Isolasi Web Worker**: Jangan pernah menjalankan komputasi sinkron WASM yang berat di *main thread* UI browser; jalankan di dalam Web Worker dan panggil `.free()` pada objek struct WASM untuk mencegah kebocoran memori linear.

### Daftar Periksa Verifikasi (Checklist)
- [ ] Profil rilis `Cargo.toml` mengaktifkan `lto = true` dan `panic = "abort"`.
- [ ] Komputasi WASM di sisi klien berjalan di dalam Web Worker tanpa memblokir INP.
- [ ] Objek struct `wasm-bindgen` dibebaskan dengan `.free()` setelah selesai digunakan.
- [ ] Penggunaan `SharedArrayBuffer` menyertakan header COOP (`same-origin`) dan COEP (`require-corp`).

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Gemini 4 Pro`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec wasm-edge-computing-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

---

## Referensi Gabungan: `ephemeral-wasm-sandbox-executor`

# ephemeral-wasm-sandbox-executor — Referensi Bahasa Indonesia

---

<a name="bahasa-indonesia"></a>
- **Evolutionary Algorithm & Kernel Discovery**: Connects to `neurosymbolic-genetic-synthesizer` for Quality-Diversity MAP-Elites synthesis and formal sandbox fitness verification.

## Bahasa Indonesia

### Direktif Eksekutif & Risiko Eksekusi Kode AI (Pergeseran 2026)
Ketika agen AI otonom menghasilkan kode program, ekspresi reguler (regex), atau migrasi database secara dinamis, mengeksekusi kode tersebut langsung pada mesin induk (*host*) memiliki risiko fatal: **kerusakan sistem file, eksploitasi Remote Code Execution (RCE), dan kelaparan CPU akibat loop tak berujung (ReDoS)**. Sebaliknya, menyalakan kontainer Docker membutuhkan waktu $2.000\text{ms} - 5.000\text{ms}$ dan memakan ratusan megabyte memori per eksekusi.

**Ephemeral WASM Sandbox Executor** memanfaatkan lingkungan mikro **WebAssembly (WASM)** (seperti Extism, Wasmtime, dan PGlite in-memory Postgres) untuk menjalankan kode dinamis hasil AI dalam waktu **$< 5\text{ms}$** dengan isolasi memori linear mutlak, kuota instruksi CPU (*fuel limits*), dan tanpa akses sistem file induk.

---

### Integrasi Orkestrasi
- **Bahasa & Runtime Hulu**: `wasm-edge-computing-expert`, `rust-programming-expert`, `bun-runtime-expert`.
- **Database & Uji Kering Migrasi**: `database-orm-expert`, `living-codebase-ast-graph`.
- **Fuzzing Keamanan & Red-Teaming**: `autonomous-red-teamer`, `prompt-injection-firewall`, `zero-trust-secret-vault`.
- **Pengujian & Debugging**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `anti-slop`.
- **Siklus Hidup & Tata Kelola**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`.

---

### 3 Aturan Mutlak Sandbox WASM
1. **Batas Instruksi CPU Deterministik**: Logika dalam sandbox dibatasi oleh kuota bahan bakar (*fuel units*). Perulangan tak berujung (*infinite loop*) otomatis terhenti tanpa membekukan server induk.
2. **Rollback Atomik Uji Coba Migrasi**: Validasi migrasi SQL wajib dijalankan di dalam memori WebAssembly PGlite dengan mekanisme `BEGIN ... ROLLBACK` otomatis.
3. **Pembersihan Memori Seketika**: Begitu eksekusi tuntas, seluruh memori linear WASM langsung dibebaskan tanpa meninggalkan jejak di server.

### Hard Guardrails (Invarian Deklaratif)
- **Batas Bahan Bakar & Instruksi CPU Deterministik**: Setiap eksekusi sandbox WASM WAJIB menetapkan batas unit bahan bakar (*fuel limit*, misal: 100.000 unit) atau batas waktu ketat ($\le 500\text{ms}$) guna mencegah serangan ReDoS dan kebuntuan CPU tak berujung.
- **Isolasi Memori Linear & Pembebasan Seketika**: Memori linear sandbox wajib terisolasi penuh dari proses host, dibatasi ($\le 64\text{MB}$ default), dan langsung dibebaskan dari RAM segera setelah eksekusi tuntas.
- **Rollback Atomik Uji Kering Database**: Uji coba migrasi SQL dalam WebAssembly (seperti PGlite) wajib dieksekusi dalam blok transaksi atomik (`BEGIN ... ROLLBACK`) yang menjamin 0 mutasi permanen ke disk penyimpanan.
- **Larangan Panggilan Sistem Host Tanpa Izin**: Mesin sandbox WASM dilarang memiliki akses langsung ke sistem file host, soket jaringan, atau variabel lingkungan kecuali diberikan izin kapabilitas eksplisit.

### Non-Functional Requirements (NFR)
- **Inisialisasi Boot Sandbox Dingin**: Waktu inisialisasi lingkungan WASM $\le 5\text{ms}$.
- **Beban Tambahan Eksekusi**: Overhead pemanggilan runtime WASM $\le 2\text{ms}$.
- **Zero Host Leakage**: 0 kebocoran deskriptor file atau memori host pada 10.000 eksekusi beruntun.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec ephemeral-wasm-sandbox-executor <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |
