# neurosymbolic-genetic-synthesizer — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Paradigma Sintesis Super-AI
Model frontier standar menghasilkan kode melalui inferensi stokastik satu arah atau rantai penalaran berurutan. Pendekatan ini sering kali mencapai titik jenuh (*plateau*) saat dihadapkan pada optimasi algoritma NP-hard, pembuktian konjektur matematis, atau masalah komputasi kompleks.

**Neurosymbolic Genetic Synthesizer** menjembatani kreativitas generatif LLM dengan pencarian evolusioner deterministik:
1. **Quality-Diversity (MAP-Elites)**: Mengelola arsip varian program elit yang dipetakan berdasarkan deskriptor perilaku (misalnya kompleksitas waktu vs jejak memori), bukan sekadar memilih satu skor kebugaran skalar.
2. **Loop Evolusi FunSearch**: LLM bertindak sebagai operator mutasi genetik yang menghasilkan variasi AST, sementara sandbox mikro terisolasi bertindak sebagai penilai deterministik yang tidak bisa dikompromikan.
3. **Rekombinasi AST & Filter Invarian**: Persilangan (*crossover*) menggabungkan sub-pohon AST terbaik dari kandidat program, sementara SMT solver memangkas mutasi yang secara matematis cacat sebelum dieksekusi di runtime.

### Hard Guardrails (Invarian Deklaratif)
1. **Invarian Eksekusi Sandbox Efemeral Terisolasi**: Seluruh mutasi kandidat program WAJIB dieksekusi ketat di dalam sandbox WebAssembly atau subprocess terisolasi dengan batas sumber daya ketat (timeout $\le 2000\text{ ms}$, memori $\le 256\text{ MB}$, larangan primitif sistem `eval`, `process.exit`, `child_process`). Dilarang keras mengevaluasi kode kandidat langsung pada runtime host agen.
2. **Niche Ortogonal Quality-Diversity (MAP-Elites)**: Sel grid arsip WAJIB diindeks menggunakan deskriptor perilaku ortogonal multi-dimensi (misalnya kompleksitas siklomatis vs memori puncak vs latensi) yang dibatasi ketat ke rentang $[0, 1]$. Kandidat hanya menggantikan incumbent jika skor fitness-nya secara tegas melampaui $f_{\text{incumbent}}$ pada kunci niche yang identik.
3. **Gerbang Pra-Filter Invarian AST & Formal SMT**: Sebelum mengeksekusi kode mutasi, parser AST dan gerbang invarian formal (Z3 / constraint validator) wajib memverifikasi keabsahan sintaks dan prasyarat matematis, memangkas halusinasi sintaks sebelum memboroskan token eksekusi.
4. **Batas Bawah Keberagaman Genetik & Preservasi Pareto Elit**: Arsip WAJIB mempertahankan minimal $k \ge 5$ elit niche berbeda lintas generasi. Pengambilan sampel elit wajib menggunakan tournament selection atau epsilon-greedy sampling ($\epsilon = 0.15$) untuk mencegah konvergensi dini ke minima lokal.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Latensi Evaluasi Evolusi**: Latensi oracle evaluasi $\le 500\text{ ms}$ per kandidat di sandbox terisolasi.
- **Keamanan Isolasi Sandbox**: 0 kebocoran sandbox (100% loop tak terbatas, kebocoran memori, dan pemanggilan terlarang tertangkap).
- **Konvergensi Optimasi**: Peningkatan skor kebugaran minimal $15\%$ dibandingkan seed dasar dalam 20 generasi evolusi.

---

### Integrasi Orkestrasi
- **Multi-Agen & Penyusunan Draf**: `multi-agent-orchestration`, `speculative-multi-draft-synthesizer`, `frontier-ai-models-expert`.
- **Eksekusi Sandbox & Verifikasi**: `ephemeral-wasm-sandbox-executor`, `autonomous-tdd-debugger`, `formal-spec-z3-verifier`, `formal-theorem-verifier-lean4`.
- **Graf AST & Refaktor**: `living-codebase-ast-graph`, `anti-slop`, `scalability-clean-code`.
- **Efisiensi Token & Memori**: `kv-cache-prefix-optimizer`, `session-memory-manager`, `thinking-budget-orchestrator`.
- **Orkestrator Utama**: `brainstorming`, `zero-to-prod-orchestrator`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec neurosymbolic-genetic-synthesizer <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_speculative_consensus`, `vibes_get_skill (mode: compact)` |
| **Invarian NFR & Anti-Slop** | KV-Cache Hit Rate >= 92%, Slice Fan-Out Subagent < 350 token (`.skill-slices.json`), kepatuhan skema ketat MCP v1.x & A2A Agent Card v1.0; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

