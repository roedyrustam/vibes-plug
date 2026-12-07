# rust-programming-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi bersama skill domain:
- **Sistem, Desktop & WASM**: `tauri-expert` (IPC aplikasi desktop native & handler perintah asinkron), `wasm-edge-computing-expert`, dan `ephemeral-wasm-sandbox-executor` untuk isolasi sandbox in-memory berlatensi rendah serta batas memori linear zero-copy.
- **Backend & API**: `api-design-expert` (Axum 0.8 REST & tonic gRPC), `database-orm-expert` (async SQLx & SeaORM), dan `fullstack-expert` untuk arsitektur sistem polyglot.
- **Kualitas & Pengujian**: `autonomous-tdd-debugger`, `property-mutation-testing-expert`, `e2e-testing-expert`, dan `anti-slop` untuk eksekusi `cargo test`, verifikasi SQL saat kompilasi, dan penanganan error tanpa panic (`Result<T, E>` tanpa `.unwrap()` sembrono).
- **Verifikasi Formal**: `formal-spec-z3-verifier` dan `formal-theorem-verifier-lean4` untuk pembuktian invarian state, kelengkapan mesin type-state, dan keamanan batas memori.
- **Orkestrator Utama**: `brainstorming` dan `zero-to-prod-orchestrator` (Fase 4: Backend & APIs).

### Deskripsi
Panduan teknis mendalam pengembangan Rust tingkat ahli untuk membangun sistem, perkakas CLI, layanan mikro asinkron, dan modul WebAssembly yang aman memori serta berkinerja tinggi. Mengintegrasikan secara komprehensif buku panduan resmi **The Rust Programming Language (The Book)** dengan riset kognitif empiris dari **Brown University Interactive Rust Book (Model Konseptual Kepemilikan & Izin Sensitif-Alur)**, edisi modern **Rust 2024 (v1.88+)**, runtime asinkron **Tokio**, framework web **Axum 0.8**, serta akses database terverifikasi waktu kompilasi **SQLx**.

### Kondisi Pemicu
- Menulis kode tingkat sistem atau layanan jaringan yang menuntut keamanan memori mutlak dan abstraksi tanpa biaya (*zero-cost abstractions*).
- Menganalisis dan menuntaskan konflik peminjaman (*borrow-checker*), masa hidup (*lifetimes*), atau aliasing menggunakan model izin Brown University.
- Menerapkan transisi state terverifikasi waktu kompilasi menggunakan **Pola Type-State**.
- Membangun layanan HTTP REST atau WebSocket berkecepatan tinggi dengan **Axum 0.8**.
- Merancang alur konkuren multithread asinkron dengan runtime **Tokio** tanpa resiko deadlock.
- Merancang lapisan akses basis data type-safe dengan SQL terverifikasi waktu kompilasi memakai **SQLx**.
- Membangun utilitas CLI produksi menggunakan derive macro deklaratif pada **Clap v4**.
- Mengembangkan backend desktop **Tauri v2** atau mengkompilasi pustaka ke **WebAssembly (WASM)**.

---

### 1. Model Konseptual Ownership & Izin (Framework Brown University)

Mengadopsi riset kognitif empiris dari Laboratorium Rekayasa Kognitif Brown University (*OOPSLA: "A Grounded Conceptual Model for Ownership Types in Rust"*), sistem pemeriksa peminjaman (*borrow checker*) Rust bekerja dengan mengevaluasi **izin sensitif-alur (flow-sensitive permissions) pada setiap path memori ($\pi$)**:

```
Hierarki Ekspresi Path Memori (π):
├── Path Variabel:       x
├── Path Dereferensi:   *ptr
├── Path Field Struct:  record.field
└── Path Irisan/Array:  slice[i]

Empat Izin Sensitif-Alur (Permissions):
├── Read  (R): Izin membaca atau menyalin data dari path
├── Write (W): Izin memutasi nilai data langsung di tempat
├── Own   (O): Izin memindahkan (move) data atau menghapus alokasi (drop)
└── Flow  (F): Izin mengembalikan referensi atau meloloskannya ke luar scope fungsi
```

#### Transisi Izin Sepanjang Siklus Hidup Peminjaman:
| Operasi | Path `x` (Pemberi Pinjaman) | Referensi `y` (Peminjam) | Dereferensi `*y` |
| :--- | :--- | :--- | :--- |
| `let mut x = ...;` | Terinisialisasi: `{R, W, O}` | — | — |
| `let y = &x;` (Pinjam Bersama) | Kehilangan `W, O` ➔ `{R}` | `{R, O}` | `{R}` |
| `let y = &mut x;` (Pinjam Eksklusif) | Kehilangan `R, W, O` ➔ `{}` (Karantina Total) | `{R, O}` | `{R, W}` |
| `let z = &mut *y;` (Reborrow) | Tetap terisolasi `{}` | Kehilangan `R, W, O` ➔ `{}` | Kehilangan `{R, W}` ➔ `{}` |
| Penggunaan Terakhir `y`/`z` (NLL) | Pulih `{R, W, O}` | Dihapus | Nonaktif |

