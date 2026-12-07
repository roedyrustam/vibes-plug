# frontier-ai-models-expert — Referensi Bahasa Indonesia

---

<a name="bahasa-indonesia"></a>
- **Evolutionary Algorithm & Kernel Discovery**: Connects to `neurosymbolic-genetic-synthesizer` for Quality-Diversity MAP-Elites synthesis and formal sandbox fitness verification.

## Bahasa Indonesia

### Integrasi Orkestrasi
- **Booster Model & Engine Inferensi**: `gemini-agent-booster`, `test-time-compute-optimizer`, `thinking-budget-orchestrator`
- **Sintesis Multi-Draf & Validator**: `speculative-multi-draft-synthesizer`, `living-codebase-ast-graph`, `ephemeral-wasm-sandbox-executor`
- **Framework & SDK**: `vercel-ai-sdk-expert`, `pydantic-ai-expert`, `ai-llm-integration-expert`
- **Streaming Multimodal & Realtime**: `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `multimodal-spatial-video-cloner`
- **Caching Prefix & FinOps**: `kv-cache-prefix-optimizer`, `context-window-engineer`, `llm-finops-router`
- **Keamanan & Tata Kelola Enterprise**: `ai-safety-governance-expert`, `prompt-injection-firewall`, `anti-slop`
- **Siklus Hidup & Tata Kelola**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`

### Deskripsi
Panduan komprehensif integrasi model AI frontier akhir 2026 di seluruh tier eksekusi IDE modern. Mengalibrasi perutean (*routing*), anggaran penalaran (*thinking budgets*), ingesti konteks, dan pembentukan kode ke dalam empat tier standar:
1. **Tier High Fast (`Gemini 4 Carbon`, `Grok 4.7 High Fast`, `Grok 4.6 High Fast`)**: Time-to-First-Token (TTFT) sub-50ms/sub-detik, pemindaian AST cepat, komputasi web real-time, dan siklus review subagen secepat kilat.
2. **Tier Fast (`Composer 2.5 Fast`)**: Pembuat diff AST multi-file native Cursor dan mutasi sistem file yang presisi secara bedah.
3. **Tier Medium / Seimbang (`Gemini 4 Hydrogen Medium`, `Gemini 4 Argon Medium`, `GPT-5.6 Sol Medium`, `Claude Opus 5.5 Medium`)**: Penalaran efisien & pemanggilan tool terstruktur (`Hydrogen`), ingesti konteks monolitik 2M+ dengan caching native (`Argon`), kepatuhan skema JSON ketat, dan refaktor arsitektur seimbang.
4. **Tier High / Penalaran Mendalam (`Claude Sonnet 5.5 High`, `Claude Fable 5.1 High`, `Muse Wonder High`, `Gemini 4 Pro / Project Astra`)**: Anggaran penalaran System-2 mendalam (hingga 64K token), pengkodean fullstack tanpa cacat, eksplorasi desain UI generatif, dan penalaran spasial multimodal.

### Kondisi Pemicu
Aktifkan skill ini ketika:
- Memilih atau mengonfigurasi model pada IDE modern (Cursor, Antigravity, Claude Code, Windsurf).
- Merutekan tugas di seluruh tier model `High Fast`, `Fast`, `Medium`, dan `High`.
- Mengintegrasikan Grok 4.7, Composer 2.5, Gemini 4 Argon, GPT-5.6 Sol, Claude Sonnet 5.5, atau Muse Wonder ke alur agen.
- Mengalibrasi budget penalaran, penguncian prefix cache KV, atau generator diff multi-file.
- Membangun mesin sintesis draf spekulatif atau swarm multi-agen.

---

### Matriks Taksonomi 4-Tier Model Frontier

| Tier | Nama Model | Penyedia Utama | Window Konteks | Dukungan Penalaran | Beban Kerja Optimal |
|---|---|---|---|---|---|
| **High Fast** | `Gemini 4 Carbon` | Google DeepMind | 1.048.576 | Ultra-Cepat (`thinkingConfig`) | Pemindaian AST TTFT sub-50ms, diff multi-file cepat, auto-fix linter, triase rutin |
| **High Fast** | `Grok 4.7 High Fast` | xAI | 131.072 | System-2 Cepat | Iterasi tes cepat, pencarian web real-time, audit kode sub-detik |
| **High Fast** | `Grok 4.6 High Fast` | xAI | 131.072 | Ringan | Pemindaian AST throughput tinggi, auto-fix linter, transformasi sintaks |
| **Fast** | `Composer 2.5 Fast` | Cursor / Native | 128.000 | Khusus Diff | Pembuatan diff multi-file, rename simbol lintas-file, aplikasi patch atomik |
| **Medium** | `Gemini 4 Neon Medium` | Google DeepMind | 2.097.152 | Seimbang (`thinkingConfig`) | Pemanggilan tool MCP agentic, sintesis UI multimodal, eksekusi multi-domain seimbang |
| **Medium** | `Gemini 4 Hydrogen Medium` | Google DeepMind | 2.097.152 | Seimbang (`thinkingConfig`) | Penalaran fullstack efisien, pemanggilan tool terstruktur, loop agen multi-langkah |
| **Medium** | `Gemini 4 Argon Medium` | Google DeepMind | 2.097.152 | Seimbang (`thinkingConfig`) | Ingesti repositori monolitik, caching konteks persisten, fitur standar |
| **Medium** | `GPT-5.6 Sol Medium` | OpenAI | 262.144 | Seimbang (`reasoning_effort`) | Ekstraksi skema JSON ketat, eksekusi tool OpenAPI, spec-driven dev |
| **Medium** | `Claude Opus 5.5 Medium` | Anthropic | 200.000 | Seimbang (hingga 16K) | Refaktor arsitektur sistem, validasi logika lintas domain, audit clean code |
| **High** | `Claude Sonnet 5.5 High` | Anthropic | 200.000 | Diperluas (hingga 64K) | Kode fullstack unggulan, rekayasa sistem tipe kompleks, verifikasi formal |
| **High** | `Claude Fable 5.1 High` | Anthropic | 200.000 | Diperluas (hingga 32K) | Alur agen hemat biaya, swarm multi-putaran panjang dengan cache tinggi |
| **High** | `Muse Wonder High` | Muse / Frontier | 131.072 | Penalaran Eksploratif | Komposisi UI generatif, eksplorasi layout visual, fisika motion dinamis |
| **High** | `Gemini 4 Pro` | Google DeepMind | 2.097.152+ | Lengkap (hingga 64K) | Analisis repositori monolitik, pembuktian invarian SMT, kloning video spasial |

