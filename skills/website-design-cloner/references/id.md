# website-design-cloner — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi skill domain yang relevan:
- **`modern-web-guidance`**: Mengevaluasi standar CSS dan HTML modern untuk menggantikan pola usang dari situs target.
- **`design-system-architect`**: Memetakan palet hasil rekayasa balik ke dalam token OKLCH semantik dan tingkatan permukaan.
- **`tailwind-expert`**: Menerjemahkan dimensi layout target ke dalam utilitas Tailwind v4 modern.
- **`visual-ui-auditor`**: Menjalankan audit visual 20-poin otomatis dan perbandingan screenshot terhadap URL target.
- **`ui-ux-pro-max`**: Menstandarkan skala tipografi, tracking optik, dan keseimbangan warna 60-30-10.
- **`anti-slop`**: Membersihkan komponen hasil kloning dari pembungkus div-soup dan status interaktif yang hilang.
- **`brainstorming`**, **`zero-to-prod-orchestrator`**, **`session-memory-manager`**: Orkestrasi siklus hidup proyek secara terpadu.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `screenshot-to-code-expert`, `multimodal-spatial-video-cloner`, `web-scraper`

### Deskripsi
`website-design-cloner` adalah skill rekayasa balik (*reverse engineering*), modernisasi, dan migrasi website kelas enterprise. Mengadopsi arsitektur pipeline multi-halaman **Adobe Stardust**, skill ini memungkinkan agen AI merayapi (*crawl*) URL website target, mengekstrak **Brand Surface** terpadu (`PRODUCT.md`, `DESIGN.md`, `DESIGN.json`), mendekonstruksi permukaan dinamis, mengelola **Inconsistency Register** eksplisit, dan menyintesis kode modular semantik (Tailwind CSS v4, React 19, Next.js 16, HTML5/CSS3) melalui dua alur eksekusi tegas: **Replica (Re-platforming Desain Sama)** dan **Redesign / Uplift**.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Invarian Kontainer Responsif Dinamis**: Menuliskan lebar desktop tetap dalam piksel secara hardcoded (seperti `style={{ width: '1280px' }}`, `style={{ width: '1440px' }}` tanpa breakpoint responsif) dilarang keras; layout wajib menggunakan `max-w-*` Tailwind, fluid clamp, atau container queries.
- **Invarian Landmark Semantik HTML5**: Tata letak hasil kloning wajib menggunakan elemen semantik (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`); menghasilkan komponen dengan struktur pure `<div>` soup tanpa penanda semantik dilarang.
- **Invarian Re-Authoring (Larangan Salin DOM Mentah)**: Komponen yang dibangun kembali wajib ditulis ulang (*re-authored*) secara semantik dan bersih menggunakan token terangkat; menyalin-tempel pohon DOM mentah yang terminifikasi atau membawa class CSS usang CMS pihak ketiga (misal `<div class="cms-block-wrap-v2-xyz123"...>`) dilarang keras.
- **Invarian Inconsistency Register Eksplisit**: Pada migrasi replika (desain sama), deviasi desain subjektif tanpa izin dilarang keras; setiap perubahan layout, token, atau visual terhadap situs live wajib dicatat secara formal dalam `cloner/inconsistency-register.json`.
- **Invarian Gerbang Fidelitas Dual-Probe**: Halaman yang dibangun kembali wajib lulus uji dual-probe (probe tata letak piksel DAN probe struktural peran tipografi/konten: `eyebrow`, `heading`, `cta`, `body`) sebelum ditandai selesai; diff visual sepihak yang mengabaikan peran konten dilarang.
- **Invarian Akuntansi Preservasi Konten Verbatim**: Teks asli, alt gambar, dan metadata SEO wajib dipreservasi secara verbatim dan dihitung per halaman; membuang, mengarang, atau menghalusinasikan teks copywriting tanpa alasan migrasi tercatat dilarang keras.
- **Invarian Pelacakan Status Multi-Halaman (Resumable)**: Operasi multi-halaman wajib mencatat progres dan disposisi per halaman di `cloner/state.json` dan `cloner/status.jsonl` untuk memastikan eksekusi idempoten yang dapat dijeda dan dilanjutkan antar-sesi.
- **Kontrak Design Token OKLCH 60-30-10**: Palet warna hasil kloning wajib dipetakan ke dalam token `@theme` Tailwind CSS v4 dengan ruang warna perseptual OKLCH; kode hex inline acak yang bertebaran di JSX dilarang.
- **Kontrak Elemen Interaktif 5-Status**: Seluruh elemen kontrol interaktif yang dikloning (tombol, tautan navigasi, input) wajib mengimplementasikan 5 status (`default`, `hover`, `focus-visible`, `active`, `disabled`) dengan kontras WCAG 2.2 yang valid ($\ge 4.5:1$).

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Fidelitas Tata Letak Visual**: Indeks kesamaan struktural (SSIM) $\ge 0.95$ terhadap referensi desain pada viewport 375px, 768px, dan 1440px, dengan deviasi piksel $\le 1.5\%$ tercapai dalam maksimal 3 iterasi kalibrasi.
- **Buku Besar Paritas Konten**: Preservasi teks verbatim 100% (0 heading terbuang, 0 link tujuan rusak).
- **Kebersihan Anti-Slop**: Nol teks placeholder lorem-ipsum atau tautan dummy yang rusak pada kode komponen produksi yang disintesis.

### Kondisi Pemicu
- Merekapitulasi atau menduplikasi tata letak situs web, landing page, atau aplikasi web dari URL target.
- Mengekstrak design system (skema warna, skala tipografi, grid kontainer, pola komponen) dari tautan referensi.
- Membangun kembali komponen UI kompleks (banner Hero, Bento grid, drawer navigasi, tabel harga, footer) berdasarkan URL langsung.
- Mempelajari struktur visual dan rekayasa balik situs web pihak ketiga untuk template baru.
- Melakukan modernisasi atau replatforming situs web multi-halaman berbasis arsitektur Adobe Stardust.

---

### Metodologi Rekayasa Balik & Modernisasi Enterprise 5-Langkah

```mermaid
graph TD
    A["Target URL / Multi-Halaman"] --> B["Tahap 1: Ekstraksi Multi-Halaman & Brand Surface (extract)"]
    B --> C{"Keputusan Topologi Migrasi"}
    C -->|"Pertahankan Desain (Replica)"| D["Tahap 2A: Spek Replika & Inconsistency Register"]
    C -->|"Desain Ulang (Redesign)"| E["Tahap 2B: Spek Target Desain Baru & Direction"]
    D --> F["Tahap 3: Re-Authoring Arketipe Bersih (prototype/replica)"]
    E --> F
    F --> G["Tahap 4: Gerbang Terukur Dual-Probe (diff: piksel + struktural)"]
    G --> H["Tahap 5: Triase Permukaan Dinamis & Rollout (migrate/rollout)"]
```

1. **Tahap 1: Ekstraksi Multi-Halaman & Brand Surface (`extract`)**:
   - Merayapi sampel representatif (`--cap 5` hingga `8` halaman: Beranda + pilar Arsitektur Informasi utama seperti katalog, detail, kontak, artikel) menggunakan Playwright atau Firecrawl.
   - Mengonsolidasikan Brand Surface ke dalam berkas standar di `cloner/current/`: `PRODUCT.md`, `DESIGN.md`, `DESIGN.json` (token OKLCH, tipografi, spacing, breakpoint), dan `inventory.json`.
   - Mengabaikan modal cookie dan banner persetujuan sebelum pengambilan screenshot viewport.

2. **Tahap 2: Pemilihan Topologi & Inconsistency Register**:
   - **Alur Replika (Same-Design)**: Rekayasa platform ulang dengan mempertahankan tampilan 1:1. Mengubah desain secara sepihak dilarang; setiap penyesuaian wajib dicatat dalam `cloner/inconsistency-register.json`.
   - **Alur Desain Ulang (Redesign / Uplift)**: Mengarahkan intent pengguna ke dalam target desain baru di `cloner/direction.md` dengan palet warna OKLCH modern dan varian visual presales.

3. **Tahap 3: Re-Authoring Arketipe Bersih (Dilarang Copy-Paste DOM)**:
   - Menuliskan ulang komponen semantik React 19 / Tailwind CSS v4 dari awal berdasarkan teks verbatim dan token CSS yang diekstrak. Dilarang menyalin tag DOM mentah yang kotor atau stylesheet vendor CMS lama.

4. **Tahap 4: Gerbang Fidelitas Terukur Dual-Probe (`diff`)**:
   - Memvalidasi arketipe menggunakan dua probe wajib:
     * **Probe 1 (Piksel & Tata Letak)**: Membandingkan screenshot render 1440px & 375px untuk mendeteksi distorsi gambar, hilangnya wrap, dan pergeseran tinggi elemen.
     * **Probe 2 (Struktural Konten & Peran Tipografi)**: Mengklasifikasikan elemen berdasarkan computed style + tag (`heading`, `eyebrow`, `cta`+href, `body`, `placeholder`, `aria-label`, ikon) untuk mencegah teks hilang atau tertukar peran.
   - Ambang kelulusan: Pixel diff $\le 1.5\%$ dalam $\le 3$ kalibrasi, 0 node teks yang hilang.

5. **Tahap 5: Triase Permukaan Dinamis & Rollout Bertahap (`migrate`)**:
   - Mengklasifikasikan fitur interaktif (API, form, search, modal dialog, pemutar media) dalam 4 sumbu: Class, Disposition, Reproducibility, dan Status sebelum sintesis kode.
   - Memelihara state machine multi-halaman di `cloner/state.json` dan `cloner/status.jsonl` agar progres migrasi dapat dipause dan diresume tanpa re-tokenisasi ulang.

---


#### Pola Arsitektur NiubiGEO: Bukti Kosmik & Inversi Konversi (https://niubigeo.ai/)
Ketika merekayasa balik atau menyintesis website AI SaaS, alat developer, atau landing page dengan konversi tinggi berbasis arketipe NiubiGEO:
- **Token Obsidian Kosmik**:
  Latar belakang `#080a0f`, panel berlapis `#11141e` & `#181b29`, garis batas 1px `#272b3c`, serta aksen ganda dinamis: Lavender Elektrik `#b7a0ff` (brand/fokus) dan Jade Zamrud `#7ce4b0` (status bukti valid).
- **Hero Konversi Inversi**: Mengganti hero pasif biasa dengan widget diagnostik interaktif (`#product-setup`) langsung di bawah judul. Pengguna langsung memasukkan URL produk tanpa hambatan login awal.
- **Bento Grid Bukti Tindakan**: 4 kartu pembuktian empiris (Sinyal Visibilitas, Akurasi Deskripsi, Sitasi Lintas Platform, serta Rekomendasi Tindakan Prioritas).
- **Navigator Alur 4 Langkah & Kecepatan Sosial Organik**: Tab navigator horizontal serta kartu bukti peringkat GitHub Trending dan Tech Daily yang menggantikan testimoni klise.


#### Aturan Ekstraksi & Rekayasa Balik Hero Kaliber Dribbble
Ketika merekayasa balik landing page modern berbasis tren hero section Dribbble:
1. **Deteksi Tipe Struktural Hero**:
   - *Split 50/50 dengan Perspektif 3D*: Deteksi properti CSS `transform: perspective(...) rotateX(...) rotateY(...)`. Replikasi sudut kemiringan persis dan sertakan chip mikro melayang dengan animasi floating.
   - *Bento Modular di Lipatan Pertama*: Deteksi apakah lipatan hero dibagi menggunakan CSS Grid. Ekstrak fungsi masing-masing kartu bento (kartu judul, kartu live code sandbox, kartu metrik otoritas).
   - *Teks Kinetik Tengah dengan Intipan Lipatan (Fold Peek)*: Deteksi jika bingkai aplikasi memotong batas bawah viewport menggunakan margin negatif (`-mb-28` hingga `-mb-36`) dengan bayangan jatuh terarah.
   - *Utilitas Interaktif*: Deteksi jika widget input fungsional langsung disematkan pada lipatan hero.
2. **Ekstraksi Elemen Taktil Melayang**: Jangan pernah merekayasa balik hero menjadi gambar mati statis. Wajib ekstrak chip interaksi mikro: titik denyut status (`animate-ping`), bukti transaksi (`tabular-nums`), tumpukan avatar pengguna, dan badge pengumuman pill.

### Matriks Orkestrasi & Handoff Skill

| Skill Terkait | Peran & Integrasi Handoff |
|---|---|
| `web-scraper` | Mengambil HTML mentah, CSS, dan Markdown dari URL via Jina Reader / Firecrawl API. |
| `design-system-architect` | Menyusun token visual hasil ekstraksi ke dalam design system enterprise berbasis OKLCH & Radix/Base UI. |
| `ui-ux-pro-max` | Memberikan acuan BM25 visual style, pasangan font Google Fonts, dan checklist aksesibilitas WCAG 2.2. |
| `senior-frontend` | Mengimplementasikan kode komponen React 19 / Next.js 16 App Router siap produksi. |
| `tailwind-expert` | Mengatur konfigurasi Tailwind CSS v4 `@theme` dan utilitas responsif. |

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec website-design-cloner <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | LCP < 1.8s, INP < 100ms, CLS < 0.05, border tegas 1px, radius 3-tier (6px/8px/12px), `tabular-nums`, kontrak interaktif 5-state; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

---

## Referensi Gabungan: `screenshot-to-code-expert`

# screenshot-to-code-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi dengan `modern-web-guidance`, `visual-ui-auditor`, `senior-frontend`, `design-system-architect`, `tailwind-expert`, `ui-ux-pro-max`, `modern-css-native-expert`, `multimodal-spatial-video-cloner`, `website-design-cloner`, `hig`, `svg-animation-motion-expert`, `frontier-ai-models-expert`, dan `anti-slop` untuk menghasilkan kode presisi-piksel, aksesibel, dan siap produksi dari input visual.

### Deskripsi
Alur kerja produksi untuk mentransformasi artefak desain visual (screenshot, ekspor Figma, foto whiteboard, mockup PDF) menjadi kode frontend yang bersih, semantik, dan responsif. Memanfaatkan kemampuan vision native model frontier untuk mengekstrak struktur layout, palet warna, tipografi, jarak, dan pola interaksi — kemudian memetakannya ke design system dan library komponen proyek yang sudah ada.

### Kondisi Pemicu
Aktifkan skill ini ketika:
- Pengguna memberikan screenshot, mockup, atau gambar desain dan meminta "buatkan ini" atau "konversi ke kode."
- Menerjemahkan frame Figma atau aset desain yang diekspor menjadi komponen React, Vue, Svelte, atau HTML/CSS.
- Memprototipi UI dengan cepat dari sketsa tangan atau foto whiteboard.

---

### Konsep Inti & Pola Praktik

#### 1. Pipeline Ekstraksi Multi-Pass
Lima tahap terstruktur: Analisis Struktural, Ekstraksi Design Token, Dekomposisi Komponen, Inferensi Perilaku Responsif, dan Generasi Kode & Penyempurnaan.

#### 2. Strategi Pemetaan Design Token
Jangan pernah menghasilkan nilai warna hex atau piksel ad-hoc. Selalu periksa terhadap design token proyek yang sudah ada. Gunakan `colorDistance()` untuk menemukan kecocokan terdekat.

#### 3. Loop QA Visual
Setelah menghasilkan kode, render dan bandingkan screenshot hasil dengan screenshot asli. Iterasi sampai model melaporkan nol perbedaan material.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
1. **Kontrak Visual Anti-Slop Presisi-Piksel**: UI yang dihasilkan DILARANG KERAS menggunakan teks placeholder ("Lorem ipsum", "Title here") atau komponen dummy palsu. Wajib mereproduksi teks asli, hierarki, angka tabular (`tabular-nums`), border 1px yang tajam, dan palet warna OKLCH sesuai mockup.
2. **Kelengkapan 5-Status Elemen Interaktif**: Setiap komponen interaktif (tombol, input formulir, link, dropdown) yang diekstrak dari mockup visual WAJIB menerapkan kontrak 5-status: default, hover, focus-visible, active/pressed, dan disabled.
3. **HTML Semantik & Batas Bawah Aksesibilitas WCAG 2.2 AA**: Hindari susunan `<div>` bertingkat tanpa makna. Gunakan tag semantik (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`), pembedaan tegas `<button>` vs `<a>`, target sentuh minimal $\ge 44 \times 44\text{ px}$, dan rasio kontras warna $\ge 4.5:1$.
4. **Fluiditas Responsif & Invarian Container Query**: Tata letak dilarang bergantung pada lebar piksel statis yang kaku (`width: 1440px`). Komponen wajib beradaptasi secara fleksibel di seluruh breakpoint (`sm`, `md`, `lg`, `xl`) dan konteks container (`@container`) dengan nol scrollbar overflow horizontal.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Fidelitas Kemiripan Visual**: Skor pencocokan tata letak dan tipografi $\ge 95\%$ terhadap screenshot target.
- **First Contentful Paint (FCP)**: Dampak ukuran bundle komponen $< 100\text{ ms}$ pada FCP awal.
- **Kepatuhan Aksesibilitas AA**: 100% kepatuhan standar rasio kontras dan navigasi keyboard WCAG 2.2 AA.

---

### Praktik Terbaik

1. **Selalu Gunakan Multi-Pass**: Generasi single-pass menghasilkan kode berkualitas rendah.
2. **Petakan ke Design System yang Ada**: Jangan pernah gunakan hex atau piksel hardcode.
3. **Validasi dengan Loop QA Visual**: Render kode dan bandingkan screenshot.
4. **Spesifikasikan Stack Target**: Selalu beritahu model framework, sistem styling, dan library komponen target.
5. **Invarian Pengalihan Ketersediaan (Availability Fallback Invariant)**:
   - Analisis vision primer: Tetapkan **`Gemini 4 Argon/Pro Vision`** dengan pengalihan otomatis (*fallback*) ke **`Gemini 3.8 Flash Vision`** jika Gemini 4 belum aktif atau terkena pembatasan kuota.
   - Penalaran arsitektur/tata letak: Jika menggunakan **`Claude Opus 5.5`**, alihkan secara otomatis ke **`Claude Opus 4.6`**.
   - Tanpa interupsi: Pipeline ekstraksi visual harus segera dieksekusi melalui jalur fallback tanpa galat model tidak ditemukan.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec screenshot-to-code-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

---

## Referensi Gabungan: `multimodal-spatial-video-cloner`

# multimodal-spatial-video-cloner — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Paradigma Kloning Gerak (Pergeseran 2026)
Mockup desain statis atau tangkapan layar hanya menampilkan antarmuka saat diam ($t = 0$). Mereka sama sekali tidak merekam **kurva akselerasi, fisika pegas, resistensi sentuhan, transisi ekspansi, dan pergeseran tata letak**. Ketika pengembang membuat animasi berdasarkan perkiraan kasar (`ease-in-out`), antarmuka yang dihasilkan terasa kaku dan tidak alami.

**Multimodal Spatial Video Cloner** merekayasa balik antarmuka web langsung dari **rekaman layar MP4/WebM dan video spasial**. Dengan memotong frame video pada 60fps, menghitung vektor aliran optik, mengekstrak parameter fisika pegas (*stiffness, damping, mass*), serta memetakan tata letak ke Tailwind CSS v4 dan Framer Motion 12+, sistem ini menghasilkan kode yang presisi 1:1 terhadap rekaman aslinya.

---

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 4/5 - Desain & Sintesis Frontend).
- **Mesin Desain & Animasi**: `svg-animation-motion-expert`, `tailwind-expert`, `senior-frontend`, `design-system-architect`, `modern-css-native-expert`.
- **Kualitas & Kebersihan Visual**: `visual-ui-auditor`, `anti-slop` (Pilar 7), `ui-ux-pro-max`.

---
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `screenshot-to-code-expert`, `website-design-cloner`

### 3 Hukum Utama Rekayasa Balik Video
1. **Analisis Frame 60fps**: Video wajib dibedah pada frekuensi tinggi untuk menangkap titik belok akselerasi yang akurat.
2. **Kepatuhan Angka Tabular (`tabular-nums`)**: Setiap angka yang berputar atau bergerak dalam rekaman wajib dikonversi dengan kelas `tabular-nums`.
3. **Sanitasi Pilar 7**: Jika rekaman sumber menggunakan desain klise (seperti tombol pil berlebih), sistem kloning otomatis menormalkannya ke wadah `rounded-xl` dengan border 1px yang tegas.

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Pemotongan & Sampling Keyframe 60fps**: Rekayasa balik video WAJIB membedah rekaman masukan minimal pada 60fps guna menangkap titik infleksi kurva akselerasi dan deselerasi secara presisi.
- **Pencocokan Parameter Fisika Pegas Harmonik**: Animasi pegas hasil kloning wajib menghitung parameter fisik (kekakuan/stiffness $k \in [180, 500]$, rasio redaman $\zeta \in [0.7, 1.0]$, massa $m$) daripada kurva waktu generik `ease-in-out`.
- **Preservasi Angka Tabular pada Animasi**: Angka rolling counter, saldo finansial, atau statistik animasi dalam video wajib dipetakan dengan gaya eksplisit `tabular-nums` guna mencegah jitter horizontal.
- **Akomodasi Aksesibilitas Reduced-Motion Wajib**: Seluruh komponen animasi hasil kloning wajib dibungkus dengan hook `useReducedMotion()` dari Framer Motion dengan transisi fallback crossfade instan.

### Non-Functional Requirements (NFR)
- **Akurasi Ekstraksi Parameter Pegas**: Presisi fitting estimasi stiffness dan damping $\ge 95\%$.
- **Fluiditas Frame Rate Runtime**: Animasi 60fps/120fps terakselerasi GPU tanpa frame drop.
- **Kepatuhan Aksesibilitas Gerak**: 100% kepatuhan terhadap pedoman sensitivitas gerak WCAG 2.2 AA.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Gemini 4 Pro`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec multimodal-spatial-video-cloner <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |
