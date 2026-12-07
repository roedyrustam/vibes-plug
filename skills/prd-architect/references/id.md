# prd-architect — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 1 - Discovery & PRD, dan Fase 8 - Handoff Dokumen) sebagai guardrail spesifikasi utama.
- **Skill Hilir & Kerja Sama**:
  - `spec-driven-development-expert` — Mengubah kebutuhan PRD menjadi kontrak executable OpenAPI dan TypeSpec.
  - `domain-driven-design-expert` — Memodelkan bounded context domain dan bahasa terpadu dalam PRD.
  - `session-memory-manager` — Melandaskan memori sesi pada spesifikasi PRD/ERD dan rekaman ADR yang disetujui.
  - `anti-slop` — Menegakkan skema DDL konkret, target NFR terverifikasi, dan bebas buzzword pemasaran.
  - `production-ready-hardener` — Mengaudit kelengkapan dokumentasi sebelum rilis final.

### Deskripsi
Guardrail siklus hidup wajib untuk rekayasa perangkat lunak modern:
- **Fase 1 (Pra-Kode / Pre-Code):** Memaksa perancangan dokumen spesifikasi (PRD, ERD, Dokumentasi, Roadmap) sebelum sebaris kode pun ditulis. Mencegah pemborosan token dan refaktorisasi berulang.
- **Fase 2 (Pasca-Kode / Post-Code):** Memelihara dokumentasi hidup secara berkelanjutan setelah setiap fitur selesai: `CHANGELOG.md`, `BLUEPRINT.md`, `PROGRESS.md`, dan Architecture Decision Records (`docs/adr/`).

### Kondisi Pemicu (Trigger Conditions)
- **Fase 1 (Wajib Aktif):**
  - Permintaan proyek baru dari nol ("buatkan aplikasi...", "bikin SaaS...").
  - Tidak ada berkas PRD di direktori akar repositori.
  - Ruang lingkup kebutuhan atau model data belum terdefinisi secara eksplisit.
- **Fase 2 (Pemeliharaan Kontinu):**
  - Suatu fitur atau modul berhasil diimplementasikan dan diverifikasi lolos tes.
  - Pengguna meminta "perbarui dokumentasi" atau "catat perubahan ini".
  - Keputusan arsitektur besar diambil (migrasi DB, perubahan auth, adopsi library inti).

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Gerbang Wajib PRD Pra-Kode**: Pembuatan kode TIDAK BOLEH dimulai sebelum dokumen `PRD.md`, `ERD.md`, dan `DOCUMENTATION.md` disusun, terstruktur, dan disetujui. Setiap upaya menulis kode aplikasi sebelum persetujuan PRD merupakan pelanggaran Fase 1.
- **Inklusi Wajib Trio Legal & Privasi**: Setiap PRD aplikasi web/mobile wajib menetapkan rute publik dan backend handler untuk: (1) Kebijakan Privasi (`/privacy`), (2) Syarat & Ketentuan (`/terms`), dan (3) Alur Hapus Data Pengguna (`/delete-account` atau `/data-deletion`) sesuai UU PDP No. 27/2022 dan GDPR Art. 17.
- **Skema Teknis Konkret Bebas Buzzword**: Dokumen PRD dilarang memuat buzzword pemasaran (`revolusioner`, `canggih`, `terdepan`, `unleash`) dan wajib menyertakan DDL tabel PostgreSQL konkret dengan primary key, foreign key, indeks, dan aturan RLS.
- **Ambang Batas Kuantitatif NFR Terukur**: Setiap kebutuhan teknis wajib memiliki target numerik terukur (latensi p95 API $< 150\text{ ms}$, LCP $< 1.2\text{ s}$, dan SLA ketersediaan 99.9%).

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Cakupan Dokumen**: 100% bounded context dalam PRD harus terpetakan ke tabel ERD dan rute kontrak API.
- **Kedisiplinan Audit**: Berkas PRD dan blueprint wajib diperbarui secara atomik pada setiap penyelesaian fase fitur atau migrasi skema.

