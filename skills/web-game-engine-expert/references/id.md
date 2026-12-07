# web-game-engine-expert — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi skill domain yang relevan:
- `web-3d-graphics-expert` — Lapisan visual rendering (WebGPU, Three.js, Babylon.js, PlayCanvas).
- `glsl-shader-expert` — Shader kustom untuk efek visual, kilatan luka, dan partikel game.
- `ui-ux-pro-max` — Overlay HUD dalam game, crosshair, menu inventaris radial, dan joystick virtual sentuh responsif.
- `design-system-architect` — Desain token UI game yang konsisten, font bitmap/web kustom, dan tema bar health/stamina.
- `visual-ui-auditor` — Audit visual penskalaan canvas responsif, pixel ratio sadar-DPI (`window.devicePixelRatio`), dan kontras HUD terhadap latar 3D.
- `anti-slop` — Penegakan fisika bebas placeholder, game loop deterministik tanpa jitter, dan siklus hidup aset lengkap.
- `webxr-ar-vr-expert` — Kontrol spasial dan pelacakan kontroler VR/AR.
- `realtime-collaboration-expert` — Sinkronisasi state multiplayer real-time (WebRTC / WebTransport).
- `performance-web-vitals` — Manajemen frame budget (16.6ms untuk 60fps) dan pencegahan Garbage Collection stall.
- `wasm-edge-computing-expert` — Kompilasi modul simulasi C++/Rust kustom ke WebAssembly.

### Deskripsi
Panduan produksi untuk merekayasa game web komersial 2D dan 3D dengan target stabil di 60 hingga 144+ FPS. Menerapkan arsitektur game modern: **Fixed-Timestep Accumulator dengan interpolasi render**, **Physics Engine berbasis WebAssembly** (Rapier 3D, Jolt Physics, Havok), **Zero-GC Object Pooling** untuk mencegah lonjakan Garbage Collector JavaScript, arsitektur **ECS (Entity Component System)**, **Audio Spasial 3D Web Audio API (HRTF)**, dan **Netcode WebTransport / WebRTC berlatensi rendah**.

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Akumulator Fisika Timestep Tetap**: Komputasi fisika wajib berjalan dalam loop deterministik bertick tetap (`accumulateFrameTime` / `FIXED_TIMESTEP`) dengan interpolasi render (`alpha`); menjalankan pembaruan fisika langsung pada delta waktu `requestAnimationFrame` yang bervariasi (`physics.step(delta)`) dilarang keras.
- **Zero-Allocation pada Render Tick**: Menginstansiasi objek heap (seperti `new THREE.Vector3()`, `new Vector3()`, `new Quaternion()`, `new Object3D()`) di dalam loop render atau animasi (`requestAnimationFrame`) dilarang keras; wajib menggunakan scratchpool dan object pool yang dapat digunakan kembali.
- **Batas Memori Fisika WASM**: Mesh dan collider fisika yang dialokasikan di backend WebAssembly (Rapier, Havok, Jolt) wajib menghapus memori (*dispose*) dan membatalkan registrasi bodi secara eksplisit saat entitas dihapus untuk mencegah kebocoran memori WASM.
- **Spasialisasi Audio Posisi 3D**: Sumber audio dalam adegan game 3D wajib terhubung ke Web Audio `PannerNode` atau Three.js `PositionalAudio` dengan model panning HRTF, bukan sekadar stereo gain datar.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Frame Budget & Pacing**: Stabil di 60 FPS ($16.6\text{ ms}$ budget) atau 120 FPS ($8.3\text{ ms}$) tanpa jeda GC yang melebihi $3\text{ ms}$.
- **Determinisme Fisika**: 0 penembusan tabrakan (*tunneling*) atau interpenetrasi pada kecepatan tabrakan standar di berbagai refresh rate layar.

### Kondisi Pemicu
Aktifkan skill ini ketika pengguna:
- Membangun game web atau simulasi fisika (2D maupun 3D).
- Mengintegrasikan mesin fisika `@dimforge/rapier3d`, `jolt-physics`, `@babylonjs/havok`, atau `@react-three/rapier`.
- Memperbaiki ketidakteraturan fisika atau *stuttering* pada monitor 120Hz/144Hz.
- Mengimplementasikan ECS (*Entity Component System*) dengan `bitECS` atau `miniplex`.
- Mendesain *Object Pool* tanpa alokasi memori berulang untuk proyektil, peluru, atau partikel.
- Mengintegrasikan kontrol Gamepad API, Pointer Lock (mouse look), atau kontrol sentuh virtual mobile.
- Menambahkan audio spasial 3D menggunakan Web Audio API.
- Merancang arsitektur multiplayer real-time menggunakan WebTransport atau WebRTC.

---

### Prinsip Inti Rekayasa Game Web

1. **Fixed-Timestep Accumulator Loop (Wajib)**:
   - Jangan pernah menjalankan komputasi fisika langsung pada delta waktu `requestAnimationFrame`. Perubahan refresh rate monitor (60Hz, 120Hz, 144Hz) akan merusak konsistensi fisika.
   - Akumulasikan waktu frame dan jalankan langkah fisika pada tick tetap (misal 60Hz), lalu hitung `alpha` untuk menginterpolasikan posisi render grafis secara mulus.

2. **Mesin Fisika WASM (Rapier / Jolt / Havok)**:
   - Gunakan **Rapier 3D** (Rust WASM + SIMD) untuk Three.js/R3F.
   - Gunakan **Jolt Physics** untuk simulasi skala besar ribuan objek dinamis.
   - Gunakan **Babylon.js + Havok Physics V2 (`@babylonjs/havok`)** untuk simulasi kelas AAA:
   ```typescript
   import { Scene, Vector3, MeshBuilder, HavokPlugin, PhysicsAggregate, PhysicsShapeType, PhysicsCharacterController } from '@babylonjs/core';
   import HavokPhysics from '@babylonjs/havok';

   export async function inisialisasiFisikaHavok(scene: Scene) {
     const havokInstance = await HavokPhysics();
     const havokPlugin = new HavokPlugin(true, havokInstance);
     scene.enablePhysics(new Vector3(0, -9.81, 0), havokPlugin);

     // Batas lantai statis
     const lantai = MeshBuilder.CreateGround('lantai', { width: 40, height: 40 }, scene);
     new PhysicsAggregate(lantai, PhysicsShapeType.BOX, { mass: 0, friction: 0.8 }, scene);

     // Objek kotak dinamis
     const kotak = MeshBuilder.CreateBox('kotak', { size: 1.5 }, scene);
     kotak.position.set(0, 5, 0);
     new PhysicsAggregate(kotak, PhysicsShapeType.BOX, { mass: 10, restitution: 0.3 }, scene);

     // Character Controller dengan batas kemiringan (slope) dan tangga
     const pemain = MeshBuilder.CreateCapsule('pemain', { radius: 0.5, height: 1.8 }, scene);
     const controller = new PhysicsCharacterController(
       pemain.position,
       { capsuleHeight: 1.8, capsuleRadius: 0.5, maxSlope: Math.PI / 4, stepHeight: 0.3 },
       scene
     );

     return { havokPlugin, controller };
   }
   ```
   - Hindari penggunaan *mesh collider* (Trimesh) pada objek bergerak; selalu gunakan primitif (Bola, Kotak, Kapsul).

3. **Manajemen Memori Zero-GC**:
   - Pembuatan objek baru (`new Vector3()`, objek peluru) setiap frame memicu *Garbage Collection* di browser yang menyebabkan frame drop berkala.
   - Daur ulang objek menggunakan pola *Object Pooling* dan gunakan kembali variabel scratch statis.

4. **Kontrol Responsif**:
   - Manfaatkan *Pointer Lock API* untuk kontrol kamera first-person / third-person dengan `movementX` dan `movementY`.
   - Gunakan *Gamepad API* dengan deadzone filter untuk mendukung controller konsol (PlayStation, Xbox).

5. **Audio Spasial 3D (HRTF)**:
   - Hubungkan *AudioListener* ke transformasi kamera, dan hubungkan suara ke *PannerNode* dengan model panning `'HRTF'` untuk audio 3 dimensi realistis berdasarkan jarak dan arah.

6. **Netcode Modern (WebTransport)**:
   - Jangan gunakan WebSocket (TCP) untuk posisi pergerakan pemain karena rentan terhadap *Head-of-Line blocking*.
   - Gunakan **WebTransport** (datagram UDP over QUIC) atau WebRTC DataChannels disertai *Client-Side Prediction* dan *Server Reconciliation*.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Claude Sonnet 5.5 High`, `Muse Wonder High`, `Gemini 4 Pro`, `Composer 2.5 Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec web-game-engine-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi P99 API < 85ms, paritas skema ketat OpenAPI 3.1 / TypeSpec, kontrak error RFC 9457 Problem Details, penegakan Idempotency-Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

