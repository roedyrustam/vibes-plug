# sovereign-id-compliance-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Deskripsi
Blueprint kepatuhan teknis **Blue-Ocean** khusus sistem digital Indonesia dan Asia Tenggara. Menerjemahkan **UU No. 27 Tahun 2022 (UU PDP)**, **PSE Lingkup Privat (Komdigi)**, **POJK / Bank Indonesia SNAP**, dan SLA notifikasi kebocoran data **3x24 jam (72 jam)** secara langsung menjadi skema PostgreSQL RLS, *consent ledger* permanen, alur penghapusan data (`/delete-account`), dan penjaga residensi data lokal.

### Kondisi Pemicu
- Membangun aplikasi SaaS, FinTech, HealthTech, atau e-commerce bagi pengguna Indonesia di bawah **UU PDP No. 27/2022**.
- Mengimplementasikan pencatatan persetujuan (*consent ledger*), penarikan persetujuan, dan pelaporan insiden kebocoran data <= 72 jam.
- Menegakkan residensi data lokal (`ap-southeast-3` / Jakarta) dan validasi transfer data lintas batas (Pasal 56 UU PDP).
- Menerapkan trio hukum wajib (`/privacy`, `/terms`, `/delete-account`) dengan jejak audit kriptografis.

### 3 Prinsip Kepatuhan UU PDP di Produksi
1. **Consent Ledger Bersifat Append-Only**: Jangan menimpa status persetujuan lama; catat setiap perubahan (`GRANTED` / `WITHDRAWN`) sebagai baris baru lengkap dengan hash bukti SHA-256 dan versi kebijakan.
2. **SLA Kebocoran Data 3x24 Jam**: Gunakan kolom `GENERATED ALWAYS AS (discovered_at + INTERVAL '72 hours')` di database agar tenggat pelaporan ke otoritas dan subjek data selalu terukur otomatis.
3. **Pemisahan Penghapusan PII vs Retensi Pajak/FinTech**: Saat pengguna meminta penghapusan akun (`/delete-account`), anonimkan PII non-finansial dalam 72 jam sambil mempertahankan catatan transaksi yang diwajibkan hukum perpajakan/perbankan.

## Integrasi Orkestrasi
- **`compliance-gdpr-privacy-expert`**: Menjembatani UU PDP No. 27/2022 dengan GDPR Pasal 17, Apple App Store 5.1.1(v), dan Google Play Data Safety.
- **`doku-payment-gateway`**: Menyelaraskan retensi transaksi finansial dan standar keamanan BI SNAP.
- **`database-orm-expert`**: Menegakkan Row Level Security (RLS), indeks audit, dan migrasi deterministik.
- **`fga-rebac-authorization-expert`**: Mengontrol akses granular DPO (*Data Protection Officer*) terhadap data PII.
- **`zero-trust-secret-vault`**: Mengelola kunci enkripsi PII-at-rest dan rotasi kunci otomatis.
- **`anti-slop`**: Memastikan halaman hukum dan endpoint hapus data 100% fungsional tanpa placeholder.
- **Hub Orkestrasi**: `zero-to-prod-orchestrator`, `brainstorming`, `session-memory-manager`.
