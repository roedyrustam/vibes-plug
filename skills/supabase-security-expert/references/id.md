# supabase-security-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Arsitektur Database & ORM**: `database-orm-expert`, `saas-multi-tenant`, `saas-billing`
- **Identitas & Autentikasi**: `authentication-identity-expert`, `zero-trust-secret-vault`
- **Pertahanan Ancaman & Pen-Testing**: `autonomous-red-teamer`, `rate-limit-abuse-prevention`, `prompt-injection-firewall`
- **Integrasi Frontend & Storage**: `senior-frontend`, `nextjs-app-router-expert`, `file-upload-media-expert`
- **Siklus Hidup & Tata Kelola**: `production-ready-hardener`, `brainstorming`, `zero-to-prod-orchestrator`, `session-memory-manager`

### Deskripsi
Panduan ahli untuk mengaudit dan mengeraskan aplikasi Supabase. Mencakup Row Level Security (RLS), Supabase Auth v3 (PKCE flow), kebersihan API key, pencegahan kebocoran data, Supabase Linter, dan checklist keamanan produksi.

### Kondisi Pemicu
- Mengaudit kebijakan RLS untuk kebenaran dan celah keamanan.
- Menyiapkan Supabase Auth v3 dengan PKCE flow (menggantikan implicit flow).
- Meninjau penggunaan API key (anon key vs. service role key).
- Mencegah kebocoran data dari kebijakan yang salah konfigurasi.
- Menjalankan Supabase Linter untuk pemeriksaan keamanan otomatis.

### Supabase Auth v3 — PKCE Flow (Default 2026)

Supabase Auth v3 menggunakan **PKCE** sebagai alur default untuk semua OAuth dan magic link — menggantikan implicit flow yang lama. Konfigurasikan dengan `flowType: 'pkce'` di klien browser dan gunakan `@supabase/ssr` untuk penanganan sesi sisi server di Next.js App Router.

### Keamanan API Key

| Tipe Key | Tujuan | Tempat Penggunaan |
|---|---|---|
| `anon` key | Akses klien publik — dibatasi RLS | Frontend (browser) |
| `service_role` key | Melewati SEMUA RLS | Hanya backend (server) |

> ⚠️ **JANGAN PERNAH** mengekspos `service_role` key ke frontend. Jika bocor, penyerang dapat membaca/menulis semua data di database Anda, melewati RLS sepenuhnya.

### Audit Kebijakan RLS

Kesalahan RLS umum: menggunakan `USING (true)` tanpa pemeriksaan autentikasi (siapa saja, termasuk anonim, dapat membaca). Selalu verifikasi dengan `auth.role() = 'authenticated'` atau cek `auth.uid()` eksplisit.

Gunakan query audit SQL untuk menemukan tabel tanpa RLS dan tabel dengan RLS aktif tetapi tanpa kebijakan (memblokir semua akses).

### Supabase Linter
Jalankan `supabase db lint` untuk pemeriksaan keamanan otomatis: tabel dengan RLS dinonaktifkan, kebijakan menggunakan fungsi yang dapat dimutasi, fungsi security definer tanpa `search_path`.

### Keamanan Storage
Buat bucket penyimpanan privat (`public: false`) dengan batasan ukuran file dan tipe MIME yang diizinkan. Gunakan URL bertanda tangan (signed URL) untuk memberikan akses sementara ke file privat. Terapkan RLS di `storage.objects` untuk memastikan pengguna hanya dapat mengakses file mereka sendiri.

### Checklist Keamanan Produksi
- Semua tabel di schema `public` mengaktifkan RLS.
- `service_role` key hanya di variabel lingkungan sisi server.
- PKCE flow diaktifkan di klien Auth v3.
- Bucket storage privat secara default.
- Supabase Linter tidak ada isu kritis.
- MFA diaktifkan untuk pengguna admin.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec supabase-security-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi Query P99 < 15ms, cakupan Row Level Security (RLS) 100% pada tabel multi-tenant, indeks B-Tree eksplisit pada seluruh Foreign Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

