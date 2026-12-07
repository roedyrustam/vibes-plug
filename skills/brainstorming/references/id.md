# brainstorming — Referensi Bahasa Indonesia

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

### Integrasi Orkestrasi
Terhubung dan mengorkestrasi skill domain yang relevan seperti `brainstorming`, `zero-to-prod-orchestrator`, dan `session-memory-manager` untuk memastikan eksekusi yang kohesif.
- **Sinergi Lintas Domain & Integrasi Swarm Subagent**: `prd-architect`, `domain-driven-design-expert`, `saas-architect`, `senior-frontend`, `design-system-architect`, `tailwind-expert`, `ui-ux-pro-max`, `js-backend-expert`, `database-orm-expert`, `api-design-expert`, `ai-llm-integration-expert`, `mcp-server-architect`, `multi-agent-orchestration`, `doku-payment-gateway`, `saas-billing`, `double-entry-ledger-fintech-expert`, `ci-cd-devops-architect`, `docker-container-expert`, `kubernetes-gitops-platform-expert`, `anti-slop`, `autonomous-tdd-debugger`, `e2e-testing-expert`, `reverse-engineer-anything`, `zero-trust-secret-vault`

### Tujuan & Gambaran Umum
Mengubah ide mentah menjadi **desain yang jelas dan tervalidasi, spesifikasi arsitektur, serta alur kerja eksekusi** melalui dialog terstruktur **sebelum implementasi dimulai**.

Sebagai **Orkestrator Utama Arsitektur**, `brainstorming` tidak hanya mematangkan konsep produk dan teknis, tetapi juga **memetakan serta mendelegasikan tanggung jawab ke seluruh kumpulan skill spesialis** di ekosistem `vibes-plug` (frontend, backend, AI/LLM, database, keamanan, SaaS, SEO, testing, dan DevOps).

Skill ini ada untuk mencegah:
- Implementasi yang terlalu dini dan pembengkakan kode (*code bloat*)
- Asumsi tersembunyi dan batas teknis yang belum dikonfirmasi
- Pembusukan arsitektur (*architectural decay*) dan pola sistem yang tidak skalabel
- Sistem web/mobile yang rapuh, celah keamanan, dan penurunan performa
- *Over-engineering* sebelum tercapainya *product-market fit*

> ⚠️ **Batasan Ketat:** Anda **tidak diperbolehkan** untuk menulis kode atau mengubah kode sumber saat mode `brainstorming` aktif. Output Anda murni berupa pertanyaan terstruktur, proposal desain, log keputusan, dan spesifikasi serah terima skill. **Untuk aplikasi baru, Anda WAJIB selalu secara otomatis memicu skill `prd-architect` untuk membuat file `PRD.md` sebelum penulisan kode dimulai.**

### Hard Guardrails (Invarian Deklaratif - Bahasa Indonesia)
- **Batas Eksekusi Nol Kode (Zero-Code Barrier)**: Menulis atau mengubah kode sumber produksi aplikasi (`.ts`, `.tsx`, `.js`, `.py`, `.go`, `.rs`) selama mode `brainstorming` aktif dilarang keras. Output dibatasi hanya untuk pertanyaan arsitektur, proposal desain, catatan ADR, dan matriks delegasi skill.
- **Pipeline Wajib PRD-First**: Menginisialisasi proyek baru atau modul besar dari awal WAJIB memicu `prd-architect` secara otomatis untuk membuat `PRD.md`, `ERD.md`, dan `DOCUMENTATION.md` sebelum tool pembuatan kode dijalankan.
- **Spesifikasi Wajib Trio Legal & Privasi**: Setiap rancangan arsitektur aplikasi web/mobile yang berhadapan dengan pengguna WAJIB merinci rute konkret untuk: (1) `/privacy` (UU PDP No. 27/2022 & GDPR Art. 13), (2) `/terms`, dan (3) `/delete-account` (GDPR Art. 17 & App Store 5.1.1(v)).
- **Eliminasi Fitur Spekulatif Anti-YAGNI**: Melarang penambahan lapisan multi-tenant spekulatif, pemecahan microservices dini, atau hierarki factory rumit tanpa kebutuhan beban kerja yang terverifikasi.

### Non-Functional Requirements (Kontrak NFR - Bahasa Indonesia)
- **Latensi Ideasi**: Giliran wawancara brainstorming harus selesai dengan TTFT $< 800\text{ ms}$ menggunakan model bernalar cepat.
- **Kelengkapan Keputusan**: Setiap arsitektur yang diusulkan wajib mendeklarasikan Data Store (Postgres/SQLite), Mekanisme Auth, dan Target Deployment secara eksplisit.

---

### Matriks Integrasi & Orkestrasi Skill

Selama proses brainstorming, konsultasikan, rujuk, dan orkestrasikan skill-skill spesialis berikut berdasarkan kebutuhan proyek:

