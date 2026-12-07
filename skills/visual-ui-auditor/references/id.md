# visual-ui-auditor — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Direktif Eksekutif & Kebutuhan Audit Visual Multimodal (Pergeseran 2026)
Linter kode berbasis teks (ESLint, Biome, TypeScript) hanya memeriksa sintaksis secara abstrak. Mereka sama sekali buta terhadap **keseimbangan optik, pernapasan tata letak (*spatial breathing room*), elevasi permukaan, dan tabrakan warna**. Sebuah komponen React bisa saja lolos 100% dari galat kompilasi namun secara visual terlihat buruk dan dipenuhi klise AI murahan.

**Visual UI Auditor** menyediakan **Gerbang Kualitas Visual Multimodal** otonom. Dengan merender komponen melalui Playwright, menangkap tangkapan layar beresolusi tinggi, dan memeriksanya menggunakan model vision frontier (Gemini 4 Argon/Pro Vision, Claude Sonnet 5.5 Vision, Muse Wonder), auditor memeriksa setiap piksel terhadap **Pilar 7 Anti-Slop dan 40 Aturan Wajib Anti-Slop (R-01 hingga R-40)** serta menghasilkan rekomendasi perbaikan CSS secara otomatis.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Larangan Tanpa Toleransi Visual Slop**: Menolak keras klise desain murahan AI: gradien biru-ungu generik (`from-blue-600 to-purple-600`), bola cahaya neon buram melayang, kecanduan tombol pil (`rounded-full` pada tombol kotak), dan kartu mengambang tanpa border tegas.
- **Rekonsiliasi Komprehensif Dual-Probe**: Audit visual yang membandingkan implementasi terhadap prototipe/desain wajib mengeksekusi KEDUA probe: probe piksel/layout DAN probe struktural peran konten (`heading`, `eyebrow`, `cta`, `body`); diff visual sepihak yang mengabaikan peran konten dilarang keras.
- **Invarian Sitasi Berbasis Bukti**: Setiap temuan audit wajib mencantumkan bukti pengukuran nyata, pengamatan tangkapan layar, atau ID Tegangan Brand formal (`T-*`); klaim subjektif tanpa data pengukuran dilarang.
- **Verifikasi Preservasi Teks Verbatim**: Setiap audit wajib memastikan tidak ada copywriting yang dihilangkan, dikarang, atau dihalusinasikan secara diam-diam terhadap spek sumber.
- **Kontrak Border 1px Tegas & Tiga Tingkat Radius**: Setiap kartu, kontainer, dan elemen input wajib memiliki border 1px tegas (`border border-neutral-200/80 dark:border-neutral-800`) dengan tiga tingkatan radius (`rounded-lg` untuk kontrol, `rounded-xl` untuk kartu, `rounded-2xl` untuk modal).
- **Standar Kontras & Touch Target WCAG 2.2 AA**: Teks wajib memenuhi rasio kontras minimum ($\ge 4.5:1$ untuk teks biasa, $\ge 3:1$ untuk judul besar). Kontrol interaktif wajib memiliki area sentuh fisik minimal $44 \times 44\text{ px}$ (`min-h-[44px] min-w-[44px]`).
- **Angka Tabular & Anti-Gemetar**: Seluruh nilai finansial dinamis, stempel waktu, dan penghitung metrik wajib mendeklarasikan `tabular-nums` (`font-variant-numeric: tabular-nums`) untuk mencegah pergeseran layout horizontal saat rendering cepat.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Standar Skor Audit Visual**: Komponen wajib mencapai skor gabungan $\ge 90/100$ pada checklist audit visual 7-domain sebelum rilis produksi.
- **Gerbang Presisi Dual-Probe**: Selisih piksel tersambung (*stitched pixel diff*) $\le 1.5\%$ pada viewport 1440px dan 375px dengan 0 node struktural yang hilang (`heading`, `eyebrow`, `cta`, `body`).
- **Latensi Inferensi Visual**: Inspeksi tangkapan layar multimodal dan generasi rubrik harus selesai dalam $< 4.0\text{ detik}$.

---

### Integrasi Orkestrasi
- **Orkestrator Hulu**: Beroperasi di bawah arahan `brainstorming` dan `zero-to-prod-orchestrator` (Fase 5/6 - Perakitan Frontend & QA).
- **Standar Desain & Anti-Slop**: `anti-slop` (40 Aturan Wajib Anti-Slop R-01 s.d. R-40, Pilar 7 Kerajinan UI Berdaulat), `design-system-architect`, `tailwind-expert`, `modern-css-native-expert`.
- **Pengujian E2E & Tangkapan Layar**: `e2e-testing-expert`, `browser-automation-expert`, `screenshot-to-code-expert`.
- **Aksesibilitas & Kepatuhan Visual**: `accessibility-testing-expert`, `ui-ux-pro-max`, `hig`.

---

### Matriks Audit UI Multimodal 7-Domain (Standar Kanonikal Antislop UI)
1. **Kerajinan Visual & Warna**:
   - Border 1px tegas pada kontainer/kartu (`border border-neutral-200/80 dark:border-neutral-800`). Bayangan tebal mengambang tanpa batas dilarang.
   - Skala radius 3-tingkat: 8px kontrol, 12px kartu, 16px modal. Tombol pil (`rounded-full`) pada tombol aksi standar dilarang keras.
   - Dilarang memakai gradien ungu-biru AI murah (`from-blue-600 to-purple-600`) dan bola neon blur.
   - Hindari tumpukan glassmorphism berlebihan (`backdrop-blur-md`).
2. **Tata Letak & Irama Spasial**:
   - Tolak grid bento yang dipaksakan dan kartu fitur duplikat 3-kolom tanpa hierarki nyata.
   - Jaga ruang bernapas (`py-16 md:py-24`) alih-alih margin sempit yang seragam.
   - Larangan baris logo mitra palsu dengan nama fiktif buatan AI.
3. **Pembersihan Elemen Dekoratif**:
   - Nol emotikon sparkle (✨), bintang generik, atau ilustrasi blob tanah liat 3D yang mengambang tanpa makna.
   - Hapus panah buntut pada tombol standar (`Mulai Sekarang →`).
   - Bersihkan titik radar palsu (`animate-ping` pada lencana statis tanpa koneksi WebSocket aktif).
4. **Alur Navigasi & Struktur**:
   - Nol tautan mati (`href="#"`). Gunakan tautan jangkar nyata atau elemen tombol interaktif.
   - Kontrak 5-state wajib untuk seluruh kontrol interaktif (`default`, `hover`, `active`, `focus-visible`, `disabled`).
5. **Fidelitas Aplikasi & Dashboard**:
   - Hindari kartu statistik dengan metrik fiktif ("+24.5% vs bulan lalu" pada data statis).
   - Pastikan grafik memiliki sumbu yang jelas, tooltip domain yang bermakna, dan data tabular yang nyata.
6. **Keanggunan Gerak & Interaksi**:
   - Larangan animasi loop abadi tanpa henti pada tombol statis (`animate-pulse`, `animate-bounce`).
   - Wajib menghormati preferensi aksesibilitas pengguna via `prefers-reduced-motion`.
7. **Performa & Web Baseline (Anti-Slop R-40)**:
   - Wajib menyertakan dimensi eksplisit atau rasio aspek pada media (`aspect-video`, `w-full h-auto`) untuk mencegah CLS.
   - Wajib menyertakan `tabular-nums` pada angka moneter, harga, persentase, dan tanggal.
   - Kepatuhan kontras WCAG 2.2 AA: minimal 4.5:1 untuk teks dan 3:1 untuk judul besar.

---

### Kerangka Kerja Audit Berbasis Bukti 7-Dimensi & Mesin Dual-Probe Adobe Stardust

Mengintegrasikan metodologi teruji dari **Adobe Stardust**, auditor meningkatkan pengujian screenshot komponen menjadi kartu skor (*scorecard*) modernisasi seluruh situs berbasis bukti empiris.

#### 1. Kerangka Kerja Audit Berbasis Bukti 7-Dimensi
Setiap audit website atau antarmuka mengevaluasi 7 dimensi komplementer. Setiap temuan wajib mencantumkan bukti pengukuran nyata atau ID Tegangan Brand (`T-*`):

| Dimensi Audit | Instrumen & Metode Pengukuran | Ambang Kegagalan | Tindakan Remediasi |
|---|---|---|---|
| **1. Desain & Tegangan Brand** | Audit gaya visual + inconsistency register | Deviasi layout tanpa sitasi atau tegangan `T-*` | Harmonisasi ke token OKLCH 60-30-10 dan border 1px tegas |
| **2. Performa & CWV** | Core Web Vitals sebelum & sesudah | LCP > 2.5s, INP > 200ms, CLS > 0.1 | Muat gambar hero pertama secara eager (`loading="eager"`), font swap |
| **3. SEO & Teknis** | Canonical, sitemap, robots, redirects | Canonical hilang, redirect berulang | Hasilkan canonical URL, sitemap, dan lokalisasi path internal |
| **4. Visibilitas LLM & AI-Search** | Parser HTML server-rendered + `llms.txt` | Fakta penting terperangkap di bundle JS | Render klaim inti di server, publikasikan `/llms.txt` dan skema JSON-LD |
| **5. Aksesibilitas (a11y)** | axe-core + aturan WCAG 2.2 AA | Kontras < 4.5:1, target sentuh < 44px, landmark hilang | Deklarasikan `<main>` semantik, perbaiki kontras, beri label aksesibel |
| **6. Fidelitas Konten** | Buku besar hitungan kata verbatim per halaman | Teks copywriting terbuang atau dihalusinasikan | Preservasi teks asli secara verbatim; catat setiap perubahan di register |
| **7. Pengiriman Platform** | Inspeksi komponen modular | Stylesheet monolitik 10.000 baris | Tulis ulang menjadi komponen React 19 / Tailwind v4 modular |

#### 2. Mesin Rekonsiliasi Dual-Probe Komplementer (`diff`)
Untuk memastikan kode hasil bangun cocok dengan prototipe/desain target, auditor menjalankan dua probe komplementer secara simultan. Menjalankan salah satu saja memberikan hasil keliru "tampak bagus":

```
┌────────────────────────────────────────────────────────────────────────┐
│              MESIN REKONSILIASI DUAL-PROBE KOMPLEMENTER                │
├──────────────────────────────────┬─────────────────────────────────────┤
│    PROBE 1: DIFF PIKSEL / LAYOUT │   PROBE 2: DIFF STRUKTURAL KONTEN   │
├──────────────────────────────────┼─────────────────────────────────────┤
│ • Gambar terdistorsi / melar     │ • Heading hilang / tertukar peran   │
│ • Wrapper max-width terlepas     │ • Eyebrow atau teks paragraf hilang │
│ • Render komponen kosong / gagal │ • Tombol CTA hilang atau salah arah │
│ • Pembalikan warna surface/latar │ • Perbedaan font-face ter-render    │
│ • Pergeseran tinggi atau padding │ • Atribut aria-label / title hilang │
└──────────────────────────────────┴─────────────────────────────────────┘
```

- **Klasifikasi Inventaris Struktural**: `Probe 2` membedah DOM berdasarkan **computed style + tag** menjadi peran terurut: `eyebrow` (tracking-wider kapital), `heading` (h1-h6 font-bold), `cta` (button/anchor + href), dan `body`. Jika eyebrow pada prototipe berubah menjadi paragraf biasa di hasil build, probe struktural akan langsung menandainya sebagai kegagalan meskipun piksel sekilas tampak serupa.

---

### Blueprint Implementasi Produksi

