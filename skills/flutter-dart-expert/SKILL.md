---
name: flutter-dart-expert
description: "Flutter 3.27+ and Dart 3.7+ cross-platform apps and Riverpod 3 / Aplikasi lintas platform Flutter 3.27+, Dart 3.7+, dan Riverpod 3."
author: "Roedy Rustam"
version: "5.2.0"
---

# Flutter & Dart Expert (Flutter 3.27 / Dart 3.7 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects with: `brainstorming`, `zero-to-prod-orchestrator`, `design-system-architect`, `ui-ux-pro-max`, `visual-ui-auditor`, `anti-slop`, `database-orm-expert`, `authentication-identity-expert`, `firebase-security-expert`, `ci-cd-devops-architect`, `e2e-testing-expert`, `apple-ecosystem-expert`, `session-memory-manager`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `mobile-expo-expert`, `tanstack-query-expert`, `pwa-offline-first-expert`

### Description
Expert guide for building production-grade cross-platform applications using **Flutter 3.27+** and **Dart 3.7+**. Covers Material 3 adaptive theming, Riverpod 3 state management, go_router declarative navigation, Impeller rendering engine, platform channels, custom render objects, and Firebase/Supabase backend integration for iOS, Android, Web, macOS, Windows, and Linux targets.

### Trigger Conditions
- Building a new Flutter/Dart cross-platform application (mobile, web, desktop).
- Using **Riverpod 3** for state management with code generation.
- Implementing **Material 3** adaptive design with `ColorScheme.fromSeed`.
- Setting up **go_router** declarative navigation with typed routes.
- Writing **platform channels** (MethodChannel/EventChannel) or FFI.
- Integrating Flutter with Firebase, Supabase, or custom REST/GraphQL APIs.
- Optimizing rendering performance with **Impeller** (default engine).
- Building Flutter plugins or packages for pub.dev.

### What's New in 2026

#### Dart 3.7 — Language Improvements
- **Static Metaprogramming (Macros)**: Compile-time code generation for JSON serialization, data classes, and ORM models without build_runner.
- **Pattern Matching Enhancements**: Exhaustive switch expressions with sealed class hierarchies.
- **Extension Types (Stable)**: Zero-cost wrappers for type safety without runtime overhead.
- **Enhanced Enums**: Enum members with fields, methods, and interface implementations.

#### Flutter 3.27 — Framework Updates
- **Impeller (Default)**: Hardware-accelerated rendering engine — eliminates shader compilation jank on iOS, Android, and desktop.
- **Material 3 Complete**: Full M3 component set with adaptive layouts for mobile/tablet/desktop.
- **Platform Views v2**: Improved hybrid composition for embedding native views (maps, ads, WebView).
- **DevTools 2026**: Enhanced performance profiling, widget inspector, and memory analysis.
- **WebAssembly (Stable)**: Flutter web compiled to Wasm for near-native performance.
- **Dart-only Packages**: Build backend APIs with `dart_frog` or `shelf` using the same Dart codebase.

### Core Architecture Patterns

#### 1. Project Setup (Flutter 3.27 + Material 3)
```bash
# Create new Flutter project with all platforms
flutter create --platforms=android,ios,web,macos,windows,linux my_app
cd my_app

# Add core dependencies
flutter pub add flutter_riverpod riverpod_annotation
flutter pub add go_router
flutter pub add freezed_annotation json_annotation
flutter pub add dev:riverpod_generator dev:build_runner dev:freezed dev:json_serializable
```

#### 2. Material 3 Adaptive Theming
> **Code Blueprint #4** (`dart`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 3. Riverpod 3 State Management (Code Generation)
> **Code Blueprint #5** (`dart`, 23 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 4. go_router Declarative Navigation
> **Code Blueprint #1** (`dart`, 30 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 5. Freezed Data Classes & JSON Serialization
> **Code Blueprint #6** (`dart`, 18 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### 6. Platform Channels (Native Interop)
> **Code Blueprint #7** (`dart`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

#### 7. Performance Best Practices
- **Impeller Engine**: Default in Flutter 3.27 — eliminates shader compilation jank. No action needed.
- **const constructors**: Mark widgets `const` wherever possible to skip rebuilds.
- **RepaintBoundary**: Isolate expensive paint operations.
- **ListView.builder**: Always use builder constructors for large lists.
- **Image caching**: Use `cached_network_image` with `CachedNetworkImageProvider`.
- **Isolates**: Use `Isolate.run()` for CPU-intensive work (JSON parsing, image processing).
- **DevTools profiling**: Monitor frame rendering, memory allocation, and widget rebuilds.

#### 8. Testing Strategy
> **Code Blueprint #2** (`dart`, 35 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 9. Background Compute with `Isolate.run()` & Dart 3.7 Exhaustive Sealed `Result<T>`
Offload large JSON parsing or cryptographic work from the UI isolate via `Isolate.run()` to preserve 120fps Impeller frame budgets, and model fallible operations with an exhaustive `sealed class Result<T>`:

> **Code Blueprint #3** (`dart`, 31 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Hard Guardrails (Declarative Invariants)
- **Zero Heavy Parsing on UI Isolate**: MUST offload large JSON decoding (`> 50 KB`), image manipulation, and cryptographic hashing to `Isolate.run(...)` so Impeller maintains a `< 8ms` frame budget.
- **Controller & Subscription Disposal**: MUST dispose every `TextEditingController`, `AnimationController`, `FocusNode`, and `StreamSubscription` inside `State.dispose()` or `ref.onDispose(...)`.
- **Check `context.mounted` After `await`**: MUST guard any `BuildContext` access after an `await` gap with `if (!context.mounted) return;` to prevent unmounted widget exceptions.
- **Lazy `ListView.builder` / `SliverList` for Collections**: MUST use `ListView.builder` or `SliverList.builder` instead of `ListView(children: items.map(...).toList())` for dynamic lists.
- **Integer Minor Units for Currency**: MUST represent monetary prices and balances in integer minor units (`int priceCents` / `int amountIdr`) instead of `double`.

### Anti-Patterns to Avoid
1. **Using `setState` for complex state** — Use Riverpod 3 with code generation.
2. **Nested Navigator stacks** — Use go_router with ShellRoute for tab navigation.
3. **Heavy computation on main isolate** — Offload to `Isolate.run()`.
4. **Ignoring `const` constructors** — Causes unnecessary widget rebuilds.
5. **Using deprecated `Navigator.push`** — Migrate to go_router declarative navigation.
6. **Manual JSON serialization** — Use freezed + json_serializable with build_runner or Dart macros.
7. **Missing Mandatory Store Legal Deliverables** — Apple App Store Guideline 5.1.1(v) & Google Play Data Safety strictly require providing in-app account deletion, a public web deletion URL (`/delete-account` or `/data-deletion`), live Privacy Policy (`/privacy`), and Terms & Conditions (`/terms`).

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `flutter-dart-expert` with `local-slm-edge-ai-expert`, `reactive-sync-engine-expert`, `passkeys-webauthn-identity-expert`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Upgrade standard app scaffolds with offline-first OPFS/SQLite sync, WebAuthn Passkeys, on-device SLM inference readiness, and strict 60/120fps Zero-GC budgets.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `flutter-dart-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
