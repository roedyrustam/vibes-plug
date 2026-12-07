# thinking-budget-orchestrator — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Hulu & Siklus Hidup Tugas**: `zero-to-prod-orchestrator` (Integrasi agen AI Fase 4), `brainstorming`, `session-memory-manager`.
- **Penskalaan Penalaran & Pencarian**: `test-time-compute-optimizer` (MCTS & process reward models), `multi-agent-orchestration` (budget penalaran swarm).
- **LLM Frontier & Booster Model**: `frontier-ai-models-expert` (Grok 4.7, Composer 2.5, Gemini 4 Argon, GPT-5.6 Sol, Claude Sonnet 5.5, Muse Wonder), `gemini-agent-booster` (alokasi thinking Gemini native).
- **FinOps & Eksekusi Adaptif**: `adaptive-model-cascade` (routing ambang kompleksitas), `llm-finops-router` (pelacakan biaya & batas anggaran), `kv-cache-prefix-optimizer` (penguncian cache).

### Deskripsi
Arsitektur produksi untuk mengalokasikan dan mengendalikan token penalaran (*Extended Thinking* / *Test-Time Compute*) secara dinamis di seluruh LLM frontier akhir 2026. Alih-alih menggunakan batas token statis seragam yang membuang biaya komputasi atau membatasi penalaran mendalam pada sistem kritis, skill ini mengevaluasi sinyal struktural tugas dan menerapkan profil reasoning terkalibrasi:
- `speed` (1K token): Pemindaian AST kilat, typo, dokumentasi, dan unit test tunggal (`Grok 4.7 High Fast`, `Composer 2.5 Fast`).
- `balanced` (8K token): Fitur fullstack standar, perakitan komponen, dan kontrak API (`Gemini 4 Argon Medium`, `GPT-5.6 Sol Medium`, `Claude Opus 5.5 Medium` — fallback: `Gemini 3.8 Flash`, `Claude Opus 4.6`).
- `deep` (32K token): Refaktor arsitektur lintas domain, audit keamanan, dan sintesis UI generatif (`Claude Sonnet 5.5 High`, `Claude Fable 5.1 High`, `Muse Wonder High`).
- `exhaustive` (64K token): Pembuktian invarian matematis/SMT dan audit race-condition terdistribusi (`Claude Sonnet 5.5 High`, `Gemini 4 Pro Deep Think` — fallback: `Gemini 3.8 Flash`).

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Envelope Penalaran Berbasis Heuristik**: Alokasi token penalaran *Extended Thinking* wajib ditentukan secara dinamis berdasarkan radius dampak AST dan sensitivitas domain (`speed` = 1.024, `balanced` = 8.192, `deep` = 32.768, `exhaustive` = 65.536). Alokasi batas seragam statis dilarang keras.
- **Ambang Bawah Penalaran Tugas Kritis**: Tugas berkonsekuensi tinggi (state machine billing FinTech, verifikasi kriptografi, pembuktian invarian SMT formal, audit keamanan) TIDAK BOLEH menonaktifkan thinking (`thinkingBudget: 0`) dan wajib menetapkan batas bawah minimal $\ge 32.768$ token thinking (`deep` atau `exhaustive`).
- **Pemangkasan Budget Daun Swarm**: Pada topologi swarm multi-agen, agen pelaksana (daun) yang menjalankan pembacaan berkas deterministik atau formatting wajib dibatasi pada profil `speed` ($1.024$) atau `balanced` ($8.192$) guna mencegah pemborosan token.
- **Invarian Prefix Prompt Cache**: Konfigurasi budget penalaran harus diteruskan melalui opsi runtime provider (`thinkingBudget`, `budget_tokens`, `reasoning_effort`) tanpa mengubah teks prompt sistem kanonikal, menjaga validitas prefix KV-cache.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Latensi Resolusi**: Evaluasi heuristik kompleksitas dan penetapan profil budget harus selesai dalam waktu $< 10\text{ ms}$.
- **Optimalisasi FinOps**: Penerapan alokasi budget dinamis harus mampu menghemat biaya token $\ge 50\%$ pada giliran non-kritis.

### Kondisi Pemicu
- Merancang alur agen yang memanfaatkan kontrol thinking budget native API.
- Menjalankan swarm multi-agen di mana subagen pelaksana membutuhkan budget ringan sedangkan agen auditor membutuhkan budget mendalam.
- Mengoptimalkan efisiensi biaya token dan latensi P99 pada pipeline AI enterprise.
- Memvalidasi logika berisiko tinggi (state machine finansial, billing SaaS, kriptografi).

### Implementasi Pola Kunci Alokasi Budget Penalaran (TypeScript)

```typescript
export type ProfilPenalaran = 'speed' | 'balanced' | 'deep' | 'exhaustive';

export interface KonfigurasiPenalaran {
  profil: ProfilPenalaran;
  budgetTokens: number;
}

export function tentukanBudgetPenalaran(deskripsiTugas: string): KonfigurasiPenalaran {
  const teks = deskripsiTugas.toLowerCase();

  // 1. Tugas formal matematika/kriptografi: Berikan budget maksimal
  if (/(invarian|formal|pqc|smt|z3|kriptografi|konsensus)/.test(teks)) {
    return { profil: 'exhaustive', budgetTokens: 65536 };
  }
  // 2. Audit keamanan, payment, UI generatif, dan migrasi arsitektur: Budget mendalam
  if (/(keamanan|audit|red-team|refaktor|migrasi|payment|doku|stripe|generative-ui)/.test(teks)) {
    return { profil: 'deep', budgetTokens: 32768 };
  }
  // 3. Perbaikan typo, formatting, dan dokumentasi: Budget super cepat
  if (/(typo|lint|format|dokumentasi|readme|ast-scan)/.test(teks)) {
    return { profil: 'speed', budgetTokens: 1024 };
  }
  // 4. Default pengembangan fitur fullstack: Budget seimbang
  return { profil: 'balanced', budgetTokens: 8192 };
}
```

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec thinking-budget-orchestrator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

