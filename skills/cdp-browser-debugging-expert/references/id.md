# CDP Live Browser Debugging Expert — Panduan Bahasa Indonesia

Skill `cdp-browser-debugging-expert` memandu diagnosis bug frontend secara langsung di browser menggunakan Chrome DevTools Protocol (CDP) dan Playwright MCP.

## Invarian Wajib
1. **Bukti Runtime Lebih Dulu**: Kumpulkan error konsol, status HTTP gagal, dan computed style DOM nyata sebelum menebak perbaikan.
2. **Redaksi Header Sensitif**: Hapus `Authorization`, `Cookie`, dan `Set-Cookie` sebelum menyimpan trace jaringan.
3. **Viewport Deterministik**: Catat ukuran viewport, DPR, dan profil throttling pada setiap temuan performa atau layout.
4. **Cleanup Bersih**: Tutup sesi browser/listener CDP di blok `finally` agar proses Chromium tidak bocor.
