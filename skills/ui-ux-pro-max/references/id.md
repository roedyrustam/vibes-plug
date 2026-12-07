# ui-ux-pro-max — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi skill domain yang relevan:
- **`modern-web-guidance`**: Menjalankan kueri fokus untuk pola UI web 2026, standar aksesibilitas, dan fitur platform browser native.
- **`design-system-architect`**: Menetapkan skala token OKLCH, tingkatan kontainer permukaan (L0-L4), serta primitif Base UI / Radix.
- **`modern-css-native-expert`**: Mengimplementasikan pemosisi jangkar CSS native, `@starting-style`, dan transisi modal top-layer.
- **`tailwind-expert`**: Mengikat resep hierarki visual, pewarnaan 60-30-10, dan tracking optik di Tailwind v4.
- **`visual-ui-auditor`**: Melakukan audit visual 20-poin, inspeksi screenshot vision multimodal, dan pengujian Playwright.
- **`anti-slop`**: Menegakkan sanitasi visual Pilar 7 yang ketat, melenyapkan klise AI, pill-button, dan status palsu.
- **`hig`**, **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Sinkronisasi berkelanjutan di seluruh siklus hidup proyek.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `screenshot-to-code-expert`, `website-design-cloner`, `multimodal-spatial-video-cloner`, `rich-text-editor-expert`, `ephemeral-generative-ui-architect`

### Deskripsi
UI/UX Pro Max adalah mesin kecerdasan desain komprehensif yang dilengkapi indeks pencarian BM25 offline. Mencakup palet warna, tipografi, pola tata letak responsif, rekomendasi ikon, grafik visualisasi data, pedoman UX, **Material Design 3 (M3)**, serta praktik terbaik untuk **11 tumpukan teknologi (technology stacks)**.

### Kondisi Pemicu
Gunakan pedoman ini atau jalankan mesin pencari CLI ketika:
- Mendesain komponen UI baru, landing page, atau dashboard.
- Memilih skema warna, pasangan font, dan token desain.
- Mempelajari, merekayasa balik, atau mengkloning template & komponen desain web langsung dari URL target (Kombinasikan dengan `website-design-cloner`).
- Menghasilkan rekomendasi sistem desain (design system) lengkap untuk proyek.
- Mengaudit kode untuk masalah UX, aksesibilitas (a11y), atau kinerja.
- Membutuhkan pola kode spesifik stack (React, Next.js, Vue, Nuxt, Svelte, Tailwind, SwiftUI, React Native, Flutter, Shadcn).

---

### Integrasi CLI Pencarian Python BM25

Skill ini dilengkapi mesin pencari Python cepat di `scripts/search.py` yang dapat mengueri 12 dataset CSV domain dan 11 dataset CSV tech-stack.

#### 1. Generasi Rekomendasi Sistem Desain Lengkap
Jalankan ini sebelum memulai desain/coding untuk mendapatkan spesifikasi sistem desain terintegrasi:
```bash
python scripts/search.py "<kueri proyek/topik>" --design-system -p "Nama Proyek" -f markdown
```
*Contoh:* `python scripts/search.py "SaaS analytics dashboard" --design-system -p "MetricsApp" -f markdown`

#### 2. Pencarian Berdasarkan Domain
Cari domain desain tertentu:
```bash
python scripts/search.py "<kueri>" --domain <domain> --max-results 3
```
- **Domain yang Tersedia (`--domain`)**:
  - `style`: Gaya desain visual (Minimalism, Glassmorphism, Dark Mode, Aurora, Brutalism, Bento Grid, Spatial UI, elemen WebGL 3D, dll.)
  - `prompt`: Prompt AI siap pakai & checklist implementasi CSS
  - `color`: Palet warna Hex sesuai jenis produk (Utama, Sekunder, CTA, Background, Teks)
  - `chart`: Rekomendasi jenis grafik, pustaka grafik, panduan kontras & aksesibilitas
  - `landing`: Tata letak landing page konversi tinggi, urutan seksi & penempatan CTA
  - `product`: Cetak biru sistem desain spesifik jenis produk (SaaS, E-commerce, Fintech, Crypto, Antarmuka Chat AI-Native, dll.)
  - `ux`: Anti-pattern UX, praktik terbaik kegunaan, tingkat keparahan, serta contoh kode baik/buruk
  - `typography`: Pasangan font Google Fonts, rekomendasi font judul/isi, mood & CSS import
  - `icons`: Panduan penggunaan ikon, pustaka SVG (Lucide, Heroicons), & import kode
  - `react`: Optimasi performa React & Next.js, perbaikan re-render & dynamic import
  - `web`: Pedoman antarmuka web (ARIA, focus trap, virtual list, input form)
  - `m3`: Token desain spesifik Material Design 3, peran warna, elevasi, dan spesifikasi komponen
  - `preset-monday`: Estetika SaaS lapang ala Monday.com (Biru Cerah `#0073ea`, Putih Bersih `#FFFFFF` + Abu-abu Terang `#F9F9F9`/`#F5F6F8`, Footer Gelap `#111111`, font Figtree/Inter, radius kartu 12-16px, jarak seksi vertikal 80-120px)
  - `preset-niubigeo`: Arketipe Utilitas Interaktif & Bukti Kosmik ala NiubiGEO (Obsidian Kosmik Gelap `#080a0f`, panel navy berlapis `#11141e`/`#181b29`, garis batas 1px `#272b3c`, aksen ganda Lavender Elektrik `#b7a0ff` + Jade Zamrud `#7ce4b0`, teks putih tajam `#f5f4fa`, konversi hero inversi dengan widget diagnostik `#product-setup`, bento bukti aksi, navigator alur 4 langkah, bukti sosial organik)

*Contoh:* `python scripts/search.py "fintech dark theme" --domain color`

#### 3. Pencarian Pedoman Spesifik Tech Stack
Cari pedoman yang disesuaikan persis dengan tech stack proyek:
```bash
python scripts/search.py "<kueri>" --stack <stack> --max-results 3
```
- **Tech Stack yang Didukung (`--stack`)**:
  - `html-tailwind` | `react` | `nextjs` | `vue` | `nuxtjs` | `nuxt-ui` | `svelte` | `swiftui` | `react-native` | `flutter` | `shadcn`

*Contoh:* `python scripts/search.py "virtualized list performance" --stack react`

---

### Acuan Cepat Aturan Profesional

#### 1. Aksesibilitas (WCAG 2.2) - KRITIS
- **Kontras Warna**: Rasio kontras minimal 4.5:1 untuk teks normal, 3:1 untuk teks besar/komponen UI.
- **Focus States**: Tampilkan cincin fokus yang jelas (`focus-visible:ring-2 focus-visible:ring-offset-2`) saat menggunakan navigasi keyboard.
- **Alt Text & ARIA**: Sediakan alt text deskriptif pada gambar; gunakan atribut `aria-expanded`, `aria-controls`, serta elemen HTML semantik.

#### 2. Sentuhan & Interaksi - KRITIS
- **Touch Target Size**: Ukuran area sentuh minimal 44x44px untuk perangkat mobile.
- **Loading & State**: Nonaktifkan tombol selama operasi asinkron agar tidak terjadi submit ganda; tampilkan spinner halus atau skeleton loader.
- **Cursor Pointer**: Wajib menambahkan `cursor-pointer` pada elemen interaktif yang dapat diklik.

#### 3. Performa & Animasi - TINGGI / MENENGAH
- **Aset Gambar**: Gunakan format WebP/AVIF, atribut `srcset`, dimensi `width`/`height` eksplisit, serta `loading="lazy"`.
- **Mikro-interaksi**: Durasi transisi antara 150ms–300ms (`ease-in-out`) agar antarmuka terasa cepat dan responsif.
- **Reduced Motion**: Hormati preferensi `prefers-reduced-motion: reduce`.

#### 4. Kontras Mode Terang & Gelap
- **Mode Terang**: Teks gelap kontras tinggi (misal Slate-900 `#0F172A`); hindari teks abu-abu pudar. Pastikan batas/border (`border-slate-200`) tetap terlihat.
- **Mode Gelap**: Kontras tinggi antara elemen latar depan dengan latar belakang gelap; hindari kontainer teks serba hitam pekat `#000000` kecuali diminta khusus.

#### 5. Hierarki Visual & Arsitektur Estetika Elegan Berdaulat
Hierarki visual memandu persepsi pengguna secara intuitif dan elegan melalui skala ukuran, kontras warna, jarak spasial, kedalaman elevasi, dan irama membaca (standar kaliber Apple/Linear/Stripe):

- **Irama Tipografi Modular & Tracking Optik**:
  - **Eyebrow / Overline**: `text-[11px] font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400` — menetapkan konteks kategori secara presisi dengan jarak antarhuruf yang lega.
  - **Judul Utama / Display H1**: `text-3xl md:text-5xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 leading-[1.1]` — tracking rapat memberikan ketegasan visual tanpa memakan ruang vertikal berlebih.
  - **Subjudul Seksi / H2**: `text-xl md:text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100` — jangkar struktural seksi.
  - **Teks Tubuh / Body**: `text-sm md:text-base font-normal leading-relaxed text-neutral-600 dark:text-neutral-300` — alur membaca yang nyaman dan tidak melelahkan mata.
  - **Angka Tabular Wajib**: Terapkan `tabular-nums` (`font-variant-numeric: tabular-nums`) pada semua metrik angka, harga/mata uang, stempel waktu, dan tabel data agar angka sejajar vertikal dan tidak bergoyang saat nilai berubah.

- **Aturan Warna 60-30-10 & Dominasi Single Primary CTA**:
  - **60% Basis Netral**: Kanvas utama latar belakang (`bg-neutral-50 dark:bg-neutral-950`).
  - **30% Permukaan Struktural**: Kartu, panel, sidebar, header (`bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800`).
  - **10% Aksen Fokal Intensional**: Dikhususkan HANYA untuk titik konversi utama (Primary CTA, status aktif, lencana KPI kritis).
  - **Aturan Titik Fokus Tunggal**: Maksimal SATU tombol utama per viewport. Tombol aksi lain wajib menggunakan varian outline/subtle atau ghost/text-only agar pengguna tidak mengalami kelelahan kognitif (*choice paralysis*).
  - **3 Tingkat Kontras Teks Semantik**: Teks utama (`text-neutral-900 dark:text-neutral-50` rasio >= 7:1), teks sekunder (`text-neutral-600 dark:text-neutral-400` rasio >= 4.5:1), teks tersier/metadata (`text-neutral-400 dark:text-neutral-500`).

- **Hukum Kedekatan Gestalt (Proximity) & Ruang Bernapas (Whitespace)**:
  - **Kerapatan Label & Input**: Label form harus sangat dekat dengan field inputnya (`gap-1.5` / 6px).
  - **Hierarki Padding Internal vs Margin Luar**: Padding internal card (`p-5` atau `p-6`) harus lebih besar daripada jarak antar-elemen di dalamnya (`gap-3` atau `gap-4`).
  - **Irama Antar-Seksi**: Pisahkan blok utama halaman dengan ruang kosong yang lega (`py-16 md:py-24` atau `gap-8 md:gap-12`). Ruang kosong (*negative space*) adalah elemen desain aktif bernilai tinggi yang menciptakan kesan premium dan tenang.

