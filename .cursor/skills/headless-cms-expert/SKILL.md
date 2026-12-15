---
name: headless-cms-expert
description: "Headless CMS integration: Sanity, Payload CMS, Strapi, Contentful / Integrasi Headless CMS: Sanity, Payload CMS, Strapi, Contentful."
author: "Roedy Rustam"
version: "4.8.0"

---

# Headless CMS Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Frontend & Design System**: `senior-frontend`, `design-system-architect`, `ui-ux-pro-max`, `modern-web-guidance`, and `anti-slop` for rendering structured CMS blocks (Portable Text, Lexical, Blocks), typography hierarchies, and component layouts.
- **Visual Auditing & Previews**: `visual-ui-auditor` for validating real-time visual draft mode, iframe preview boundaries, and responsive layout fidelity.
- **Frameworks**: `nextjs-app-router-expert` (SSR/ISR on-demand tag revalidation) and `astro-framework-expert` (Content Collections and static site generation).
- **Editor & SEO**: `rich-text-editor-expert` (custom authoring tools), `wordpress-headless-expert` (WPGraphQL & ACF Pro migrations), `documentation-site-expert` (MDX/Mintlify knowledge bases), and `seo` (schema markup, dynamic sitemaps, Open Graph images).
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` for structured content architecture.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `composable-mach-architect`

### Description
Expert guide for selecting, integrating, and optimizing Headless CMS platforms in modern web applications. Covers Sanity v3 (GROQ, Portable Text, Content Lake), Payload CMS 3.x (TypeScript-first, code-defined schemas), Strapi 5 (open-source, self-hosted), Contentful (enterprise, GraphQL), and Storyblok (visual editing). Includes content modeling, preview mode, webhook-based revalidation, and migration strategies.

### Trigger Conditions
- Choosing or integrating a headless CMS.
- Building content-driven websites (blogs, docs, marketing sites).
- Implementing CMS preview/draft mode in Next.js or Astro.
- Designing content models and structured content schemas.
- Migrating from WordPress or monolithic CMS to headless.

---

### Scope Boundary & Non-WordPress CMS Primitives
- **Use this skill** for API-first, non-WordPress CMS platforms: Sanity v3 (GROQ projections, Portable Text serializers, Sanity Studio v3, Presentation tool, Content Releases), Payload CMS 3.x (Next.js native Local API, Drizzle/Postgres adapter, Lexical editor, Collection access hooks), Strapi v5 (Document Service API, Draft & Publish, i18n plugin), Contentful (CDA/CPA, Content Modeling migrations), Storyblok (Visual Editor Bridge), Directus, and Hygraph.
- **Delegate to wordpress-headless-expert** for PHP/WordPress backends, WPGraphQL, ACF Pro, WooCommerce, and Faust.js.

### CMS Selection Guide

| Criteria | Sanity v3 | Payload 3.x | Strapi 5 | Contentful | Storyblok |
|----------|-----------|-------------|----------|------------|-----------|
| Hosting | Cloud (free tier) | Self-hosted / Cloud | Self-hosted | Cloud | Cloud |
| Schema Definition | Code (JS/TS) | Code (TS) | Admin UI / Code | Web UI | Web UI |
| Query Language | GROQ | REST / GraphQL | REST / GraphQL | GraphQL / REST | REST / GraphQL |
| Rich Text | Portable Text | Lexical / Slate | Blocks | Rich Text API | Rich Text |
| TypeScript | ★★★★★ | ★★★★★ | ★★★★ | ★★★ | ★★★ |
| Real-time | ★★★★★ | ★★★★ | ★★★ | ★★★ | ★★★★ |
| Visual Editing | Sanity Studio | Admin Panel | Admin Panel | Web App | Visual Editor |
| **Best For** | Developers | Code-first teams | Open-source fans | Enterprise | Marketing teams |

**Recommendation:** Use **Sanity v3** for developer-heavy teams. Use **Payload CMS** when you need full TypeScript control and self-hosting. Use **Strapi** for open-source requirements.

### Core Patterns

#### 1. Sanity v3 Integration

```typescript
// sanity.config.ts — Schema-as-code
import { defineConfig, defineField, defineType } from 'sanity';

