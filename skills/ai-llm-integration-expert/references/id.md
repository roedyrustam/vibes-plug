# ai-llm-integration-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Model Frontier & Provider**: `frontier-ai-models-expert`, `gemini-agent-booster`, `vercel-ai-sdk-expert`, `pydantic-ai-expert`
- **Ekosistem MCP**: `mcp-server-architect`, `mcp-sampling-critic`, `doku-mcp-server`
- **Multi-Agen & Tooling**: `multi-agent-orchestration`, `parallel-tool-orchestrator`, `speculative-multi-draft-synthesizer`
- **Memori & Retrieval**: `agentic-memory-architect`, `vector-db-rag-expert`, `graph-rag-knowledge-expert`, `local-slm-edge-ai-expert`
- **Optimasi & FinOps**: `kv-cache-prefix-optimizer`, `thinking-budget-orchestrator`, `llm-finops-router`, `context-window-engineer`
- **Keamanan, Tata Kelola & Kualitas**: `ai-safety-governance-expert`, `prompt-injection-firewall`, `ai-prompt-engineering-expert`, `anti-slop`
- **Siklus Hidup & Tata Kelola**: `zero-to-prod-orchestrator`, `session-memory-manager`
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `a2a-agent-protocol-expert`, `agentic-coding-workflow-expert`, `synthetic-data-finetuning-expert`, `durable-agent-execution-expert`, `ai-media-generation-expert`, `llm-observability-expert`

### Deskripsi
Panduan tingkat produksi untuk mengintegrasikan AI, Model Context Protocol (MCP), model hybrid reasoning, dan Large Language Models (LLM) ke dalam arsitektur perangkat lunak modern. Mencakup penanganan streaming token penalaran, transport MCP Streamable HTTP, arsitektur memori agentik, context caching native, pipeline RAG, dan orkestrasi multi-model.

### Kondisi Pemicu
- Mengintegrasikan model frontier reasoning: xAI Grok 4.7 High Fast / Grok 4.6, Cursor Composer 2.5 Fast, Anthropic Claude Opus 5.5 Medium / Claude Sonnet 5.5 High / Claude Fable 5.1, Google Gemini 4 Argon Medium / Gemini 4 Pro / Project Astra, OpenAI GPT-5.6 Sol Medium / GPT-5 / o3, Muse Wonder High, atau DeepSeek-R1 / Pro / V3.
- Mengimplementasikan server atau klien Model Context Protocol (MCP) dengan transport Streamable HTTP atau MCP Sampling.
- Membangun chatbot AI, copilot, atau workflow agen otonom (LangGraph, OpenAI Agents SDK, Google ADK, Mastra.ai, Vercel AI SDK 5.x/6.x).
- Mengelola streaming token penalaran (`<think>`) secara terpisah dari output akhir pada tampilan antarmuka pengguna.
- Mengimplementasikan RAG hibrida dengan database vektor (Supabase pgvector HNSW, Qdrant, Pinecone) dan reranker cross-encoder.
- Membangun sistem memori agentik (jangka pendek, semantik jangka panjang, episodik) menggunakan Mem0 atau vector store.
- Menerapkan optimasi biaya dengan Context Caching native provider (Gemini `cachedContent`, Anthropic ephemeral prompt cache, OpenAI prefix cache).

### Matriks Kapabilitas Model (Edisi Frontier Akhir-2026)