### Mengapa PRD Sebelum Kode (Why PRD Before Code)
1. **Mencegah Scope Creep**: Membatasi batas fungsional sebelum implementasi.
2. **Penyelarasan Konteks AI**: Memberikan *grounding* akurat bagi seluruh subagen swarm.
3. **Traceability Penuh**: Setiap endpoint API dan tabel DB memiliki justifikasi kebutuhan pengguna.
4. **Zero-Slop Standard**: Mengeliminasi buzzword pemasaran dan memastikan skema DDL PostgreSQL, kontrak JSON REST/RPC, serta target latensi NFR terukur secara matematis.

### Fase 1: Protokol Penegakan 6 Langkah
1. **Deteksi (Detect)**: Kenali instruksi pembuatan proyek baru dari pengguna.
2. **Jeda (Pause)**: JANGAN membuat atau mengedit berkas kode program apa pun.
3. **Hasilkan Berkas Spesifikasi (Zero-Slop)**: Secara otomatis susun draf `PRD.md`, `ERD.md`, `DOCUMENTATION.md`, dan `PROGRESS.md` dengan menyertakan spesifikasi Trio Hukum & Privasi Wajib (Kebijakan Privasi, Syarat & Ketentuan, dan Hapus Data).
4. **Tinjau (Review)**: Sajikan draf kepada pengguna untuk validasi dan penyesuaian parameter bisnis.
5. **Konfirmasi (Confirm)**: Mulai penulisan kode sumber HANYA setelah pengguna memberikan persetujuan ("Proceed", "Lanjut", atau perbaikan disetujui).
6. **Jadikan Referensi (Reference)**: Rujuk dokumen PRD ini dalam setiap keputusan arsitektur dan penulisan tes TDD.