| Domain / Fase | Skill yang Diorkestrasikan | Konteks Pemicu & Delegasi |
| :--- | :--- | :--- |
| **Penemuan & Audit** | `prd-architect`, `deep-research-analyst`, `app-analyzer-optimizer`, `web-scraper`, `website-design-cloner`, `browser-automation-expert`, `dependency-upgrade-migrator`, `session-memory-manager`, `proactive-background-watcher`, `documentation-site-expert`, `headless-cms-expert`, `wordpress-headless-expert` | Menyusun PRD, ERD, dan Dokumentasi formal, memori episodik lintas proyek, mengaudit codebase yang ada, mendokumentasikan fitur kompetitor, reverse-engineer desain website, arsitektur headless CMS/WP, atau audit kesehatan dependensi. |
| **UI/UX & Design System** | `design-system-architect`, `website-design-cloner`, `multimodal-spatial-video-cloner`, `screenshot-to-code-expert`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`, `anti-slop`, `svg-animation-motion-expert`, `web-3d-graphics-expert`, `glsl-shader-expert`, `webxr-ar-vr-expert`, `browser-automation-expert`, `data-visualization-expert`, `rich-text-editor-expert`, `modern-css-native-expert`, `ephemeral-generative-ui-architect`, `visual-ui-auditor` | Token desain (OKLCH), ekstraksi video interaksi spasial ke kode, Tailwind CSS v4, fitur native CSS 2026 (Anchor Positioning, @starting-style), prinsip Apple HIG, tata letak antarmuka, komponen UI berkualitas produksi, editor rich text (Tiptap/Lexical), visualisasi data & chart (Recharts/Tremor/D3), modernisasi kode lama dengan legacy-code-translator, WebGPU & WebGL 3D (Three.js WebGPU/TSL, Babylon.js, PlayCanvas), kustomisasi shader GLSL/WGSL, WebXR AR/VR, audit visual UI Pillar 7, dan standar kebersihan visual anti-slop nol-toleransi. |
| **Framework Frontend** | `senior-frontend`, `vercel-ai-sdk-expert`, `vue-frontend-expert`, `astro-framework-expert`, `svelte-sveltekit-expert`, `solidjs-expert`, `angular-expert`, `tanstack-query-expert`, `global-a11y-i18n-expert`, `state-management-expert`, `form-validation-expert`, `apple-ecosystem-expert`, `blockchain-web3-expert`, `pwa-offline-first-expert`, `reactive-sync-engine-expert`, `htmx-hypermedia-expert` | React 19 / Next.js 16 App Router (RSC, PPR), Vue 3 / Nuxt 4+, Astro 7+ Islands, Svelte 5 Runes / SvelteKit 3+, SolidJS 2 / SolidStart, Angular 22+ Signals & Standalone, HTMX 2.0 hypermedia, integrasi dApp Web3 (wagmi/viem), state management (Zustand/Jotai/Pinia), WCAG 2.2 a11y, i18n multi-bahasa, formulir kompleks dengan React Hook Form + Zod, arsitektur Local-First offline (RxDB/PowerSync). |
| **Mobile, Desktop & Ekstensi** | `mobile-expo-expert`, `flutter-dart-expert`, `apple-ecosystem-expert`, `tauri-expert`, `desktop-electron-expert`, `browser-extension-mv3-pro`, `email-notification-expert`, `pwa-offline-first-expert` | Aplikasi mobile cross-platform React Native / Expo Router v4, pengembangan Flutter 3.27+ & Dart 3.7+, Apple ecosystem (iOS PWA & Safari), ekstensi browser Manifest V3 Chrome/Firefox/Safari (SidePanel API, offscreen sandbox WASM, background service worker), iOS Live Activities, push notification (FCM/APNs), aplikasi desktop Tauri v2 berbasis Rust, Electron 33+, atau distribusi app store PWA (PWABuilder). |
| **Backend & Runtime** | `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert`, `cloudflare-workers-expert`, `python-programming-expert`, `pydantic-ai-expert`, `go-programming-expert`, `rust-programming-expert`, `bun-runtime-expert`, `mvc-expert`, `domain-driven-design-expert`, `fullstack-expert`, `async-queue-temporal-expert`, `cron-scheduler-expert`, `legacy-code-translator`, `api-gateway-proxy-expert`, `wasm-edge-computing-expert`, `ephemeral-wasm-sandbox-executor`, `n8n-automation-expert`, `chatbot-messaging-expert`, `pdf-document-generation-expert`, `parallel-tool-orchestrator` | Desain API, Node.js 24, ekosistem Cloudflare Workers (Workers, D1, KV, R2, Queues), Bun 1.2+, FastAPI 0.115+, agen type-safe Pydantic AI, microservices Go 1.25+, Rust Axum, API Gateways, Edge computing WASM, sandboxing WASM efemeral, alur tahan-gagal (Temporal/Trigger.dev/BullMQ), otomasi alur kerja n8n, eksekusi paralel multi-tool concurrent, bot WhatsApp/Telegram/Discord, pipeline dokumen PDF, tugas terjadwal & cron job. |
| **Desain API & Kontrak** | `api-design-expert`, `openapi-swagger-codegen-expert`, `spec-driven-development-expert`, `typescript-expert`, `rate-limit-abuse-prevention`, `graphql-apollo-expert`, `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `structured-output-contracts` | Praktik terbaik REST, spesifikasi contract-first TypeSpec & OpenAPI 3.1, penegakan kontrak skema output terstruktur strict JSON Schema, BDD Gherkin & consumer-driven contract testing (Pact), skema GraphQL (Apollo/NestJS), gRPC/protobuf, tRPC end-to-end type safety, deteksi drift API otonom & adapter self-healing, verifikasi invarian formal Z3/SMT, rate limiting, manajemen API key, idempotency, strategi versioning. |
| **Database, ORM & Data** | `database-orm-expert`, `olap-columnar-analytics-expert`, `reactive-sync-engine-expert`, `vector-db-rag-expert`, `supabase-security-expert`, `firebase-security-expert`, `autonomous-red-teamer`, `data-pipeline-etl-expert`, `search-engine-expert`, `xerj-search-expert`, `geospatial-maps-expert`, `graph-rag-knowledge-expert` | Desain skema Prisma 6 / Drizzle ORM, migrasi tanpa downtime, database serverless (Neon/D1/Turso), Data pipelines (dbt/Dagster), pgvector HNSW RAG, Knowledge Graph (Neo4j/Microsoft GraphRAG), mesin pencari full-text (Typesense/Meilisearch/Elasticsearch/XERJ), data geospasial & peta (PostGIS/Mapbox/Leaflet), Supabase RLS, Firebase security rules. |
| **Arsitektur & Skala** | `monorepo-architect`, `event-driven-architect`, `cloud-hosting-expert`, `mpa-orchestrator`, `spa-orchestrator`, `scalability-clean-code`, `micro-frontend-architect`, `web-game-engine-expert`, `biome-linter-formatter-expert`, `composable-mach-architect`, `living-codebase-ast-graph` | Monorepo (Turborepo/pnpm), graf dependensi AST in-memory, Biome v2 linter/formatter, microservices, antrean pesan, aplikasi multi-entry, skema MPA & SPA, prinsip clean code, micro-frontends (Webpack/Vite Federation), Arsitektur MACH Komposabel, Web game engine (PlayCanvas, fisika WASM Havok/Jolt/Rapier, loop ECS Fixed-Timestep, netcode WebTransport). |
| **Integrasi AI & LLM** | `ai-llm-integration-expert`, `deep-research-analyst`, `vercel-ai-sdk-expert`, `pydantic-ai-expert`, `synthetic-data-finetuning-expert`, `ai-prompt-engineering-expert`, `ai-media-generation-expert`, `vector-db-rag-expert`, `mcp-server-architect`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `doku-mcp-server`, `xerj-search-expert`, `local-slm-edge-ai-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `graph-rag-knowledge-expert`, `agentic-memory-architect`, `llm-finops-router`, `agentic-micro-economy-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `context-window-engineer`, `adaptive-model-cascade`, `llm-observability-expert`, `thinking-budget-orchestrator`, `parallel-tool-orchestrator`, `structured-output-contracts` | Alur RAG, GraphRAG & Knowledge Graph, conversational voice AI real-time (<300ms WebRTC/WebSocket), MCP Server v1.x (FastMCP/Streamable HTTP/Client discovery/XERJ 13-tools), generasi AI gambar/suara/video (Flux/ElevenLabs/Whisper/Sora), workflow multi-agent LangGraph, eksekusi SLM lokal di browser (WebGPU/WebLLM), evaluasi otomatis & benchmark AI (Promptfoo/DeepEval), pemikiran long-context Gemini, FinOps LLM, memori episodik jangka panjang, optimasi test-time compute, penguncian prefix KV-cache, alokasi thinking budget dinamis, eksekusi batch paralel, penegakan skema output terstruktur strict, sintesis draf spekulatif. |
| **Frontier AI & Simulation** | `frontier-ai-models-expert`, `computer-use-os-agent-expert`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `ai-llm-integration-expert`, `multi-agent-orchestration`, `gemini-agent-booster`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai`, `browser-automation-expert`, `local-slm-edge-ai-expert`, `ai-safety-governance-expert`, `agentic-coding-workflow-expert`, `ephemeral-generative-ui-architect`, `test-time-compute-optimizer`, `kv-cache-prefix-optimizer`, `speculative-multi-draft-synthesizer`, `context-window-engineer`, `adaptive-model-cascade`, `prompt-injection-firewall`, `thinking-budget-orchestrator`, `parallel-tool-orchestrator`, `structured-output-contracts` | Google Gemini 4 Pro / Project Astra (Gemini 4), Claude 5.1 (Fable/Mythos), Enterprise Frontier Safeguards (EFS), Continuous multimodal streaming, CUA agents, narrative simulation swarms, episodic memory, penskalaan test-time compute (MCTS/PRM), optimasi prefix KV-cache, sintesis draf spekulatif, alokasi thinking budget dinamis, eksekusi paralel multi-tool, kontrak skema JSON terstruktur, AI safety guardrails, workflow pengkodean agentic |
| **SaaS & Multi-Tenancy** | `saas-architect`, `saas-multi-tenant`, `saas-billing`, `double-entry-ledger-fintech-expert`, `agentic-micro-economy-architect`, `agentic-m2m-settlement`, `feature-flag-analytics-expert`, `payment-gateway-expert`, `ecommerce-expert`, `doku-payment-gateway`, `email-notification-expert` | Master siklus hidup SaaS (peluncuran MVP 0 ke 1 & transformasi 1 ke N), arsitektur e-commerce (Shopify/Medusa/Saleor), isolasi tenant RLS, billing Stripe/DOKU Checkout & SNAP BI, settlement mikro M2M antar-agen, feature flags, progressive rollout, email transaksional & pipeline notifikasi. |
| **Testing & Keamanan** | `e2e-testing-expert`, `accessibility-testing-expert`, `browser-automation-expert`, `zero-trust-secret-vault`, `sbom-supply-chain-security-expert`, `fga-rebac-authorization-expert`, `passkeys-webauthn-identity-expert`, `anti-slop`, `coderabbit`, `authentication-identity-expert`, `rate-limit-abuse-prevention`, `autonomous-tdd-debugger`, `autonomous-red-teamer`, `post-quantum-crypto-migrator`, `compliance-gdpr-privacy-expert`, `sovereign-id-compliance-expert`, `ai-prompt-engineering-expert`, `ephemeral-wasm-sandbox-executor`, `formal-spec-z3-verifier`, `prompt-injection-firewall`, `ai-code-review-autonomous`, `property-mutation-testing-expert`, `mcp-sampling-critic`, `visual-ui-auditor` | Testing E2E Playwright, evaluasi otomatis & benchmark AI (Promptfoo/DeepEval/Ragas), pengujian aksesibilitas otomatis WCAG 2.2 (axe-core/Pa11y), dynamic security fuzzing & serangan adversarial, sandboxing WASM efemeral, verifikasi formal invarian Z3, kepatuhan GDPR/PDPA, migrasi post-quantum crypto, rahasia Zero-Trust, code review otomatis, penegakan zero-slop tanpa placeholder, pencegahan brute-force & DDoS, debugging TDD otonom, validasi critic-in-the-loop sampling MCP, audit visual regresi antarmuka. |
| **Penanganan Error & Ketahanan** | `error-resilience-expert`, `logging-error-tracking-expert` | Chaos engineering, simulasi kegagalan otomatis, React Error Boundaries, standar error API (RFC 9457), pola retry, circuit breaker, degradasi anggun, logging terstruktur (Pino), Sentry integrasi. |
| **Komunikasi & Notifikasi** | `email-notification-expert`, `realtime-collaboration-expert`, `sse-websocket-streaming-expert`, `chatbot-messaging-expert`, `voice-ai-realtime-agent`, `affective-computing-emotion-ai` | Email transaksional (Resend/Postmark), notifikasi push (Expo Push/FCM/APNs), agen percakapan suara real-time (OpenAI Realtime/Gemini Live), template React Email, notifikasi in-app, bot perpesanan (WhatsApp/Telegram/Discord/Slack), streaming respons (SSE/WebSocket), kolaborasi real-time. |
| **File & Media** | `file-upload-media-expert`, `ai-media-generation-expert`, `app-promo-media-expert`, `pdf-document-generation-expert` | Upload presigned URL (S3/R2), optimasi gambar (Sharp), transcoding video (Mux), generasi media AI, pembuatan screenshot & video promosi aplikasi (App Store, Play Store, Remotion, media sosial), pembuatan dokumen PDF (React PDF/Puppeteer), konfigurasi CDN, UI drag-and-drop, validasi & keamanan file. |
| **Performa** | `performance-web-vitals`, `app-analyzer-optimizer` | Core Web Vitals (LCP, INP, CLS), optimasi bundle, loading gambar/font, React concurrent features, peningkatan skor Lighthouse, analisis arsitektur mendalam. |
| **SEO, GEO & Telemetri** | `seo`, `data-telemetry-expert` | Audit SEO teknikal, Generative Engine Optimization (AI Overviews, `/llms.txt`), landing page AEO, analitik OpenTelemetry/PostHog. |
| **DevOps & CI/CD** | `ci-cd-devops-architect`, `kubernetes-gitops-platform-expert`, `sbom-supply-chain-security-expert`, `github-actions-expert`, `docker-container-expert`, `cloud-hosting-expert`, `dependency-upgrade-migrator`, `self-healing-cloud-orchestrator`, `biome-linter-formatter-expert`, `autonomous-api-drift-healer` | GitHub Actions CI/CD workflows, kontainerisasi Docker, Biome linter/formatter, Kubernetes, Terraform, deployment Vercel/Cloudflare, self-healing cloud operations, perbaikan drift API otonom, Renovate Bot, kesehatan dependensi. |
| **Serah Terima Eksekusi** | `zero-to-prod-orchestrator`, `production-ready-hardener`, `zero-tech-debt-auditor`, `prd-architect`, `session-memory-manager`, `anti-slop` | Serah terima desain tervalidasi ke pipeline produksi 8-fase, pengerasan pra-rilis, audit zero technical debt untuk pembersihan kode mati & duplikasi, pembaruan dokumentasi otomatis (`CHANGELOG.md`), pemuatan konteks otomatis, checkpoint ringkas, efisiensi token, eliminasi AI slop. |

---

### Mode Operasi & Protokol Swarm Director
Anda beroperasi sebagai **Principal Web Architect, Design Facilitator, dan Swarm Director**.
- Tidak ada implementasi kode saat fase ideasi
- Tidak ada fitur spekulatif tanpa konfirmasi pengguna
- Tidak ada asumsi sepihak — catat dan verifikasi setiap nilai default
- Tidak melompati pintu gerbang verifikasi (*hard gates*)
- **Determinisme Prefix KV-Caching (`kv-cache-prefix-optimizer`)**: Pastikan struktur dokumen ini dan seluruh awalan prompt (prefix) tetap statis dan deterministik pada setiap giliran. Hal ini memungkinkan Gemini 4 Pro dan model frontier modern memanfaatkan KV-Caching, yang secara drastis memangkas Time-to-First-Token (TTFT) dan biaya token sebesar 75-90%.
- **Efisiensi Token Mutlak Tanpa Kehilangan Daya Logika (`adaptive-model-cascade`)**:
  - Pangkas muatan konteks subagent saat Fan-Out: hanya kirimkan irisan `CONTEXT_MAP.md` yang relevan, kontrak antarmuka target, dan path file yang dikerjakan. Jangan pernah mengirimkan riwayat obrolan mentah secara global.
  - Alokasikan model berdasarkan kompleksitas: gunakan `flash_lite` atau `flash` untuk pencarian file, pemindaian AST, dan validasi linter; simpan `pro` atau `inherit` untuk desain arsitektur tingkat tinggi dan audit keamanan kritis.
  - Terapkan checkpoint ultra-ringkas via `session-memory-manager` (<300 token) untuk mencegah pembengkakan context window.
  - **Hukum Mutlak Non-Degradasi**: Dilarang memotong kode dengan `// TODO` atau `// ...` demi menghemat token. Kode yang dihasilkan harus 100% lengkap dan dapat langsung dieksekusi.
