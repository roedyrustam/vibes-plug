---
name: htmx-hypermedia-expert
description: "HTMX 2.0+ hypermedia-driven apps and modern HTML-over-the-wire / Aplikasi berbasis hypermedia HTMX 2.0+ dan HTML-over-the-wire."
author: "Roedy Rustam"
version: "5.2.0"
---

# HTMX & Hypermedia Expert (HTMX 2.0 / HDA Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects with: `modern-web-guidance`, `modern-css-native-expert`, `design-system-architect`, `tailwind-expert`, `ui-ux-pro-max`, `visual-ui-auditor`, `anti-slop`, `brainstorming`, `zero-to-prod-orchestrator`, `js-backend-expert`, `python-programming-expert`, `go-programming-expert`, `rust-programming-expert`, `authentication-identity-expert`, `database-orm-expert`, `session-memory-manager`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `senior-frontend`

### Description
Expert guide for building Hypermedia-Driven Applications (HDA) using **HTMX 2.0+**. Covers htmx core attributes (`hx-get`, `hx-post`, `hx-swap`, `hx-trigger`), server-side rendering patterns, partial page updates, WebSocket/SSE integration, Alpine.js companion patterns, and transitioning from SPA frameworks to lightweight hypermedia architecture.

### Trigger Conditions
- Building server-rendered applications with dynamic interactivity without heavy JS frameworks.
- Using **HTMX** for partial page updates and HTML-over-the-wire patterns.
- Combining HTMX with **Alpine.js** for client-side micro-interactions.
- Implementing **infinite scroll, live search, form validation** via htmx.
- Building with any backend (Express, FastAPI, Go, Rails, Django, Laravel, Hono) and wanting SPA-like UX without React/Vue.
- Migrating from a heavy SPA to a simpler hypermedia architecture.

### Mandatory Latest Version Installation
Always install the latest HTMX 2.x release (never legacy HTMX 1.x):
```bash
npm install htmx.org@latest alpinejs@latest
```

### What's New in 2026

#### HTMX 2.0 — Key Updates
- **Stable WebSocket Extension**: First-class `hx-ws` support for real-time bidirectional communication.
- **SSE Extension (Stable)**: Server-Sent Events via `hx-ext="sse"` for live data streams.
- **View Transitions API**: Native browser view transitions with `hx-swap="transition:true"`.
- **Enhanced History**: Better back/forward navigation with `hx-push-url` and `hx-replace-url`.
- **Improved Extensions API**: Cleaner extension authoring for custom behaviors.
- **Response Targets**: `hx-target-error`, `hx-target-4xx`, `hx-target-5xx` for error-specific rendering.

#### The Hypermedia Renaissance
HTMX has become one of the most starred JavaScript libraries on GitHub, driving a movement back to server-rendered applications with sprinkles of interactivity. Key ecosystem:
- **Alpine.js 3.14+**: Lightweight reactive framework for client-side state that pairs with HTMX.
- **_hyperscript**: Event-driven scripting language from the HTMX team.
- **Tailwind CSS v4**: CSS-first configuration pairs naturally with server-rendered HTML.
- **Template Engines**: Jinja2, Go templates, Handlebars, EJS, Pug — all work natively.

### Core Architecture Patterns

#### 1. HTMX Setup
> **Code Blueprint #1** (`html`, 17 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Partial Page Updates (Core Pattern)
> **Code Blueprint #2** (`html`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

Server response (returns HTML, not JSON):
```html
<!-- /api/search returns this HTML fragment -->
<div class="result-item">
  <h3>Flutter Expert Skill</h3>
  <p>Cross-platform mobile development guide.</p>
</div>
<div class="result-item">
  <h3>Dart Programming</h3>
  <p>Type-safe language for Flutter apps.</p>
</div>
```

#### 3. Live Search with Debounce
> **Code Blueprint #5** (`html`, 12 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

#### 4. Inline Editing
> **Code Blueprint #6** (`html`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### 5. Infinite Scroll
> **Code Blueprint #3** (`html`, 14 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 6. Form Validation (Server-Side)
> **Code Blueprint #4** (`html`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

#### 7. WebSocket Real-Time Updates
```html
<div hx-ext="ws" ws-connect="/ws/notifications">
  <div id="notifications">
    <!-- Server pushes HTML fragments via WebSocket -->
  </div>
</div>
```

#### 8. Server-Sent Events (SSE)
```html
<div hx-ext="sse" sse-connect="/events/stream">
  <div sse-swap="message" hx-swap="beforeend">
    <!-- Each SSE event appends HTML fragment -->
  </div>
</div>
```

#### 9. Alpine.js + HTMX Companion Pattern
> **Code Blueprint #7** (`html`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).

#### 10. Backend Integration (Multi-Language)

**Express.js (Node.js):**
> **Code Blueprint #8** (`javascript`, 11 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-8).

**FastAPI (Python):**
> **Code Blueprint #9** (`python`, 10 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-9).

**Go (net/http + html/template):**
```go
func searchHandler(w http.ResponseWriter, r *http.Request) {
    q := r.URL.Query().Get("q")
    products := searchProducts(q)
    tmpl := template.Must(template.ParseFiles("templates/product-list.html"))
    tmpl.Execute(w, products)
}
```

### When HTMX Is the Right Choice
| Use Case | HTMX | React/Vue SPA |
|:---|:---:|:---:|
| Content sites with dynamic sections | ✅ Ideal | ⚠️ Overkill |
| Admin dashboards | ✅ Ideal | ✅ Also good |
| E-commerce product listings | ✅ Ideal | ✅ Also good |
| Real-time collaborative editors | ❌ Use SPA | ✅ Ideal |
| Complex client-side state (drag-drop, canvas) | ❌ Use SPA | ✅ Ideal |
| SEO-critical pages with interactivity | ✅ Ideal | ⚠️ Requires SSR |

### Anti-Patterns to Avoid
1. **Returning JSON from HTMX endpoints** — HTMX expects HTML fragments. The server renders HTML.
2. **Over-using `hx-swap="outerHTML"`** — Prefer `innerHTML` to avoid losing event listeners on the target element.
3. **Not using `hx-indicator`** — Users need loading feedback. Always show a spinner.
4. **Duplicating client-side state** — If you need complex client state, use Alpine.js, not a full SPA framework alongside HTMX.
5. **Ignoring `hx-push-url`** — Enable URL updates for browser history and shareable links.

### Hard Guardrails (Declarative Invariants)
1. **HTML Fragment Response Invariant (No JSON Payloads)**:
   - HTMX endpoints (`hx-get`, `hx-post`) MUST respond with valid HTML markup fragments or empty 200/204 responses. Returning JSON payloads to HTMX swap targets without a client-side template extension is strictly prohibited.
2. **Mandatory CSRF Token Inclusion on State-Mutating Requests**:
   - All state-mutating requests (`hx-post`, `hx-put`, `hx-delete`, `hx-patch`) MUST include CSRF tokens via `hx-headers='{"X-CSRF-Token": "..."}'` or body token interpolation. Unprotected hypermedia mutations vulnerable to CSRF are strictly prohibited.
3. **Targeted Element Existence & Indicator Invariant**:
   - Every `hx-target` attribute MUST reference a deterministic existing DOM selector (`hx-target="#results"`). State-mutating triggers MUST declare `hx-indicator` to provide visual loading feedback during network round-trips.
4. **XSS Sanitization on User-Generated Hypermedia**:
   - Server-side template rendering of HTML fragments MUST escape user-generated inputs by default. Interpolating raw unsanitized user strings into server HTML responses (`f"<div>{user_input}</div>"`) without HTML entity encoding is strictly prohibited.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `htmx-hypermedia-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `htmx-hypermedia-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
