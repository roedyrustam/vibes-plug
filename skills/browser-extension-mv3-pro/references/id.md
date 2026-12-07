# browser-extension-mv3-pro — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasikan skill `modern-web-guidance`, `design-system-architect`, `ui-ux-pro-max`, `visual-ui-auditor`, `senior-frontend`, `tailwind-expert`, `pwa-offline-first-expert`, `ai-llm-integration-expert`, `vercel-ai-sdk-expert`, `mcp-server-architect`, `authentication-identity-expert`, `zero-trust-secret-vault`, dan `anti-slop`.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `browser-automation-expert`, `computer-use-os-agent-expert`, `web-scraper`, `desktop-electron-expert`, `typescript-expert`

### Deskripsi
Panduan komprehensif untuk merekayasa ekstensi peramban modern berkinerja tinggi, aman, dan lintas platform (Chrome, Edge, Firefox, Safari) berbasis **Manifest V3 (MV3)**. Standar Manifest V3 menggantikan background page persisten dengan service worker efemeral, menegakkan aturan declarative network yang aman, menyediakan SidePanel API native, serta sandbox dokumen offscreen untuk eksekusi WebAssembly dan pemrosesan audio/clipboard.

### Prinsip Utama & Invarian Arsitektur MV3

1. **Service Worker Efemeral**:
   - Background service worker akan otomatis mati setelah ~30 detik tidak aktif.
   - Jangan pernah menyimpan state jangka panjang di memori global JavaScript. Gunakan `chrome.storage.session` untuk state in-memory sementara dan `chrome.storage.local` untuk data persisten.
   - Gunakan `chrome.alarms` untuk tugas berulang terjadwal.

2. **SidePanel API (`chrome.sidePanel`)**:
   - Standar modern 2026 untuk panel samping pendamping AI (*AI Copilot*) dan inspeksi konteks halaman web tanpa mengganggu tampilan halaman utama pengguna.

3. **Dokumen Offscreen (`chrome.offscreen`)**:
   - Karena Service Worker tidak memiliki akses ke DOM, dokumen offscreen menyediakan lingkungan DOM terisolasi untuk eksekusi WebAssembly (WASM), dekode audio, dan manipulasi clipboard.

4. **Declarative Net Request**:
   - Memodifikasi header dan rute jaringan secara deklaratif dan cepat tanpa overhead performa dari blocking webRequest lama.

---

### Praktik Terbaik Keamanan & Anti-Slop Ekstensi

1. **Larangan Evaluasi Kode Dinamis**:
   - Dilarang keras menggunakan `eval()`, `new Function()`, atau mengeksekusi skrip dari CDN luar. Seluruh kode wajib dibundel secara lokal.
2. **Isolasi Dunia Konteks (Isolated World)**:
   - Content script berjalan di dunia terisolasi. Komunikasi antar host page dan ekstensi dilakukan melalui pesan tervalidasi dengan sanitasi ketat.
3. **Kontrak UI 5-State**:
   - Seluruh elemen interaktif pada SidePanel wajib menerapkan kontrak 5-state (default, hover, focus-visible, active, disabled) dengan tipografi modern dan angka tabular (`tabular-nums`).

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Gemini 4 Pro`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec browser-extension-mv3-pro <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Waktu inisialisasi cold start worker < 50ms, konsumsi memori < 30MB, nol pelanggaran CSP dynamic code; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