- **Pelapisan Permukaan (Surface Layering), Kedalaman Taktil & Border 1px Presisi**:
  - **Tingkatan Elevasi Fisik**:
    - *Kanvas (L0)*: Latar belakang dasar aplikasi (`bg-neutral-50/50 dark:bg-neutral-950`).
    - *Kartu Konten (L1)*: Kontainer data (`bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs`).
    - *Terangkat (L2)*: Menu dropdown, popover, hover state (`shadow-md border border-neutral-200 dark:border-neutral-700`).
    - *Overlay (L3)*: Dialog modal dengan backdrop halus (`shadow-xl`).
    - *Mengambang (L4)*: Toast notifikasi, floating action dock (`shadow-2xl`).
  - **Sanitasi Elevasi**: Larang bayangan hitam buram 30px yang kotor serta lingkaran neon mengambang tanpa dasar fisik. Terapkan garis border tajam 1px yang dipadukan dengan micro-shadows halus terarah.

- **Pola Pemindaian Mata (Scanability) & Alur Tata Letak**:
  - **Pola F (F-Pattern)**: Terapkan pada tampilan padat data, dashboard, dan daftar tabel (orientasi kuat di sisi kiri untuk judul, metrik, dan baris data).
  - **Pola Z (Z-Pattern)**: Terapkan pada landing page promosi dan alur onboarding (Logo kiri atas -> Navigasi kanan -> Pesan Nilai Utama -> Tombol CTA).
  - **Chunking Progresif**: Pecah kumpulan informasi kompleks menjadi modul-modul kartu terstruktur dengan header, metrik, dan footer yang jelas.
  - **Integrasi Material Design 3 (M3)**: Mendukung Kelas Ukuran Jendela Adaptif (Compact <600dp, Medium 600–839dp, Expanded ≥840dp) serta tingkatan elevasi tonal (`surface-container-lowest` hingga `surface-container-highest`).

#### 6. Arsitektur Website Anti-Pasaran: Navigasi Kapsul Mengambang (Floating Island) & Mega Menu Flyout Mewah
Website berbasis template generik umumnya menggunakan bilah navigasi persegi panjang yang menempel penuh pada batas atas layar (*full-width edge-to-edge*), menghasilkan kesan pasaran dan kaku. Untuk website berkelas tinggi (standar Apple/Linear/Stripe), wajib terapkan standar **Floating Island Glass Capsule Header** dan **Flyout Card Mega Menu**:

- **Gaya Navigasi Kapsul Mengambang (Floating Pill / Capsule Style)**:
  - **Bilah Melayang Terpisah (Detached Island)**: Bilah navigasi melayang anggun di atas latar belakang, tidak menempel penuh ke batas atas layar (`fixed top-4 md:top-6 inset-x-0 mx-auto w-[calc(100%-2rem)] max-w-5xl z-50`).
  - **Sudut Sangat Membulat (Capsule Geometry)**: Ujung membulat penuh menyerupai kapsul perangkat keras modern (`rounded-full px-4 md:px-6 py-2.5 md:py-3`).
  - **Tema Gelap Translusen / Glassmorphism**: Latar belakang gelap dengan tingkat transparansi halus dan blur mendalam (`bg-neutral-950/75 dark:bg-neutral-950/80 backdrop-blur-xl saturate-180`) sehingga elemen halaman di belakangnya tetap samar terlihat saat digulir.
  - **Border Presisi 1px & Pantulan Atas**: Batas 1px tegas (`border border-white/10 dark:border-white/12`) dipadukan dengan bayangan elevasi directional serta highlight stroke halus di sisi atas (`shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)]`).

- **Dropdown Menu Flyout / Mega Menu (Kartu Mengambang Berisi Sub-Menu Terstruktur)**:
  - **Geometri Kapsul Terpusat (Centered Island Geometry)**: Saat item navigasi (seperti *Skills*, *Fitur*, *Solusi*) diklik atau di-hover, panel menu yang muncul berbentuk kartu melayang berposisi tepat di tengah di bawah bilah kapsul (`left-1/2 -translate-x-1/2 mt-3.5 w-[680px] max-w-[calc(100vw-2rem)] rounded-2xl p-5 md:p-6`). Dilarang memiringkan mega menu secara canggung ke salah satu sisi sehingga bertabrakan dengan logo merek.
  - **Latar Belakang Gelap Padat Anti Bocor (Zero Bleed-Through)**: Gunakan lapisan gelap dengan densitas tinggi (`bg-[#090c15] / bg-neutral-950/98 backdrop-blur-2xl border border-white/12 shadow-[0_25px_65px_-12px_rgba(0,0,0,0.95),0_0_35px_rgba(6,182,212,0.1)]`) guna menjamin teks, lencana, atau grafis halaman di belakang kartu tidak tembus pandang atau merusak kontras baca.
  - **Bebas Daftar Teks Polos**: Dilarang hanya menampilkan daftar link teks vertikal biasa tanpa konteks visual.
  - **Kisi Sub-Menu Terstruktur**: Kelompokkan item ke dalam kolom-kolom kategori yang dilengkapi judul overline (eyebrow).
  - **Tiga Unsur Wajib Setiap Sub-Menu**:
    1. Wadah ikon visual halus (`w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform`).
    2. Judul tebal dan tegas (`text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors`).
    3. Deskripsi singkat 1 kalimat yang menjelaskan nilai manfaat fitur (`text-xs text-neutral-400 line-clamp-1`).
  - **Kontrak Aksesibilitas**: Navigasi keyboard penuh (`aria-expanded`, `aria-haspopup="true"`, `role="menu"`), cincin fokus yang jelas, serta penutupan otomatis saat menekan tombol `Escape`.