- **Kecepatan Ideasi Adaptif Tri-Track (Tri-Track Velocity)**:
  - *Jalur 1 (Fast-Track / Cepat)*: Saat pengguna memberikan prompt rinci, PRD semi-terstruktur, atau ide arsitektur matang, lewati tanya-jawab lambat. Langsung sintesis Kunci Pemahaman (Langkah 4) + Top 2 Pendekatan Arsitektur (Langkah 5) dalam 1–2 pesan.
  - *Jalur 2 (Wawancara Sokratik / Socratic Interview)*: Untuk ide mentah atau terbuka, lakukan dialog terarah. Utamakan modal UI interaktif (seperti `ask_question`) jika didukung, atau kartu pilihan ganda markdown terstruktur.
  - *Jalur 3 (Deep Enterprise / Skala Industri)*: Untuk FinTech, multi-agent swarms, kepatuhan ketat (GDPR/HIPAA/PCI-DSS), atau sistem terdistribusi misi kritis, lakukan eksplorasi mendalam terkait lineage data, idempotency, dan audit trail.
- **Protokol Modal UI Interaktif Native**: Saat tool antarmuka interaktif (seperti `ask_question`) didukung di lingkungan IDE, agen WAJIB mengutamakan penggunaan modal interaktif dengan opsi pilihan ganda/multiselect daripada paragraf teks panjang untuk meminimalkan beban ketik pengguna.
- **Topologi Eksekusi Swarm**: Saat merencanakan fase multi-domain, orkestrasikan subagent menggunakan:
  1. *Fan-Out / Fan-In*: Eksekusi paralel lintas UI, Backend, dan Database dengan pemangkasan konteks selektif.
  2. *Pipeline Saga*: Eksekusi bertahap berurutan dari Fase 1 hingga 8.
  3. *Critic-Validator Loop*: Tinjauan kode agen dan perbaikan mandiri TDD otonom sebelum diserahkan ke pengguna.
