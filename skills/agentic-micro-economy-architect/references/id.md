# agentic-micro-economy-architect — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Paradigma Ekonomi Agen (Pergeseran 2026)
Ketika agen AI otonom memanggil API berbayar, menjalankan web scraping skala besar, mengonsumsi inferensi model LLM, atau menugaskan agen lain, eksekusi tanpa kendali keuangan akan memicu **kebocoran biaya komputasi yang fatal**. Di era swarm software otonom, agen tidak lagi boleh beroperasi dengan akses kartu kredit perusahaan tanpa pagu ketat.

**Arsitektur Ekonomi Mikro Agen** mengubah swarm multi-agen menjadi **sistem ekonomi mikro yang mampu meregulasi keuangannya sendiri**. Setiap agen dibekali dompet kriptografis otonom, beroperasi dalam pagu anggaran (*budget envelope*) ketat, berpartisipasi dalam lelang tugas (*reverse-auction bidding*), dan bertransaksi dengan infrastruktur eksternal melalui protokol native **HTTP 402 (*Payment Required*)**.

---

### Integrasi Orkestrasi
- **Rel Kliring & Settlement**: `agentic-m2m-settlement`, `blockchain-web3-expert`, `formal-spec-z3-verifier`.
- **Payment Gateway Fiat & Penagihan**: `doku-payment-gateway`, `doku-mcp-server`, `saas-billing`, `payment-gateway-expert`.
- **FinOps AI & Kaskade Model**: `llm-finops-router`, `adaptive-model-cascade`, `thinking-budget-orchestrator`.
- **Tata Kelola Swarm & Gerbang Critic**: `multi-agent-orchestration`, `quality-guardian`, `autonomous-tdd-debugger`.
- **Siklus Hidup & Tata Kelola**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`.

---
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `double-entry-ledger-fintech-expert`, `ai-llm-integration-expert`, `a2a-agent-protocol-expert`

### 4 Pilar Utama Arsitektur Ekonomi Mikro Agen
1. **Hierarki Pagu Anggaran 3-Tingkat**: Pagu Utama Swarm (*Root Envelope*), Batas Kecepatan Subagen (*Velocity Limit*), dan Brankas Escrow per Tugas.
2. **Implementasi Protokol HTTP 402**: Penyedia layanan membalas kueri agen dengan kode status 402 dan invoice pembayaran mikro. Agen membayar melalui tanda tangan token kriptografis.
3. **Lelang Tugas Terbalik (*Reverse-Auction Bidding*)**: Sub-agen mengajukan penawaran harga dan durasi. Koordinator memilih kombinasi biaya-kualitas (*cost-quality*) terbaik.
4. **Pelepasan Dana Berdasarkan Kualitas (*Critic Milestone Gate*)**: Dana yang dikunci di escrow hanya dicairkan jika sub-agen auditor/critic menyetujui kualitas output (skor >= 0.85).

---

### Standar Penegakan Anti-Slop
1. **Nol Pembengkakan Biaya (Zero Cost Hallucination)**: Jika saldo treasury utama habis, seluruh aktivitas subagen wajib berhenti seketika dan memicu notifikasi ke manusia.
2. **Keluaran Kode 100% Utuh**: Middleware HTTP 402, brankas escrow atomik, dan antarmuka dashboard wajib dibuat lengkap tanpa placeholder `// TODO`.
3. **Verifikasi Bebas Cacat**: Seluruh berkas wajib tervalidasi bersih melalui `node scripts/check-anti-slop.js`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec agentic-micro-economy-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