### Template PRD-as-Code Standar (12 Bagian Lengkap)
```markdown
# Product Requirements Document (PRD)
**Project**: [Nama Proyek / Aplikasi]
**Versi**: 1.0.0
**Status**: Draft | In Review | Approved
**Dibuat**: YYYY-MM-DD
**Terakhir Diperbarui**: YYYY-MM-DD

---
## 1. Ringkasan Eksekutif (Executive Summary)
[2-3 kalimat lugas: Apa produk ini? Siapa target audiensnya? Masalah spesifik apa yang diselesaikan?]

## 2. Pernyataan Masalah (Problem Statement)
- **Masalah Utama**: [Deskripsi konkret pain point di dunia nyata]
- **Target Pengguna**: [Segmen persona spesifik]
- **Kelemahan Solusi Saat Ini**: [Daftar inefisiensi atau risiko dari cara lama]

## 3. Sasaran & Metrik Keberhasilan (Goals & Success Metrics)
| Sasaran Bisnis / Teknis | Metrik Evaluasi | Target Kuantitatif |
|---|---|---|
| Kecepatan Transaksi | Latensi p95 Checkout | < 250ms |
| Adopsi Pengguna | Monthly Active Users | 5,000 pengguna di Q1 |
| Kestabilan Sistem | Error Rate API | < 0.05% |

## 4. Persona Pengguna (User Personas)
### Persona 1: [Nama Karakteristik]
- **Peran**: [Jabatan / Peran Pengguna, misal: Finance Manager]
- **Tujuan Utama**: [Apa hasil yang ingin mereka capai secepat mungkin]
- **Frustrasi Terbesar**: [Halangan yang paling sering mereka hadapi]
- **Pola Interaksi**: [Bagaimana & kapan mereka membuka aplikasi ini]

## 5. Kebutuhan Fitur (Feature Requirements - MoSCoW)
### Fitur MVP (Must Have — v1.0)
- [ ] **[Fitur Inti Bisnis]**: [Deskripsi fungsional. Kriteria Penerimaan: Given-When-Then]
- [ ] **Trio Kepatuhan Hukum & Privasi (Wajib)**: Implementasi lengkap (1) Kebijakan Privasi (`/privacy` atau `/privacy-policy`), (2) Syarat & Ketentuan (`/terms`), dan (3) Hapus Data Pengguna (`/delete-account` atau `/data-deletion` + endpoint backend) sesuai regulasi UU No. 27/2022 (UU PDP), GDPR Art. 17, Apple HIG 5.1.1(v), dan Google Play Data Safety.
- [ ] **[Nama Fitur 2]**: [Deskripsi fungsional. Kriteria Penerimaan: Given-When-Then]
### Fitur Tahap Lanjutan (Should Have — v1.x)
- [ ] **[Nama Fitur 3]**: [Deskripsi fungsional yang meningkatkan efisiensi]
### Fitur Masa Depan (Nice to Have — v2.0+)
- [ ] **[Nama Fitur 4]**: [Eksperimen fitur AI atau otomasi tambahan]

## 6. Arsitektur Teknis (Technical Architecture)
### Pilihan Teknologi (Stack Decision)
| Lapisan (Layer) | Teknologi Terpilih | Alasan & Justifikasi Teknis |
|---|---|---|
| Frontend | Next.js 16 App Router + React 19 | Server Component streaming, caching terintegrasi |
| Styling | Tailwind CSS v4 | CSS-first configuration, performa kompilasi instan |
| Backend API | Node.js 24 LTS + Hono / Express 5 | Latensi ultra-rendah, typing TypeScript end-to-end |
| Database | PostgreSQL 16 + Drizzle ORM | ACID compliance, type-safety, migrasi deterministik |

### Multi-Entry Points (Jika Arsitektur SaaS)
| Entry Point | Subdomain / Path | Tujuan & Peruntukan |
|---|---|---|
| Web Publik | `example.com` | Landing page pemasaran & pendaftaran publik |
| Dashboard Tenant | `app.example.com` | Panel kerja terautentikasi pengguna |
| API Gateway | `api.example.com` | Endpoint integrasi pihak ketiga & webhook |

## 7. Model Data & Hubungan Entitas (High-Level ERD)
```
users ──1:N──> workspace_members <──N:1── workspaces
workspaces ──1:N──> projects ──1:N──> tasks
```

## 8. Alur Pengguna Utama (Core User Flows)
### Alur 1: Pendaftaran Organisasi & Pembayaran Langganan
1. Pengguna membuka halaman registrasi dan memasukkan kredensial email/password.
2. Sistem membuat baris baru di tabel `users` dan mengirim tautan verifikasi.
3. Pengguna memilih paket langganan dan diarahkan ke gateway pembayaran DOKU / Stripe.
4. Webhook pembayaran menerima status sukses → akun diaktivasi secara atomik.

## 9. Kebutuhan Non-Fungsional (Non-Functional Requirements - NFR)
| Kategori | Parameter | Target Kepatuhan |
|---|---|---|
| Performa Web | Core Web Vitals | LCP < 2.0s, INP < 150ms, CLS < 0.05 |
| Keamanan | Autentikasi | Hashing Argon2id, CSRF token, CSP Level 3 |
| Ketersediaan | SLA Uptime | 99.9% Uptime bulanan |
| Aksesibilitas | Standar A11y | WCAG 2.2 Level AA penuh, kontras rasio >= 4.5:1 |
| Kepatuhan Hukum | Regulasi Privasi | UU No. 27/2022 (UU PDP), GDPR Art. 17, Apple 5.1.1(v), Google Play |

## 10. Batasan Ruang Lingkup (Out of Scope)
- [Daftar hal yang secara eksplisit TIDAK dikerjakan pada versi v1.0]

## 11. Pertanyaan Terbuka & Keputusan Tertunda (Open Questions)
- [ ] [Poin teknis atau regulasi yang masih memerlukan konfirmasi pihak eksternal]

## 12. Persetujuan & Tanda Tangan (Approval & Sign-off)
| Pemangku Kepentingan | Peran / Divisi | Status Persetujuan | Tanggal |
|---|---|---|---|
| [Nama Pemimpin Proyek] | Product Owner | Approved | YYYY-MM-DD |
| [Nama Lead Engineer] | Tech Lead | Approved | YYYY-MM-DD |
```

### Fase 2: Protokol Pemeliharaan & Pembaruan Pasca-Kode
Setelah setiap kali penyelesaian fitur atau perbaikan kode penting:
1. **CHANGELOG.md**: Tambahkan catatan versi pada bagian `[Unreleased]` mengikuti konvensi Keep a Changelog (Added, Changed, Deprecated, Removed, Fixed, Security).
2. **BLUEPRINT.md**: Perbarui diagram atau pemetaan arsitektur HANYA jika terdapat perubahan skema database, dependensi inti, atau struktur rute.
3. **PROGRESS.md**: Centang kotak tugas yang selesai (`[x]`) dan perbarui prioritas kerja berikutnya.
4. **ADR (Architecture Decision Records)**: Terbitkan dokumen baru `docs/adr/ADR-NNN-judul.md` bila terjadi pemilihan arsitektur strategis, serta sinkronkan indeks pada `docs/adr/README.md`.

#### Matriks Frekuensi Pembaruan Berkas
| Berkas Dokumentasi | Peruntukan Utama | Frekuensi Pembaruan |
|---|---|---|
| `CHANGELOG.md` | Riwayat perubahan yang dapat dibaca manusia | Setiap kali pull request atau fitur selesai |
| `BLUEPRINT.md` | Ikhtisar teknis arsitektur sistem | Perubahan struktural besar |
| `PROGRESS.md` | Pelacak status pengerjaan & checklist tugas | Setiap sesi kerja pengembangan |
| `docs/adr/` | Catatan keputusan arsitektur kunci | Setiap keputusan teknologi permanen |

#### Template Standar ADR (Architecture Decision Record)
```markdown
# ADR-001: [Judul Keputusan Arsitektur]
**Status**: Diterima (Accepted) | Ditolak (Rejected) | Diusulkan (Proposed) | Kedaluwarsa (Deprecated)
**Tanggal**: YYYY-MM-DD
**Pengambil Keputusan**: [Tim / Arsitek Perangkat Lunak]

## Konteks (Context)
[Apa masalah atau tantangan arsitektur yang mendasari perlunya keputusan ini?]

## Keputusan (Decision)
[Teknologi, pola, atau pendekatan arsitektur spesifik apa yang diputuskan untuk diadopsi?]

## Alasan & Dasar Pertimbangan (Rationale)
[Mengapa opsi ini dipilih dibandingkan dengan alternatif lain yang tersedia?]

## Konsekuensi (Consequences)
- **Dampak Positif:** [Keuntungan performa, keterbacaan kode, efisiensi biaya, atau keamanan]
- **Dampak Negatif & Risiko:** [Trade-off komputasi, kompleksitas operasional, atau kurva belajar]

## Digantikan Oleh (Superseded By)
[ADR-XXX] (jika di kemudian hari keputusan ini direvisi oleh ADR yang lebih baru)
```

### 🎨 Mandat Pembuatan Aset Visual Otomatis (KRITIS)
**WAJIB**: Saat menginisialisasi aplikasi web baru dari awal, agen HARUS menggunakan tool `generate_image` untuk menghasilkan logo merek visual profesional. Aset ini wajib ditempatkan sebagai:
1. Logo utama aplikasi di komponen header/navbar.
2. Ikon tab browser atau favicon resmi (`favicon.ico` atau `icon.png`).
3. Banner kartu media sosial Open Graph untuk SEO (`og:image`).

### ⚖️ Mandat Wajib Trio Hukum & Privasi (Kebijakan Privasi, Syarat & Ketentuan, Hapus Data) (KRITIS)
**WAJIB**: Setiap spesifikasi aplikasi baru yang dirancang oleh `prd-architect` HARUS mewajibkan dan memverifikasi implementasi dari **Trio Hukum & Privasi**:
1. **Kebijakan Privasi / Privacy Policy** (`/privacy` atau `/privacy-policy`): Rincian pengumpulan data pribadi, tujuan pemrosesan, retensi, keterlibatan pihak ketiga, dan hak subjek data sesuai UU No. 27/2022 (UU PDP) dan GDPR.
2. **Syarat & Ketentuan / Terms & Conditions** (`/terms` atau `/terms-and-conditions`): Perjanjian legal hak & batasan pengguna, aturan layanan, serta yurisdiksi penyelesaian sengketa.
3. **Hapus Data Pengguna / User Data Deletion** (`/delete-account` atau `/data-deletion`): Halaman publik dan tombol aksi profil untuk permohonan penghapusan akun serta data pribadi secara permanen (mandat mutlak Google Play Data Safety & Apple App Store Guideline 5.1.1(v)), terhubung ke API backend *crypto-shredding*.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec prd-architect <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

