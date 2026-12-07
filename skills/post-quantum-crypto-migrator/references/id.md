# post-quantum-crypto-migrator — Referensi Bahasa Indonesia

---

<a name="bahasa-indonesia"></a>
- **Formal Mathematical Proof Gating**: Connects to `formal-theorem-verifier-lean4` and `formal-spec-z3-verifier` to mathematically prove state invariants and eliminate edge-case exploits.

## Bahasa Indonesia

### Direktif Eksekutif & Ancaman Kuantum (Pergeseran 2026)
Pihak penyerang saat ini secara aktif menjalankan serangan **"Harvest Now, Decrypt Later" (HNDL)**: mencegat dan merekam webhook finansial, token JWT, jabat tangan TLS, dan data sensitif yang dienkripsi dengan algoritma klasik. Ketika komputer kuantum berskala besar hadir, kriptografi asimetris klasik (RSA, ECDSA, ECC) akan dapat dipecahkan dalam waktu singkat menggunakan Algoritma Shor.

**Post-Quantum Cryptography (PQC) Migrator** mengaudit seluruh fungsi kriptografi dalam proyek dan menyediakan jalur migrasi terotomatisasi ke standar resmi **NIST FIPS** (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA). Protokol ini menerapkan **Skema Hibrida Pasca-Kuantum** (menggabungkan kunci klasik dan kuantum) guna menjamin keamanan sistem tanpa mengorbankan stabilitas arsitektur saat ini.

---

### 3 Standar Resmi NIST FIPS (Final)
1. **FIPS 203 (ML-KEM-768)**: Mekanisme Enkapsulasi Kunci (*Key Encapsulation Mechanism*) untuk enkripsi kanal TLS 1.3, webhook rahasia, dan enkripsi data at-rest.
2. **FIPS 204 (ML-DSA-65)**: Algoritma Tanda Tangan Digital untuk autentikasi API perbankan, token JWT, dan kuitansi pembayaran anti-pemalsuan.
3. **FIPS 205 (SLH-DSA-128s)**: Tanda tangan berbasis *stateless hash* untuk sertifikat root jangka panjang dan pembaruan firmware.

---

### Standar Penegakan Anti-Slop
1. **Nol Enkripsi PQC Palsu**: Modul PQC wajib menerapkan kombinasi KDF nyata (HKDF-SHA256) sesuai pedoman NIST SP 800-56C, bukan sekadar menghasilkan string acak tanpa struktur matematika.
2. **Keluaran Kode 100% Utuh**: Scanner audit dan mesin enkapsulasi hibrida wajib ditulis lengkap tanpa stub.
3. **Verifikasi Bebas Cacat**: Seluruh berkas wajib lolos uji bersih menggunakan `node scripts/check-anti-slop.js`.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | High Fast / High (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Grok 4.7 High Fast`, `Claude Sonnet 5.5 High`, `Gemini 4 Pro`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6`; `Grok 4.7` -> `Grok 4.6 High Fast` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec post-quantum-crypto-migrator <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_critic_validate`, `vibes_self_heal`, `vibes_eval_sandbox`, `vibes_verify_invariants` |
| **Invarian NFR & Anti-Slop** | Nol celah OWASP Top 10, 0 kredensial hardcoded, cakupan pengujian >= 90% pada logika domain, 0 pelanggaran Anti-Slop; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

