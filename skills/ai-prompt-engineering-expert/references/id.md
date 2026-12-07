# ai-prompt-engineering-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Model Fondasi & Penalaran**: `ai-llm-integration-expert`, `frontier-ai-models-expert`, `gemini-agent-booster`
- **Kontrak Output & Skema**: `structured-output-contracts`, `spec-driven-development-expert`
- **Keamanan & Red Teaming**: `prompt-injection-firewall`, `autonomous-red-teamer`, `ai-safety-governance-expert`
- **CI/CD & Evaluasi Regresi**: `ci-cd-devops-architect`, `autonomous-tdd-debugger`, `github-actions-expert`
- **Siklus Hidup & Tata Kelola**: `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`

### Deskripsi
Panduan komprehensif tingkat produksi untuk rekayasa prompt dan evaluasi otomatis AI (Evals). Memandu penulisan prompt, pertahanan dari injeksi, hingga pengujian regresi menggunakan **Promptfoo**, **DeepEval**, dan skema JSON.

### Kondisi Pemicu
- Menulis atau menyempurnakan system prompt agen AI otonom.
- Menjamin output JSON terstruktur yang ketat (Zod / JSON Schema).
- Melindungi aplikasi dari serangan Prompt Injection.
- Membangun pipeline evaluasi otomatis di CI/CD untuk model AI.
- Mengukur metrik kualitas RAG (Faithfulness, Relevansi, Halusinasi).

### Bagian 1: Konstruksi & Pertahanan Prompt
1. **Output Terstruktur**: Gunakan Function/Tool Calling bawaan atau validasi skema Zod/Pydantic.
2. **Chain-of-Thought (CoT)**: Arahkan model berpikir sistematis di dalam tag `<thinking>`.
3. **Few-Shot**: Berikan 2-3 contoh input-output konkret.
4. **Pembatas XML**: Bungkus data pengguna dalam `<data_pengguna>` dan instruksikan model mengabaikan perintah di dalamnya.
5. **Anthropic Ephemeral Prompt Cache**: Gunakan `cache_control: {"type": "ephemeral"}` pada system prompt yang besar (>1024 token) untuk menghemat biaya token input hingga 90%.

### Bagian 2: Evaluasi Otomatis & Gerbang Kualitas
1. **Promptfoo**: Jalankan pengujian otomatis multi-provider dengan asersi deterministik (JSON valid, tidak mengandung kata terlarang) dan LLM-as-a-Judge.
2. **DeepEval**: Uji metrik RAG Triad (Faithfulness dan Answer Relevancy) dengan threshold minimal 0.8.
3. **Ragas Evaluation Coverage**: Integrasikan Ragas untuk mengukur metrik seperti `faithfulness`, `answer_relevancy`, `context_precision`, dan `context_recall`.
4. **Pairwise LLM-as-a-Judge**: Gunakan LLM untuk membandingkan output dua model (A vs B) menggunakan skala penilaian 1-5, dengan mengacak urutan untuk mengurangi bias.
5. **CI/CD Gate**: Otomatiskan eksekusi eval di pull request sebelum rilis ke produksi.
6. **Invarian Fallback Ketersediaan**: Konfigurasikan fallback otomatis pada suite pengujian jika Gemini 4 belum aktif (dialihkan ke Gemini 3.8 Flash) dan jika Claude Opus 5.5 belum tersedia (dialihkan ke Claude Opus 4.6).

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec ai-prompt-engineering-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Tingkat kelulusan asersi eval >= 95%, keakuratan/faithfulness RAG >= 0.85, 100% kepatuhan skema terstruktur, 0 kebocoran injeksi prompt; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

