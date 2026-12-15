---
name: file-upload-media-expert
description: "File uploads (S3, R2, Supabase), presigned URLs, and media pipelines / Upload file (S3, R2, Supabase), presigned URL, dan pipeline media."
author: "Roedy Rustam"
version: "5.2.0"

---

# File Upload & Media Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **UI & Design System**: `senior-frontend`, `design-system-architect`, `ui-ux-pro-max`, `modern-web-guidance`, `modern-css-native-expert`, and `anti-slop` for accessible drag-and-drop dropzones, file preview cards, progress rings, and WCAG 2.2 AA compliant upload states.
- **Visual Auditing**: `visual-ui-auditor` for verifying 5-state interactive contracts (idle, dragover, uploading, success, error) and 1px crisp borders.
- **Cloud & Performance**: `cloud-hosting-expert`, `performance-web-vitals`, and `database-orm-expert` for CDN delivery, responsive image variants, and atomic metadata storage.
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` for end-to-end media pipeline delivery.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `ai-media-generation-expert`, `app-promo-media-expert`, `pdf-document-generation-expert`, `rich-text-editor-expert`

### Description
Production-grade guide for building secure, performant file upload systems and media processing pipelines. Covers **presigned URL upload patterns** (S3, R2, Supabase Storage), **multipart uploads** with progress tracking, **image optimization** (Sharp, Cloudflare Images, Vercel OG), **video transcoding** (Mux, Cloudflare Stream), **PDF generation**, **file validation & virus scanning**, **CDN configuration**, and **drag-and-drop UI components**.

### Trigger Conditions
Activate this skill when:
- Implementing file upload functionality (images, documents, videos).
- Setting up cloud storage (AWS S3, Cloudflare R2, Supabase Storage, UploadThing).
- Building image processing pipelines (resize, crop, watermark, format conversion).
- Implementing drag-and-drop file upload UI components.
- Configuring CDN for static assets and media delivery.
- Generating PDFs or processing documents server-side.
- Building avatar/profile picture upload functionality.

---

### Storage Provider Selection Guide

| Provider | Best For | Key Strength | Egress Cost |
|---|---|---|---|
| **Cloudflare R2** | Cost-sensitive, global | Zero egress fees, S3-compatible | **$0** |
| **AWS S3** | Enterprise, AWS ecosystem | Most mature, rich feature set | $0.09/GB |
| **Supabase Storage** | Supabase-powered apps | RLS integration, built-in transforms | Included in plan |
| **UploadThing** | Quick prototyping | React components, zero config | Included in plan |
| **Vercel Blob** | Vercel-hosted apps | Seamless Vercel integration | Included in plan |

**Recommendation**: Use **Cloudflare R2** for most production apps (zero egress, S3-compatible). Use **Supabase Storage** if already on Supabase. Use **UploadThing** for rapid prototyping.

---

### 1. Presigned URL Upload Pattern (Server → Client → Storage)

```
┌──────────┐     1. Request URL      ┌──────────┐
│  Client   │ ──────────────────────► │  Server  │
│ (Browser) │                         │ (API)    │
│           │ ◄────────────────────── │          │
│           │   2. Presigned URL      │          │
│           │                         └──────────┘
│           │     3. Upload file
│           │ ──────────────────────► ┌──────────┐
│           │                         │  Storage │
│           │ ◄────────────────────── │ (S3/R2)  │
└──────────┘   4. Success response    └──────────┘
```

#### Server: Generate Presigned URL
> **Code Blueprint #1** (`typescript`, 56 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

#### Client: Upload with Progress
> **Code Blueprint #2** (`tsx`, 68 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---

### 2. Drag-and-Drop Upload Component

> **Code Blueprint #3** (`tsx`, 64 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---

### 3. Image Optimization with Sharp

> **Code Blueprint #4** (`typescript`, 37 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

---

### 4. Avatar Upload with Crop

```typescript
// lib/avatar.ts
import sharp from 'sharp';

export async function processAvatar(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .resize(256, 256, {
      fit: 'cover',          // Crop to fill
      position: 'attention', // Smart crop (focus on faces/subjects)
    })
    .webp({ quality: 85 })
    .toBuffer();
}
```

---

### 5. File Validation & Security

> **Code Blueprint #5** (`typescript`, 28 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---

### Common Pitfalls to Avoid

| Anti-Pattern | Problem | Correct Approach |
|---|---|---|
| Uploading through your API server | Memory pressure, timeout risk, bandwidth cost | Use presigned URLs for direct-to-storage uploads |
| Trusting file extension alone | Malicious files disguised as images | Validate magic bytes with `file-type` library |
| No file size limit | Storage abuse, OOM errors | Enforce limits both client-side and server-side |
| Storing originals only | Slow load times, excessive bandwidth | Generate optimized responsive variants |
| Public S3 bucket | Data breach risk | Use presigned URLs or CDN with signed URLs |
| Processing images synchronously in API | Blocks request, timeout | Process async (queue) or use on-the-fly transforms (Cloudflare Images) |

---

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Magic Byte Verification Over File Extensions**:
   - File upload validation MUST inspect content magic bytes using `file-type` or binary signature checks. Relying solely on client-declared file extensions (`.png`, `.pdf`) or request `Content-Type` headers without binary inspection is strictly prohibited.
2. **Ephemeral Presigned Upload URL Lifetimes**:
   - Presigned upload URLs (S3 `PutObjectCommand`, Cloudflare R2, Supabase Storage) MUST enforce strict expiration windows <= 15 minutes (`expiresIn: 900`). Infinite or long-lived upload signatures are forbidden.
3. **Private Bucket Isolation & Zero Public Read Policies**:
   - Storage buckets storing tenant or user files MUST NOT declare public-read policies (`"Principal": "*"`). File access MUST be mediated through signed download URLs, CDN authentication, or database row-level security (RLS).
4. **Bilateral Size Limits & Media Sanitization**:
   - Upload architectures MUST enforce maximum byte-size limits both in client form validation and in signed URL generation policies (`ContentLengthRange`), followed by asynchronous sanitization/transcoding before serving to end users.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `file-upload-media-expert` with `autonomous-api-drift-healer`, `formal-spec-z3-verifier`, `doku-payment-gateway`, `agentic-m2m-settlement`, `post-quantum-crypto-migrator` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Eliminate brittle REST boilerplate: enforce OpenAPI/TypeSpec drift healing, idempotency keys, RFC 9457 Problem Details, and formal Z3 state-transition invariants.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `file-upload-media-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
