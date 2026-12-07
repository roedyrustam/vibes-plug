# xerj-search-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 3 - Arsitektur Database & Search dan Fase 4 - Backend API & Agen AI) sebagai mesin retrieval dan memori terpadu.
- **Skill Hilir & Kerja Sama**:
  - `search-engine-expert` — Integrasi endpoint kompatibel Elasticsearch, query DSL, skor BM25, dan faceted search.
  - `vector-db-rag-expert` — Pencarian hybrid (BM25 + vector RRF), pengindeksan vektor densitas tinggi, dan graf HNSW.
  - `agentic-memory-architect` — Penyimpanan memori episodik jangka panjang agen melalui `/_memory/{ns}`.
  - `mcp-server-architect` — Konfigurasi dan perutean 13 alat Model Context Protocol (MCP) native via `xerj mcp`.
  - `anti-slop` — Penegakan klaim jujur, verifikasi angka benchmark, dan atribusi tanpa halusinasi.
  - `session-memory-manager` — Menyimpan definisi indeks XERJ dan checkpoint konfigurasi memori agen.

### Deskripsi
Panduan ahli untuk instalasi, pengoperasian, pengindeksan otomatis (*autoindex*), dan pencarian menggunakan **XERJ** — mesin pencari AI-native, vector database, memori agen, dan analitik log terpadu yang dibangun dari nol dalam bahasa Rust (Apache-2.0). XERJ menggantikan seluruh tumpukan retrieval terpisah (Elasticsearch + vector database + embedding service + memory store) menjadi satu binary mandiri, mendukung protokol Elasticsearch 8.x (gerbang conformance CI 0-failure) dan menyediakan 13 tool MCP bawaan.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Inspeksi Dry-Run Autoindex Wajib**: Pipeline pengindeksan otomatis (`xerj autoindex`) wajib dijalankan dengan inspeksi `--dry-run` terlebih dahulu untuk mengevaluasi batasan file dan junk accounting sebelum menulis ke disk.
- **Batas Memori Bersanitasi Namespace**: Operasi memori jangka panjang agen (`/_memory/{ns}`) wajib melakukan sanitasi dan mengisolasi identifier namespace guna mencegah kebocoran memori lintas tenant atau traversal direktori.
- **Konformansi 0-Failure Protokol Wire ES 8.x**: Integrasi yang mengandalkan endpoint `:9200` wajib mematuhi spesifikasi respons wire Elasticsearch 8.x secara ketat tanpa mengasumsikan tipe mapping usang ES 6/7.
- **Pemetaan Profil 13 Tool MCP Native**: Pemanggilan tool ke XERJ MCP wajib memvalidasi argumen input terhadap 13 skema tool terdaftar (`xerj_search`, `xerj_vector_search`, `xerj_hybrid_search`, dll.).

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Latensi Query**: Latensi pencarian P99 $< 15\text{ ms}$ pada korpus terindeks hingga 10 juta catatan.
- **Presisi Fusi Hybrid (RRF)**: Reciprocal Rank Fusion wajib mencapai skor Mean Reciprocal Rank (MRR) $\ge 0.88$ pada rangkaian query tolok ukur.

### Kemampuan Utama
1. **Autoindex Tanpa Konfigurasi (`xerj autoindex <folder>`)**:
   - Memindai konten (berdasarkan sniffing data, bukan sekadar ekstensi), mengambil sampel tipe data, dan membangun indeks siap cari secara otomatis.
   - Selalu jalankan dengan `--dry-run` terlebih dahulu untuk estimasi kapasitas dan melihat aturan pengabaian file (*ignore rules*).
   - Kode keluar: `0` selesai sempurna, `3` selesai dengan berkas lewatan (*junk files*, status sukses), `4` membutuhkan persetujuan pengguna.
2. **Peta Data (`xerj autoindex map`)**:
   - Membaca katalog dan memaparkan skema dataset, kardinalitas kolom, kolom semantik, serta contoh query curl siap pakai.
3. **Memori Jangka Panjang Agen (`/_memory/{ns}`)**:
   - Penyimpanan memori berisolasi namespace bawaan untuk agen percakapan dan multi-agent swarm.
4. **Server MCP Native (`xerj mcp`)**:
   - Menyediakan 13 tool MCP langsung dari binary tunggal tanpa dependensi tambahan.

### Ringkasan 13 Tool MCP XERJ
- `xerj_search`: Pencarian full-text BM25.
- `xerj_semantic_search`: Pencarian teks semantik (lexical hash default, neural BERT saat flag aktif).
- `xerj_vector_search`: Pencarian dense vector berbasis graf HNSW dengan exact rescoring.
- `xerj_hybrid_search`: Penggabungan skor BM25 dan vektor melalui RRF (Reciprocal Rank Fusion).
- `xerj_memory_store` & `xerj_memory_recall`: Penyimpanan dan pemanggilan memori agen pada `/_memory/{ns}`.
- `xerj_brain_*`: Manajemen graf tautan deterministik.
- `xerj_plan`: Perencana query otomatis berdasar aturan (`POST /_ask`).
- `xerj_map`: Peta data skema indeks otomatis.
- `xerj_code_search`: Pencarian referensi kode dengan perlindungan lisensi dan staleness check.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec xerj-search-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi Query P99 < 15ms, cakupan Row Level Security (RLS) 100% pada tabel multi-tenant, indeks B-Tree eksplisit pada seluruh Foreign Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

