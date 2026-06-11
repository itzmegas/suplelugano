# Suple Lugano — Project Proposal

**SDD Phase:** Proposal  
**Date:** 2026-05-28  
**Status:** Draft — awaiting approval

---

## 1. Problem Statement

Suple Lugano is a premium sports supplement brand targeting disciplined athletes who expect the same precision and quality from their digital experience as they do from their products. There is currently no dedicated storefront: the brand lacks a conversion-optimized, visually distinctive online presence that reflects its "Athletic Sophistication" identity.

The goal is to deliver a production-ready e-commerce storefront that:

1. Communicates the brand's premium positioning at first glance.
2. Lets shoppers discover, evaluate, and purchase products with minimal friction.
3. Offloads all transaction complexity (payments, shipping, stock) to the proven Tiendanube platform.
4. Loads fast and ranks well — static generation ensures sub-second Time to First Byte.

---

## 2. Goals

| Priority | Goal                                                                             |
| -------- | -------------------------------------------------------------------------------- |
| P0       | Ship a fully functional storefront (home, catalog, product detail, static pages) |
| P0       | Render every page at build time (Astro SSG) — no runtime server required         |
| P0       | Faithfully implement the "Athletic Elite" design system                          |
| P1       | Keep the Tiendanube integration surface minimal and well-typed                   |
| P1       | Achieve Lighthouse Performance ≥ 90 on mobile                                    |
| P2       | Establish a test-first codebase that CI can gate on                              |

---

## 3. Non-Goals (Explicitly Out of Scope)

The following are **not** built in this project:

- **Cart UI** — no in-app cart, drawer, or mini-cart. "Add to cart" is a direct link to the Tiendanube cart URL for the product.
- **Checkout** — 100 % Tiendanube native (payments, order management, shipping calculation, stock validation).
- **User authentication / accounts** — no login, registration, or order history in the Astro frontend.
- **Real-time stock availability** — stock data is a build-time snapshot. Live inventory is not polled at runtime.
- **Admin / CMS panel** — product and content management happens entirely in Tiendanube's dashboard.
- **Tiendanube partner/app registration** — obtaining the API access token is a prerequisite that the store owner completes before the first build. It is outside the frontend build scope.
- **Mobile native app** — web responsive only.
- **Blog or editorial content system** — not in scope for v1.

---

## 4. Architecture Overview

```
┌────────────────────────────────────────────────────────────┐
│                    BUILD TIME (CI/CD)                      │
│                                                            │
│  Tiendanube REST API  ──►  Astro data fetch  ──►  Static  │
│  (products, categories,      (src/lib/api/)     HTML/CSS  │
│   store metadata)                               /JS bundle │
└────────────────────────────────────────────────────────────┘
                              │
                              ▼  deploy
                 ┌────────────────────────┐
                 │   CDN (Vercel/Netlify) │
                 │   Static file serving  │
                 └────────────────────────┘
                              │
                              ▼  user clicks "Agregar al carrito"
                 ┌────────────────────────┐
                 │  Tiendanube Native     │
                 │  Cart + Checkout       │
                 │  (payments, shipping)  │
                 └────────────────────────┘
```

### 4.1 Framework & Rendering

- **Astro 4+** with `output: 'static'` — every route is pre-rendered to HTML at build time.
- **TypeScript** strict mode throughout.
- **Tailwind CSS v3** with a custom theme derived from the Athletic Elite design system (`tailwind.config.ts`).

### 4.2 Data Layer

All Tiendanube data is fetched once during `astro build`. A thin typed client (`src/lib/tiendanube/client.ts`) wraps the REST API. Data is passed to Astro page components as props; no API calls happen in the browser.

### 4.3 Cart / Checkout Integration

When a user clicks the primary CTA on a product page, they are sent to Tiendanube's native cart URL:

```
https://{store-id}.mitiendanube.com/productos/{product-slug}/
```

The store's Tiendanube domain is stored in a single environment variable (`TIENDANUBE_STORE_URL`) read at build time for link generation.

### 4.4 Environment Variables

| Variable               | Used at    | Purpose                                  |
| ---------------------- | ---------- | ---------------------------------------- |
| `TIENDANUBE_API_TOKEN` | Build time | Bearer token for API requests            |
| `TIENDANUBE_STORE_ID`  | Build time | Store identifier for API base URL        |
| `TIENDANUBE_STORE_URL` | Build time | Native store URL for cart redirect links |
| `PUBLIC_SITE_URL`      | Build time | Canonical URL for SEO/OG tags            |

### 4.5 Hosting (pending decision)

Candidates: **Vercel** or **Netlify**. Both support Astro SSG with zero configuration. Decision deferred; either works without code changes.

---

## 5. Pages & Route Inventory

| Route               | Page                     | Data Source                                   |
| ------------------- | ------------------------ | --------------------------------------------- |
| `/`                 | Home                     | `GET /products` (featured), `GET /categories` |
| `/[category-slug]`  | Category / Catalog       | `GET /categories/{id}/products`               |
| `/productos/[slug]` | Product Detail           | `GET /products/{id}`                          |
| `/nosotros`         | About (static)           | None (MDX or inline copy)                     |
| `/contacto`         | Contact (static)         | Static form (mailto or Formspree)             |
| `/envios`           | Shipping Policy (static) | None (MDX or inline copy)                     |
| `404`               | Not Found                | None                                          |

All dynamic routes are generated at build time via `getStaticPaths()`.

---

## 6. Component Inventory

### Layout Components

| Component    | Description                                                                |
| ------------ | -------------------------------------------------------------------------- |
| `SiteLayout` | Root layout — head, nav, footer, font imports                              |
| `SiteHeader` | Sticky top bar, backdrop-blur, logo, primary nav links, cart-redirect icon |
| `SiteFooter` | Links, payment method icons, social icons, legal copy                      |

### Page-Level Sections (Home)

| Component           | Description                                                              |
| ------------------- | ------------------------------------------------------------------------ |
| `HeroSection`       | Full-viewport hero with high-impact image, display headline, primary CTA |
| `CategoryGrid`      | 3–4 category cards with styled imagery                                   |
| `FeaturedProducts`  | Horizontal/grid showcase of featured products                            |
| `TrustBar`          | Icon row: envío rápido, calidad garantizada, pago seguro                 |
| `NewsletterSection` | Email capture form (mailto or third-party embed)                         |

### Catalog Components

| Component       | Description                                                     |
| --------------- | --------------------------------------------------------------- |
| `ProductGrid`   | Responsive grid of ProductCard components                       |
| `ProductCard`   | Image, name, price, "Ver producto" link                         |
| `FilterSidebar` | Category/tag filters — client-side JS island or URL-param based |
| `SortControls`  | Sort by price / relevance                                       |

### Product Detail Components

| Component         | Description                                                 |
| ----------------- | ----------------------------------------------------------- |
| `ProductGallery`  | Main image + thumbnail strip, keyboard navigable            |
| `ProductInfo`     | Name, price, variant selector, description                  |
| `NutritionalInfo` | Collapsible table/section for supplement facts              |
| `AddToCartButton` | External link to Tiendanube cart URL (not a JS cart action) |
| `RelatedProducts` | Horizontal scroll of related ProductCards                   |

### Shared / Primitive Components

| Component        | Description                                         |
| ---------------- | --------------------------------------------------- |
| `Button`         | Primary (gold), secondary (outline), ghost variants |
| `Badge`          | "Nuevo", "Premium", "Agotado" status chips          |
| `SectionHeading` | Uppercase Montserrat headline + optional subtitle   |
| `Divider`        | 1px `rgba(255,255,255,0.05)` rule                   |
| `SEOHead`        | Title, description, OG tags, canonical per page     |

---

## 7. Tiendanube API Integration Model

### 7.1 Endpoints Required at Build Time

| Endpoint                                      | Purpose                                                |
| --------------------------------------------- | ------------------------------------------------------ |
| `GET /v1/{store_id}/categories`               | Populate category nav and catalog routes               |
| `GET /v1/{store_id}/categories/{id}/products` | Catalog page product list                              |
| `GET /v1/{store_id}/products`                 | Featured products (home), full product list for search |
| `GET /v1/{store_id}/products/{id}`            | Product detail page data                               |
| `GET /v1/{store_id}/store`                    | Store name, currency, logo for layout                  |