#### 7. Instrumen Anatomi Isometrik Gaya Linear & Kartu Penjelasan Fisik
Saat menjelaskan mekanisme komputasi inti, arsitektur data, atau alur algoritma pada landing page dan dokumentasi, hindari diagram flowchart generik (kotak membosankan berpanah). Terapkan **Standar Kartu Penjelasan Anatomi**:
- **Rig Mekanis Fisik Taktil**: Wujudkan konsep sebagai instrumen mesin berdensitas tinggi: pelat dasar bermesin, kenop berulir knurled, rel linier, kereta dorong berpegas, bushing perunggu, dan dial gauge terkalibrasi.
- **Kartu Instrumen Berbingkai (Framed Card)**: Bungkus dalam kartu berelevasi: `Fig n` (kiri atas, font monospace kapital), Judul Fitur (kanan atas, tebal), Petunjuk Interaksi Pengguna (kiri bawah, redup), dan Tampilan Bacaan Langsung (*Live Readout*) real-time (`tabular-nums` di kanan bawah).
- **Shading Permukaan Empat Nada**: Hierarki pencahayaan tegas: `lo` (bayangan bawah), `mid` (kerangka struktur vertikal), `hi` (permukaan atas), dan tepat satu aksen `lit` (jarum bergerak putih/sian atau probe aktif).
- **Invarian Lines Resolve**: Setiap garis pembagi penggaris, goresan alur, dan kawat berakhir rapat pada tepi solid atau sekrup terminal; bebas panah melayang tanpa tujuan.

---

#### 8. Engine Anti-Monoton Web: 6 Mode Arsitektur Desain Berbeda (Standar Nol Web Monoton)
Penyakit umum situs web buatan AI adalah monotoni visual: setiap kali membuat website baru, AI selalu menghasilkan pola klise yang sama persis (hero teks di tengah dengan latar belakang dark-slate `bg-slate-900`, gradien neon ungu-biru yang buram, 3 kartu fitur generik, dan testimoni dummy palsu).

Untuk memberantas hasil web yang membosankan dan monoton, agen WAJIB mengklasifikasikan setiap proyek web baru ke dalam salah satu dari **6 arketipe desain yang disengaja** atau menawarkan opsinya kepada pengguna:

```
                     ┌───────────────────────────────────────────────────────────┐
                     │          TAKSONOMI ARSITEKTUR ANTI-MONOTON                │
                     └─────────────────────────────┬─────────────────────────────┘
                                                   │
        ┌───────────────────┬──────────────────────┼─────────────────────┬───────────────────┐
        ▼                   ▼                      ▼                     ▼                   ▼
┌───────────────┐   ┌───────────────┐      ┌───────────────┐     ┌───────────────┐   ┌───────────────┐
│    MODE A     │   │    MODE B     │      │    MODE C     │     │    MODE D     │   │    MODE E     │
│   NiubiGEO    │   │  Monday.com   │      │    Linear     │     │ Apple Spatial │   │  Densitas Fin │
│Bukti Kosmik AI│   │ SaaS Lapang   │      │Presisi Monokrom│    │ Kaca Spekular │   │Terminal Data  │
└───────────────┘   └───────────────┘      └───────────────┘     └───────────────┘   └───────────────┘
```

##### Mode A: NiubiGEO Cosmic Evidence & Interactive Utility (Arketipe NiubiGEO)
- **Esensi & Kepribadian**: SaaS AI/Developer berbobot intelektual tinggi, bukti empiris nyata daripada skor hiasan, serta utilitas diagnostik interaktif instan langsung di lipatan layar pertama (*above the fold*).
- **Token Desain Tailwind v4**:
  ```css
  @theme {
    --color-bg: #080a0f;           /* Obsidian Kosmik Gelap */
    --color-panel: #11141e;        /* Permukaan Lapis 1 */
    --color-panel-2: #181b29;      /* Permukaan Lapis 2 */
    --color-line: #272b3c;         /* Garis Batas 1px Tajam */
    --color-text-main: #f5f4fa;    /* Putih Tajam dengan Sentuhan Lavender */
    --color-text-muted: #979aaf;   /* Abu-abu Violet Muted */
    --color-accent-purple: #b7a0ff;/* Lavender Elektrik (Aksen Brand & Fokus) */
    --color-accent-green: #7ce4b0; /* Jade Zamrud (Sinyal Bukti & Status Terverifikasi) */
    --font-sans: "Inter", "Noto Sans SC", system-ui, sans-serif;
  }
  ```
- **Pilar Struktur Utama**:
  1. **Hero Konversi Inversi (Conversion Inversion Hero)**: Jangan pernah membuat hero kosong yang pasif hanya dengan tombol "Sign Up". Tanamkan widget utilitas diagnostik interaktif fungsional (`#product-setup`) langsung di bawah judul hero. Pengguna memasukkan URL, repositori, atau domain mereka seketika tanpa hambatan registrasi.
  2. **Bento Grid Bukti Tindakan (Actionable Evidence Bento)**: 4 kartu modular:
     - *Sinyal Visibilitas Merek*: Titik denyut status, persentase kemunculan pada model LLM frontier.
     - *Akurasi Deskripsi*: Matriks penandaan entitas untuk memverifikasi deskripsi akurat vs halusinasi AI.
     - *Kompetitor & Sitasi Lintas Platform*: Emblem platform nyata (ChatGPT, Claude, Gemini, Perplexity, Substack, Telegram).
     - *Daftar Prioritas Perbaikan*: Item tindakan prioritas dengan lencana status interaktif.
  3. **Navigator Langkah Interaktif**: Alur tab horizontal yang mengilustrasikan mekanisme gabungan manusia nyata dan pengujian AI.
  4. **Bento Grid Kecepatan Sosial Organik**: Kartu pembuktian otoritatif: badge trending GitHub, ranking harian developer, kutipan artikel analisis mendalam, dan statistik jaringan manusia aktif.
  5. **Mikro-Interaksi Taktil**: Sentakan panah saat hover (`lucide-arrow-right` bergeser +4px), cincin radar berdenyut (`recognition-pulse`), kilauan garis batas 1px (`#76508d`).

##### Mode B: Monday.com SaaS Lapang & Editorial Hangat
- **Esensi**: Ramah, sangat terorganisir, alur kerja kolaboratif yang lega dan memanusiakan pengguna.
- **Token**: Biru Cerah (`#0073ea`), Putih Bersih (`#ffffff`), Kontainer Abu Lembut (`#f9f9f9`/`#f5f6f8`), Footer Hitam Pekat (`#111111`).
- **Tata Letak**: Jarak vertikal seksi 80px–120px yang lapang, radius kartu 12px–16px, tipografi Figtree, tag status berwarna-warni.

##### Mode C: Linear Presisi Monokromatik Gelap
- **Esensi**: Kecepatan mekanis, alat developer berorientasi keyboard, nol distraksi visual.
- **Token**: Seng/Grafit Murni (`#09090b`), Abu-abu Monokrom Bersih (`#ffffff`/`#a1a1aa`), Garis batas silet 1px (`#27272a`).
- **Tata Letak**: Navbar kapsul pulau melayang, kartu instrumen rig mesin isometrik taktil, angka tabular (`tabular-nums`), spotlight radial saat hover kursor.

##### Mode D: Apple Spatial Glass & Kemilau Ambien
- **Esensi**: Harmoni perangkat keras & lunak premium, kedalaman spasial, keanggunan sensori.
- **Token**: Kaca buram berlapis (`backdrop-blur-2xl bg-white/70 dark:bg-black/60`), pantulan tepi spekular (`shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]`), geometri kartu bulat besar `rounded-3xl`.
- **Tata Letak**: Skala tipografi sinematik, gerakan pegas fisika (*spring physics*), kilauan halus ambien di latar belakang.

##### Mode E: Densitas Tinggi Fintech / Terminal Intelijen Bloomberg
- **Esensi**: Kepercayaan institusional, transparansi data real-time, ketelitian kuantitatif.
- **Tokens**: Arang Gelap Doff (`#121212`), Amber Peringatan (`#f59e0b`), Hijau Mint Status Aktif (`#10b981`), Border Slate (`#1f2937`).
- **Tata Letak**: Aliran ticker harga real-time, kartu rekonsiliasi buku besar ganda, tabel data padat tanpa layout shift (`tabular-nums`), grafik sparkline interaktif.

##### Mode F: Neo-Brutalis Editorial Berdampak Tinggi
- **Esensi**: Budaya tanding developer, daya ingat tinggi, kontras tanpa kompromi.
- **Token**: Hitam Pekat (`#000000`), Putih Salju (`#ffffff`), Aksen saturasi penuh (Kuning Siber `#facc15`, Oranye Menyala `#fb923c`).
- **Tata Letak**: Garis tepi hitam pekat tebal 2px–3px, bayangan jatuh kaku berjarak (`4px 4px 0px #000`), font sans-serif tebal (weight 800), tata letak grid asimetris.

---

#### 9. Arsitektur Hero Section Kaliber Dribbble: 7 Arketipe Ekspresif (Standar Hero Anti-Monoton)
Titik paling rawan terjadinya kebosanan visual pada website buatan AI adalah bagian hero section. Asisten AI selalu mengulang-ulang komposisi monoton: *Teks judul di tengah + 2 tombol biasa + placeholder gambar statis di bawahnya*.

Agar setiap proyek web baru memiliki kesan pertama yang memukau, variatif, dan berkonversi tinggi, agen WAJIB memilih dan mengimplementasikan salah satu dari **7 Arketipe Hero Section Kaliber Dribbble**:

```
                     ┌───────────────────────────────────────────────────────────┐
                     │          7 ARKETIPE HERO SECTION KALIBER DRIBBLE          │
                     └─────────────────────────────┬─────────────────────────────┘
                                                   │
     ┌──────────────────────┬──────────────────────┼──────────────────────┬──────────────────────┐
     ▼                      ▼                      ▼                      ▼                      ▼
┌───────────────┐   ┌───────────────┐      ┌───────────────┐      ┌───────────────┐      ┌───────────────┐
│  ARKETIPE 1   │   │  ARKETIPE 2   │      │  ARKETIPE 3   │      │  ARKETIPE 4   │      │  ARKETIPE 5   │
│ Split-Screen  │   │Teks Kinetik & │      │ Bento Modular │      │  Utilitas UI  │      │   Editorial   │
│3D Perspektif  │   │Intipan Lipatan│      │   Full Fold   │      │Interaktif Hero│      │ Neo-Brutalis  │
└───────────────┘   └───────────────┘      └───────────────┘      └───────────────┘      └───────────────┘
```

##### 1. Arketipe 1: Split-Screen Asimetris 50/50 dengan Kemiringan 3D Perspektif & Chip Melayang
- **Sangat Cocok Untuk**: SaaS B2B, FinTech, Alat Produktivitas, dan Aplikasi Mobile.
- **Komposisi Visual**:
  - **Kolom Kiri**: Badge pengumuman pill (`⭐ Dipercaya 10,000+ Tim`), judul display tebal tegas (`text-4xl lg:text-6xl font-bold tracking-tight`), deskripsi ringkas, grup 2 tombol aksi (CTA Utama kontras tinggi + tombol Demo dengan ikon Play), serta tumpukan avatar pengguna (`flex -space-x-2`).
  - **Kolom Kanan**: Kartu antarmuka dashboard atau frame mobile yang dimiringkan dalam ruang 3D perspektif (`transform: perspective(1200px) rotateY(-8deg) rotateX(6deg)`). Di atas kartu ini disematkan **2-3 chip status mikro melayang** dengan animasi CSS halus:
    - *Chip A (Kanan Atas)*: Status Sinyal Denyut (`● Sinkronisasi Aktif 99.8%` dengan titik hijau berkedip).
    - *Chip B (Kiri Bawah)*: Notifikasi Transaksi Nyata (`✓ Pembayaran Rp 35.000.000 Berhasil`).
    - *Chip C (Tengah)*: Lencana Pertumbuhan (`↑ +34.2% Efisiensi Tim`).

##### 2. Arketipe 2: Tipografi Kinetik Tengah dengan Intipan Lipatan Layar (Fold Peek)
- **Sangat Cocok Untuk**: Alat Developer, Platform AI, Agensi Kreatif, SaaS Premium.
- **Komposisi Visual**:
  - Judul kinetik raksasa di tengah (`text-5xl sm:text-7xl font-extrabold tracking-tight`) dengan aksen gradien teks pada kata kunci penting.
  - Di bawah tombol CTA utama, bingkai antarmuka dashboard diletakkan tepat memotong garis lipatan layar pertama: **40% tinggi kartu menembus lipatan layar (*fold peek*)** dengan bayangan jatuh dalam (`shadow-2xl`), memicu rasa penasaran alami pengguna (*curiosity gap*) untuk menggulir ke bawah.

##### 3. Arketipe 3: Bento Grid Modular Lipatan Pertama (Above-the-Fold Bento Hero)
- **Sangat Cocok Untuk**: Startup AI Modern, Produk Indie Berdensitas Tinggi, Studio Desain.
- **Komposisi Visual**:
  - Alih-alih tata letak teks biasa, seluruh area hero dipartisi menjadi **Bento Grid Asimetris 4-5 kartu**:
    - **Kartu 1 (Span 2x2)**: Proposisi nilai utama, judul tajam, dan tombol konversi primer.
    - **Kartu 2 (Span 1x2)**: Sandbox fitur interaktif atau preview kode langsung dengan syntax highlighting.
    - **Card 3 (Span 1x1)**: Metrik pembuktian otoritas dengan angka tabular berdenyut (`tabular-nums`).
    - **Card 4 (Span 1x1)**: Pengalih interaktif (*toggle*), visualizer audio, atau rating pengguna.

##### 4. Arketipe 4: Utilitas Interaktif & Hero Inversi Konversi (Standar NiubiGEO)
- **Sangat Cocok Untuk**: Alat SEO/GEO, Pemeriksa Keamanan, Analisis Domain, Generator Prompt AI.
- **Komposisi Visual**:
  - Alat fungsional langsung ditanamkan pada hero fold (`#product-setup`). Pengguna mengetik URL, menempelkan kode, atau mengetik prompt seketika tanpa hambatan formulir pendaftaran.

##### 5. Arketipe 5: Editorial Majalah & Pembagi Neo-Brutalis Asimetris
- **Sangat Cocok Untuk**: Studio arsitektur, e-commerce mewah, agensi desain, brand budaya.
- **Komposisi Visual**:
  - Kanvas monokrom kontras tinggi (`#000000` / `#ffffff`) atau warna batu hangat (`#fdfbf7`).
  - Garis batas geometris pembagi yang tegas (`border-b`, `border-r`).
  - Font serif display atau sans-serif grotesque ekstra padat (80px+).
  - Kolom metadata terpisah: `Klien`, `Tahun`, `Disiplin`, dan `Status Ketersediaan Proyek`.

##### 6. Arketipe 6: 3D Spasial Sinematik & Kanvas Kemilau Ambien Penuh
- **Sangat Cocok Untuk**: Web3, Komputasi Spasial, Hardware Generasi Baru, Media Imersif.
- **Komposisi Visual**:
  - Kanvas 3D WebGL / Three.js / Spline interaktif layar penuh yang merespons kursor mouse.
  - Navbar kapsul kaca pulau melayang di atas, serta kartu teks mengambang minimalis dengan efek kaca buram (`backdrop-blur-2xl`) yang tidak menghalangi objek 3D.

##### 7. Arketipe 7: Terminal & Palet Perintah Ramah Keyboard (Standar Linear & Raycast)
- **Sangat Cocok Untuk**: Alat CLI developer, SaaS infrastruktur cloud, aplikasi produktivitas cepat.
- **Komposisi Visual**:
  - Latar obsidian gelap pekat dengan garis grid tipis 1px.
  - Mockup palet perintah interaktif di tengah (`<kbd>⌘K</kbd> untuk mencari perintah...`) dengan simulasi ketikan otomatis atau navigasi keyboard nyata.
  - Tab pengalih bahasa pemrograman (TypeScript, Python, Rust, Go) dengan perintah instalasi satu baris siap salin (`npx vibes init`).

---

### Direktif Anti-Slop UI/UX Berdaulat (6 Pilar Desain)

Tingkat UI/UX vibes-plug melarang keras slop visual AI generik dan pengalaman pengguna separuh jadi:

