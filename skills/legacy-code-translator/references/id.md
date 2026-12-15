# legacy-code-translator — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
- **Hulu & Rekayasa Balik**: `prd-architect` (dokumentasi aturan bisnis ke `PRD.md`), `brainstorming`, `session-memory-manager`.
- **AST & Inteligensi Basis Kode**: `living-codebase-ast-graph` (dependensi modul & radius dampak), `scalability-clean-code` (batas Clean Architecture), `typescript-expert` (kontrak tipe ketat).
- **Migrasi Backend & Database**: `database-orm-expert` (SQL lama ke skema Prisma/Drizzle), `mvc-expert` (modernisasi codebase PHP MVC), `js-backend-expert` (target Bun/Hono), `go-programming-expert` / `rust-programming-expert`.
- **Pengujian & Gerbang Anti-Slop**: `autonomous-tdd-debugger` (suite komparasi shadow execution), `anti-slop` (nol pemotongan kode, tanpa stub pura-pura), `zero-tech-debt-auditor`.

### Deskripsi
Metodologi rekayasa sistematis bagi agen AI untuk memigrasikan basis kode warisan (*legacy codebase*) skala besar (PHP 5/7, Python 2, jQuery, React Class Component lawas) ke stack modern 2026 (Next.js 16, TypeScript 5.8+, Bun, Rust, Go) tanpa gangguan operasional (*zero downtime*) menggunakan pola *Strangler Fig*, *Shadow Execution*, dan *Golden Master Testing*.

### Checklist Verifikasi Produksi
- [ ] **Golden Master Fixtures**: Rekam minimal 50 pasang input/output asli dari sistem lama sebagai pengujian regresi sebelum menulis kode baru.
- [ ] **Dilarang Menimpa File Asli Secara Langsung**: Bangun modul baru secara berdampingan agar kode lama tetap menjadi acuan kebenaran selama masa transisi.
- [ ] **Pecah File Raksasa (Token Slicing)**: Terjemahkan per fungsi/subrutin (`<= 400` baris per giliran) untuk menghindari pemotongan kode.
- [ ] **Verifikasi Shadow Testing**: Pastikan hasil keluaran fungsi baru 100% identik dengan fungsi lama sebelum memindahkan trafik utama.

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Konstruksi Berdampingan Non-Destruktif**: Berkas legacy DILARANG KERAS ditimpa langsung atau dihapus prematur; modul modern wajib dibangun berdampingan (`order.legacy.php` $\rightarrow$ `order.service.ts`) guna mempertahankan acuan kebenaran untuk uji komparasi.
- **Invarian Re-Authoring Arketipe (Pola Stardust)**: Modernisasi tampilan template warisan skala besar wajib menetapkan dan meloloskan arketipe bersih terlebih dahulu sebelum menerapkannya ke template saudara; menyalin mentah struktur template lama dilarang.
- **Gerbang Uji Regresi Golden Master**: Sebelum memigrasikan fungsi lama, minimal 50 rekaman input/output nyata wajib dibuat dan diuji terhadap kode baru dengan tingkat paritas 100%.
- **Paritas Canary Shadow Execution**: Migrasi trafik nyata wajib lolos $\ge 1.000$ eksekusi bayangan (*shadow run*) dengan 0 diskrepansi sebelum memindahkan trafik baca/tulis utama.
- **Batasan Token Slicing ($\le 400\text{ baris/giliran}$)**: Berkas monolitik raksasa wajib dipecah berdasarkan batas fungsi AST compiler; prompt migrasi tidak boleh melebihi 400 baris per giliran untuk meniadakan slop pemotongan kode.

### Non-Functional Requirements (NFR)
- **Tingkat Regresi Nol**: 100% kecocokan dengan fixture golden master perilaku sistem warisan.
- **Overhead Shadow Parity**: Latensi pengecekan perbandingan shadow $\le 15\text{ms}$.
- **Zero Cutover Downtime**: Transisi mulus tanpa downtime melalui proxy canary fleksibel.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec legacy-code-translator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

---

## Referensi Gabungan: `mvc-expert`

