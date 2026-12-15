# svg-animation-motion-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Deskripsi
Skill khusus untuk membuat animasi web dan interaksi mikro yang lancar dan berkinerja tinggi. Mencakup manipulasi SVG langsung, animasi berbasis React menggunakan Framer Motion 12+, koreografi timeline lanjutan dengan GSAP 3, CSS Scroll-Driven Animations native, dan View Transitions API.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Invarian Transform Terkomposisi GPU**: Menganimasikan properti layout (`top`, `left`, `margin`, `padding`, `width`, `height`) secara berulang dilarang keras. Animasi harus dieksekusi secara eksklusif pada layer GPU via `transform` (`translate3d`, `scale`, `rotate`) dan `opacity`.
- **Atribut Wajib SVG `viewBox` & Aspect Ratio**: Elemen `<svg>` animasi inline wajib menyertakan atribut `viewBox="0 0 w h"` dan `preserveAspectRatio` untuk memastikan kalkulasi koordinat deterministik serta mencegah pergeseran tata letak (CLS).
- **Kepatuhan Wajib `prefers-reduced-motion`**: Setiap sekuens animasi dengan pergerakan translasi signifikan wajib menyediakan fallback ramah aksesibilitas berbasis `@media (prefers-reduced-motion: reduce)` atau Framer Motion `useReducedMotion()` demi standar WCAG 2.2 AA.
- **Pemisahan Thread Kompositor Scroll**: Animasi scroll wajib memanfaatkan CSS Scroll-Driven Animations natif (`animation-timeline: view()`) atau transformasi berbasis RAF pasif; penggunaan event listener `scroll` unthrottled yang terikat state React dilarang.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **SLA Frame Rate**: Seluruh interaksi mikro dan transisi harus mempertahankan konsistensi 60fps (anggaran $16.6\text{ ms}$) tanpa tersendat di thread kompositor.
- **Ukuran Bundle**: Library animasi harus di-tree-shake dengan ketat agar bobot skrip animasi klien tetap $< 35\text{ KB}$ terkompresi.

### Kondisi Pemicu
- Saat membangun animasi landing page yang kompleks.
- Saat membuat grafik, chart, atau diagram SVG interaktif.
- Saat pengguna meminta interaksi yang "sangat mulus", "mirip Apple", atau "dinamis".
- Saat mengimplementasikan transisi halaman menggunakan View Transitions API native.

### Panduan Arsitektur Inti

#### 1. Framer Motion 12+ (React/Next.js)
Gunakan Framer Motion untuk animasi komponen deklaratif, animasi layout, dan interaksi gestur.
- Hindari memicu pembaruan state React pada setiap frame animasi. Gunakan `useTransform` dan `useScroll` yang beroperasi di luar siklus render React untuk performa 60fps.

#### 2. GSAP 3
Gunakan GSAP untuk urutan timeline yang sangat terkoordinasi atau saat bekerja di luar ekosistem React. Plugin `ScrollTrigger` sangat berguna untuk merangkai aksi kompleks berdasarkan posisi scroll.

#### 3. CSS Scroll-Driven Animations Native
Manfaatkan CSS modern (`animation-timeline: view()`) untuk mengikat animasi ke posisi scroll langsung di compositor thread tanpa JavaScript sama sekali. Ini memberikan performa terbaik untuk efek paralaks dan reveal.

#### 4. Manipulasi SVG
- Selalu optimasi SVG (buang tag tidak perlu) sebelum dianimasikan.
- Gunakan `<clipPath>` dan `<mask>` untuk transisi transisi pengungkapan gambar yang dramatis.

#### 5. Arsitektur Gerak Material Design 3 (M3 Motion) (https://m3.material.io/styles/motion/overview)
Gerak dalam M3 memberikan kontinuitas spasial dan mengarahkan fokus pengguna:
- **Kurva Easing M3**:
  - `emphasized-decelerate` (`cubic-bezier(0.05, 0.7, 0.1, 1.0)`): Digunakan untuk elemen yang masuk ke layar (modal, drawer, sheet) dengan durasi 400ms.
  - `emphasized-accelerate` (`cubic-bezier(0.3, 0.0, 0.8, 0.15)`): Digunakan untuk elemen yang meninggalkan layar dengan durasi 200ms.
  - `standard` (`cubic-bezier(0.2, 0.0, 0, 1.0)`): Digunakan untuk transformasi bentuk dan pergeseran posisi dalam layar dengan durasi 300ms.