### 7.2 Data Shapes (TypeScript types to define)

```typescript
// src/lib/tiendanube/types.ts
type Product = {
  id: number;
  name: Record<string, string>;
  description: Record<string, string>;
  price: string;
  images: Image[];
  variants: Variant[];
  handle: string;
  categories: number[];
};
type Category = { id: number; name: Record<string, string>; handle: string };
type Image = { id: number; src: string; alt?: string };
type Variant = { id: number; price: string; stock?: number; values: string[] };
```

### 7.3 Pagination & Rate Limits

Tiendanube paginates at 200 items/page. The API client must loop pages until exhausted. Rate limit is 40 requests/minute on standard plans — the build process must respect this with appropriate delays or request batching.

### 7.4 Locale Handling

All product/category names are multilingual objects (`{ "es": "...", "en": "..." }`). The site always renders the `es` locale value. A helper `t(field)` extracts the correct locale string.

---

## 8. Design System Implementation

The Athletic Elite design system (`docs/stitch_suple_lugano/athletic_elite/DESIGN.md`) is the single source of truth for visual tokens. Implementation:

- **Colors** → Tailwind CSS custom colors in `tailwind.config.ts` (e.g., `gold: '#C8A45D'`, `surface: '#131313'`, `floor: '#0A0A0A'`).
- **Typography** → Montserrat and Inter loaded via `<link>` from Google Fonts (or self-hosted for performance). Tailwind `fontFamily` extension.
- **Spacing** → 8px base unit enforced via Tailwind's default spacing scale (already 4px-based; we note that all spacing choices must land on multiples of 8px).
- **Border radius** → `rounded-sm` (2px) as default for components per design spec.
- **Component variants** → Defined as reusable Astro components; no CSS-in-JS.

---

## 9. SEO & Performance Strategy

- **Static HTML** → fully indexable without JS.
- **`SEOHead` component** → unique `<title>`, `<meta description>`, OG image, and canonical per page.
- **Image optimization** → Astro `<Image />` component for WebP conversion and lazy loading.
- **Font loading** → `font-display: swap`, preconnect hints.
- **No client-side routing** → standard `<a>` links; Astro's partial hydration used only for interactive islands (e.g., image gallery, mobile menu).
- **Target:** Lighthouse ≥ 90 on mobile for Performance, Accessibility, SEO.

---

## 10. Testing Strategy

Per project config (`strict_tdd: true`, primary runner: Vitest, e2e: Playwright):

| Layer                              | Tool                         | Coverage Target                               |
| ---------------------------------- | ---------------------------- | --------------------------------------------- |
| Unit — API client, data transforms | Vitest                       | All utility functions, type guards            |
| Component snapshot / render        | Vitest + Astro Container API | Key components (ProductCard, Button, SEOHead) |
| E2E — critical user journeys       | Playwright                   | Home → Category → PDP → cart redirect link    |
| Lighthouse CI                      | Playwright / LHCI            | Performance, Accessibility, SEO scores        |

Tests are written **before** implementation (TDD). CI must pass before any PR merge.

---

## 11. Risks & Mitigations

| Risk                                                 | Likelihood      | Impact | Mitigation                                                                                                    |
| ---------------------------------------------------- | --------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| Tiendanube API token not ready when build begins     | Medium          | High   | Document prerequisite clearly; provide `.env.example`; builds fail gracefully with clear error messages       |
| Build fails if pagination loop hits rate limit       | Low             | Medium | Implement exponential back-off + retry in API client; add `BUILD_API_DELAY_MS` env var                        |
| Product images hosted on Tiendanube CDN are slow     | Low             | Medium | Use Astro `<Image />` with remote image optimization; add width/height hints                                  |
| Stock data becomes stale between builds              | High (expected) | Low    | Stated non-goal; "Agotado" badge shown only if stock=0 at build time; Tiendanube checkout enforces live stock |
| Hosting platform not yet decided (Vercel vs Netlify) | Medium          | Low    | No platform-specific code; pure static output is portable                                                     |
| Scope creep — request to add real cart later         | Medium          | High   | Proposal explicitly documents cart as non-goal; any cart addition is a separate SDD change                    |

---

## 12. Open Questions

| #    | Question                                                                                                                                                                                   | Owner  | Needed by                           |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ----------------------------------- |
| OQ-1 | **Hosting platform decision** — Vercel or Netlify? (affects CI/CD config files)                                                                                                            | Client | Before tasks phase                  |
| OQ-2 | **Tiendanube store ID and API token** — do these exist today, or must partner app registration happen first?                                                                               | Client | Before first build                  |
| OQ-3 | **Newsletter provider** — Mailchimp embed, Klaviyo, or simple mailto?                                                                                                                      | Client | Before home page implementation     |
| OQ-4 | **Contact form handling** — Formspree, Netlify Forms, or mailto?                                                                                                                           | Client | Before static pages implementation  |
| OQ-5 | **How many featured products on home?** — 4, 6, or 8? Affects grid layout                                                                                                                  | Client | Before home page implementation     |
| OQ-6 | **Product variants UX** — if a product has flavour/size variants, does "Add to cart" go to the product page with the variant pre-selected, or directly to the Tiendanube variant cart URL? | Client | Before PDP implementation           |
| OQ-7 | **Self-hosted fonts vs Google Fonts** — performance vs maintenance tradeoff preference?                                                                                                    | Client | Before design tokens implementation |

---

## 13. Rollback Plan

Because the storefront is a fully static site served from a CDN:

- **Rollback = redeploy a previous build artifact.** Both Vercel and Netlify retain deployment history; a one-click rollback to any prior deployment is available from their dashboards.
- The Tiendanube store itself is unaffected by any frontend deployment action.
- No database migrations or state changes are involved in any deployment.

---

## 14. Success Criteria

The proposal is considered fulfilled when all of the following are true:

- [ ] All 7 routes render correctly with live Tiendanube data.
- [ ] "Add to cart" CTA on PDP navigates to correct Tiendanube cart URL.
- [ ] Lighthouse Performance ≥ 90 on mobile (measured via CI).
- [ ] Lighthouse Accessibility ≥ 90.
- [ ] Lighthouse SEO = 100.
- [ ] All Vitest unit tests pass in CI.
- [ ] All Playwright E2E journeys pass in CI.
- [ ] Design faithfully reflects the Athletic Elite system (gold accent, Montserrat headlines, Inter body, dark palette).
- [ ] No runtime API calls — confirmed by network audit in Playwright E2E.
- [ ] `pnpm build` completes without errors given valid env variables.

---

## 15. Phased Delivery Forecast

Given the 400-line review budget per PR, the following PR breakdown is projected:

| PR   | Scope                                                                                                                         | Est. changed lines |
| ---- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| PR-1 | Project scaffold: Astro init, Tailwind config, design tokens, layout components (SiteHeader, SiteFooter, SiteLayout, SEOHead) | ~320               |
| PR-2 | Tiendanube API client, TypeScript types, build-time data fetching utilities, unit tests                                       | ~280               |
| PR-3 | Home page — HeroSection, CategoryGrid, FeaturedProducts, TrustBar, NewsletterSection                                          | ~380               |
| PR-4 | Category / Catalog page — ProductGrid, ProductCard, FilterSidebar                                                             | ~300               |
| PR-5 | Product Detail page — ProductGallery, ProductInfo, NutritionalInfo, AddToCartButton, RelatedProducts                          | ~370               |
| PR-6 | Static pages — About, Contact, Shipping Policy                                                                                | ~180               |
| PR-7 | E2E tests (Playwright), Lighthouse CI config, 404 page, final polish                                                          | ~250               |

Total estimated: ~2,080 changed lines across 7 PRs.

---

_Proposal produced by SDD Proposal Executor — Gentle AI_  
_Next phase: Spec (`openspec/spec.md`) — awaiting proposal approval._