# mvc-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi bersama skill domain:
- **Modernisasi & Translasi**: `legacy-code-translator` (migrasi PHP lama ke stack modern seperti Next.js, Node.js, Go, atau Laravel) dan `zero-tech-debt-auditor` (pembersihan skrip spageti dan dead code).
- **Arsitektur & Routing**: `mpa-orchestrator` (Front Controller terpusat dan layout bersama) dan `api-design-expert` (mengonversi endpoint PHP mentah ke RESTful API).
- **Keamanan & Database**: `database-orm-expert` (migrasi dari `mysql_*` mentah ke PDO prepared statements) dan `zero-trust-secret-vault` (mengganti kredensial hardcoded dengan `.env`).
- **Kualitas & Anti-Slop**: `anti-slop` (eliminasi code smells, deklarasi tipe ketat `declare(strict_types=1);`).
- **Orkestrator Utama**: `brainstorming` dan `zero-to-prod-orchestrator`.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `fullstack-expert`, `js-backend-expert`, `python-programming-expert`

### Deskripsi
Skill ini memberikan protokol terstruktur, pola penulisan kode, dan panduan arsitektur bagi agen untuk melakukan audit, refaktorisasi, dan modernisasi terhadap codebase PHP lama yang usang (Plain Spaghetti PHP) menjadi struktur Model-View-Controller (MVC) yang bersih, modern, aman, dan skalabel yang mematuhi standar PSR serta kemampuan PHP modern (v8.2+).

### Instruksi

#### 1. Protokol Audit Kode PHP Lama
Sebelum membuat struktur baru, jalankan langkah audit terperinci pada file-file proyek lama untuk memetakan:
- **Titik Entri & Routing**: Identifikasi file-file `.php` mentah yang bertindak langsung sebagai endpoint (misal `about.php`, `contact.php`, `process.php`).
- **Akses Data & SQL**: Cari query SQL inline, penggabungan query menggunakan string concatenation (berisiko SQL Injection), dan penggunaan langsung `mysqli` atau `mysql_*`.
- **Session & State Global**: Identifikasi mutasi langsung session (`$_SESSION`), cookie mentah, dan variabel global yang tidak divalidasi (`$_GET`, `$_POST`, `$_REQUEST`).
- **Pencampuran Logika (Spaghetti)**: Temukan file di mana koneksi database, logika bisnis, validasi session, dan render HTML berada dalam satu berkas tunggal.
- **Secret Hardcoded**: Identifikasi kredensial database, API key, dan konfigurasi lainnya yang didefinisikan di dalam file.

#### 2. Strategi Modernisasi & Konfigurasi Composer
Terapkan struktur direktori proyek standar dan inisialisasi manajemen dependensi:
- **PSR-4 Autoloading**: Buat file `composer.json` dan definisikan pemetaan namespace:
  ```json
  {
    "autoload": {
      "psr-4": {
        "App\\": "src/"
      }
    }
  }
  ```
- **Struktur Direktori Standar**:
  - `public/`: Titik entri tunggal yang berisi `index.php` (Front Controller), aset (CSS, JS), serta file upload.
  - `src/`: Namespace root untuk struktur MVC (`src/Models/`, `src/Controllers/`, `src/Views/`, `src/Core/`).
  - `config/`: Konfigurasi database, konfigurasi router, dan konfigurasi aplikasi.
  - `.env` & `.env.example`: Menyimpan konfigurasi environment.

#### 3. Menerapkan Arsitektur MVC
Refaktorkan kode spageti ke dalam lapisan MVC yang terpisah:
- **Front Controller (Routing Terpusat)**:
  Gunakan library routing yang bersih (seperti AltoRouter atau router kustom ringan) di `public/index.php`. Arahkan semua request melalui satu file menggunakan `.htaccess` atau pengalihan server:
  ```php
  // public/index.php
  require_once __DIR__ . '/../vendor/autoload.php';
  
  $router = new App\Core\Router();
  $router->add('GET', '/', 'HomeController@index');
  $router->add('GET', '/users', 'UserController@index');
  $router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);
  ```
- **Models**:
  Pisahkan semua akses database di dalam kelas Model. Gunakan prepared statements dengan PDO:
  ```php
  namespace App\Models;
  use App\Core\Database;
  use PDO;

  class User {
      private PDO $db;
      public function __construct() {
          $this->db = Database::getInstance()->getConnection();
      }
      public function getAll(): array {
          $stmt = $this->db->prepare("SELECT id, name, email FROM users ORDER BY name ASC");
          $stmt->execute();
          return $stmt->fetchAll(PDO::FETCH_ASSOC);
      }
  }
  ```
- **Controllers**:
  Ekstrak request dan parameter input, panggil model, lalu return/render view:
  ```php
  namespace App\Controllers;
  use App\Models\User;

  class UserController {
      public function index(): void {
          $model = new User();
          $users = $model->getAll();
          render_view('users/index', ['users' => $users]);
      }
  }
  ```