| Provider | Model | Tier | Konteks | Tipe Penalaran | Keunggulan Utama |
|---|---|---|---|---|---|
| xAI | Grok 4.7 High Fast | High Fast | 256K | Komputasi Real-Time Sub-Detik | TTFT kilat, pencarian web langsung, loop uji-debug cepat |
| xAI | Grok 4.6 High Fast | High Fast | 128K | Penalaran Throughput Tinggi | Pengujian unit cepat, linting kode, verifikasi micro-benchmark |
| Cursor | Composer 2.5 Fast | Fast | 200K | Mesin Diff AST Native | Refactoring multi-berkas tersinkronisasi, generasi patch aman |
| Google | Gemini 4 Argon | Medium | 2M+ | Penalaran Seimbang Monolitik | Konteks 2M+ seluruh repo, caching native, sintesis fitur fullstack |
| Google | Gemini 3.8 Flash (Fallback) | Fast/Medium | 1M+ | Flash Thinking (Budget Dinamis) | Pengalihan jika Gemini 4 belum tersedia; latensi ultra-rendah (<100ms TTFT) |
| OpenAI | GPT-5.6 Sol | Medium | 500K | Penegakan Skema & Kontrak Ketat | Tool-calling sempurna, validasi OpenAPI, verifikasi PRM |
| Anthropic | Claude Opus 5.5 | Medium | 500K | Pemahaman Arsitektur Mendalam | Analisis arsitektur tingkat tinggi, pemodelan domain kompleks |
| Anthropic | Claude Opus 4.6 (Fallback) | Medium | 200K | Penalaran Hibrida Mendalam | Pengalihan jika Claude Opus 5.5 belum tersedia; pemahaman arsitektur formal |
| Anthropic | Claude Sonnet 5.5 | High | 500K | Extended Thinking (64K) | Keahlian fullstack unggulan, kode anti-slop, verifikasi formal |
| Anthropic | Claude Fable 5.1 | High | 500K | Terminal-Bench SOTA & Cache-Pinning | Eksekusi terminal agentic, pembacaan cache 45% lebih hemat |
| Muse | Muse Wonder | High | 300K | Desain Eksploratif & Generatif | Sintesis arsitektur kreatif, layout UI generatif inovatif |
| Google | Gemini 4 Pro | High | 2M–10M | Multimodal Live Monolitik | Riset mendalam long-context, audio/video spasial, audit repo raksasa |
| DeepSeek | DeepSeek-R1 / Pro | High | 128K | Penalaran Open Weights | Algoritma matematika tinggi, transformasi AST kompleks |

### Panduan Arsitektur Inti

#### 1. Hybrid Reasoning & Penanganan Token Streaming
Model frontier modern menghasilkan token pemikiran (*thinking tokens*) selama proses penalaran:
- **Pemisahan Token Pemikiran**: Pisahkan blok `<think>` dari output teks akhir. Alirkan proses pemikiran ke dalam accordion UI yang dapat dibuka/tutup, sementara output utama disajikan dengan bersih kepada user.
- **Integrasi Vercel AI SDK 5.x/6.x**: Gunakan event listener `reasoning` pada stream untuk menangkap proses pemikiran model secara terpisah dari `text-delta`.
- **Penanganan Overflow Token Pemikiran**: Jika `max_tokens` memotong proses penalaran sebelum teks output dimulai (blok `<think>` belum tertutup), deteksi tag yang hilang dan secara dinamis tingkatkan anggaran token atau tambahkan blok prompt penutup paksa.
- **Konfigurasi Thinking Multi-Provider**: Gunakan parameter `thinking` Anthropic (`budgetTokens`), `thinkingConfig` Google (diaktifkan dengan logika anggaran), dan reasoning token OpenAI (via `reasoning_effort: "high"`).

#### 2. Model Context Protocol (MCP) — Streamable HTTP & Sampling
Standarisasi seluruh komunikasi agen-ke-tool dan agen-ke-host menggunakan spesifikasi MCP:
- **Streamable HTTP Transport**: Standar cloud modern yang mendukung streaming dua arah JSON-RPC via HTTP POST/SSE hybrid tanpa ketergantungan koneksi stdio lokal.
- **MCP Sampling**: Memberikan izin kepada server MCP untuk meminta inferensi LLM kembali ke klien host, memungkinkan alat agentik modular tanpa membagikan API key sensitif.
- **Keamanan & Otorisasi**: Wajibkan bearer token berbasis OAuth 2.1 pada endpoint MCP publik dan validasi skema input dengan Zod.

#### 3. Arsitektur Memori Agentik
- **Memori Kerja In-Context**: Teruskan histori interaksi terbaru di jendela konteks.
- **Memori Semantik Jangka Panjang**: Simpan fakta dan preferensi pengguna di pgvector (indeks HNSW) atau Qdrant dengan pencarian kesamaan kosinus.
- **Memori Episodik (Mem0 / Letta (formerly MemGPT))**: Sintesiskan ringkasan sesi secara berkala agar agen memiliki daya ingat historis jangka panjang.
- **Memori Graph Pengetahuan**: Hubungkan entitas relasional dalam basis data graf untuk kueri multi-langkah (*multi-hop reasoning*).

