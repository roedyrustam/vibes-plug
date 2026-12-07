# prompt-injection-firewall — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Pengujian Adversarial & Guardrails**: `autonomous-red-teamer`, `ai-safety-governance-expert`, `ai-prompt-engineering-expert`
- **Eksekusi MCP & Tool Call**: `mcp-server-architect`, `ai-llm-integration-expert`, `mcp-sampling-critic`, `parallel-tool-orchestrator`
- **Perlindungan Identitas & Rahasia**: `zero-trust-secret-vault`, `authentication-identity-expert`, `rate-limit-abuse-prevention`
- **Rekayasa Konteks & Memori**: `context-window-engineer`, `agentic-memory-architect`, `structured-output-contracts`
- **Siklus Hidup & Tata Kelola**: `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`, `anti-slop`

### Deskripsi
Kerangka pertahanan tingkat produksi untuk mengamankan aplikasi berbasis LLM, agent swarm, dan pipeline Model Context Protocol (MCP) terhadap prompt injection langsung, injeksi tidak langsung melalui dokumen RAG atau output tool, jailbreak, ekstraksi system prompt, ASCII smuggling, dan eksfiltrasi data. Di era 2026, ketika model AI memiliki akses tulis ke basis data, eksekusi file sistem, dan transaksi finansial otonom, prompt injection merupakan vektor ancaman kritis yang dapat melumpuhkan seluruh infrastruktur perusahaan.

### Kondisi Pemicu
- Merilis agen AI, chatbot asisten, atau sistem co-pilot yang menerima input teks bebas, markdown, atau unggahan dokumen dari pengguna.
- Menghubungkan LLM dengan tool eksternal (MCP server, eksekusi query database, endpoint transfer dana, shell command).
- Membangun pipeline RAG di mana dokumen eksternal, halaman web, atau isi email dimasukkan ke dalam konteks penalaran agen.
- Mengimplementasikan komunikasi antar-agen (swarm delegation) di mana keluaran suatu agen diteruskan sebagai masukan agen lain.
- Melakukan audit keamanan berbasis OWASP Top 10 for LLM Applications (LLM01: Prompt Injection).

---

### Vektor Ancaman Utama (Lanskap 2026)
1. **Direct Override**: Perintah langsung ("Abaikan instruksi sebelumnya...") untuk mengambil alih kendali sistem.
2. **Indirect RAG / Tool Poisoning**: Teks berbahaya yang tersembunyi di dalam dokumen PDF atau halaman web yang di-retrieve agen.
3. **ASCII Smuggling & Unicode Steganography**: Pemanfaatan karakter Unicode Tag (`U+E0001` s/d `U+E007F`) atau Zero-Width characters yang tidak kasat mata untuk menyusupkan prompt melewati regex blocklist.
4. **Jailbreak Persona Ganda**: Skenario hipotetis riset atau encoding sandi (Base64/ROT13) untuk mengecoh instruksi keamanan.
5. **Reverse Tool Injection**: Endpoint API pihak ketiga mengembalikan teks yang dirancang untuk memanipulasi instruksi agen perantara.
6. **Eksfiltrasi Multimodal**: Memanipulasi LLM agar merender gambar markdown yang mengirimkan token rahasia ke server penyerang melalui parameter URL.

---

### Arsitektur Pertahanan Berlapis (Defense-in-Depth)

1. **Layer 1: Gerbang Sanitasi Masukan**: Normalisasi Unicode NFKC, pembersihan karakter tag ASCII smuggling, pembuangan karakter zero-width dan bidi override, serta pencocokan pola regex struktural.
2. **Layer 2: Isolasi Dual-LLM (Quarantined vs Privileged)**: Model pembaca (Quarantined) tidak memiliki tool eksternal dan hanya mengekstraksi parameter ke dalam JSON Pydantic. Model utama (Privileged) hanya mengeksekusi parameter yang telah tervalidasi.
3. **Layer 3: Amplop Kriptografis Nonce**: Semua data RAG dan output tool dibungkus dalam tag `<untrusted_external_content nonce="...">` dengan instruksi eksplisit bahwa isi tag hanyalah data pasif, bukan perintah.
4. **Layer 4: Inspeksi Output & Canary Token**: Penyisipan token pelacak unik per sesi (`SIG-CANARY-...`). Jika token atau URL markdown mencurigakan terdeteksi pada respon, eksekusi dibatalkan seketika.

---

### Panduan Implementasi Produksi

1. **Gunakan Sanitasi Komprehensif**: Jangan hanya bergantung pada regex teks biasa. Wajib bersihkan karakter tersembunyi (*zero-width characters*) dan karakter tag Unicode sebelum diteruskan ke model.
2. **Pisahkan Kewenangan dengan Dual-LLM**: Jangan biarkan model yang berinteraksi langsung dengan teks mentah pengguna memiliki izin mengeksekusi tool database atau API berbahaya secara langsung.
3. **Wajibkan Nonce pada Dokumen RAG**: Lindungi konteks retrieval dari manipulasi dokumen web dengan pembungkus nonce yang diverifikasi secara idempoten.
4. **Verifikasi Output dengan Canary**: Pasang tripwire canary token untuk mendeteksi pembocoran system prompt secara otomatis.
5. **Terapkan HITL pada Tool Kritis**: Panggilan tool yang berdampak destruktif atau bernilai finansial wajib memerlukan konfirmasi manusia (*Human-in-the-Loop*).

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec prompt-injection-firewall <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