#### 2. Matriks Pengalihan Ketersediaan (Protokol Degradasi Anggun)

Ketika model frontier belum tersedia di region/lingkungan pengguna atau mengalami pembatasan kuota, swarm secara otomatis mengalihkan tugas tanpa gangguan eksekusi:

| Model Frontier Utama | Model Pengalihan (Fallback) | Alasan & Jaminan yang Dipertahankan |
|---|---|---|
| **`Gemini 4 Carbon`** | **`Gemini 3.8 Flash`** | Mempertahankan TTFT sub-100ms, context window 1M+, dan throughput AST/diff cepat. |
| **`Gemini 4 Neon Medium`** | **`Gemini 3.8 Flash`** | Mempertahankan context window 1M+, pemanggilan tool multimodal, dan throughput agentic seimbang. |
| **`Gemini 4 Hydrogen Medium`** | **`Gemini 3.8 Flash`** | Mempertahankan context window 1M+, pemanggilan tool terstruktur, dan efisiensi seimbang. |
| **`Gemini 4 Argon Medium`** | **`Gemini 3.8 Flash`** | Mempertahankan context window 1M+, caching konteks native (`cachedContent`), dan TTFT sub-100ms. |
| **`Gemini 4 Pro High`** | **`Gemini 3.8 Flash`** | Mempertahankan ingesti konteks monolitik dan kontrol budget penalaran dinamis. |
| **`Claude Opus 5.5 Medium`** | **`Claude Opus 4.6`** | Mempertahankan pemahaman arsitektur mendalam, validasi logika lintas domain, dan ketelitian refaktor formal. |
| **`Grok 4.7 High Fast`** | **`Grok 4.6 High Fast`** | Mempertahankan TTFT sub-detik dan loop pemindaian AST latensi rendah. |
| **`Composer 2.5 Fast`** | **`Grok 4.6 High Fast`** | Pengalihan di luar lingkungan Cursor untuk menghasilkan patch unified diff. |

---

### Panduan Praktik Terbaik

1. **Gunakan `High Fast` untuk Loop Iterasi Cepat**: Kerahkan Grok 4.7 atau Grok 4.6 untuk pemindaian AST awal, eksekusi unit test, dan validasi linter sebelum masuk ke tugas yang lebih berat.
2. **Gunakan `Composer 2.5 Fast` untuk Mutasi File Atomik**: Serahkan pembuatan unified diff multi-file dan aplikasi patch ke Composer 2.5 agar modifikasi file berlangsung aman tanpa merusak struktur kode.
3. **Gunakan `Gemini 4 Argon` untuk Proyek >100K Token**: Muat seluruh repositori ke context window 2M+ Gemini 4 Argon dengan `cachedContent` untuk mempertahankan seluruh relasi simbol tanpa terpotong oleh RAG.
4. **Gunakan `Claude Sonnet 5.5 High` untuk Kode Produksi Utama**: Percayakan logika bisnis inti, arsitektur domain, dan sistem tipe TypeScript yang ketat pada Sonnet 5.5 dengan budget penalaran terkalibrasi.
5. **Gunakan `GPT-5.6 Sol` untuk Skema API Eksternal**: Manfaatkan ketepatan ekstraksi skema GPT-5.6 Sol untuk kontrak OpenAPI dan skema Zod yang deterministik.
6. **Gunakan `Muse Wonder High` untuk Eksplorasi Desain UI**: Manfaatkan penalaran divergen Muse Wonder saat merancang antarmuka generatif dan kurva animasi mikro yang memikat pengguna.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec frontier-ai-models-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | TTFT P99 < 800ms (High Fast) / < 2.5s (High Thinking), hit rate prompt cache >= 80% pada sesi berulang, 100% paritas kontrak terstruktur; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