- **Views**:
  Jangan pernah me-render atau menggunakan `echo` HTML langsung di dalam controller. Terapkan render template PHP yang bersih atau gunakan template engine ringan seperti Twig. Pastikan semua output HTML divalidasi dan lolos proses escaping.

#### 4. Peningkatan Keamanan
Integrasikan filter keamanan standar berikut selama refaktorisasi:
- **Pencegahan SQL Injection**: Wajibkan prepared statements dengan parameter terikat untuk setiap query SQL.
- **Pencegahan XSS**: Buat atau gunakan fungsi helper escape global (misal `htmlspecialchars($str, ENT_QUOTES, 'UTF-8')`) pada setiap output dinamis pada view.
- **Proteksi CSRF**: Hasilkan dan validasi token CSRF untuk setiap request yang mengubah state data (`POST`, `PUT`, `DELETE`).
- **Manajemen Secrets**: Muat konfigurasi via file `.env` menggunakan library `vlucas/phpdotenv`.

#### 5. Memanfaatkan PHP Modern (v8.2+)
Refaktorkan logika PHP lama agar menggunakan fitur modern:
- **Constructor Property Promotion** dan **Typed Properties** untuk properti kelas.
- **Readonly Classes** untuk kelas layanan atau data yang bersifat immutable (tidak dapat diubah).
- **Deklarasi Strict Types**: Tambahkan `declare(strict_types=1);` di bagian paling atas setiap file kelas.

#### 6. Pendekatan Multi-Page Application (MPA) dalam Satu Repositori
Saat mengatur proyek sebagai Multi-Page Application di dalam satu repositori, ikuti panduan berikut:
- **Routing Terpusat (Centralized Routing)**: Gunakan Front Controller (`public/index.php`) untuk menangani semua permintaan halaman. Arahkan setiap permintaan ke controller dan view masing-masing, memastikan setiap pemuatan halaman diproses sepenuhnya di sisi server.
- **Layout & Parsial Bersama (Shared Layouts & Partials)**: Hindari duplikasi HTML (header, footer, navigasi). Buat direktori `src/Views/layouts/` untuk template dasar dan direktori `src/Views/partials/` untuk komponen UI yang dapat digunakan kembali. Controller harus menyuntikkan konten spesifik halaman ke dalam layout dasar.
- **Manajemen Aset**: Simpan semua aset statis (CSS, JS, gambar) di direktori `public/`. Gunakan teknik cache-busting (misalnya, menambahkan waktu modifikasi file `?v=123`) saat menautkan aset di dalam view.
- **Manajemen State**: Gunakan session sisi server secara aman untuk autentikasi pengguna, pesan flash, dan melacak state di seluruh proses reload halaman secara penuh.

### Kondisi Pemicu
Aktif setiap kali pengguna meminta untuk:
- Memodernisasi proyek PHP lama atau script PHP spageti.
- Merancang arsitektur MVC atau memperkenalkan pola routing yang bersih di plain PHP.
- Menerapkan pemrograman berorientasi objek (OOP), namespace Composer (PSR-4), atau membersihkan akses database via PDO pada aplikasi PHP.

### Hard Guardrails (Invarian Deklaratif)
- **Invarian Routing Front Controller Terpusat**: Seluruh permintaan HTTP masuk WAJIB diproses melalui satu pintu masuk tunggal (`public/index.php`), melarang akses langsung ke file skrip spageti di webroot publik.
- **Invarian Prepared Statements & PDO Wajib**: Operasi database pada model wajib menggunakan prepared statements PDO dengan binding parameter; perangkaian string SQL mentah dan fungsi usang `mysql_*`/`mysqli` dilarang.
- **Pemisahan Lapisan MVC Ketat**: Controller DILARANG KERAS me-render atau menggunakan `echo` markup HTML langsung, dan View dilarang mengeksekusi query database mentah atau mutasi langsung `$_SESSION`.
- **Deklarasi Strict Types & Kelas Imutabel**: Seluruh kelas PHP modern wajib menyertakan `declare(strict_types=1);` di baris teratas, menerapkan typed properties dan constructor promotion.

### Non-Functional Requirements (NFR)
- **Overhead Routing Front Controller**: Resolusi rute controller $\le 15\text{ms}$.
- **Zero OWASP Vulnerabilities**: 0 celah injeksi SQL atau XSS pada seluruh controller dan view.
- **Standar Autoloading**: 100% kepatuhan namespace PSR-4 melalui Composer.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec mvc-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |
