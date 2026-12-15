---
name: geospatial-maps-expert
description: "Maps and geospatial data: Mapbox GL JS, Leaflet, and PostGIS / Peta dan data geospasial: Mapbox GL JS, Leaflet, dan PostGIS."
author: "Roedy Rustam"
version: "5.2.0"

---

# Geospatial & Maps Expert (2026 Edition)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Description
Expert guide for integrating interactive mapping engines, geospatial vector tiles, and spatial database queries into modern web and mobile applications. Covers MapLibre GL JS (open-source, license-free), Mapbox GL JS v3, Leaflet, Google Maps Platform, deck.gl large-scale visualization, Supercluster client-side marker aggregation, and PostgreSQL/PostGIS spatial query optimization.

### Trigger Conditions
- Embedding interactive vector maps into React, Next.js, or mobile applications.
- Implementing location-based search (*"Find outlets within 5 km"*).
- Managing thousands of map markers with client-side clustering.
- Writing spatial SQL queries using PostGIS (`ST_DWithin`, `ST_MakePoint`, `ST_Distance`).
- Visualizing geospatial GeoJSON datasets, routes, and heatmaps.

### PostGIS Spatial Query Pattern (PostgreSQL)

> **Code Blueprint #1** (`sql`, 27 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### High-Performance React Map Component (MapLibre GL JS)

> **Code Blueprint #2** (`tsx`, 80 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

## Orchestration & Integration
- **`modern-web-guidance`**: Modern Web APIs, canvas performance, and responsive map containers.
- **`design-system-architect`**: Map controls, custom HTML pin markers, popover callouts, and location search inputs.
- **`tailwind-expert`**: Map container overlays, HUD widgets, and sliding panel drawer styling.
- **`ui-ux-pro-max`**: Map viewport ergonomics, smooth fly-to easing, and location pin micro-interactions.
- **`visual-ui-auditor`**: Multimodal vision auditing of rendered map layers, marker contrast, and popups.
- **`anti-slop`**: Anti-slop geospatial craft, zero broken tile rendering and zero unclustered DOM overloads.
- **`database-orm-expert`**: Bridges PostGIS spatial types with Prisma / Drizzle ORM schemas.
- **`senior-frontend`**: Integrates responsive map canvases without blocking main-thread UI interactivity.
- **`performance-web-vitals`**: Lazy-loads vector tile stylesheets and WebGL libraries to maintain optimal LCP and INP.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `data-visualization-expert`, `mobile-expo-expert`, `search-engine-expert`

### Hard Guardrails (Declarative Invariants)
1. **Mandatory PostGIS Spatial GIST Index Invariant**:
   - Every database column storing geospatial geometry or geography data (`geometry(Point, 4326)` or `geography`) MUST have an explicit GiST index (`CREATE INDEX ... USING GIST (geom)`). Unindexed spatial queries scanning full tables are strictly prohibited.
2. **Deterministic Coordinate Order (Longitude, Latitude)**:
   - All GeoJSON primitives, PostGIS constructors (`ST_MakePoint(lng, lat)`), and MapLibre/Mapbox center coordinates MUST follow strict `[longitude, latitude]` (X, Y) coordinate ordering. Inverting coordinates to `[lat, lng]` in GeoJSON arrays is strictly prohibited.
3. **Client-Side Marker Clustering Overload Protection**:
   - Map interfaces rendering dynamic datasets with more than 50 marker points MUST enforce WebGL clustering or Supercluster aggregation. Rendering unclustered DOM elements for massive pin datasets is strictly prohibited to prevent browser jank and UI freezes.
4. **Dynamic Lazy-Loading & WebGL Cleanup Invariant**:
   - Heavy map renderers (MapLibre, Mapbox, deck.gl, Leaflet) MUST be loaded dynamically with SSR disabled (`next/dynamic` with `ssr: false`), and MUST invoke cleanup routines (`map.remove()`) in `useEffect` unmount handlers to prevent WebGL context leaks.

### Blue-Ocean Synergy & Anti-Commodity Protocol
- **Mandatory Blue-Ocean Pairing**: Always compose `geospatial-maps-expert` with `reactive-sync-engine-expert`, `fga-rebac-authorization-expert`, `formal-spec-z3-verifier`, `zero-tech-debt-auditor` so commodity boilerplate is elevated into verified, self-healing production architecture.
- **Anti-Commodity Mandate**: Never emit bare CRUD tables: enforce PostgreSQL RLS, explicit B-Tree indexes on foreign keys, in-memory `vibes db:eval` DDL simulation, and ReBAC authorization checks.
- **Pre-Disk Gate**: Run `vibes verify-gate` and `vibes skill auto-diff --json` to inject <350-token slices and eliminate placeholder slop.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `geospatial-maps-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
