# affective-computing-emotion-ai — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Paradigma Antarmuka Empatik (Pergeseran 2026)
Antarmuka perangkat lunak dan sistem chat konvensional hanya memproses teks datar. Dengan cara ini, sistem kehilangan hingga 80% komunikasi kognitif manusia: **variasi nada suara, desahan nafas, tempo bicara, jeda hening, dan ekspresi mikro wajah**. Ketika pengguna yang sedang panik atau frustrasi menghadapi AI yang merespons dengan basa-basi panjang dan tata letak UI yang ramai, kemarahan pengguna akan meningkat tajam.

**Komputasi Afektif & AI Emosional** membekali agen AI otonom dan antarmuka web dengan **persepsi biometrik real-time**. Dengan memproses aliran audio/video mentah (Gemini Multimodal Live API, WebRTC audio dua arah) dan memetakan sinyal ke dalam ruang koordinat kontinu **Model Sirkumpleks 2D Russell (Valence-Arousal)**, sistem secara dinamis memodulasi nada suara agen, tempo bicara, dan kepadatan antarmuka pengguna.

---

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 4 - Agen AI & Pipeline Multimodal).
- **Skill Hilir & Kerja Sama**:
  - `voice-ai-realtime-agent` — Transport audio WebRTC dua arah berlatensi rendah (<300ms).
  - `ephemeral-generative-ui-architect` — Menyesuaikan tata letak komponen UI secara reaktif terhadap `AffectVector`.
  - `ui-ux-pro-max` — Menjamin kepatuhan rasio kontras WCAG 2.2 AA.
  - `ai-llm-integration-expert` — Penanganan token multimodal via Gemini Multimodal Live API.
  - `session-memory-manager` — Menyimpan checkpoint sesi tanpa menyimpan rekaman suara biometrik pribadi.
  - `anti-slop` — Meniadakan permintaan maaf robotik dan basa-basi saat melakukan de-eskalasi emosi.

---

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Deteksi Audio Mentah Tanpa STT**: Ekstraksi fitur afektif (variasi nada, jitter, jeda bicara) WAJIB dilakukan langsung pada gelombang audio mentah atau frame multimodal; deteksi emosi dilarang bergantung pada transkripsi teks.
- **Invarian De-eskalasi Reduksi UI**: Ketika $V < -0.3$ dan $A > 0.3$ (kondisi frustrasi/stres tinggi), mesin UI wajib mematikan animasi dekoratif, menutup modal/popup, dan menyederhanakan antarmuka menjadi satu kartu resolusi utama.
- **Invarian Privasi Biometrik Efemeral**: Gelombang audio dan frame video mentah DILARANG KERAS disimpan ke disk atau database; wajib diproses di RAM efemeral dan langsung dibebaskan, hanya koordinat numerik `AffectVector` yang diizinkan dicatat.
- **Kontrak Kontras Aksesibel**: Seluruh adaptasi tema dan indikator status emosi wajib memenuhi standar kontras rasio WCAG 2.2 AA ($\ge 4.5:1$ teks, $\ge 3.0:1$ komponen UI) pada setiap kondisi afektif.

### Non-Functional Requirements (NFR)
- **Latensi Ekstraksi Akustik**: Ekstraksi fitur audio real-time $\le 50\text{ms}$.
- **Refresh Adaptasi UI**: Rekonfigurasi tema dan kepadatan layout $\le 16\text{ms}$ (60fps).
- **Zero PII Leakage**: 0 byte rekaman suara biometrik pribadi yang tersimpan ke media penyimpanan persisten.

### 3 Hukum Utama Antarmuka Afektif
1. **Prinsip Latensi Nol-STT**: Deteksi emosi wajib dilakukan langsung pada gelombang audio mentah (*raw waveform*). Mengubah suara menjadi teks terlebih dahulu akan membuang intonasi dan desahan nafas.
2. **De-eskalasi UI Dinamis**: Ketika terdeteksi frustrasi tinggi ($V < -0.3$ dan $A > 0.3$), UI wajib menonaktifkan pop-up atau animasi berlebih dan menyederhanakan tampilan menjadi satu kartu aksi penyelesaian utama.
3. **Privasi Biometrik Mutlak**: Aliran audio mentah diproses secara efemeral di memori dan langsung dibuang setelah analisis. Hanya koordinat numerik `AffectVector` yang boleh dicatat.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon/Hydrogen/Neon/Argon/Pro`, `Grok 4.7 High Fast`, `Claude Sonnet/Opus 5.5`, `GPT-5.6 Sol`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec affective-computing-emotion-ai <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | LCP < 1.8s, INP < 100ms, CLS < 0.05, border tegas 1px, radius 3-tier (6px/8px/12px), `tabular-nums`, kontrak interaktif 5-state; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

