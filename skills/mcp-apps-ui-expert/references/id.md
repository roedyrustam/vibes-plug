# MCP Apps Interactive UI Expert — Panduan Bahasa Indonesia

Skill `mcp-apps-ui-expert` memandu pembuatan antarmuka interaktif berbasis resource `ui://` untuk server MCP (`2025-03-26`).

## Invarian Wajib
1. **Self-Contained & CSP Ketat**: Hindari CDN eksternal di dalam iframe MCP App; bungkus CSS/JS inline dengan kebijakan `default-src 'none'`.
2. **Adaptasi Tema Host**: Gunakan `color-scheme: light dark` dan CSS custom property dengan fallback aman.
3. **Fallback Teks Terstruktur**: Setiap tool dengan `_meta.ui.resourceUri` wajib tetap mengembalikan ringkasan teks di `content` agar klien non-UI tetap dapat memproses hasilnya.
4. **Anti-XSS**: Selalu escape string dinamis sebelum dimasukkan ke markup HTML dan validasi payload JSON-RPC pada listener `postMessage`.