#### Blueprint 1: Mesin Audit UI Multimodal (`engine/visual-ui-auditor.ts`)
```typescript
import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import fs from 'node:fs/promises';

export const SkemaPelanggaranVisual = z.object({
  kategori: z.enum([
    'TOMBOL_PIL_BERLEBIHAN',
    'BORDER_1PX_HILANG',
    'ANGKA_TABULAR_HILANG',
    'GRADIEN_AI_KLISE',
    'CACAT_KONTRAS',
    'KETIDAKSEIMBANGAN_SPASIAL',
    'MEDIA_TANPA_UKURAN_CLS',
    'TITIK_STATUS_PALSU',
    'ANIMASI_LOOP_ABADI',
    'TAUTAN_MATI_AKSESIBILITAS',
  ]),
  deskripsi: z.string(),
  selektorElemen: z.string(),
  saranPerbaikanTailwind: z.string(),
  tingkatKeparahan: z.enum(['KRITIS', 'PERINGATAN', 'SARAN']),
});

export const SkemaKartuSkorVisual = z.object({
  skorKeseluruhan: z.number().min(0).max(100),
  kepatuhanPilar7: z.boolean(),
  lolosWcagAa: z.boolean(),
  ringkasan: z.string(),
  pelanggaran: z.array(SkemaPelanggaranVisual),
  patchKodePerbaikan: z.string().optional(),
});

export type KartuSkorVisual = z.infer<typeof SkemaKartuSkorVisual>;

export class VisualUiAuditorId {
  public static async auditScreenshot(
    jalurScreenshot: string,
    kodeSumberKomponen?: string
  ): Promise<KartuSkorVisual> {
    const bufferGambar = await fs.readFile(jalurScreenshot);
    const gambarBase64 = bufferGambar.toString('base64');

    const promptAudit = [
      'Anda adalah Master Visual UI Auditor yang menegakkan Anti-Slop Pilar 7 dan Aturan R-01 hingga R-40.',
      'Analisis screenshot antarmuka web yang diberikan dengan ketelitian piksel tinggi pada 7 domain visual utama.',
      '',
      'KRITERIA PEMERIKSAAN:',
      '1. Border 1px Tegas: Pastikan seluruh kartu dan kontainer memiliki border 1px yang nyata.',
      '2. Larangan Tombol Pil: Tandai tombol persegi panjang yang memakai rounded-full.',
      '3. Angka Tabular: Pastikan harga, kuantitas, dan tanggal menggunakan tabular-nums.',
      '4. Larangan Klise AI: Tandai gradien ungu-biru murah, efek neon blur orb, dan blob 3D tak bermakna.',
      '5. Performa & Media: Pastikan gambar memiliki aspect-ratio/dimensi untuk mencegah CLS (R-40).',
      '6. Animasi Bersih: Larang animasi loop abadi pulse/bounce pada tombol statis.',
      '7. Hierarki Spasial: Periksa keselarasan padding, kontrak 5-state, dan kontras WCAG 2.2 AA.',
      '',
      kodeSumberKomponen ? `KODE SUMBER KOMPONEN:\n${kodeSumberKomponen}` : '',
    ].join('\n');

    // Invarian: Jika Gemini 4 Pro belum tersedia/unprovisioned, alihkan ke Gemini 3.8 Flash secara otomatis
    try {
      const hasil = await generateObject({
        model: google('gemini-4-pro'),
        schema: SkemaKartuSkorVisual,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: promptAudit },
              {
                type: 'image',
                image: `data:image/png;base64,${gambarBase64}`,
              },
            ],
          },
        ],
      });

      return hasil.object;
    } catch (kesalahan) {
      console.warn('[VisualUiAuditorId] Gemini 4 Pro tidak tersedia. Mengalihkan ke Gemini 3.8 Flash:', kesalahan);
      const hasilCadangan = await generateObject({
        model: google('gemini-3.8-flash'),
        schema: SkemaKartuSkorVisual,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: promptAudit },
              {
                type: 'image',
                image: `data:image/png;base64,${gambarBase64}`,
              },
            ],
          },
        ],
      });

      return hasilCadangan.object;
    }
  }
}
```

---

### Panduan Praktik Terbaik

