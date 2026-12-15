---
name: legacy-code-translator
description: "Safely modernize legacy codebases (PHP, old React, MVC refactoring) into modern clean architectures / Modernisasi codebase legacy (PHP, React lama, refaktor MVC) ke arsitektur modern yang bersih."
author: "Roedy Rustam"
version: "5.2.0"
---

# Legacy Code Translator (Strangler Fig & Refactoring Engine)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Upstream & Reverse Engineering**: `prd-architect` (document reverse-engineered business rules into `PRD.md`), `brainstorming`, `session-memory-manager`.
- **AST & Codebase Intelligence**: `living-codebase-ast-graph` (module dependencies & blast radius), `scalability-clean-code` (Clean Architecture boundaries), `typescript-expert` (strict type contracts).
- **Backend & Database Migration**: `database-orm-expert` (legacy SQL to Prisma/Drizzle schemas),  (modernizing legacy PHP MVC codebases), `js-backend-expert` (Bun/Hono targets), `go-programming-expert` / `rust-programming-expert`.
- **Testing & Anti-Slop Gates**: `autonomous-tdd-debugger` (shadow execution comparison suites), `anti-slop` (zero truncation, no stubbed mocks), `zero-tech-debt-auditor`.

### Description
A systematic, risk-mitigated engineering methodology for migrating large, business-critical legacy codebases (PHP 5/7, Python 2, jQuery, old React Class Components, AngularJS) to modern 2026 enterprise stacks (Next.js 16, TypeScript 5.8+, Bun, Rust, Go) without business downtime or regression. Employs the **Strangler Fig pattern**, **Shadow Execution Harnesses**, and **Golden Master Characterization Tests**.

### 1. Legacy Modernization Strategy Matrix

| Legacy Source | Target 2026 Stack | Strangler Seam / Proxy | Critical Edge Case to Preserve |
| :--- | :--- | :--- | :--- |
| **PHP 5/7 Spaghetti / Old MVC** | **TypeScript (Hono / Next.js) or Go** | Reverse Proxy route-by-route split (`/api/v2/*` $\rightarrow$ new) | PHP implicit float/string coercion & `round()` half-up behavior in billing |
| **Python 2 / Untyped Monolith** | **Python 3.13+ (FastAPI + Pydantic v2) or Rust** | Message Queue consumer shadow fork | Integer division `/` vs `//` semantics and timezone-naive timestamps |
| **jQuery / React 15 Class Components** | **React 19 RSC + Tailwind v4** | Micro-Frontend Island mount or route-level cutover | URL query parameter state and keyboard tab-order workflows |

### 2. Shadow Testing & Parity Verification Harness (TypeScript)
Run the legacy implementation (ground truth) and modern implementation concurrently on live traffic, logging structural discrepancies without impacting customer responses until `100%` parity is proven:

> **Code Blueprint #1** (`typescript`, 43 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### 3. Production Verification Checklist
- [ ] **Golden Master Characterization Tests**: Capture `50+` real input/output fixtures from the legacy code before writing a single line of replacement code.
- [ ] **Never Overwrite In-Place**: Build the modernized module side-by-side (`order-calc.legacy.php` $\rightarrow$ `order-calc.service.ts`) so the original remains intact for diffing and rollback.
- [ ] **Token Slicing (`<= 400 lines/turn`)**: Decompose giant legacy files by AST function boundaries to guarantee 100% complete translations with zero `// TODO` or `// ...` truncations.
- [ ] **Shadow Parity Gate**: Require `0` discrepancies across at least `1,000` shadow executions before flipping primary traffic to the modern service.

---

#### Golden Master Fixture Regression Verifier (TypeScript)
> **Code Blueprint #3** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### Strangler Fig Route-by-Route Canary Proxy (TypeScript)
> **Code Blueprint #2** (`typescript`, 32 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### Idempotent Dual-Write Database Migration Adapter (TypeScript)
> **Code Blueprint #4** (`typescript`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### 4. Archetype-First Modernization & Sibling Variance Probing (Stardust Pattern)
When modernizing large legacy template trees (e.g. 500+ PHP views, Smarty/Blade templates, or legacy Angular/React views), never translate every template from scratch:
1. **Identify View Archetypes**: Group legacy views into distinct archetypes (1 archetype per view type, e.g. Catalog, Detail, Dashboard, Form).
2. **Re-Author the Archetype**: Modernize the archetype into clean, semantic React 19 / TypeScript 5.8+ code using design tokens lifted from CSS rather than porting legacy stylesheets.
3. **Measured Source-Fidelity Gate**: Pass both a functional parity test and a dual-probe (pixel + structural role) diff against the legacy view.
4. **Propagate to Sibling Views**: Run variance probes against sibling templates to budget deltas as component variants rather than creating redundant monolithic templates.

### Hard Guardrails (Declarative Invariants)
- **Non-Destructive Side-by-Side Invariant**: Legacy files MUST NEVER be overwritten in-place or deleted prematurely; new modernized modules must be constructed side-by-side (`order.legacy.php` $\rightarrow$ `order.service.ts`) preserving the original ground truth for characterization diffing.
- **Archetype Re-Authoring Invariant**: Multi-view frontend modernizations must establish and gate clean archetype templates first before mass batch translating sibling views; raw template dumping is banned.
- **Golden Master Characterization Test Gate**: Prior to migrating any legacy function, at least 50 real-world input/output fixtures MUST be recorded and verified against the candidate implementation with 100% parity.
- **Shadow Execution Canary Parity**: Live traffic migrations MUST pass $\ge 1,000$ shadow runs with zero structural discrepancies before shifting primary read/write traffic.
- **Token Slicing Boundary ($\le 400\text{ lines/turn}$)**: Giant monolithic legacy files MUST be partitioned along AST function boundaries; translation prompts must never exceed 400 lines per turn to eliminate truncation slop.

### Non-Functional Requirements (NFR)
- **Zero Regression Rate**: 100% fixture parity match on all recorded legacy behaviors.
- **Shadow Parity Overhead**: Shadow execution comparison latency overhead $\le 15\text{ms}$.
- **Zero Cutover Downtime**: Seamless canary rollout with instant proxy fallback.


---
### Consolidated Clean MVC Refactoring
Includes Model-View-Controller separation, prepared SQL statements, output escaping, and strangler-fig parity harnesses — see [references/mvc-expert.md](references/mvc-expert.md).

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `legacy-code-translator` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
