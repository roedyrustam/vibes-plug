# solidjs-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Deskripsi
Panduan ahli untuk SolidJS 2 dan SolidStart, framework reaktif tanpa overhead Virtual DOM. Mencakup primitif reaktivitas *fine-grained* (`createSignal`, `createMemo`, `createEffect`), pohon state reaktif (`createStore`), pencegahan hilangnya reaktivitas (penggunaan `mergeProps` dan `splitProps`), fungsi server SolidStart (`"use server"`), streaming SSR, dan pola rendering antarmuka berkecepatan tinggi.

### Kondisi Pemicu
- Membangun aplikasi web dengan tuntutan performa ekstrem di mana proses rekonsiliasi Virtual DOM menjadi beban (*bottleneck*).
- Memilih SolidJS atau SolidStart untuk dashboard analitik real-time atau terminal data streaming.
- Migrasi kode dari React ke SolidJS dengan pemisahan batas reaktivitas yang benar.
- Mengembangkan komponen dengan sistem desain Tailwind CSS v4.

### 3 Hukum Utama Reaktivitas SolidJS
1. **Fungsi Komponen Hanya Dijalankan Sekali**: Berbeda dari React yang mengeksekusi ulang seluruh fungsi komponen saat state berubah, SolidJS hanya menjalankan fungsi komponen satu kali saat inisialisasi. Jangan taruh *side-effect* langsung di badan fungsi; gunakan `createEffect` atau `onMount`.
2. **Jangan Pernah Melakukan Destrukturisasi Props**: Menulis `const { nama } = props` akan memutus getter reaktif. Selalu gunakan `props.nama`, `mergeProps(defaultProps, props)`, atau `splitProps`.
3. **Gunakan Komponen Kontrol Bawaan**: Gunakan `<Show>` dan `<For>` alih-alih `&&` atau `.map()` agar DOM node dapat digunakan kembali secara optimal tanpa rekonsiliasi ulang.

### Contoh Pelestarian Reaktivitas Props

```tsx
// src/components/UserCard.tsx
import { mergeProps, splitProps } from 'solid-js';

interface CardProps {
  name: string;
  role?: string;
  class?: string;
}

export function UserCard(rawProps: CardProps) {
  // Gabungkan nilai default tanpa merusak reaktivitas
  const props = mergeProps({ role: 'Member' }, rawProps);
  
  // Pisahkan styling class dari data bisnis
  const [local, others] = splitProps(props, ['class']);

  return (
    <div class={`rounded-lg border p-4 ${local.class || ''}`} {...others}>
      <h3 class="font-bold">{props.name}</h3>
      <p class="text-sm text-slate-500">{props.role}</p>
    </div>
  );
}
```

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
1. **Invarian Larangan Destruktur Props**: DILARANG KERAS melakukan destruktur props pada tanda tangan komponen atau badan fungsi (`const { count } = props` dilarang). Selalu akses `props.count` atau gunakan `mergeProps(defaultProps, props)` / `splitProps(props, [...])` untuk mempertahankan proxy signal fine-grained dan mencegah hilangnya reaktivitas.
2. **Primitif Alur Kontrol Khusus vs Map/Ternary**: Selalu gunakan primitif bawaan Solid `<For>`, `<Index>`, `<Show>`, dan `<Switch>` untuk rendering DOM. Dilarang: `items.map(...)` atau ternary bertingkat yang menghancurkan efisiensi rekonsiliasi DOM.
3. **Keamanan Eksekusi Komponen Satu-Kali**: Komponen Solid dieksekusi hanya sekali saat instansiasi. JANGAN PERNAH menempatkan efek samping mutasi state reaktif langsung di badan fungsi utama. Seluruh mutasi, langganan data, atau timer wajib berada di dalam `createEffect`, `onMount`, atau event handler.
4. **Invarian Batas Server SolidStart**: Fungsi yang mengakses secret server, database, atau variabel privat wajib menyertakan direktif eksplisit `'use server'` atau diletakkan dalam berkas rute server-only (`*.server.ts`), mencegah kebocoran data rahasia ke bundle browser klien.

#### Non-Functional Requirements (NFR) Khusus Domain
- **Overhead Nol VDOM**: Latensi pembaruan DOM langsung $< 2\text{ ms}$ begitu nilai signal berubah.
- **Ukuran Bundle Mikro**: Ukuran bundle klien $< 15\text{ KB}$ gzipped untuk runtime reaktivitas inti.
- **Frame Rate Rendering**: 60fps locked stabil selama streaming perubahan sinyal frekuensi tinggi secara real-time.