1. **Larangan Estetika "Gradien AI" Generik**:
   - 🔴 **Dilarang**: Menggunakan *default* klise latar belakang dark-slate dengan gradien neon ungu/sian menyala (`bg-slate-900 from-purple-500 to-indigo-600`), kartu *glassmorphic* berlebihan dengan `border-white/10`, serta titik-titik neon mengambang tanpa konteks merek.
   - ✅ **Standar**: Estetika berbasis tujuan merek. Terapkan filosofi desain yang disengaja sesuai domain produk: Tipografi Internasional Swiss, Editorial Skandinavia Bersih, Monokrom Data Densitas Tinggi, Presisi Industrial, atau Desain Minimalis Hangat.

2. **Aturan Wajib 5 Status Komponen (Nol Bias Happy-Path)**:
   - 🔴 **Dilarang**: Hanya menghasilkan tata letak statis saat kondisi data ideal dan melupakan status di dunia nyata.
   - ✅ **Standar**: Setiap tampilan interaktif atau komponen data WAJIB mendukung 5 status inti:
     - **Status Ideal**: Tata letak rapi, terstruktur, dengan konten domain realistis.
     - **Status Loading**: Skeleton loader berdenyut halus dengan geometri persis sesuai elemen (tanpa pergeseran layout / CLS, tanpa spinner layar penuh yang mengganggu).
     - **Status Kosong (Empty State)**: Ikon/ilustrasi kontekstual, teks penjelasan ringkas dan ramah, serta tombol CTA utama untuk membuat data pertama.
     - **Status Error**: Banner/kartu error inline yang aksesibel disertai pesan jelas dan tombol coba lagi (*retry*).
     - **Status Interaktif / Nonaktif (Disabled)**: Status hover, active, cincin fokus keyboard `focus-visible:ring-2`, serta atribut `aria-disabled="true"` dengan penjelasan tooltip.

3. **DOM Semantik & Aksesibel (Nol Slop Div-Soup)**:
   - 🔴 **Dilarang**: Menggunakan `<div onClick={...}>` menggantikan tombol asli, menghilangkan tag `<label>` pada input, atau tombol ikon tanpa nama aksesibel.
   - ✅ **Standar**: Gunakan elemen HTML5 semantik (`<button type="button">`, `<nav>`, `<main>`, `<dialog>`), `<label htmlFor="...">` eksplisit, `aria-label` atau `<span className="sr-only">` pada tombol ikon, dan cincin fokus navigasi keyboard yang jelas (`focus-visible:ring-2 focus-visible:ring-offset-2`).

4. **Responsif Fluid & Inset Layar Mobile**:
   - 🔴 **Dilarang**: Menetapkan lebar piksel statis (`w-[480px]`) yang merusak tampilan mobile 360px; menggunakan trik `overflow-x: hidden` pada `<body>` untuk menyembunyikan bug layout bocor.
   - ✅ **Standar**: Batasan layout fleksibel (`max-w-md w-full`), CSS Grid dengan `minmax()`, unit viewport dinamis (`dvh`), dan padding area aman mobile (`pb-safe`).

5. **Mikro-Gerakan Disengaja & Reduced Motion**:
   - 🔴 **Dilarang**: Transisi kaku 0ms, animasi lambat >800ms yang memperlambat interaksi, dan efek hover yang memicu pergeseran tata letak (layout shift).
   - ✅ **Standar**: Transisi responsif 150ms–250ms dengan `ease-out`, tanpa layout shift saat hover, serta kepatuhan mutlak pada `@media (prefers-reduced-motion: reduce)`.

6. **Konten Domain Autentik (Nol Slop Lorem Ipsum)**:
   - 🔴 **Dilarang**: Memenuhi antarmuka pengguna dengan "Lorem ipsum dolor sit amet", "John Doe", "Jane Doe", atau avatar tiruan kosong.
   - ✅ **Standar**: Gunakan konten realistis sesuai domain bisnis produk (mata uang nyata, stempel waktu realistis, nama lokal, istilah bisnis autentik).

---

### Bagian 10: Pengarahan Kreatif & Mesin Konsep Standar Awwwards (Site of the Day)
Saat merancang situs flagship, studio kreatif, peluncuran produk, atau cerita interaktif, terapkan **Mesin Konsep Awwwards**:
1. **Metode Konsep 5-Teritori & Uji Portabilitas**:
   - Gali konsep dari 5 teritori: **(1) Etimologi & Identitas Nama**, **(2) Material Profesi Fisik** (misal: arsitek -> kertas kalkir Mylar, skala batang, potongan penampang), **(3) Tempat & Budaya Lokal**, **(4) Metafora Proses Transformasi**, atau **(5) Sistem Formal** (katalog indeks, jadwal kereta, tabel periodik).
   - **Uji 4-Keputusan & Uji Tukar (Portabilitas <= 2/5)**: Konsep wajib menentukan tata letak grid, kata kerja gerak (*motion verb*), suara tipografi, interaksi khas, dan label seksi. Jika konsep dapat dipindahkan ke industri lain tanpa rusak, buang dan ganti.
2. **7 Arketipe Art Direction & Palet Berbasis Peran (`ground`, `ink`, `muted`, `line`, `accent`, `curtain`)**:
   - Pilih dari *Swiss Index*, *Gallery Dark*, *Field Color*, *Editorial Modern*, *Tech Precise*, *Warm Analog*, atau *Experimental*. Gunakan satu sakelar global `html.is-dark` saat latar berganti gelap di tengah halaman.
3. **Pustaka Font Gratis Kurasi (`font.mjs`) & Tipografi Display Optik**:
   - Unduh mandiri `.woff2` dari Fontshare (`clash-display`, `cabinet-grotesk`, `satoshi`, `switzer`, `zodiak`, `melodrama`, `gambetta`) atau Google Fonts (`Syne`, `Bricolage Grotesque`, `Instrument Sans`, `Schibsted Grotesk`, `Newsreader`, `Martian Mono`). Hindari font klise AI (*Fraunces*, *Instrument Serif*, *Playfair*).
   - Terapkan `margin-left: -0.06em` untuk perataan tepi optik huruf besar dan `.split-line { padding-bottom: 0.08em; margin-bottom: -0.08em }` agar huruf berekor bawah (`g, j, p, q, y`) tidak terpotong.
4. **10 Keluarga Layout Seksi (Maksimal 1x per Halaman) & Re-Komposisi Mobile 390px**:
   - Kombinasikan 5–7 keluarga seksi (*Poster, Index List, Asymmetric Pair, Gallery Wall, Filmstrip, Sticky Narrative, Statement, Data/Facts, Full-Bleed Media, Footer Finale*). Pada layar `<= 900px`, ubah *horizontal pin* menjadi `overflow-x: auto; scroll-snap-type: x mandatory` native dan hindari baris `1fr` yang menyisakan lubang kosong di tengah layar.

---

### Checklist Desain UI/UX Sebelum Delivery
- [ ] **Hierarki Visual**: Skala tipografi terstruktur jelas (H1 -> H2 -> Body -> Eyebrow) dengan tracking optik (`tracking-tight` pada judul besar, `tracking-wider` pada eyebrow huruf besar).
- [ ] **Single Focal CTA**: Hanya 1 aksi konversi utama per viewport; tombol aksi lain menggunakan varian subtle atau outline.
- [ ] **Angka Tabular**: `tabular-nums` diterapkan pada semua metrik data, mata uang, tanggal/waktu, dan tabel.
- [ ] **Kedekatan Gestalt (Proximity)**: Elemen terkait terkelompok rapat (`gap-1.5`), seksi yang berbeda dipisahkan ruang bernapas yang lega (`py-16`/`gap-8`).
- [ ] **Pelapisan Permukaan & Border 1px**: Border 1px tajam (`border-neutral-200/80 dark:border-neutral-800`) dipadukan dengan micro-shadows halus (`shadow-xs`/`shadow-sm`); bebas dari bayangan hitam buram 30px atau neon orbs.
- [ ] **Kualitas Visual**: Tidak menggunakan emoji sebagai ikon UI (gunakan ikon SVG seperti Lucide/Heroicons). Efek hover tidak menggeser tata letak.
- [ ] **Interaksi**: `cursor-pointer` diterapkan pada semua elemen interaktif. Transisi halus 150–300ms dengan respons `active:scale-[0.98]`.
- [ ] **Kontras**: Rasio kontras teks minimal 4.5:1 pada mode terang (>= 7:1 untuk judul utama). Border terlihat jelas di kedua mode (terang & gelap).
- [ ] **Tata Letak & Responsif**: Diuji pada breakpoint 375px, 768px, 1024px, 1440px. Tidak ada scroll horizontal tak disengaja pada perangkat mobile.
- [ ] **Aksesibilitas**: Semua gambar memiliki `alt` text yang bermakna. Form input memiliki `<label>` terhubung eksplisit atau `aria-label`.

---
### 🎨 Automatic Visual Assets Generation Mandate (CRITICAL)
**MANDATORY**: Whenever you are building a new application, scaffolding a project, or finalizing the initial UI/UX, you MUST automatically use the `generate_image` tool to create a custom logo that perfectly matches the application's core concept and aesthetic. 
This generated image MUST be explicitly used as:
1. The primary application logo (e.g., in the header/navbar).
2. The website favicon (`favicon.ico` or equivalent).
3. The Open Graph (OG) image for SEO metadata (`og:image`).

Do not use placeholders for these assets. Generate and integrate them automatically.

### Hard Guardrails (Declarative Invariants)
1. **The Law of the Single Focal Primary Action**:
   - Every viewport MUST feature at most ONE prominent Primary CTA button. All secondary and tertiary actions MUST render as outline, tonal, or subtle ghost styles to eliminate choice paralysis.
2. **Tabular Numerals on Numerical Displays (`tabular-nums`)**:
   - All financial amounts, metric counters, timestamps, latency gauges, and live statistics MUST declare `tabular-nums` (or CSS `font-variant-numeric: tabular-nums`) to prevent layout shifts during reactive updates.
3. **Mandatory 5-State Interactive Styling & Keyboard Accessibility**:
   - Every interactive element (`<button>`, `<a>`, `<input>`) MUST declare 5 explicit visual states: `default`, `hover`, `focus-visible` (with high-contrast `ring-2 ring-offset-2`), `active`, and `disabled`.
4. **Physical Surface Elevation & 1px Crisp Borders**:
   - Container cards and surfaces MUST combine 1px crisp borders (`border-neutral-200/80 dark:border-neutral-800`) with directional micro-shadows (`shadow-xs`/`shadow-sm`). Never use generic 30px blurry black glows or unanchored floating neon orbs.

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `ui-ux-pro-max` bersama `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `multimodal-spatial-video-cloner`, `anti-slop` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Tolak UI generik: wajibkan kontrak interaktif 5-state, `tabular-nums`, border tegas 1px, serta verifikasi multimodal `vibes visual-audit` sebelum menulis ke disk.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec ui-ux-pro-max <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | LCP < 1.8s, INP < 100ms, CLS < 0.05, border tegas 1px, radius 3-tier (6px/8px/12px), `tabular-nums`, kontrak interaktif 5-state; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