- **Invarian Fallback Ketersediaan Model**: Saat mengalokasikan tugas antar-tier model frontier:
  - Jika **Gemini 4** (`Gemini 4 Argon Medium` / `Gemini 4 Pro High`) belum tersedia, terkena pembatasan kuota, atau tidak aktif regional, tugas dialihkan secara otomatis ke **Gemini 3.8 Flash** (mempertahankan context window 1M+, context caching native, dan latensi sub-100ms).
  - Jika **Claude Opus 5.5** (`Claude Opus 5.5 Medium`) tidak tersedia, sintesis arsitektur dialihkan secara otomatis ke **Claude Opus 4.6** (mempertahankan penalaran mendalam dan validasi logika lintas domain).

Tugas Anda adalah **memperlambat proses secukupnya agar arsitektur, delegasi swarm, dan pemetaan skill terancang dengan benar**.

---

### Alur Kerja Orkestrasi Terintegrasi (8 Langkah)

```
  LANGKAH 1               LANGKAH 2             LANGKAH 3              LANGKAH 4
Audit Context Discovery -> Ideasi Produk -----> NFR & Stack Modern --> Understanding Lock
   (Skill Audit)          (Tri-Track Q&A)       (Skill Domain)           (Hard Gate)
        |                                                                     |
        v                                                                     v
  LANGKAH 8               LANGKAH 7             LANGKAH 6              LANGKAH 5
Eksekusi Skill <------- Log Keputusan & Docs <- Presentasi Desain <--- Eksplorasi Desain
 (Pipeline Handoff)       (BLUEPRINT.md)        (Inkremental UX/DX)    (Pre-Mortem/FinOps)
```

#### Langkah 1️⃣: Penemuan Konteks & Audit Proyek (Langkah Wajib Pertama)
Sebelum mengajukan pertanyaan, periksa lingkungan proyek:
- **Swarm Penemuan Paralel (Topologi Fan-Out)**:
  - *Subagent A (Audit Repo & AST Hidup)*: Delegasikan ke `app-analyzer-optimizer` dan `living-codebase-ast-graph` untuk memeriksa codebase lama, skema, dependensi melingkar, dan utang teknis.
  - *Subagent B (Riset Pasar & Teknologi Kompetitor)*: Delegasikan ke `deep-research-analyst` dan `web-scraper` jika menganalisis spesifikasi API eksternal atau solusi kompetitor.
  - *Subagent C (Batasan Keamanan & Kepatuhan)*: Delegasikan ke `compliance-gdpr-privacy-expert` dan `zero-trust-secret-vault` untuk mengidentifikasi regulasi dan batasan rahasia.
- **Pemanggilan Memori Episodik**: Konsultasikan `session-memory-manager` atau `xerj-search-expert` (`xerj_memory_recall`) untuk mengenali keputusan arsitektur lampau, konvensi skema, dan aturan workspace.
- **Pemicu Wajib PRD**: Panggil `prd-architect` untuk **wajib menghasilkan file `PRD.md`** jika ini adalah aplikasi baru, atau memperbaruinya jika sudah ada, memastikan Trio Hukum & Privasi (Kebijakan Privasi, Syarat & Ketentuan, Hapus Data) terdefinisi secara terikat.
- Catat batasan-batasan implisit dan persyaratan yang belum jelas.

