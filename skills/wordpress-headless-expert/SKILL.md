---
name: wordpress-headless-expert
description: "Headless WordPress architecture with WPGraphQL, ACF, and Next.js / Arsitektur headless WordPress dengan WPGraphQL, ACF, dan Next.js."
author: "Roedy Rustam"
version: "4.8.0"

---

# WordPress Headless Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Frontend & Design System**: `senior-frontend`, `design-system-architect`, `ui-ux-pro-max`, `modern-web-guidance`, and `anti-slop` for headless frontend rendering (Next.js 16 / Astro 7+), Faust.js template components, typography tokens, and responsive layouts.
- **Visual Auditing**: `visual-ui-auditor` for verifying WordPress preview iframe fidelity, responsive breakpoints, and 1px crisp borders.
- **CMS & Backend**: `headless-cms-expert` (CMS comparison and migration) and `nextjs-app-router-expert` (Next.js App Router with WPGraphQL).
- **SEO & Performance**: `seo` (Yoast/RankMath metadata syncing) and `performance-web-vitals` (ISR caching and edge SSR).
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator` for decoupled web architecture.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `astro-framework-expert`, `documentation-site-expert`

### Description
Production guide for architecting, deploying, and maintaining headless WordPress systems. Covers decoupled WordPress backends with WPGraphQL and Advanced Custom Fields (ACF Pro), frontend rendering with Next.js 16 or Astro 7+, Faust.js framework integration, webhook-triggered on-demand revalidation, authentication (JWT / Application Passwords), and WooCommerce headless setups.

### Hard Guardrails (Declarative Invariants)
- **Authenticated Mutation Endpoint Invariant**: Headless mutations, preview routes, and draft content revisions must authenticate with cryptographic signatures (JWT / Application Passwords / Webhook secret verification); exposing unauthenticated mutation or draft endpoints is strictly prohibited.
- **On-Demand Tagged ISR Revalidation**: Content updates from WordPress publish webhooks must trigger on-demand revalidation using specific cache tags (`revalidateTag('wordpress')` or `res.revalidate()`); polling WordPress REST API on every request or blanket cache purging is banned.
- **Typed WPGraphQL Schema Contract**: All frontend data fetching must use typed GraphQL queries (`gql` / TypedDocumentNode); raw SQL injection into WP endpoints or untyped REST querying is prohibited.
- **Zero Exposed Admin Credentials**: WordPress administrative secrets, application passwords, and secret webhook keys must never be exposed to public frontend bundles (must reside strictly in server-only environment variables).

### Non-Functional Requirements (NFR Contract)
- **Edge Cache TTFB**: Edge-cached TTFB $< 100\text{ ms}$ (p95) for content pages.
- **Webhook Revalidation Propagation**: Content update propagation from WordPress publish event to edge cache invalidation $< 1.5\text{ s}$.

### Trigger Conditions
- Decoupling an existing WordPress site into a headless architecture with Next.js/Astro.
- Querying WordPress content using WPGraphQL and ACF Pro field groups.
- Synchronizing SEO metadata (Yoast / RankMath) with modern frontend metadata APIs.
- Setting up on-demand ISR revalidation hooks from WordPress publish events.

---

### Scope Boundary & WordPress-Specific Idioms
- **Use this skill** strictly for PHP/WordPress backends (`wp-graphql`, `wp-graphql-acf`, `wp-graphql-woocommerce`, `wp-graphql-smart-cache`, `wp-json`, Faust.js, Gutenberg block parsing, WP-CLI multisite, Yoast/RankMath SEO schema bridges, and WordPress Application Passwords).
- **Delegate to `headless-cms-expert`** for non-WordPress CMS platforms (Sanity GROQ, Payload CMS, Strapi, Contentful, Directus, Hygraph).
- **WordPress-Specific Hardening**: Disable `xmlrpc.php`, enforce WPGraphQL persisted queries (`graphql_persisted_query`) + query depth/complexity limits, map Gutenberg blocks via `@faustwp/blocks` or `html-react-parser`, and offload media to S3/R2 via WP Offload Media.

### Core Architecture & Patterns

#### 1. WPGraphQL Query Integration (Next.js 16 Server Component)
```typescript
const WP_GRAPHQL_ENDPOINT = process.env.WORDPRESS_API_URL || 'https://cms.example.com/graphql';

interface PostPreview {
  id: string;
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  featuredImage?: {
    node: {
      sourceUrl: string;
      altText: string;
    };
  };
}

export async function fetchWordPressPosts(): Promise<PostPreview[]> {
  const query = `
    query GetLatestPosts {
      posts(first: 10, where: { orderby: { field: DATE, order: DESC } }) {
        nodes {
          id
          title
          slug
          date
          excerpt
          featuredImage {
            node {
              sourceUrl
              altText
            }
          }
        }
      }
    }
  `;

  const res = await fetch(WP_GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    next: { tags: ['wordpress:posts'], revalidate: 3600 },
  });

  const { data } = await res.json();
  return data?.posts?.nodes ?? [];
}
```

#### 2. Yoast / RankMath SEO Metadata Extraction
```typescript
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const query = `
    query GetPostSEO($slug: ID!) {
      post(id: $slug, idType: SLUG) {
        title
        seo {
          title
          metaDesc
          opengraphTitle
          opengraphDescription
          opengraphImage {
            sourceUrl
          }
        }
      }
    }
  `;

  const res = await fetch(WP_GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { slug } }),
  });

  const { data } = await res.json();
  const seo = data?.post?.seo;

  return {
    title: seo?.title || data?.post?.title,
    description: seo?.metaDesc,
    openGraph: {
      title: seo?.opengraphTitle,
      description: seo?.opengraphDescription,
      images: seo?.opengraphImage ? [{ url: seo.opengraphImage.sourceUrl }] : [],
    },
  };
}
```

### WordPress Decoupled Operations & Hardening Contract
- **WPGraphQL Smart Cache & Persisted Queries**: Enable `wp-graphql-smart-cache` with CDN surrogate keys (`X-GraphQL-Keys`) and persisted query allowlists to block arbitrary nested GraphQL DoS attacks.
- **ACF Pro & Gutenberg Block Serialization**: Expose ACF Flexible Content via `wp-graphql-acf` with `show_in_graphql => true`, and parse Gutenberg blocks deterministically using `@faustwp/blocks` or typed AST renderers.
- **PHP Backend Perimeter**: Disable `xmlrpc.php` and public `/wp-json/wp/v2/users` enumeration; authenticate previews via short-lived JWT or Application Passwords stored exclusively in server-only secrets.
- **Verification**: `vibes skill exec wordpress-headless-expert audit` and `node scripts/check-anti-slop.js --strict`.

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `wordpress-headless-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
