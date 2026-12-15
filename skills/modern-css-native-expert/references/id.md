# modern-css-native-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Tujuan & Gambaran Umum
Panduan rekayasa tingkat produksi untuk memanfaatkan **Fitur CSS Native Modern (Standar 2026)** yang menggantikan pustaka JavaScript berukuran besar dengan fitur asli browser. Mencakup **CSS Anchor Positioning API** untuk tooltip dan popover, **`@starting-style`** untuk animasi masuk dan keluar yang mulus pada elemen *top-layer* (`<dialog>`, `popover`), **View Transitions API Level 2**, **Container Queries (`@container`)**, dan selektor relasional **`:has()`**.

### Kemampuan Utama
1. **CSS Anchor Positioning**: Menghapus ketergantungan pada pustaka seperti Floating UI atau Popper.js. Mengikat tooltip, menu, dan popover ke tombol pemicu secara native dengan pembalikan posisi otomatis (`position-try-fallbacks`).
2. **Animasi Mulus Top-Layer**: Menganimasikan dialog dari status `display: none` ke tampil menggunakan `@starting-style` dan `transition-behavior: allow-discrete`.
3. **Container Queries (`@container`)**: Desain responsif berbasis ukuran kontainer induk, bukan lebar layar viewport.
4. **Selektor Relasional `:has()`**: Menata gaya elemen induk berdasarkan status elemen anak di dalamnya tanpa membutuhkan *state* JavaScript.
5. **Nesting Native & `@layer`**: Mengatur hierarki gaya CSS tanpa alat build dan mengontrol urutan spesifisitas secara terstruktur.

---

### Resep Implementasi Produksi

#### Resep 1: Anchor Positioning Murni untuk Menu Dropdown (Tanpa JavaScript)
```css
/* Definisikan tombol pemicu sebagai jangkar (anchor) */
.tombol-pemicu {
  anchor-name: --jangkar-menu;
}

/* Hubungkan menu popover ke tombol pemicu */
.menu-dropdown {
  position: fixed;
  position-anchor: --jangkar-menu;
  
  /* Posisikan di bawah tombol pemicu */
  top: anchor(bottom);
  left: anchor(left);
  margin-top: 8px;

  /* Balik posisi ke atas jika terpotong batas layar */
  position-try-fallbacks: flip-block;
}
```

#### Resep 2: Animasi Modal `<dialog>` dengan `@starting-style`
```css
dialog {
  opacity: 0;
  transform: scale(0.95) translateY(10px);
  transition: opacity 0.25s ease-out, transform 0.25s ease-out, display 0.25s allow-discrete;
}

dialog[open] {
  opacity: 1;
  transform: scale(1) translateY(0);
}

@starting-style {
  dialog[open] {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
}

dialog::backdrop {
  background-color: rgb(0 0 0 / 0%);
  transition: background-color 0.25s ease-out, display 0.25s allow-discrete;
}

dialog[open]::backdrop {
  background-color: rgb(0 0 0 / 50%);
}

@starting-style {
  dialog[open]::backdrop {
    background-color: rgb(0 0 0 / 0%);
  }
}
```

---

### Checklist Implementasi
- [ ] Ganti library positioning pihak ketiga dengan CSS `anchor-name` dan `position-anchor`.
- [ ] Gunakan `@starting-style` dan `transition-behavior: allow-discrete` untuk animasi modal tanpa jeda JavaScript.
- [ ] Gunakan `@container` pada komponen reusable agar adaptif di semua layout.
- [ ] Tata arsitektur CSS menggunakan `@layer base, components, utilities;`.

#### Resep 5: Overlay Top-Layer Material Design 3 (M3) dengan Easing Emphasized
Implementasikan dialog M3 dan modal bottom sheet secara native menggunakan `<dialog>` dan `@starting-style` dengan kurva Emphasized Decelerate M3 (`cubic-bezier(0.05, 0.7, 0.1, 1.0)`):
- Hubungkan token bentuk M3 (`--md-sys-shape-corner-extra-large: 28px`) dan surface container (`--md-sys-color-surface-container-high`).
- Backdrop scrim M3 transparan bertransisi halus ke opasitas 32% hitam (`rgb(0 0 0 / 32%)`).

## Integrasi Orkestrasi
Terintegrasi erat dengan skill berikut:
- **`modern-web-guidance`**: Tool pendamping utama untuk menelusuri standar terbaik CSS native modern (`npx -y modern-web-guidance@latest search "<query>"`).
- **`design-system-architect`**: Menyuplai definisi token headless dan hierarki kontainer permukaan.
- **`tailwind-expert`**: Menjembatani primitif CSS native dengan direktif `@theme` dan utilitas dinamis Tailwind v4.
- **`visual-ui-auditor`**: Memvalidasi transisi top-layer yang halus, indikator fokus, dan stabilitas tata letak.
- **`anti-slop`**: Menghilangkan polyfill JavaScript yang tidak diperlukan dan pembungkus div-soup.
- **`senior-frontend`**: Mengintegrasikan fitur CSS native ke dalam arsitektur React 19 / Next.js 16.

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Anchor Positioning Native**: Tooltip, menu mengambang, dan popover WAJIB memanfaatkan CSS Anchor Positioning (`anchor-name`, `position-anchor`, `position-try-fallbacks`) tanpa mengimpor pustaka JavaScript pihak ketiga (Popper, Floating UI).
- **Invarian Transisi Top-Layer Diskrit**: Transisi buka/tutup modal dialog dan popover wajib menggunakan `@starting-style` dan `transition-behavior: allow-discrete` untuk menganimasikan elemen dari status `display: none` tanpa hack JavaScript `setTimeout`.
- **Isolasi Komponen Container Query**: Komponen sistem desain yang dapat digunakan kembali wajib mengandalkan container query (`@container`) untuk penyesuaian tipografi dan layout, menghindari media query viewport kaku (`@media (min-width: ...)`).
- **Hierarki Lapisan Kaskade Ketat (`@layer`)**: Lembar gaya CSS terpadu wajib mendeklarasikan lapisan kaskade eksplisit (`@layer base, components, utilities;`) guna mengeliminasi perang `!important` dan memastikan spesifisitas terprediksi.

### Non-Functional Requirements (NFR)
- **Fluiditas Animasi**: Transisi terakselerasi perangkat keras 60fps/120fps.
- **Zero Runtime Overhead**: 0 kilobyte JavaScript runtime yang dipakai untuk kalkulasi posisi tooltip/popover.
- **Kepatuhan Standar Browser**: 100% kepatuhan terhadap baseline platform web modern.

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `modern-css-native-expert` bersama `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Tolak UI generik: wajibkan kontrak interaktif 5-state, `tabular-nums`, border tegas 1px, serta verifikasi multimodal `vibes visual-audit` sebelum menulis ke disk.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.