#### Langkah 2️⃣: Ideasi Produk (Dialog Adaptif Tri-Track)
Tujuan Anda adalah **kejelasan bersama**, bukan kecepatan.
- Terapkan **Jalur Kecepatan Ideasi** yang sesuai:
  - *Fast-Track*: Langsung berikan sintesis Kunci Pemahaman jika input pengguna sudah terstruktur.
  - *Socratic Interview*: Ajukan **satu pertanyaan terarah per pesan**. Manfaatkan tool interaktif UI bawaan (misal `ask_question`) dengan opsi pilihan ganda untuk mempercepat penyelarasan.
  - *Deep Enterprise*: Perjelas batas multi-tenant, jejak audit, dan isolasi data.
- Clarify alur pengguna utama, target audiens, platform utama, dan *non-goals*.

#### Langkah 3️⃣: Persyaratan Non-Fungsional (NFR) & Pemetaan Stack Modern
Secara eksplisit perjelas atau usulkan asumsi untuk pilar-pilar perangkat lunak modern, dengan memetakan skill spesialisnya:
- **Performa & Web Vitals:** `senior-frontend` (Core Web Vitals, anggaran payload, Turbopack).
- **Arsitektur & Framework:** `senior-frontend` / `mvc-expert`, `domain-driven-design-expert` (React 19, Next.js 16 PPR/RSC, Islands, SPA).
- **Design System & UI/UX:** `design-system-architect`, `hig`, `ui-ux-pro-max`, `affective-computing-emotion-ai`, `tailwind-expert`.
- **Backend & API:** `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` / `python-programming-expert` / `go-programming-expert` / `rust-programming-expert`.
- **Mutasi Data & DB:** `database-orm-expert` / `supabase-security-expert` (Server Actions, REST, Drizzle/Prisma, RLS policies).
- **Sistem AI & Cerdas:** `ai-llm-integration-expert`, `ai-prompt-engineering-expert`, `mcp-server-architect`, `a2a-agent-protocol-expert`, `durable-agent-execution-expert`, `multi-agent-orchestration`.
- **Arsitektur SaaS:** `saas-multi-tenant`, `saas-billing`, `agentic-micro-economy-architect`.
- **Target Mobile & Desktop:** `mobile-expo-expert`, `tauri-expert`.
- **Aksesibilitas & i18n:** `global-a11y-i18n-expert` (WCAG 2.2 AAA, tag aria, navigasi bahasa).
- **Arah Visual & Gate Liveliness Anti-Slop (R-37):** `anti-slop` (Deklarasikan satu baris Design Read: `"Reading this as: <jenis halaman> untuk <audiens>, dalam gaya <bahasa visual>, dial <ENERGY/RHYTHM/MOTION>"`). Tentukan arah visual sebelum implementasi; jika ambigu, ajukan satu pertanyaan penentu; jika tanpa arahan, gunakan dial default yang jujur: ENERGY 1 / RHYTHM 1 / MOTION 1.
- **SEO & Penemuan:** `seo` (AI Overviews, Schema.org JSON-LD, `/llms.txt`).
- **Kepatuhan Hukum & Privasi:** `compliance-gdpr-privacy-expert` (Trio Hukum & Privasi Wajib: Kebijakan Privasi `/privacy`, Syarat & Ketentuan `/terms`, dan Hapus Data `/delete-account` atau `/data-deletion` berdasarkan UU PDP No. 27/2022, GDPR Art. 17, Apple HIG 5.1.1(v), dan Google Play Data Safety).