export const postSchema = defineType({
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }] }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
  ],
});
```

```typescript
// Fetching with GROQ in Next.js App Router
import { createClient } from 'next-sanity';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: 'production',
  apiVersion: '2026-08-01',
  useCdn: true,
});

// Server Component
async function BlogPage() {
  const posts = await client.fetch(
    `*[_type == "post"] | order(publishedAt desc) {
      title, slug, publishedAt,
      "excerpt": array::join(string::split(pt::text(body), "")[0..200], "")
    }`
  );
  return <PostList posts={posts} />;
}
```

#### 2. Payload CMS 3.x Integration

```typescript
// payload.config.ts
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';

export default buildConfig({
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL! } }),
  editor: lexicalEditor(),
  collections: [
    {
      slug: 'posts',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'content', type: 'richText' },
        { name: 'status', type: 'select', options: ['draft', 'published'] },
      ],
    },
  ],
});
```

#### 3. Webhook Revalidation (Next.js)

```typescript
// app/api/revalidate/route.ts
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-webhook-secret');
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  revalidateTag(body._type); // Revalidate by content type
  return NextResponse.json({ revalidated: true });
}
```

#### 4. Preview Mode Pattern

```typescript
// app/api/draft/route.ts — Sanity preview
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get('secret');
  const slug = searchParams.get('slug');
  if (secret !== process.env.SANITY_PREVIEW_SECRET) {
    return new Response('Invalid token', { status: 401 });
  }
  (await draftMode()).enable();
  redirect(`/posts/${slug}`);
}
```

### Production Checklist
- [ ] Webhook-based ISR revalidation configured.
- [ ] Preview/draft mode working with CMS studio.
- [ ] Image optimization pipeline (next/image or Sanity image URL builder).
- [ ] Content backup/export strategy defined.
- [ ] CORS and API permissions locked down.
- [ ] CDN caching for API responses configured.

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Webhook Secret Verification Invariant**:
   - Webhook revalidation endpoints (`/api/revalidate` or `/api/webhook`) MUST verify an incoming shared secret or cryptographic HMAC signature against an environment variable (`process.env.REVALIDATION_SECRET`). Unauthenticated revalidation handlers are strictly prohibited.
2. **Draft & Preview Mode Secret Isolation**:
   - Preview routes enabling `draftMode()` MUST validate incoming preview tokens against a dedicated secret (`SANITY_PREVIEW_SECRET`) and sanitize redirection targets to internal relative paths. Open redirection to arbitrary external domains is strictly prohibited.
3. **Structured Content Image Optimization Invariant**:
   - Rich text and CMS images MUST be rendered through optimized image loaders (`next/image` with predefined dimensions or CMS-specific image URL builder) with explicit `width`, `height`, and `alt` tags. Raw unoptimized image URLs directly embedded in `<img>` tags are prohibited.
4. **Strict Schema-as-Code Type Safety**:
   - All CMS document models (Sanity, Payload, Strapi) MUST be maintained as code schemas with generated TypeScript types. Un-typed `any` querying of CMS payload blocks is strictly prohibited.

### API-First CMS Execution Contract
- **Sanity GROQ & Presentation**: Co-locate typed GROQ queries (`defineQuery`), validate webhook HMAC signatures via `parseBody`, and isolate draft previews with `SANITY_PREVIEW_SECRET`.
- **Payload CMS 3.x Local API**: Prefer direct server-side `getPayload({ config })` queries in React Server Components over HTTP loopback; enforce collection-level `access` predicates per tenant.
- **Strapi 5 Document Service**: Query via Document IDs (`documentId`) with explicit `status: 'published' | 'draft'` and strict `populate` projections to avoid over-fetching.
- **Verification**: `vibes skill exec headless-cms-expert audit` and `node scripts/check-anti-slop.js --strict`.

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `headless-cms-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
