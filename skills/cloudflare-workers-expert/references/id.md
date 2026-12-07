# cloudflare-workers-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi bersama skill domain:
- **Backend Edge & API**: `js-backend-expert` (Hono v4 di Workers, V8 isolates), `api-design-expert` (endpoint REST & RPC di edge), dan `sse-websocket-streaming-expert` (WebSocket Durable Objects).
- **Penyimpanan Edge & Database**: `database-orm-expert` (Drizzle dengan D1, pooling Hyperdrive), `file-upload-media-expert` (presigned URL R2), dan `vector-db-rag-expert` (Vectorize & Workers AI).
- **Frontend & Cloud**: `cloud-hosting-expert` (custom domain, aturan CDN), `senior-frontend` (Workers Static Assets), dan `anti-slop` (arsitektur edge bersih tanpa jebakan polyfill node:fs).
- **Siklus Hidup & DevOps**: `ci-cd-devops-architect` (deployment Wrangler via GitHub Actions), `brainstorming`, dan `zero-to-prod-orchestrator` (Fase 4: Backend & APIs).

### Deskripsi
Panduan ahli untuk membangun aplikasi full-stack edge menggunakan ekosistem **Cloudflare Workers**. Mencakup runtime Workers, D1 (SQLite di edge), KV (key-value store), R2 (object storage kompatibel S3), Queues (antrean pesan), Durable Objects (stateful edge), Hyperdrive (connection pooling database), Workers AI (inferensi di edge), dan Wrangler CLI untuk pengembangan dan deployment.

### Kondisi Pemicu
- Membangun aplikasi edge serverless di Cloudflare Workers.
- Menggunakan **D1** sebagai database SQLite di edge.
- Menyimpan file dengan **R2** (kompatibel S3, tanpa biaya egress).
- Mengimplementasikan **KV** untuk caching key-value terdistribusi.
- Membangun aplikasi stateful dengan **Durable Objects**.
- Menyiapkan **Queues** untuk pemrosesan job async di edge.

### Pola Arsitektur Inti

#### 1. Ekosistem Cloudflare Workers
| Layanan | Fungsi | Analogi |
|:---|:---|:---|
| **Workers** | Runtime serverless di edge (V8 isolates) | AWS Lambda@Edge |
| **D1** | Database SQLite di edge | PlanetScale / Turso |
| **KV** | Key-value store terdistribusi | Redis (read-heavy) |
| **R2** | Object storage (S3-compatible) | AWS S3 (tanpa biaya egress) |
| **Queues** | Antrean pesan | AWS SQS / BullMQ |
| **Durable Objects** | State persisten di edge | Stateful actors |
| **Hyperdrive** | Connection pooling ke DB eksternal | PgBouncer di edge |
| **Workers AI** | Inferensi model AI di edge | Replicate / Together AI |

#### 2. Praktik Terbaik
- Gunakan **D1** untuk workload read-heavy di edge.
- Gunakan **KV** untuk cache panas (konfigurasi, feature flags, sesi).
- Gunakan **R2** untuk aset (tanpa biaya egress, API kompatibel S3).
- Gunakan **Queues** untuk pekerjaan async (email, notifikasi, pemrosesan gambar).
- Gunakan **Hyperdrive** untuk koneksi ke database PostgreSQL/MySQL eksternal.
- Gunakan **`waitUntil()`** untuk operasi fire-and-forget (logging, analitik) setelah respons dikirim.

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `cloudflare-workers-expert` bersama `sbom-supply-chain-security-expert`, `self-healing-cloud-orchestrator`, `zero-trust-secret-vault`, `adaptive-model-cascade` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Lampaui YAML Docker/CI standar: wajibkan build distroless non-root, atestasi CycloneDX SBOM, rotasi secret zero-trust, dan loop telemetri self-healing.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec cloudflare-workers-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