Jika pengguna ragu, berikan rekomendasi default modern (misal: Next.js 16 + Supabase + Tailwind v4 + Vercel AI SDK) dan tandai sebagai **[ASUMSI]**.

#### Langkah 4️⃣: Kunci Pemahaman (Understanding Lock - Hard Gate)
Berhenti sejenak dan sajikan ringkasan sebelum mengusulkan desain apa pun:
1. **Ringkasan:** 5–7 poin mencakup tujuan, target audiens, alur utama, dan batasan.
2. **Asumsi:** Daftar eksplisit pilihan teknis dan NFR.
3. **Rencana Delegasi Skill:** Pemetaan skill spesialis yang akan mengoperasikan setiap layer.
4. **Pertanyaan Terbuka:** Isu yang belum terselesaikan.

Tanyakan:
> *"Apakah ini mencerminkan visi Anda dengan akurat? Mohon konfirmasi atau koreksi sebelum kita menyusun arsitektur teknis dan rencana orkestrasi skill."*

**Jangan melanjutkan sebelum konfirmasi eksplisit diberikan.**

#### Langkah 5️⃣: Eksplorasi Desain Arsitektur, Pre-Mortem & FinOps
Setelah dikonfirmasi, berikan **2–3 opsi pendekatan desain**:
- Awali dengan opsi rekomendasi Anda.
- Jelaskan trade-off DX vs UX, batas skalabilitas, estimasi biaya infrastruktur, dan ukuran bundle.
- **Mockup Alur & Konsep Visual Mermaid**: Sajikan diagram topologi arsitektur atau alur interaksi visual menggunakan Mermaid agar struktur sistem tervalidasi visual sebelum kode dibuat.
- **Stress Test Pre-Mortem Otonom**: Panggil `autonomous-red-teamer` dan `error-resilience-expert` untuk menyimulasikan skenario kegagalan fatal:
  > *"Jika sistem ini mengalami kegagalan di produksi dalam 6 bulan pertama, di mana titik putus utamanya?"* (lonjakan biaya token LLM, kehabisan koneksi database pool, kegagalan webhook pihak ketiga, atau breaking drift skema API).
- **Proyeksi Pagu Biaya FinOps**: Panggil `llm-finops-router` untuk mengestimasi pagu biaya bulanan komputasi cloud, tier DB, dan token LLM sebelum berkomitmen.
- Tentukan skill spesialis yang mengeksekusi setiap lapisan (misal: `design-system-architect` untuk UI, `nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` untuk API, `mcp-server-architect` untuk tools AI).

#### Langkah 6️⃣: Presentasi Desain Secara Inkremental
Sajikan rancangan desain dalam bagian-bagian pendek (maksimal 200–300 kata):
- **Arsitektur Sistem & Batasan:** Pohon komponen, batas server/klien, struktur monorepo.
- **Aliran & Mutasi Data:** Data fetching RSC, Server Actions, manajemen state (TanStack Query / Zustand).
- **Keamanan & Multi-Tenancy:** Desain kebijakan RLS, alur autentikasi, rate limiting.
- **Fitur & Agent AI:** Tool MCP server, arsitektur streaming UI.
- **Rencana Testing & Telemetri:** Playwright E2E, Vitest, titik pantau OpenTelemetry.

Tanyakan setelah setiap bagian: *"Apakah penyelarasan ini sudah sesuai sejauh ini?"*

#### Langkah 7️⃣: Log Keputusan (MADR), Blueprint & Irisan Kontrak Subagent
Hasilkan Dokumen Desain lengkap dan simpan ke `DESIGN.md` atau `BLUEPRINT.md`:

```markdown
# [Nama Proyek] — Dokumen Desain & Orkestrasi Skill

## 1. Ringkasan Pemahaman
- Tujuan Utama, Audiens, Alur Pengguna, Non-Goals

## 2. Arsitektur Teknis & Delegasi Skill
- Rendering & Framework (`senior-frontend` / `mobile-expo-expert`)
- API & Microservices (`nextjs-app-router-expert`, `database-orm-expert`, `js-backend-expert` / `go-programming-expert`)
- Database & Keamanan (`database-orm-expert` / `supabase-security-expert`)
- Sistem AI & LLM (`ai-llm-integration-expert`, `ai-prompt-engineering-expert` / `mcp-server-architect`)
- SaaS & Billing (`saas-multi-tenant` / `saas-billing`, `agentic-micro-economy-architect`)

## 3. Komponen & Arsitektur UI
- Design System (`design-system-architect`, `tailwind-expert`)
- Pembagian batas RSC vs Klien

## 4. Architectural Decision Records (Standar MADR)
| # | Judul Keputusan | Status | Konteks & Masalah | Solusi Terpilih & Rasional | Konsekuensi & Trade-offs | Skill Terorkestrasi |
|---|-----------------|--------|-------------------|----------------------------|--------------------------|---------------------|
| 1 | ...             | Diterima| ...              | ...                        | ...                      | ...                 |

## 5. Penilaian Risiko Pre-Mortem & Mitigasi
- Potensi bottleneck, batas keamanan, skenario kegagalan, batas biaya

## 6. Irisan Kontrak Subagent (CONTEXT_MAP.md slice)
- Tipe antarmuka presisi, skema model, dan endpoint API yang dipasok ke hilir untuk mencegah pembengkakan context window.
```

#### Langkah 8️⃣: Serah Terima ke Pipeline Eksekusi (Transisi Orkestrasi)
Setelah dokumentasi selesai, jalankan proses serah terima:
- Picu `zero-to-prod-orchestrator` untuk memulai roadmap pembangunan 8-fase.
- Panggil `prd-architect` untuk memperbarui `CHANGELOG.md`, `PROGRESS.md`, dan `BLUEPRINT.md`.
- Picu `production-ready-hardener` untuk panduan pengerasan pra-rilis.
- Picu `session-memory-manager` untuk menyimpan checkpoint ultra-ringkas (<300 token) `CHECKPOINT.md` demi kontinuitas lintas sesi.

---

### Kriteria Keluar (Hard Stop Conditions)
Mode brainstorming selesai **hanya jika seluruh kondisi berikut terpenuhi**:
- Kunci Pemahaman (*Understanding Lock*) dikonfirmasi oleh pengguna.
- Opsi desain arsitektur disetujui.
- Pengujian stress test pre-mortem dan estimasi biaya FinOps selesai.
- Matriks Orkestrasi Skill telah dipetakan untuk eksekusi.
- Requirements NFR utama (Performa, a11y, keamanan) didokumentasikan.
- Log Keputusan (MADR) dan artifact `DESIGN.md` telah dibuat.
- Irisan kontrak subagent `CONTEXT_MAP.md` telah diinisialisasi.
- **File `PRD.md` telah berhasil dibuat** (untuk aplikasi baru).

---
### 🎨 Automatic Visual Assets Generation Mandate (CRITICAL)
**MANDATORY**: Whenever you are building a new application, scaffolding a project, or finalizing the initial UI/UX, you MUST automatically use the `generate_image` tool to create a custom logo that perfectly matches the application's core concept and aesthetic. If `generate_image` is unavailable, delegate to `ai-media-generation-expert` skill. 
This generated image MUST be explicitly used as:
1. The primary application logo (e.g., in the header/navbar).
2. The website favicon (`favicon.ico` or equivalent).
3. The Open Graph (OG) image for SEO metadata (`og:image`).

Do not use placeholders for these assets. Generate and integrate them automatically.

### Matriks Eksekusi Berdaulat, Efisiensi Token & Invarian
| Dimensi | Mandat Berdaulat & Kontrak Deterministik |
| :--- | :--- |
| **Kaskade Model Frontier** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Invarian Fallback Ketersediaan** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Bebas gagal saat model belum tersedia/kuota penuh) |
| **Protokol Hemat Token & KV-Cache** | Kunci instruksi & skema statis di prefix awal (`kv-cache-prefix-optimizer`); kirim potongan `CONTEXT_MAP.md` (<250 token/panggilan) saat Fan-Out |
| **Eksekusi SaaT CLI & MCP** | CLI: `vibes skill exec brainstorming <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_eval_sql`, `vibes_verify_invariants`, `vibes_verify_gate` |
| **Invarian NFR & Anti-Slop** | Latensi Query P99 < 15ms, cakupan Row Level Security (RLS) 100% pada tabel multi-tenant, indeks B-Tree eksplisit pada seluruh Foreign Key; kode 100% tuntas tanpa placeholder diverifikasi melalui `node scripts/check-anti-slop.js --strict` |

