# AI Cloud MicroVM Sandbox Expert — Panduan Bahasa Indonesia

Skill `ai-cloud-sandbox-expert` mengatur isolasi eksekusi kode yang dihasilkan LLM di lingkungan produksi menggunakan microVM (Firecracker, E2B, Modal, Daytona) atau gVisor.

## Invarian Wajib
1. **Isolasi Kernel/MicroVM**: Dilarang menjalankan kode LLM langsung di proses host atau container Docker dengan hak akses istimewa.
2. **Egress Default-Deny**: Blokir semua koneksi keluar secara default dan blokir mutlak endpoint metadata cloud (`169.254.169.254`) serta localhost.
3. **Kill Switch Ketat**: Terapkan batas timeout, memori, dan ukuran log stdout/stderr pada setiap eksekusi.
4. **Tanpa Rahasia Host**: Jangan pernah me-mount `.env` host atau kredensial IAM ke dalam sandbox.
