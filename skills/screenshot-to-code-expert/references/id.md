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