- **Pola Transisi M3**:
  - **Container Transform**: Transformasi morphing mulus dari kartu/chip kecil menjadi tampilan detail layar penuh menggunakan `layoutId` pada Framer Motion.
  - **Shared Axis**: Transisi geser sepanjang sumbu X (alur wizard maju/mundur), sumbu Y (pindah level atas/bawah), atau sumbu Z (zoom in/out).
  - **Fade Through**: Penggantian tampilan saat beralih antar destinasi navigasi utama (Bottom Navigation Bar atau Navigation Rail).

#### 6. Arahan Anti-Slop Gerakan & Animasi
Prinsip nol toleransi untuk gerakan web yang fungsional dan berkinerja tinggi:
- **Kepatuhan Mutlak `prefers-reduced-motion`**: Semua animasi WAJIB menghormati preferensi aksesibilitas pengguna (`useReducedMotion()` di Framer Motion, atau `@media (prefers-reduced-motion: reduce)` di CSS).
- **Animasi Khusus Compositor (Bebas Layout Thrashing)**: Hanya animasikan `transform` dan `opacity`. Dilarang menganimasikan `top`, `left`, `width`, `height`, atau `margin` yang memicu re-layout dan lag.
- **Larangan Bouncy Slop Berlebihan**: Hindari efek pegas memantul ekstrem dan kekanak-kanakan pada kontrol tombol/menu. Gunakan kurva easing profesional (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Larangan Loop Tanpa Batas di Luar Layar**: Matikan animasi yang tidak terlihat di viewport menggunakan `IntersectionObserver` untuk mencegah boros baterai dan beban CPU.

#### 7. Mesin Gerak Satu-Jam (*Single-Clock Motion Engine*) Lintas Framework (`gsap.ticker` + Lenis + ScrollTrigger)
Untuk situs berstandar Awwwards pada Next.js, Astro, Vite, maupun SvelteKit, satukan seluruh koreografi di dalam `src/engine/` dengan mematuhi dua invarian mutlak:
1. **Invarian Satu Jam (*One Clock*)**: Lenis smooth scroll, GSAP timeline, ScrollTrigger, shader WebGL, dan napas idle hero semuanya berjalan di atas satu detak **`gsap.ticker`**. Dilarang membuat loop `requestAnimationFrame` terpisah.
2. **Siklus Hidup Router 4-Hook**: `boot(setup)` (sekali saat muat awal dengan loader progres nyata `1.1s–2.6s` yang menunggu `document.fonts.ready` + `img.decode()`) -> `leave()` (berjalan paralel bersama prefetch rute!) -> `cleanup()` (`ctx.revert()` + lepas plane WebGL) -> `enter({ transition, scrollTop })`.
3. **Kontrak Peran Mikro-Interaksi & Napas Idle (`startIdle`)**: Elemen utama (CTA, navigasi, baris indeks proyek) wajib merespons dengan gerakan spasial (*letter roll* `.roll`, *directional pointer fill* `[data-fill]`, *underline draw* `.draw`)—dilarang hanya mengganti warna teks (`colorOnly`). Aktifkan `startIdle()` pada hero agar halaman tetap hidup saat pengguna berhenti melakukan scroll (`idleMotion: true`).

## Integrasi Orkestrasi
- **`modern-web-guidance`**: Mengevaluasi spesifikasi animasi web modern dan API scroll-driven sebelum implementasi.
- **`modern-css-native-expert`**: Menjembatani CSS Scroll-Driven Animations dan native View Transitions Level 2.
- **`ui-ux-pro-max`** dan **`design-system-architect`**: Menghidupkan desain statis dengan ritme waktu yang harmonis.
- **`senior-frontend`**: Mengintegrasikan lapisan animasi deklaratif ke dalam arsitektur React 19 / Next.js 16.
- **`seo`**: Menyeimbangkan transisi landing page yang memukau dengan performa Core Web Vitals (INP/CLS).
- **`anti-slop`**: Menegakkan larangan animasi memantul berlebihan (bouncy slop), kewajiban fallback prefers-reduced-motion, dan animasi khusus compositor.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `glsl-shader-expert`, `webxr-ar-vr-expert`, `website-design-cloner`

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `svg-animation-motion-expert` bersama `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Tolak UI generik: wajibkan kontrak interaktif 5-state, `tabular-nums`, border tegas 1px, serta verifikasi multimodal `vibes visual-audit` sebelum menulis ke disk.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.