1. **Jadikan Gerbang Kualitas Otomatis**: Integrasikan pengujian tangkapan layar Playwright ke alur CI/CD agar setiap PR yang memuat perubahan visual diverifikasi sebelum rilis.
2. **Prioritaskan Angka Tabular**: Selalu sertakan utilitas `tabular-nums` pada komponen tabel finansial, dashboard transaksi, dan penghitung mundur.
3. **Patuhi Batas Skor Minimum 90**: Tolak kode yang memiliki skor visual < 90 atau melanggar aturan border 1px dan larangan tombol pil.
4. **Pencegahan CLS & Media**: Selalu sediakan rasio aspek (`aspect-video` atau dimensi eksplisit) pada seluruh tag gambar untuk memenuhi aturan R-40.
5. **Protokol Fallback Ketersediaan**: Jika Gemini 4 Pro Vision belum terpasang atau mengalami pembatasan kuota, audit visual dialihkan secara otomatis ke Gemini 3.8 Flash Vision tanpa menghentikan pipeline CI.

---

### Protokol Juri Buta Awwwards (`/jury`) & CLI QA Browser Mandiri
Penilaian mandiri (*self-grading*) oleh agen yang membaca `DESIGN.md` miliknya sendiri terbukti bias optimis sebesar **1.5–2.5 poin**. Untuk mengaudit situs secara objektif setara panel juri Awwwards, jalankan skrip QA mandiri di `skills/visual-ui-auditor/scripts/` lalu serahkan hasilnya ke **Subagen Kritikus Buta (*Blind Critic*)** yang **HANYA** menerima tangkapan layar `.shots/` dan laporan telemetri (`report.json`, `summary.json`, `audit.txt`) tanpa akses ke `DESIGN.md` maupun kode sumber.

1. **Perintah Eksekusi Pipeline QA & Aset Mandiri**:
   - `node skills/visual-ui-auditor/scripts/shoot.mjs http://localhost:4321 --out .shots --crawl --nav`: Tangkapan layar seluruh rute pada viewport desktop (`1440x900`), tablet (`768x1024`), dan mobile (`390x844` dengan throttling CPU 4x + jaringan 4G lambat), uji *pixel-diff* status hover (`h-NN-rest` vs `h-NN-hover`), uji fokus keyboard (`k-01-focus.png`), dan uji `prefers-reduced-motion` (`r-00.png`).
   - `node skills/visual-ui-auditor/scripts/audit.mjs http://localhost:4321 > .shots/audit.txt`: Audit struktural DOM, skala tipografi, kontras WCAG, SEO, serta pelanggaran `axe-core`.
   - `node skills/visual-ui-auditor/scripts/og.mjs http://localhost:4321 public/og.png`: Render kartu Open Graph `1200x630` langsung dari hero halaman aktif (`?og`).
   - `node skills/visual-ui-auditor/scripts/font.mjs` & `photos.mjs`: Unduh font variabel kurasi (`.woff2` self-hosted) dan hasilkan set foto responsif AVIF/WebP (`640w`, `1280w`, `1920w`).
2. **Rumus Bobot Juri Awwwards & Kalibrasi**:
   - **Skor Akhir Tertimbang**: `0.4 * Design + 0.3 * Usability + 0.2 * Creativity + 0.1 * Content` ditambah rata-rata 6 kriteria Developer (*Semantics/SEO, Animations/Transitions, Accessibility, WPO, Responsive, Markup/Meta-data*).
   - **Kalibrasi Empiris**: `Estimasi Skor Juri = Skor Kritikus Buta + 1.1` (Honorable Mention: `6.5–7.1`, Site of the Day / SOTD: `7.2+`). Situs siap rilis wajib mencapai skor mentah Kritikus Buta `>= 7.5` dengan `glHidden: []`, `colorOnly: false` pada target utama, `reduced.hiddenText === 0`, dan `idleMotion: true`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / Medium / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec visual-ui-auditor <audit|eval|verify|generate|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_visual_audit`, `vibes_ast_query`, `vibes_verify_gate`, `vibes_visual_heal` |
| **Invarian NFR & Anti-Slop** | LCP < 1.8s, INP < 100ms, CLS < 0.05, border tegas 1px, radius 3-tier (6px/8px/12px), `tabular-nums`, kontrak interaktif 5-state; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

