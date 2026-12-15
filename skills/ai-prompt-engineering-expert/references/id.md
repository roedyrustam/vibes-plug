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

---

## Referensi Gabungan: `structured-output-contracts`

# structured-output-contracts — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Kontrak & Rekayasa Spesifikasi**: `spec-driven-development-expert`, `openapi-swagger-codegen-expert`, `typescript-expert`
- **Skema Protokol & MCP**: `mcp-server-architect`, `mcp-sampling-critic`, `parallel-tool-orchestrator`
- **Framework Agen AI**: `vercel-ai-sdk-expert`, `pydantic-ai-expert`, `multi-agent-orchestration`
- **Kualitas & Anti-Slop**: `anti-slop`, `ai-code-review-autonomous`, `formal-spec-z3-verifier`
- **Siklus Hidup & Memori**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Deskripsi
Standar produksi untuk menegakkan kontrak output JSON Schema ketat pada model-model frontier. Memanfaatkan *grammar-constrained decoding* (seperti `response_format: { type: "json_schema", strict: true }` atau Gemini `responseSchema`), agen AI dilarang mengandalkan teks Markdown mentah dengan parsing regex rentan gagal. Skill ini meresmikan skema typed JSON untuk perencanaan swarm, checkpoint memori, dan audit kualitas MCP resources (`vibes://schemas/*`).

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Penegakan Grammar-Constrained Decoding**: Pemanggilan tool dan agen LLM yang membutuhkan data terstruktur WAJIB mendeklarasikan batasan skema natif (`response_format: { type: "json_schema", strict: true }` atau `generateObject({ schema })`). Ekstraksi markdown regex mentah (`replace(/```json/...)`) dilarang keras.
- **Penutupan Skema Eksplisit (`additionalProperties: false`)**: Seluruh JSON Schema wajib menyertakan `additionalProperties: false` untuk memblokir properti halusinasi asing masuk ke pipeline eksekusi.
- **Invarian Array Required & Nullability Ketat**: Dalam mode skema ketat, seluruh properti wajib dicantumkan dalam array `required`. Properti opsional wajib menggunakan tipe union eksplisit (misal `type: ['string', 'null']`).
- **Gerbang Validasi Fail-Fast**: Seluruh payload JSON yang diterima dari model eksternal wajib divalidasi seketika dengan skema runtime (via Zod `schema.parse()` atau Pydantic `model_validate()`) sebelum mutasi database atau transaksi finansial.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Overhead Validasi Skema**: Validasi JSON Schema / Zod runtime harus selesai dalam $< 5\text{ ms}$ per payload.
- **Tingkat Error Parsing**: Output terstruktur dengan batasan grammar harus mencapai nol exception parse JSON dalam produksi.

### Kondisi Pemicu
- Merancang output agen AI yang harus diproses otomatis oleh API backend atau pipeline CI/CD.
- Mendefinisikan tool atau resource MCP yang memerlukan validasi parameter mutlak.
- Menghilangkan kegagalan format JSON atau field halusinasi pada swarm multi-agen.
- Menerapkan kontrak skema API seragam antara agen AI dan layer basis data.

---

### Pola Implementasi Penegakan Skema Ketat Multi-Provider (TypeScript)

```typescript
export function terapkanKontrakTerstruktur(skema: object, penyedia: 'openai' | 'gemini' | 'claude') {
  if (penyedia === 'openai') {
    return {
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: (skema as any).title || 'OutputTerstruktur',
          strict: true,
          schema: skema
        }
      }
    };
  }

  if (penyedia === 'gemini') {
    return {
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: skema
      }
    };
  }

  // Claude: Gunakan pola tool_use dengan tool_choice eksplisit untuk respon terstruktur
  return {
    tools: [
      {
        name: 'kirim_output_terstruktur',
        description: 'Kirimkan data hasil akhir yang sesuai dengan skema JSON',
        input_schema: skema
      }
    ],
    tool_choice: { type: 'tool', name: 'kirim_output_terstruktur' }
  };
}
```

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec structured-output-contracts <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |
