---
name: ecommerce-expert
description: "E-commerce architecture, product catalogs, cart, and checkout UX / Arsitektur e-commerce, katalog produk, keranjang, dan checkout UX."
author: "Roedy Rustam"
version: "5.2.0"

---

# E-Commerce Architecture & Modern Storefront Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Production guide for high-converting e-commerce architectures, headless storefronts (Medusa.js v2, Shopify Storefront API, Saleor), inventory atomicity, and multi-rail payment integrations (DOKU Checkout, SNAP BI, Stripe). Covers atomic stock reservations to prevent race-condition overselling during flash sales, cart session state machines, structured schema markup (`Product`, `Offer`, `BreadcrumbList`), and localized checkout workflows.

### Trigger Conditions
- Designing or developing an e-commerce platform, marketplace, or custom storefront.
- Integrating headless commerce engines (Medusa.js v2, Shopify Storefront API).
- Preventing inventory race conditions during high-concurrency checkout traffic.
- Integrating localized Indonesian payment methods (DOKU Virtual Account, QRIS, Direct Debit).
- Optimizing product page Core Web Vitals and SEO schema.

### Atomic Inventory Reservation Pattern (PostgreSQL / Drizzle)
Prevents overselling during high-concurrency flash sales using row-level pessimistic locking (`FOR UPDATE`):

> **Code Blueprint #1** (`typescript`, 49 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Medusa.js v2 Workflow Engine Integration

> **Code Blueprint #2** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### E-Commerce SEO Schema Markup (JSON-LD)

> **Code Blueprint #3** (`tsx`, 20 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

## Orchestration & Integration
- **`modern-web-guidance`**: HTML5/CSS standards, modern checkout forms, and web payment APIs.
- **`design-system-architect`**: Storefront design tokens, product cards, pricing badges, and cart drawers.
- **`tailwind-expert`**: Responsive e-commerce grid layouts, gallery carousels, and checkout steps.
- **`ui-ux-pro-max`**: High-converting cart/checkout UX, tabular prices (`tabular-nums`), and 5-state interactive buttons.
- **`visual-ui-auditor`**: Multimodal vision auditing of product storefronts, checkout flows, and mobile responsiveness.
- **`anti-slop`**: Anti-slop e-commerce UI craft, eliminating fake placeholder items and broken cart drawers.
- **`doku-payment-gateway`**: Manages DOKU Checkout modals, QRIS generation, and SNAP BI webhooks.
- **`search-engine-expert`**: Implements full-text and faceted search for catalogs.
- **`nextjs-app-router-expert`**: Fast Server Components for product detail pages with instant SSR.
- **`seo`**: Validates JSON-LD schema markup and Core Web Vitals compliance.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `saas-billing`, `double-entry-ledger-fintech-expert`, `composable-mach-architect`

### Hard Guardrails (Declarative Invariants)
1. **Atomic Inventory Reservation (Zero Overselling)**:
   - Inventory decrements during checkout MUST execute inside a database transaction with pessimistic row locking (`SELECT ... FOR UPDATE` or atomic conditional decrement `WHERE stock >= requested_quantity`).
2. **Integer Minor Unit Currency Precision**:
   - Product prices, taxes, shipping tariffs, and discounts MUST be represented as integer minor units (`priceCents` / integer rupiah). Never perform financial totals using IEEE 754 floating point arithmetic.
3. **Automated SAGA Compensation on Expired Checkout Holds**:
   - Stock holds placed during cart checkout MUST declare a TTL (e.g. 15 minutes). If payment is not completed before expiry, held units MUST be automatically released back to available inventory.
4. **Mandatory Schema.org JSON-LD Structured Data**:
   - Product detail pages MUST embed valid `schema.org/Product` and `Offer` JSON-LD metadata declaring `price`, `priceCurrency`, and canonical `availability` status (`InStock` / `OutOfStock`).

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `ecommerce-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ecommerce-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
