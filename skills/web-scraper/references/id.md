# web-scraper — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 1 & Fase 5 - Ekstraksi & Pipeline Data) untuk mengumpulkan data web.
- **Skill Hilir & Kerja Sama**:
  - `browser-automation-expert` — Bypass proteksi anti-bot, eksekusi stealth Playwright, dan Cloudflare bypass.
  - `ai-llm-integration-expert` — Ekstraksi data terstruktur berbasis skema LLM dari DOM markdown.
  - `deep-research-analyst` — Menyalurkan sumber web terekstraksi ke sintesis bukti multi-sumber.
  - `data-pipeline-etl-expert` — Memasukkan dataset ekstraksi ke pipeline transformasi dan analitik.
  - `session-memory-manager` — Menyimpan cache struktur web dan checkpoint progres ekstraksi.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `website-design-cloner`, `search-engine-expert`

### Deskripsi
Scraping Web Agentic tingkat lanjut menggunakan ekstraksi data multi-strategi modern. Memanfaatkan **Crawl4AI v4** dan **Firecrawl** untuk mengubah DOM mentah menjadi Markdown yang ramah LLM. Mengimplementasikan loop Ekstraksi Agentic di mana LLM memandu scraper secara dinamis berdasarkan status halaman. Menggabungkan strategi untuk melewati tindakan anti-bot (Cloudflare Turnstile, Datadome) dan menavigasi Shadow DOM yang dinamis.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Identitas Browser Siluman & Evasif Anti-Bot**: Permintaan scraping otomatis langsung menggunakan user-agent bawaan tanpa masking (misal `axios` polos, `python-requests` tanpa konfigurasi, Playwright standar tanpa patch) ke endpoint terproteksi tanpa rotasi proxy dilarang keras.
- **Pembatasan Konkurensi & Invarian Laju**: Loop scraping batch wajib menerapkan batas konkurensi eksplisit ($C \le 5$ default) dengan pembatasan laju dan backoff eksponensial; pemanggilan `Promise.all(urls.map(scrape))` tanpa batas dilarang.
- **Transformasi DOM Bersih ke Markdown**: Pipeline scraping untuk konsumsi LLM wajib membersihkan tag script inline, style, data SVG path, dan pixel pelacak, mengonversi pohon DOM menjadi Markdown terstruktur (`Crawl4AI` / `Firecrawl`).
- **Kepatuhan Robots.txt & Batas Permintaan**: Alur scraping wajib mematuhi aturan disallow `robots.txt` dan merespons header HTTP `429 Too Many Requests` / `Retry-After` seketika tanpa melakukan penyerangan request berulang.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Rasio Signal-to-Noise DOM-ke-Markdown**: Fidelitas ekstraksi konten wajib mempertahankan rasio sinyal $\ge 95\%$ tanpa artefak HTML liar.
- **Keamanan Memori & Daur Ulang Worker**: Worker batch scraping wajib melepaskan page context browser segera setelah ekstraksi agar penggunaan memori RSS proses tetap $< 512\text{ MB}$.

### Kondisi Pemicu
- Mengekstrak data terstruktur dari situs web untuk analisis, data pelatihan, atau pipeline konten.
- Scraping halaman yang dirender JavaScript secara dinamis dan SPA kompleks.
- Mengonversi halaman web menjadi Markdown bersih untuk konteks LLM atau pipeline RAG.
- Menghadapi perlindungan anti-bot atau arsitektur Shadow DOM yang kompleks saat scraping.
- Mengimplementasikan loop ekstraksi data agentic otomatis.

### Mengekstrak DOM menjadi Markdown Ramah LLM
Gunakan **Crawl4AI v4** untuk ekstraksi async berperforma tinggi dan **Firecrawl** untuk konversi siap LLM yang mulus. (Lihat contoh kode di bagian bahasa Inggris).

### Bypass Anti-Bot & Shadow DOM
1. **Bypass Anti-Bot (Cloudflare Turnstile, Datadome):**
   - **Proxy Residensial:** Rotasi IP residensial berkualitas tinggi untuk menghindari pemblokiran IP datacenter.
   - **Browser Fingerprinting:** Gunakan alat seperti `playwright-stealth` atau browser stealth khusus untuk menyembunyikan sidik jari otomatis.
   - **Interaksi Mirip Manusia:** Tambahkan penundaan acak, simulasikan gerakan mouse yang realistis.
2. **Shadow DOM Dinamis:**
   - Gunakan selektor penembus CSS atau eksekusi JavaScript untuk menembus Shadow Root.
   - Telusuri pohon DOM secara rekursif dengan menyuntikkan skrip untuk mengekstrak konten.

### Loop Ekstraksi Agentic
Implementasikan loop otonom di mana LLM memandu scraper berdasarkan status halaman saat ini, bukan bergantung pada selektor CSS yang rentan rusak.

1. **Observasi:** Scraper mengekstrak DOM saat ini menjadi Markdown yang bersih.
2. **Analisis:** LLM menganalisis Markdown untuk mengidentifikasi data yang diperlukan atau langkah interaksi selanjutnya (misal: "Klik tombol 'Muat Lebih Banyak'").
3. **Aksi:** LLM mengeluarkan perintah (ekstrak data, navigasi, klik, isi form).
4. **Loop:** Ulangi hingga tujuan ekstraksi tercapai.

### Checklist Scraping Etis
- [ ] Periksa `robots.txt` dan hormati aturan `Disallow`.
- [ ] Implementasikan rate limiting.
- [ ] Gunakan header `User-Agent` yang deskriptif.
- [ ] Jangan scraping data pribadi/privat tanpa izin.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec web-scraper <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

