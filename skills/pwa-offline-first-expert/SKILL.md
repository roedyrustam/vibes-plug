---
name: pwa-offline-first-expert
description: "Offline-first PWA architecture, OPFS SQLite, and local sync / Arsitektur PWA offline-first, OPFS SQLite, dan sinkronisasi lokal."
author: "Roedy Rustam"
version: "5.2.0"

---

# PWA & Offline-First Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Expert guide for building enterprise-grade **Local-First** and **Progressive Web Applications (PWA)**. Eliminates loading spinners by reading and writing to local databases (OPFS SQLite, RxDB, IndexedDB) first, replicating seamlessly in the background with zero conflict (CRDTs, ElectricSQL, PowerSync), and packaging to native stores via PWABuilder.

### Trigger Conditions
- Applications requiring full offline functionality (field operations, mobile dashboards, transit apps).
- User experience demands 0ms local read/write latency without loading spinners.
- Multi-device sync architecture with automatic conflict resolution.
- Packaging web apps for distribution on Google Play Store, iOS Safari PWA, or Microsoft Store.

---

## 1. The Local-First Principles (2026 Standard)

1. **No Spinners for Local Data**: UI reads and writes to local storage (OPFS / IndexedDB) synchronously. Latency is always 0ms.
2. **Multi-Device Conflict-Free Replication**: Changes replicate in the background using CRDTs or central event logs (ElectricSQL / PowerSync).
3. **Network is an Enhancement**: App is 100% functional on an airplane or subway without internet.
4. **User Owns Their Data**: Data persists on client hardware first; cloud server is a backup/sync relay.

---

## 2. Production Recipe: Service Worker Caching (Workbox v7 / Native SW)

> **Code Blueprint #1** (`typescript`, 95 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

---

## 2b. Production Recipe: Storage Quota Eviction Guard & Persistent Storage Request (TypeScript)
Mobile browsers (especially iOS WebKit and Android Chrome under low disk space) can silently evict IndexedDB/OPFS data unless `navigator.storage.persist()` is requested and quota usage is monitored:

> **Code Blueprint #2** (`typescript`, 40 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Hard Guardrails (Declarative Invariants)
- **Never Cache `POST` / `PUT` / `DELETE` Mutations in Service Worker `CacheStorage` as GET Responses**: Non-GET mutations must bypass `caches.match()` and be queued in an idempotent offline outbox with an `Idempotency-Key` header.
- **Versioned Cache Cleanup on `activate`**: Every Service Worker `activate` listener must delete stale versioned caches (`keys.filter(k => k !== CACHE_NAME)`) so outdated bundles never persist indefinitely.
- **Parameterized Sync Replication Queries**: Never interpolate unsanitized document strings into GraphQL/SQL sync pull/push queries; always bind GraphQL `variables` and enforce server-side tenant authorization.
- **Request `navigator.storage.persist()` for Local-First Databases**: Call `navigator.storage.persist()` and monitor `navigator.storage.estimate()` so mobile OS storage pressure does not silently wipe OPFS/IndexedDB state.

---

## 3. Production Recipe: Local-First Database Sync with RxDB (TypeScript)

> **Code Blueprint #3** (`typescript`, 59 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

## 4. App Store Distribution: PWABuilder Standard

To distribute your web application on **Google Play Store** (TWA - Trusted Web Activity) and **Microsoft Windows Store**:
1. Ensure Web App Manifest has:
   - `display: "standalone"`
   - `id: "/?source=pwa"`
   - `icons`: At least 192x192 and 512x512 maskable PNGs.
   - `shortcuts` for rapid action launching.
2. Generate signed Android APK/AAB or Windows MSIX packages using:
   ```bash
   npx @pwabuilder/cli https://myapp.com
   ```

---

## Orchestration & Integration

- **`modern-web-guidance`**: Modern Web APIs, PWA install prompts, and service worker best practices.
- **`design-system-architect`**: Offline state indicators, sync status chips, and install prompt modals.
- **`ui-ux-pro-max`**: Offline UX patterns, optimistic mutation feedback, and 0ms instantaneous navigation.
- **`visual-ui-auditor`**: Multimodal vision auditing of offline banners, install dialogs, and standalone PWA windows.
- **`anti-slop`**: Anti-slop PWA engineering, zero fake offline mockups, and complete Service Worker lifecycles.
- **`senior-frontend`**: For UI integration with offline state bars and optimistic mutation hooks.
- **`state-management-expert`**: For connecting RxDB / local stores with Zustand or TanStack Store.
- **`database-orm-expert`**: For designing compatible backend schemas with ElectricSQL / Postgres.
- **`email-notification-expert`**: For Web Push Notification subscription handling.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `reactive-sync-engine-expert`, `local-slm-edge-ai-expert`, `mobile-expo-expert`, `flutter-dart-expert`, `tauri-expert`

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `pwa-offline-first-expert` with `local-slm-edge-ai-expert`, `reactive-sync-engine-expert`, `passkeys-webauthn-identity-expert`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Upgrade standard app scaffolds with offline-first OPFS/SQLite sync, WebAuthn Passkeys, on-device SLM inference readiness, and strict 60/120fps Zero-GC budgets.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `pwa-offline-first-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
