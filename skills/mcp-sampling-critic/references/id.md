# mcp-sampling-critic — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Sampling Protokol & Model**: `mcp-server-architect`, `ai-llm-integration-expert`, `frontier-ai-models-expert`
- **Audit Adversarial & Kualitas**: `autonomous-red-teamer`, `ai-code-review-autonomous`, `anti-slop`
- **Konsensus Multi-Agen**: `speculative-multi-draft-synthesizer`, `multi-agent-orchestration`, `parallel-tool-orchestrator`
- **Pengujian & Verifikasi**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `formal-spec-z3-verifier`
- **Gerbang Siklus Hidup**: `zero-to-prod-orchestrator`, `session-memory-manager`

### Deskripsi
Protokol produksi untuk memanfaatkan *Client Sampling* pada Model Context Protocol (`sampling/createMessage`) guna membangun gerbang kualitas adversarial rekursif. Menggunakan MCP Sampling, server atau subagen menghentikan eksekusi sementara, melakukan panggilan sampling ke LLM host untuk mengaudit usulan perubahan kode terhadap 7 Pilar Anti-Slop, keamanan injeksi SQL, dan penanganan error. Kode hanya ditulis ke disk apabila mendapatkan status `APPROVED`.

### Kondisi Pemicu
- Merancang alur agen otonom yang memodifikasi file repositori atau migrasi basis data.
- Menjalankan topologi swarm `CRITIC_VALIDATOR` di mana draf implementer harus diverifikasi auditor independen.
- Menghapus stub placeholder malas (`// TODO`) dan penelanan error secara otomatis sebelum commit.

---

### Pembuatan Payload Permintaan MCP Sampling (TypeScript)

```typescript
export interface PayloadPesanSampling {
  messages: Array<{
    role: 'user' | 'assistant';
    content: { type: 'text'; text: string };
  }>;
  systemPrompt: string;
  maxTokens: number;
}

export function bangunPayloadSamplingCritic(
  fileTarget: string,
  drafKode: string,
  peringatanAwal: string[]
): PayloadPesanSampling {
  return {
    systemPrompt: `Anda adalah Auditor Anti-Slop Berdaulat (Edisi 2026).
Lakukan audit kode ketat terhadap:
1. Ketiadaan stub placeholder (// TODO, // ...rest of code).
2. Ketiadaan penelanan error diam-diam (empty catch block).
3. Kontrak 5-state UI interaktif (hover, focus-visible, active, disabled).
4. Pencegahan injeksi SQL (wajib parameterized query).
Keluarkan JSON: { "verdict": "APPROVED" | "REJECTED", "score": 0-100, "rationale": "..." }`,
    maxTokens: 2048,
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `File: ${fileTarget}\nPeringatan AST Awal: ${peringatanAwal.join(', ')}\n\nKode yang Diaudit:\n\`\`\`typescript\n${drafKode}\n\`\`\``
        }
      }
    ]
  };
}
```

### Hard Guardrails (Invarian Deklaratif)
- **Gerbang Persetujuan Kritik Rekursif**: Pemanggilan tool berisiko tinggi (tulis sistem file, migrasi DDL/DML, perintah shell) WAJIB lolos audit adversarial via `sampling/createMessage` dengan status keputusan `APPROVED` eksplisit sebelum dieksekusi.
- **Pra-Penyaringan AST Statis Anti-Slop**: Usulan diff kode wajib lolos filter aturan statis AST deterministik (cek blok catch kosong, stub placeholder, SQL tidak berparameter) sebelum memicu panggilan sampling model untuk menghemat token penalaran.
- **Invarian Keberagaman Model / Evaluator Independen**: Permintaan sampling Critic wajib memprioritaskan famili model berbeda atau instans prompt evaluasi terpisah dari agen generator guna mencegah bias konfirmasi (*confirmation bias*).
- **Kontrak JSON Terstruktur Tanpa Ambiguitas**: Respons sampling Critic wajib mematuhi skema JSON bertipe (`{ "verdict": "APPROVED" | "REJECTED", "score": number, "rationale": string }`), menolak basa-basi percakapan markdown.

### Non-Functional Requirements (NFR)
- **Latensi Sampling Critic**: Waktu evaluasi round-trip sampling $\le 1.200\text{ms}$.
- **Zero False Approval**: 0 kelolosan yang diberikan pada kode dengan pelanggaran Anti-Slop atau celah injeksi SQL.
- **Kepatuhan Protokol Ketat**: 100% kepatuhan terhadap spesifikasi MCP `sampling/createMessage`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec mcp-sampling-critic <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

