# self-healing-cloud-orchestrator — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Hulu & Sentinel Polling**: `proactive-background-watcher` (siklus polling latar belakang & pengecekan cron), `zero-to-prod-orchestrator` (Operasi Fase 8).
- **Telemetri & Penyerapan Error**: `logging-error-tracking-expert` (log terstruktur Pino/Winston/Sentry), `data-telemetry-expert` (metrik OpenTelemetry & korelasi trace).
- **Patching TDD & Verifikasi Lokal**: `autonomous-tdd-debugger` (validasi unit/regresi lokal iteratif), `property-mutation-testing-expert` (mencegah regresi patch).
- **CI/CD & Deployment Cloud**: `ci-cd-devops-architect` (pembuatan branch git, PR, pipeline deployment), `cloud-hosting-expert` (rollback & redeploy Vercel/Railway).
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `kubernetes-gitops-platform-expert`, `docker-container-expert`

### Deskripsi
Menjembatani kesenjangan antara penulisan kode dan Operasi Cloud (CloudOps). Agen ini secara terus-menerus memantau telemetri produksi dan staging (melalui server MCP Vercel, AWS CloudWatch, Datadog, Axiom, atau Sentry). Ketika terjadi anomali, kerusakan (OOM, Null Pointer, unhandled promise rejection), atau ketidaksesuaian konfigurasi, agen ini secara otonom mengunduh *stack trace*, memetakan error ke file kode sumber, menulis *patch* presisi, memvalidasinya dengan *test* lokal, dan meluncurkan *hotfix deployment* tanpa memerlukan intervensi manusia.

### Kondisi Pemicu
- Pasca-deployment di Fase 8, berjalan sebagai daemon latar belakang atau penerima webhook.
- Lonjakan kode status HTTP 5xx atau tingkat error tidak tertangani > 1%.
- Peringatan kegagalan *health-check* kritis dari `proactive-background-watcher`.
- Crash-loop kontainer atau kebocoran memori pada orchestrator cloud.

### Protokol Operasi Mandiri

```
Peringatan Telemetri (Sentry / Datadog)
       │
       ▼
1. Triase & Deduplikasi ──► Ekstraksi Stack Trace & Commit SHA
       │
       ▼
2. Pemetaan Simbol AST ───► Cari File & Baris Kode Spesifik
       │
       ▼
3. Penambalan Otonom ─────► Terapkan Fix Aman (Null-Safety / Guard)
       │
       ▼
4. Verifikasi Pengujian ──► Jalankan Test Lokal (autonomous-tdd-debugger)
       │
       ├─► LOLOS ──► Push branch `hotfix/auto-*` & picu CI/CD deploy
       └─► GAGAL ──► Coba Ulang (Maks 3x) atau Picu Rollback Canary
```

### Pola Implementasi Produksi

```typescript
// Handler Webhook Sentry / APM untuk Self-Healing
export async function POST(req: Request) {
  const payload = await req.json();
  const orchestrator = new SelfHealingCloudOrchestrator();

  const success = await orchestrator.handleCrashIncident({
    id: payload.event_id,
    exceptionType: payload.exception?.values?.[0]?.type || 'Error',
    message: payload.exception?.values?.[0]?.value || 'Unknown error',
    stackTrace: payload.exception?.values?.[0]?.stacktrace?.frames
      ?.map((f: any) => `at ${f.function} (${f.filename}:${f.lineno}:${f.colno})`)
      .join('\n') || '',
    service: payload.tags?.service || 'api-backend',
    commitSha: payload.release || 'HEAD'
  });

  return Response.json({ status: success ? 'healed' : 'escalated' });
}
```

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
1. **Invarian Cabang Hotfix Terisolasi**: Penambalan perbaikan otomatis DILARANG KERAS langsung melakukan commit ke cabang `main` atau cabang produksi. Hotfix wajib dibuat pada cabang terisolasi (`hotfix/auto-*`) atau ephemeral worktree.
2. **Gerbang Pengujian Regresi Lokal (Pre-Push Gate)**: Sebelum melakukan push atau deployment hotfix, test suite (`npm test`, Vitest, atau Playwright) wajib dijalankan secara lokal dan lolos 100% tanpa galat regresi baru. Penambalan yang gagal test wajib langsung digagalkan.
3. **Batas Retry & Fallback Rollback Otomatis**: Upaya perbaikan otomatis untuk satu insiden dibatasi maksimal $N \le 3$ kali percobaan. Jika insiden tetap berlanjut atau validasi gagal, orkestrator wajib memicu rollback instan ke commit rilis stabil sebelumnya alih-alih mengulang tanpa akhir.
4. **Jejak Audit & Transparansi Atribusi**: Setiap commit dan rilis hotfix otomatis wajib mencatat ID insiden yang dapat diverifikasi, trace akar masalah, ringkasan diff, dan catatan audit SRE di `INCIDENTS.md` dan telemetri.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Mean Time to Remediate (MTTR)**: MTTR $< 120\text{ detik}$ dari penerimaan peringatan crash hingga deployment hotfix tervalidasi.
- **Nol Rilis False-Positive**: 100% verifikasi pengujian regresi lokal sebelum pemicuan deploy rilis.
- **Latensi Rollback Canary**: Latensi eksekusi rollback otomatis $< 30\text{ detik}$ jika patch mengalami anomali.

### Batasan Keamanan & Circuit Breaker
1. **Batas Retry Maksimal**: Dibatasi maksimal 3 kali perbaikan otomatis. Jika pengujian tetap gagal, sistem wajib melakukan *canary rollback* ke komit stabil sebelumnya.
2. **Isolasi Radius Dampak**: Dilarang menjalankan perbaikan otomatis langsung pada skema database produksi. Migrasi skema wajib melalui review manusia (*Human-in-the-Loop*).
3. **Efisiensi Token & KV-Cache**: Buang baris `node_modules` dan runtime internal sebelum mengirim *stack trace* ke LLM untuk menjaga prompt cache tetap optimal.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec self-healing-cloud-orchestrator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

---

## Referensi Gabungan: `proactive-background-watcher`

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
