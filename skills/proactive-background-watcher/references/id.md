# proactive-background-watcher — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Hulu & Siklus Hidup Tugas**: `zero-to-prod-orchestrator` (Siklus Fase 7-8), `session-memory-manager` (checkpoint status sentinel), `brainstorming`.
- **Cron Latar Belakang & Eksekusi**: `cron-scheduler-expert` (cron aplikasi vs tool schedule native agen), `parallel-tool-orchestrator` (job polling konkuren).
- **Eskalasi Insiden & Self-Healing**: `self-healing-cloud-orchestrator` (patch otomatis saat anomali), `logging-error-tracking-expert` (alert trace Sentry/Pino).
- **Pemantau Build & CI/CD**: `ci-cd-devops-architect` (pemeriksaan penyelesaian pipeline), `cloud-hosting-expert` (status build Vercel/Railway).
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `async-queue-temporal-expert`, `data-telemetry-expert`

### Deskripsi
Skill ini memberikan kemampuan proaktif (Sentinel) kepada agen AI menggunakan tool `schedule` native (timer satu-kali atau cron berkala) untuk memantau build, memeriksa kesehatan endpoint API, atau mengawasi migrasi database di latar belakang dan bangun secara otonom saat terjadi anomali atau penyelesaian tugas.

### Hard Guardrails (Invarian Deklaratif)
1. **Invarian Larangan Tidur Shell (Never Sleep in Shell)**: Agen DILARANG KERAS menggunakan perintah shell pemblokir seperti `sleep 30` atau `Start-Sleep -Seconds 30`. Penantian berkala WAJIB dijadwalkan secara eksklusif menggunakan tool runtime `schedule` atau webhook berbasis event non-blocking.
2. **Batas Iterasi & TTL (Bounded Iteration Cap)**: Jadwal cron berulang WAJIB menetapkan `MaxIterations` yang terhingga atau kondisi terminasi eksplisit, kecuali jika secara eksplisit ditandai `IsDaemon: true` dengan pencatatan pelacakan tugas di `CHECKPOINT.md`.
3. **Invarian Reactive Wakeup & Anti-Polling**: JANGAN melakukan polling status task di loop aktif yang rapat (`manage_task status` berulang kali). Akhiri giliran pemanggilan tool segera setelah menjadwalkan; biarkan mekanisme reactive wakeup membangunkan eksekusi agen saat timer/event tiba.
4. **Penjadwalan Ber-Jitter & Rate Limit Backoff**: Saat memantau API eksternal atau endpoint kesehatan, interval cron wajib menyertakan exponential backoff dan jitter acak guna menghindari insiden thundering herd atau blokir rate limit.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Siklus CPU Nol Pemblokiran**: 0 pemborosan CPU host selama periode tunggu latar belakang (murni event-driven / timer-driven).
- **Latensi Reaksi Wake-Up**: Latensi respon dispatch $< 500\text{ ms}$ begitu pemicu jadwal atau sinyal penyelesaian tugas tiba.
- **Pembersihan Siklus Hidup**: 100% pembersihan jadwal yang telah usai dan penghapusan task daemon melalui `manage_task`.

### Checklist Verifikasi Produksi
- [ ] **Dilarang Spam (Zero-Spam)**: Jika pengecekan berkala mendapati sistem normal, tetaplah tenang dan hanya kirim laporan saat milestone selesai atau anomali terdeteksi.
- [ ] **Dilarang Menggunakan `sleep` di Shell**: Selalu gunakan tool `schedule` native dan akhiri giliran untuk menunggu notifikasi.
- [ ] **Pembersihan Jadwal (`manage_task`)**: Hentikan jadwal cron/timer yang sudah tidak diperlukan menggunakan `manage_task` (`Action: "kill"`).

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec proactive-background-watcher <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