#### 4. Pipeline RAG Lanjutan & Late Chunking
1. **Ingesti Dokumen**: Bagi dokumen secara semantik (500–1000 token, 10% overlap) atau gunakan metode *Late Chunking*.
2. **Embedding**: Gunakan `text-embedding-3-large` atau `gemini-embedding-004`.
3. **Pencarian Hibrida**: Kombinasikan dense vector cosine similarity dengan sparse keyword BM25 / PostgreSQL full-text search.
4. **Cross-Encoder Reranking**: Susun ulang kandidat terbaik menggunakan Cohere Rerank 3 atau FlashRank sebelum diteruskan ke system prompt.
5. **Keputusan Cache vs RAG**: Jika dokumen stabil dan berada di bawah 200k token, utamakan **Context Caching Native** daripada RAG chunking untuk menghindari hilangnya konteks di perbatasan potongan teks.

#### 5. Streaming Multimodal Berkelanjutan (Paradigma Astra)
- **Streaming Real-Time Dua Arah**: Gunakan WebSocket atau WebRTC untuk melakukan streaming audio dan frame video secara berkelanjutan.
- **Gemini Multimodal Live API**: Implementasikan stream audio dua arah memanfaatkan `BidiGenerateContent` dengan event `setup`, `clientContent`, dan `serverContent`.
- **OpenAI Realtime API**: Hubungkan ke `wss://api.openai.com/v1/realtime`, kelola konfigurasi sesi, dan proses event delta audio.
- **Target Latensi Rendah**: Optimasi jaringan dan jalur pemrosesan untuk mempertahankan latensi respons di bawah 200ms.
- **Arsitektur Loop Persepsi Langsung (Live Perception Loop)**: Ingesti frame terus-menerus, lakukan penalaran, eksekusi aksi, dan loop kembali.
  ```typescript
  // Setup dasar streaming Gemini Multimodal Live
  const ws = new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent');
  ws.onopen = () => {
    // Invarian Pengalihan Ketersediaan: Gemini 4 Argon -> Gemini 3.8 Flash
    const liveModel = process.env.GEMINI_FALLBACK === 'true' ? 'models/gemini-3.8-flash' : 'models/gemini-4-argon';
    ws.send(JSON.stringify({ setup: { model: liveModel } }));
  };
  ws.onmessage = (event) => {
    const response = JSON.parse(event.data);
    if (response.serverContent) {
      console.log('Menerima delta teks/audio:', response.serverContent);
    }
  };
  ```

#### 6. Agen Pengguna Komputer (Computer-Using Agents / CUA)
- **Pola Arsitektural CUA**: Tangkapan layar (Screen capture) → Analisis model vision → Eksekusi aksi (mouse/keyboard) → Loop verifikasi.
- **Otomatisasi GUI (Gaya OpenAI Operator)**: Gunakan model vision-language untuk menggerakkan seluruh sesi OS atau browser secara otonom.
- **Screen Grounding**: Hasilkan koordinat pasti (`click at x,y`) berdasarkan deteksi elemen visual daripada parsing DOM.
- **Eksekusi Multi-Jam**: Pastikan adanya status checkpoint dan resume yang kuat untuk tugas yang berlangsung berjam-jam.
- **Guardrails Keselamatan**: Implementasikan gerbang konfirmasi untuk tindakan destruktif, jalankan di lingkungan sandbox, dan bangun kemampuan rollback.
  ```typescript
  // Loop aksi CUA dengan Playwright + Vision model
  const screenshot = await page.screenshot();
  const action = await getVisionModelAction(screenshot); // Mengembalikan { action: 'click', x: 100, y: 200 }
  if (action.action === 'click') {
    await page.mouse.click(action.x, action.y);
  }
  ```

#### 7. Memori Episodik & Spasio-Temporal
- **Hierarki Memori**: Memori kerja (context window) → Memori semantik (vector DB) → Memori episodik (penyimpanan event temporal) → Memori knowledge graph.
- **Kesadaran Spasio-Temporal (Spatio-Temporal Awareness)**: Lacak lokasi objek di seluruh frame video dan urutkan event temporal dengan akurat.
- **Memori Episodik Persisten**: Integrasikan dengan Letta (sebelumnya MemGPT) untuk mensimulasikan konteks tak terbatas melalui paging catatan episodik.
- **Integrasi Mem0**: Ekstrak cuplikan memori secara otomatis dan ambil konteks masa lalu yang relevan berdasarkan kueri pengguna.
- **Konsolidasi Memori**: Kompres observasi jangka pendek secara berkala menjadi memori ringkasan jangka panjang.
  ```typescript
  // Penyimpanan memori episodik menggunakan Mem0
  import { Mem0 } from 'mem0';
  const mem0 = new Mem0({ apiKey: process.env.MEM0_API_KEY });
  await mem0.add("Pengguna lebih suka dark mode dan menggunakan VSCode.", { user_id: "u123" });
  const context = await mem0.search("Preferensi IDE", { user_id: "u123" });
  ```

#### 8. Simulasi Naratif & Character AI (Paradigma Fable)
- **Simulasi Naratif Multi-Agen**: Bangun arsitektur yang terinspirasi dari Showrunner/SHOW-1 karya Fable Studio untuk alur cerita emergen.
- **Enkode Kepribadian Karakter**: Enkode sifat kepribadian Big Five dan vektor valensi emosional ke dalam system prompt.
- **Manajemen State**: Pertahankan state karakter di seluruh sesi untuk mempertahankan memori jangka panjang dan pengembangan hubungan.
- **Konsistensi World-State**: Tegakkan konsistensi menggunakan shared state graph yang dibaca dan ditulis oleh semua agen.
- **Generasi Episodik**: Gunakan pipeline otonom untuk menghasilkan episode naratif yang koheren.
- **Koherensi Dialog**: Batasi dialog antar-agen agar selaras dengan batasan naratif dan logika kepribadian.
  ```typescript
  // Agen karakter dengan state kepribadian
  const characterState = {
    name: 'Elara',
    traits: { openness: 0.8, conscientiousness: 0.9, extraversion: 0.3, agreeableness: 0.7, neuroticism: 0.2 },
    mood: 'kontemplatif'
  };
  const prompt = `Anda adalah ${characterState.name}. Sifat: ${JSON.stringify(characterState.traits)}. Suasana hati saat ini: ${characterState.mood}. Tanggapi pengguna.`;
  ```

#### 9. FinOps, Context Caching & Routing Model Dinamis
- **Context Caching Native**: Simpan prompt sistem atau repositori besar di cache (>32k token) via API `cachedContent` Gemini, ephemeral cache Anthropic, atau prefix cache OpenAI untuk menghemat hingga 90% biaya.
- **Router Model Dinamis**: Arahkan kueri secara cerdas (tugas klasifikasi/parsing ke Flash, penalaran mendalam ke Pro/Opus).
- **Semantic Caching**: Simpan embedding kueri di Redis / Vector DB untuk menyajikan jawaban cache pada pertanyaan identik tanpa memanggil ulang API LLM.
- **Kuota & Anggaran Token**: Terapkan batas konsumsi token harian per pengguna/penyewa guna mencegah pembengkakan biaya.

#### 10. Output Terstruktur & Guardrails
- Manfaatkan mode Structured Outputs native model dengan skema Zod untuk menjamin integritas JSON.
- Terapkan rate limiting, circuit breaker, dan semantic caching (Redis / Upstash) untuk mencegah pemanggilan tool secara rekursif tak berujung.

### Batasan Mutlak & Guardrail Deklaratif
1. **Pemisahan Aliran Pemikiran dari Output Pengguna**: Alirkan token `<think>` ke panel inspeksi reasoning accordion terpisah; jangan pernah biarkan tag pemikiran mentah mencemari output markdown publik.
2. **Grammar Mask Level-Token untuk JSON Terstruktur**: Wajibkan skema `response_format` native (json_schema) atau validasi Zod ketat untuk seluruh respons terstruktur; tolak ekstraksi regex rapuh tanpa penegakan parser schema.
3. **Kaskade Fallback Ketersediaan Tanpa Interupsi**: Sediakan penanganan fallback otomatis (Gemini 4 Argon/Pro -> Gemini 3.8 Flash; Claude Opus 5.5 -> Claude Opus 4.6) untuk mencegah runtime panic akibat kuota atau ketersediaan model.
4. **Nol Interpolasi Prompt Mentah**: Lewatkan data pengguna melalui objek pesan `{ role: 'user', content }` atau sanitasi ketat untuk mencegah injeksi prompt langsung.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec ai-llm-integration-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | TTFT < 800ms, Latensi Token Streaming P99 < 25ms, 100% kepatuhan skema terstruktur via grammar mask; pengalihan fallback tanpa interupsi saat kuota/model terbatas; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

