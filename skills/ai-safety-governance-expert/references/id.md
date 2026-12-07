# ai-safety-governance-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Pertahanan Prompt & Firewall**: `prompt-injection-firewall`, `ai-prompt-engineering-expert`
- **Red Teaming & Keamanan**: `autonomous-red-teamer`, `zero-trust-secret-vault`
- **Kepatuhan & Privasi**: `compliance-gdpr-privacy-expert`, `formal-spec-z3-verifier`
- **Evaluasi Model & Memori**: `ai-llm-integration-expert`, `session-memory-manager`, `agentic-memory-architect`
- **Siklus Hidup & Pengerasan**: `zero-to-prod-orchestrator`, `production-ready-hardener`, `anti-slop`, `brainstorming`

### Deskripsi
Panduan komprehensif tingkat produksi untuk Keamanan AI, Tata Kelola (*Governance*), dan AI Bertanggung Jawab (*Responsible AI*). Menerapkan penegakan AI Konstitusional, pengamanan waktu jalan (*runtime guardrails* via NeMo Guardrails dan Llama Guard), audit bias otomatis, deteksi halusinasi, kepatuhan regulasi EU AI Act / NIST RMF, kartu model terstandarisasi, dan tanda air bukti asal konten (C2PA / SynthID).

### 7 Pilar Tata Kelola AI Produksi
1. **Penegakan AI Konstitusional**: Definisikan aturan konstitusi sebagai guardrail terstruktur untuk seluruh operasi AI pada tahap pra-generasi, pasca-generasi, dan retrieval.
2. **Runtime Safety Guardrails**: Terapkan pertahanan berlapis (filter input jailbreak/injeksi prompt, mitigasi toksisitas, dan redaksi PII).
3. **Deteksi Halusinasi**: Hitung skor faktualitas menggunakan model Natural Language Inference (NLI) dan verifikasi bukti rujukan konteks.
4. **Audit Bias Otomatis**: Pantau perbedaan paritas demografis (*demographic parity difference*) dan metrik keadilan secara berkala.
5. **Kartu Model AI (Model Cards)**: Dokumentasikan batasan model, kasus penggunaan yang sah, dataset pelatihan, dan metrik etika secara transparan.
6. **Matriks Kepatuhan Global**: Klasifikasikan tingkat risiko sistem AI berdasarkan kerangka regulasi EU AI Act (Risiko Tidak Diterima, Tinggi, Terbatas, Minimal), NIST AI RMF, dan Pasal 22 GDPR.
7. **Asal Konten & Watermarking**: Sematkan kredensial kriptografis C2PA pada media sintetis dan terapkan penandaan SynthID agar keluaran AI transparan serta dapat diaudit.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec ai-safety-governance-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

