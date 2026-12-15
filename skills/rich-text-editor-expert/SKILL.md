---
name: rich-text-editor-expert
description: "Rich text editors integration (Tiptap, Lexical) & collaboration / Integrasi editor rich text (Tiptap, Lexical) dan kolaborasi."
author: "Roedy Rustam"
version: "5.2.0"

---

# Rich Text Editor Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **`design-system-architect`**: Provides accessible toolbar primitives, floating bubble menus, and surface token styling.
- **`ui-ux-pro-max`**: Typography scale, optical letter-spacing, and readable editorial prose width (`max-w-prose`).
- **`anti-slop`**: Prevents empty paragraph bloat, unstyled placeholder flashes, and dead formatting buttons.
- **`realtime-collaboration-expert`**: Yjs/Automerge CRDTs for collaborative editing.
- **`form-validation-expert`**: Form integration patterns for editor content.
- **`headless-cms-expert`**: CMS schema integration for rich text fields.
- **`file-upload-media-expert`**: Image/video embedding within editor content.
- **`senior-frontend`**: React component patterns for editor wrappers.

### Description
Expert guide for integrating production-quality rich text editors into web applications. Covers Tiptap v2 (ProseMirror-based, extensible), Lexical (Meta's framework, high-performance), and ProseMirror (low-level, maximum control). Includes custom node/mark creation, collaborative editing with Yjs, slash commands, mention systems, image/video embedding, Portable Text output, and accessibility compliance.

### Trigger Conditions
- Adding a WYSIWYG or rich text editor to an application.
- Building collaborative document editing features.
- Creating custom editor extensions (mentions, slash commands, embeds).
- Choosing between Tiptap, Lexical, or ProseMirror.
- Implementing content serialization (HTML, JSON, Markdown, Portable Text).

---

### Editor Selection Guide

| Criteria | Tiptap v2 | Lexical (Meta) | ProseMirror |
|----------|-----------|----------------|-------------|
| Abstraction Level | High | Medium | Low |
| Framework | React, Vue, vanilla | React (primary) | Vanilla JS |
| Extension Ecosystem | ★★★★★ (50+ extensions) | ★★★ (growing) | ★★★★ (community) |
| Collaboration | Yjs built-in | Yjs plugin | Yjs via prosemirror-collab |
| Performance | ★★★★ | ★★★★★ | ★★★★ |
| Learning Curve | Low-Medium | Medium-High | High |
| **Best For** | Most apps, CMS | High-scale, messaging | Custom editors |

**Recommendation:** Use **Tiptap v2** for 90% of use cases. Use **Lexical** for high-performance messaging apps. Use **ProseMirror** only when you need full low-level control.

### Core Patterns

#### 1. Tiptap v2 Setup (React)

> **Code Blueprint #1** (`tsx`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### 2. Custom Slash Command Extension (Tiptap)

> **Code Blueprint #3** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

#### 3. Lexical Setup (React)

> **Code Blueprint #2** (`tsx`, 29 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

#### 4. Content Serialization Patterns
- **JSON** (Tiptap/Lexical): Store editor state as JSON for exact restoration.
- **HTML**: Use `editor.getHTML()` for rendering in non-editor contexts.
- **Markdown**: Convert with `@tiptap/extension-markdown` for developer-facing content.
- **Portable Text** (Sanity): Map Tiptap nodes to Portable Text blocks for CMS storage.

### Production Checklist
- [ ] Content sanitization (DOMPurify) before rendering user HTML.
- [ ] Image upload with presigned URLs (not base64 in content).
- [ ] Keyboard shortcuts documented and accessible.
- [ ] Mobile-responsive toolbar (sticky or floating).
- [ ] Autosave with debounce (500ms) and conflict resolution.
- [ ] Max content length validation.

### Hard Guardrails (Declarative Invariants)
1. **Mandatory DOMPurify Sanitization Gate (Zero Raw HTML Injection)**:
   - User-generated rich text markup rendered outside the editor canvas (e.g. `dangerouslySetInnerHTML`) MUST pass strict DOMPurify sanitization with explicit allowlists of tags and attributes. Injecting raw un-sanitized editor HTML into the DOM is strictly prohibited.
2. **Prohibition of Base64 Inlined Image Blobs**:
   - Rich text editors MUST configure image extensions (`allowBase64: false`) to upload assets to object storage (S3/R2) via presigned URLs and store only secure HTTPS URLs. Inlining base64 data strings directly into document JSON/HTML is strictly prohibited.
3. **Structured JSON Serialization as Source of Truth**:
   - Document state MUST be stored as structured JSON AST (ProseMirror JSON or Lexical state) in the database. Relying solely on HTML strings for primary storage without structured schema representations is prohibited.
4. **Debounced Autosave & Conflict Resolution Invariant**:
   - Autosave listeners on editor updates MUST be debounced ($\ge 300\text{ms}$) to prevent database flooding, and MUST handle optimistic concurrency or merge conflicts via CRDTs (Yjs) in collaborative modes.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `rich-text-editor-expert` with `ephemeral-generative-ui-architect`, `visual-ui-auditor`, `website-design-cloner`, `anti-slop` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Reject generic AI UI templates: enforce 5-state interactive contracts, `tabular-nums`, crisp 1px borders, and multimodal `vibes visual-audit` verification before disk write.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `rich-text-editor-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