---

### 2. Matriks Keputusan 4 Langkah Diagnostik Borrow-Checker Brown

Ketika kompiler memunculkan galat peminjaman memori, riset membuktikan bahwa mencoba-coba perubahan secara acak hanya melahirkan arsitektur kode yang rapuh. Terapkan matriks keputusan 4 cabang sistematis ini:

1. **Kasus 1: Mengakses Path yang Sedang Dikarantina**:
   - *Masalah*: Membaca atau menulis ke variabel `x` saat referensi aktif `y = &x` atau `y = &mut x` masih digunakan.
   - *Solusi*: Geser operasi pada `x` ke baris setelah pemakaian terakhir `y` (memanfaatkan Non-Lexical Lifetimes), atau salin nilai independen melalui kloning jika kedua data harus hidup bersamaan.
2. **Kasus 2: Mutasi Koleksi Saat Melakukan Penelusuran (Iterator Invalidation)**:
   - *Masalah*: Menambahkan atau menghapus elemen vektor saat sedang melakukan iterasi referensi elemennya (`for item in &vec { vec.push(...) }`).
   - *Solusi*: Pisahkan menjadi dua tahap. Tahap A: kumpulkan indeks atau nilai filter ke dalam buffer lokal. Tahap B: lakukan pembaruan pada koleksi berdasarkan isi buffer, atau gunakan metode bawaan `retain()` / `retain_mut()`.
3. **Kasus 3: Pemisahan Path Terputus (*Disjoint Path Splitting*)**:
   - *Masalah*: Borrow checker memahami bahwa field struct berbeda merupakan path independen (`&mut s.field_a` dan `&mut s.field_b` sah bersamaan), namun menganggap pengindeksan array/vektor (`v[0]` dan `v[1]`) berasal dari satu path induk bersama `v[*]`.
   - *Solusi*: Gunakan fungsi pemisah standar seperti `slice.split_at_mut(mid)`, iterator potongan `chunks_exact_mut(n)`, atau cabut nilai sementara menggunakan `std::mem::take(&mut val)` atau `Option::take()`.
4. **Kasus 4: Pelanggaran Izin Flow & Referensi Menggantung (*Dangling References*)**:
   - *Masalah*: Mencoba mengembalikan referensi dari variabel lokal yang dialokasikan di call stack fungsi.
   - *Solusi*: Kembalikan tipe owned (`String`, `Vec<T>`) agar kepemilikan dialihkan ke pemanggil, atau terima referensi input dengan parameter lifetime eksplisit `'a`.

---

### 3. Lima Miskonsepsi Utama Rust (Temuan Empiris Brown)

1. **Miskonsepsi: Lifetime memperpanjang waktu hidup variabel.**
   - *Fakta*: Lifetime hanyalah anotasi tipe saat kompilasi. Lifetime tidak pernah mengubah urutan pemanggilan destructor runtime (`Drop`).
2. **Miskonsepsi: Kepemilikan melekat pada nama variabel.**
   - *Fakta*: Kepemilikan melekat pada *path alokasi memori*. Beberapa variabel dapat merujuk ke bagian dari suatu alokasi, namun siklus hidup diatur oleh path induk.
3. **Miskonsepsi: Mutasi mengharuskan ketiadaan referensi bersama di seluruh aplikasi.**
   - *Fakta*: *Pola Interior Mutability* memungkinkan mutasi terkontrol di balik referensi bersama `&T` menggunakan pemeriksaan runtime (`RefCell<T>`) atau proteksi thread (`Mutex<T>`, `RwLock<T>`).
4. **Miskonsepsi: Blok `unsafe` menonaktifkan borrow checker.**
   - *Fakta*: Blok `unsafe` hanya membuka lima kemampuan khusus (seperti mendereferensi raw pointer). Pemeriksa peminjaman tetap aktif sepenuhnya pada seluruh kode di sekitarnya.
5. **Miskonsepsi: Memanggil `.clone()` adalah kesalahan desain yang tabu.**
   - *Fakta*: Menghindari alokasi kecil dengan memaksakan lifetime rumit pada puluhan struct menghasilkan kode yang sulit dirawat. Jika profiling membuktikan alokasi memori berada di luar jalur kritis performa, penggunaan `.clone()` sering kali merupakan keputusan arsitektur yang bijak dan terbaca.

---

### 4. Penguasaan Prinsip Utama Buku Resmi Rust (Bab 1–20)

#### Pola Type-State (Mesin State Finite Waktu Kompilasi)
Cegah kemungkinan eksekusi alur data yang tidak valid dengan menyematkan state ke dalam sistem tipe Rust:

```rust
// Pola Type-State untuk Siklus Transaksi Pembayaran
pub struct Baru;
pub struct Terotorisasi {
    pub token_verifikasi: String,
}
pub struct Selesai {
    pub nomor_resi: String,
}

pub struct Transaksi<State> {
    pub id_transaksi: String,
    pub nominal_idr: u64,
    pub state: State,
}

impl Transaksi<Baru> {
    pub fn buat(id_transaksi: String, nominal_idr: u64) -> Self {
        Transaksi {
            id_transaksi,
            nominal_idr,
            state: Baru,
        }
    }

    // Transisi State: Mengonsumsi Baru dan menghasilkan Terotorisasi
    pub fn otorisasi(self, token_verifikasi: String) -> Transaksi<Terotorisasi> {
        Transaksi {
            id_transaksi: self.id_transaksi,
            nominal_idr: self.nominal_idr,
            state: Terotorisasi { token_verifikasi },
        }
    }
}

impl Transaksi<Terotorisasi> {
    // Hanya transaksi yang telah Terotorisasi yang dapat diselesaikan
    pub fn selesaikan(self, nomor_resi: String) -> Transaksi<Selesai> {
        Transaksi {
            id_transaksi: self.id_transaksi,
            nominal_idr: self.nominal_idr,
            state: Selesai { nomor_resi },
        }
    }
}
```

#### Aturan Emas Mutex & Concurrency Tokio:
> [!CRITICAL]
> **Dilarang menahan `std::sync::MutexGuard` melintasi titik `.await` pada runtime Tokio!**
> Menahan lock non-asinkron saat task disuspensi akan mengunci thread pekerja sistem operasi dan memicu deadlock instan. Gunakan `tokio::sync::Mutex` atau batasi cakupan lock dalam scope kurung kurawal terpisah agar guard terlepas sebelum `.await`.

---

### 5. Idiom Modern Edisi Rust 2024 (v1.88+)

- **`async fn` dalam Trait (RPITIT)**: Deklarasi trait asinkron langsung tanpa pembungkus macro eksternal.
- **Klausul Pengawal `let-else`**: Menghilangkan struktur if-else bertingkat saat mengekstrak nilai:
  ```rust
  let Some(sesi) = token_opsional else {
      return Err(AppError::Unauthorized);
  };
  ```
- **Rantai Pola `if let`**: Menggabungkan pemeriksaan pola dengan operator logika `&&`:
  ```rust
  if let Some(profil) = data_pengguna && profil.terverifikasi && profil.saldo > 0 {
      proses_pembayaran();
  }
  ```

---

### 6. Blueprint Produksi: Layanan API Axum 0.8 & SQLx

```rust
use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use sqlx::{postgres::PgPoolOptions, PgPool};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("Data tidak ditemukan: {0}")]
    NotFound(String),
    #[error("Kesalahan internal basis data: {0}")]
    Database(#[from] sqlx::Error),
    #[error("Permintaan klien tidak valid: {0}")]
    BadRequest(String),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, pesan) = match &self {
            AppError::NotFound(m) => (StatusCode::NOT_FOUND, m.clone()),
            AppError::Database(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Terjadi kendala pada server basis data".to_string(),
            ),
            AppError::BadRequest(m) => (StatusCode::BAD_REQUEST, m.clone()),
        };

        let response_body = Json(serde_json::json!({
            "status": "error",
            "pesan": pesan,
            "kode_http": status.as_u16()
        }));

        (status, response_body).into_response()
    }
}

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
pub struct ProfilPengguna {
    pub id: String,
    pub nama: String,
    pub surel: String,
}

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
}

pub async fn ambil_pengguna_handler(
    Path(id_pengguna): Path<String>,
    State(state): State<AppState>,
) -> Result<Json<ProfilPengguna>, AppError> {
    let pengguna = sqlx::query_as!(
        ProfilPengguna,
        "SELECT id, nama, surel FROM pengguna WHERE id = $1",
        id_pengguna
    )
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Pengguna {} tidak ditemukan", id_pengguna)))?;

    Ok(Json(pengguna))
}

pub fn bangun_router(state: AppState) -> Router {
    Router::new()
        .route("/api/v1/pengguna/{id}", get(ambil_pengguna_handler))
        .with_state(state)
}
```

---

### Sinergi Blue-Ocean & Protokol Anti-Komoditas
- **Pasangan Wajib Blue-Ocean**: Selalu komposisikan `rust-programming-expert` bersama `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-mcp-server`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` agar boilerplate standar naik kelas menjadi arsitektur produksi terverifikasi dan *self-healing*.
- **Mandat Anti-Komoditas**: Hapus boilerplate REST rapuh: wajibkan deteksi drift OpenAPI/TypeSpec, idempotency key, error RFC 9457 Problem Details, dan verifikasi invarian state Z3.
- **Gerbang Pra-Disk**: Jalankan `vibes verify-gate` dan `vibes skill auto-diff --json` untuk menyuntikkan slice <350 token serta mencegah placeholder slop.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec rust-programming-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 65ms, zero unwrap/expect pada jalur produksi, query SQL terverifikasi waktu kompilasi, verifikasi eksplisit Pola Type-State; bebas AI slop diverifikasi via `node scripts/check-anti-slop.js --strict` |

