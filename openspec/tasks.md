# Suple Lugano — Implementation Tasks

**SDD Phase:** Tasks  
**Change:** `suple-lugano-storefront`  
**Date:** 2026-06-09  
**Status:** Active  
**Config:** strict_tdd = true | review_budget = 400 lines | auto-forecast PRs

---

## PR Summary

| PR | Title | Est. Lines | Depends on | Blocks |
|---|---|---|---|---|
| PR-1 | Project scaffold + design system foundation | ~320 | — | PR-2, PR-3 |
| PR-2 | Tiendanube API client + TypeScript types | ~280 | PR-1 | PR-3, PR-4, PR-5 |
| PR-3 | Home page | ~380 | PR-1, PR-2 | PR-7 |
| PR-4 | Category / Catalog page | ~300 | PR-2 | PR-7 |
| PR-5 | Product Detail page (PDP) | ~370 | PR-2 | PR-7 |
| PR-6 | Static pages | ~180 | PR-1 | PR-7 |
| PR-7 | E2E suite + Lighthouse CI + Polish | ~250 | PR-3, PR-4, PR-5, PR-6 | — |

### Dependency Graph

```
PR-1 ──► PR-2 ──► PR-3
              ├──► PR-4
              └──► PR-5

PR-1 ──► PR-6

PR-3 + PR-4 + PR-5 + PR-6 ──► PR-7
```

### Open Questions Carried Forward

| # | Question | Blocks | Default in tasks |
|---|---|---|---|
| OQ-2 | Tiendanube store ID + API token | First successful build | `.env.example` documented; build fails with clear message if missing |
| OQ-3 | Newsletter provider | PR-3 `NewsletterSection` | `mailto:` fallback |
| OQ-4 | Contact form handling | PR-6 `contacto.astro` | `mailto:` fallback |
| OQ-6 | Variant UX (product page link vs. variant cart URL) | PR-5 `AddToCartButton` | Option A: link to product page on TN |

---

## Strict TDD Note

`strict_tdd: true` is set in `openspec/config.yaml`. Tasks that produce testable code MUST follow RED-GREEN-REFACTOR:

1. **RED** — Write a failing test that describes the expected behavior.
2. **GREEN** — Write the minimum code to make the test pass.
3. **REFACTOR** — Clean up while keeping tests green.

Tasks marked with 🧪 require a test to be written FIRST. The test file is listed alongside the implementation file.

---

## PR-1: Project Scaffold + Design System Foundation

### Setup & Config

- [ ] T1.1: Initialize Astro project with `npm create astro@latest` (empty template, TypeScript strict, pnpm)
  - Files: `package.json`, `astro.config.ts`, `tsconfig.json`
  - Test: `pnpm astro build` exits 0 on empty project

- [ ] T1.2: Install and configure Tailwind CSS v3
  - Files: `tailwind.config.ts`, `src/styles/global.css`
  - Test: `pnpm astro build` generates HTML with Tailwind classes applied

- [ ] T1.3: Configure Athletic Elite design tokens in `tailwind.config.ts`
  - Files: `tailwind.config.ts`
  - Tokens: colors (floor, surface, surface-container variants, gold primary/primary-container, on-surface, on-surface-variant, outline, outline-variant), fontFamily (heading: Montserrat, body: Inter), borderRadius (sm: 2px, DEFAULT: 4px, md: 6px, lg: 8px, xl: 12px), spacing unit base 8px, screens (mobile-first: sm: 640px, md: 768px, lg: 1024px, xl: 1280px), container max-width 1280px
  - Test: 🧪 Unit test verifying token values resolve correctly via Tailwind utility classes in rendered HTML

- [ ] T1.4: Set up project tooling configs
  - Files: `.gitignore`, `.env.example` (4 vars: TIENDANUBE_API_TOKEN, TIENDANUBE_STORE_ID, TIENDANUBE_STORE_URL, PUBLIC_SITE_URL), `netlify.toml` (build command: `pnpm build`, publish: `dist/`), `vitest.config.ts`, `playwright.config.ts`
  - Test: `pnpm vitest run` exits 0; `pnpm build` exits 0

### Layout Components

- [ ] T1.5: 🧪 Create `SEOHead.astro`
  - Files: `src/components/shared/SEOHead.astro`
  - Depends on: T1.3
  - Props: `title: string`, `description: string`, `ogImage?: string`, `canonicalUrl: string`
  - Renders: `<title>`, `<meta name="description">`, `<link rel="canonical">`, OG tags, `preconnect` hints for Google Fonts
  - Test: 🧪 Vitest + Astro Container API — verify title, description, canonical, OG tags render

- [ ] T1.6: 🧪 Create `SiteHeader.astro`
  - Files: `src/components/layout/SiteHeader.astro`
  - Depends on: T1.3, T1.5
  - Renders: sticky top bar, backdrop-blur, logo, primary nav, mobile hamburger (vanilla JS inline `<script>`), cart icon (link to TN store)
  - Design tokens: `bg-surface/80 backdrop-blur-md sticky top-0 z-50`, nav links in `label-md` Montserrat uppercase
  - Test: 🧪 Verify brand link, nav links rendered; hamburger `<script>` present

- [ ] T1.7: 🧪 Create `SiteFooter.astro`
  - Files: `src/components/layout/SiteFooter.astro`
  - Depends on: T1.3
  - Renders: links (nosotros, contacto, envíos), payment method icons, social icons, legal text
  - Design tokens: `bg-surface-container-lowest border-t border-on-surface/5`
  - Test: 🧪 Verify links and sections render correctly

- [ ] T1.8: Create `SiteLayout.astro`
  - Files: `src/layouts/SiteLayout.astro`
  - Depends on: T1.5, T1.6, T1.7
  - Renders: `<html lang="es-AR">`, `<head>` with font `<link>` (Montserrat 700/800/900, Inter 400/500/600), `<body>` with SiteHeader + `<main>` + SiteFooter
  - Font loading: `<link rel="preconnect">` for Google Fonts, `font-display: swap`
  - Test: Verify layout renders with header, main slot, footer in correct order

### Shared Components

- [ ] T1.9: 🧪 Create `Button.astro`
  - Files: `src/components/shared/Button.astro`
  - Depends on: T1.3
  - Props: `variant: 'primary' | 'secondary' | 'ghost'`, `href?: string`, `type?: 'button' | 'submit'`
  - Variants: primary (gold bg, black text), secondary (transparent bg, white border), ghost (no bg, white text)
  - Design tokens: primary = `bg-gold text-floor-primary font-semibold rounded py-3 px-6`, hover: `hover:bg-gold-light`
  - Test: 🧪 Render all 3 variants; verify correct classes, tag (`<a>` vs `<button>`)

- [ ] T1.10: 🧪 Create `Badge.astro`
  - Files: `src/components/shared/Badge.astro`
  - Props: `text: string`, `variant: 'default' | 'premium' | 'new' | 'sold-out'`
  - Test: 🧪 Verify variant classes and text content

- [ ] T1.11: 🧪 Create `SectionHeading.astro`
  - Files: `src/components/shared/SectionHeading.astro`
  - Props: `title: string`, `subtitle?: string`
  - Renders: Montserrat ExtraBold uppercase heading, optional subtitle in Inter
  - Test: 🧪 Verify heading level, uppercase transform, subtitle rendering

- [ ] T1.12: Create `Divider.astro`
  - Files: `src/components/shared/Divider.astro`
  - Renders: `<hr>` with `border-on-surface/5`
  - Test: Verify element renders with correct class

### Static Error Page

- [ ] T1.13: Create `404.astro`
  - Files: `src/pages/404.astro`
  - Depends on: T1.8
  - Renders: centered message with "Página no encontrada", link back to home
  - Test: Verify 404 page renders with home link

### PR-1 Completion Criteria

- [ ] `pnpm build` succeeds with env vars set
- [ ] `pnpm vitest run` passes all unit + component tests
- [ ] All Tailwind design tokens resolve in rendered HTML
- [ ] Font `<link>` and `preconnect` present in `<head>`
- [ ] No runtime API calls in network audit

---

## PR-2: Tiendanube API Client + TypeScript Types

### Types

- [ ] T2.1: 🧪 Define all TypeScript interfaces in `types.ts`
  - Files: `src/lib/tiendanube/types.ts`
  - Types: `TiendanubeProduct`, `TiendanubeCategory`, `TiendanubeImage`, `TiendanubeVariant`, `TiendanubeStore`, `TiendanubePaginatedResponse<T>`
  - All multilingual fields typed as `Record<string, string>`
  - Depends on: PR-1 (project scaffold exists)
  - Test: 🧪 Type guards for each interface; verify shape with sample fixtures

### Client

- [ ] T2.2: 🧪 Create API client with env validation
  - Files: `src/lib/tiendanube/client.ts`
  - Functions: `fetchProducts(page?, perPage?)`, `fetchProduct(id)`, `fetchCategories()`, `fetchCategoryProducts(categoryId, page?, perPage?)`, `fetchStore()`
  - Each function: validates env vars, calls TN API with `Authentication: bearer TOKEN`, handles pagination via loop until exhausted, respects rate limit with configurable delay (`BUILD_API_DELAY_MS`)
  - Error handling: non-2xx throws descriptive error with status code; missing env var exits build with clear message
  - Depends on: T2.1
  - Test: 🧪 Unit tests with mocked `fetch` — verify request URLs, headers, pagination loop, error cases

### Helpers

- [ ] T2.3: 🧪 Create helper utilities
  - Files: `src/lib/tiendanube/helpers.ts`
  - Functions: `t(field: Record<string, string>)` (extracts `es` locale), `buildCartUrl(storeUrl: string, productSlug: string)` (Option A), `buildVariantCartUrl(storeUrl: string, variantId: number, quantity?: number)` (Option B), `formatPrice(price: string, currency: string)` (format with locale)
  - Depends on: T2.1
  - Test: 🧪 Unit tests for each helper — locale extraction (es present, es absent → fall back to first key), URL building, price formatting

### Integration Test

- [ ] T2.4: Verify build-time data fetching flow end-to-end
  - Files: `tests/unit/tiendanube-client.test.ts` (extend existing)
  - Test: Mock full build scenario — `fetchStore` → `fetchCategories` → `fetchProducts` → verify data shapes match TypeScript interfaces
  - Depends on: T2.2, T2.3

### PR-2 Completion Criteria

- [ ] All type definitions compile with TypeScript strict mode
- [ ] All client functions call correct TN API endpoints with proper headers
- [ ] Pagination loop correctly handles `x-total-count` and `Link` headers
- [ ] Missing env vars cause build to fail with descriptive error
- [ ] Rate limit delay is configurable via `BUILD_API_DELAY_MS`

---

## PR-3: Home Page

### Data Fetching

- [ ] T3.1: 🧪 Implement `getStaticPaths`-compatible data fetching for home page
  - Files: `src/pages/index.astro` (frontmatter)
  - Fetches: `fetchStore()`, `fetchCategories()`, `fetchProducts()` (first 4 for featured)
  - Passes data as props to page components
  - Depends on: PR-2
  - Test: 🧪 Verify frontmatter fetches correct data and passes it to template

### Home Sections

- [ ] T3.2: 🧪 Create `HeroSection.astro`
  - Files: `src/components/home/HeroSection.astro`
  - Props: `title: string`, `subtitle?: string`, `ctaText: string`, `ctaHref: string`, `backgroundImage: string`
  - Renders: full-viewport hero with Montserrat display-lg headline, gold CTA button
  - Design: `bg-floor min-h-[80vh]` on mobile, `min-h-screen` on desktop; gradient overlay on image
  - Test: 🧪 Verify headline renders, CTA link is correct, responsive classes

- [ ] T3.3: 🧪 Create `CategoryGrid.astro`
  - Files: `src/components/home/CategoryGrid.astro`
  - Props: `categories: TiendanubeCategory[]`
  - Renders: 4 category cards in a responsive grid (2-col mobile, 4-col desktop)
  - Each card: category image, name overlay in Montserrat uppercase
  - Test: 🧪 Verify grid renders correct number of category links

- [ ] T3.4: 🧪 Create `ProductCard.astro` (shared, used by FeaturedProducts, catalog, related)
  - Files: `src/components/catalog/ProductCard.astro`
  - Props: `product: TiendanubeProduct`, `storeUrl: string`
  - Renders: product image (1/1 aspect ratio, `bg-surface` card), name in Montserrat uppercase, price in gold Inter, "Ver producto" link
  - Hover: `border-on-surface/10` border appears, subtle `scale-105` transition
  - Test: 🧪 Verify product name, price, link to `/productos/{slug}`, hover classes

- [ ] T3.5: 🧪 Create `FeaturedProducts.astro`
  - Files: `src/components/home/FeaturedProducts.astro`
  - Props: `products: TiendanubeProduct[]` (exactly 4), `storeUrl: string`
  - Renders: `SectionHeading` + 4 `ProductCard` components in 2-col mobile / 4-col desktop grid
  - Test: 🧪 Verify exactly 4 products render; SectionHeading title is correct

- [ ] T3.6: 🧪 Create `TrustBar.astro`
  - Files: `src/components/home/TrustBar.astro`
  - Props: none (content is static es-AR copy)
  - Renders: horizontal icon row — "Envío rápido", "Calidad garantizada", "Pago seguro"
  - Design: `bg-surface-container` section with `py-16 md:py-24`
  - Test: 🧪 Verify 3 trust items render with correct text

- [ ] T3.7: 🧪 Create `NewsletterSection.astro`
  - Files: `src/components/home/NewsletterSection.astro`
  - Props: none (mailto: fallback per OQ-3)
  - Renders: `mailto:` link as CTA until newsletter provider is decided ("Suscribite" → `mailto:contacto@suplelugano.com`)
  - Design: `bg-floor` section with form-like layout, gold CTA
  - Test: 🧪 Verify mailto link renders; fallback text visible

### Page Composition

- [ ] T3.8: Compose `index.astro` with all home sections
  - Files: `src/pages/index.astro`
  - Stack order: HeroSection → CategoryGrid → FeaturedProducts → TrustBar → NewsletterSection
  - Section padding: `py-20 md:py-[120px]` between sections per design spec
  - SEOHead: title="Suple Lugano | Suplementos Deportivos Premium", description from store data
  - Depends on: T3.1 through T3.7
  - Test: Verify all sections render in correct order with correct spacing

### E2E

- [ ] T3.9: E2E test — home page
  - Files: `tests/e2e/home.spec.ts`
  - Scenarios: page loads, hero visible, 4 featured product cards, category grid, trust bar, newsletter section, no runtime API calls (verify via networkidle)

### PR-3 Completion Criteria

- [ ] Home page renders with all 5 sections
- [ ] FeaturedProducts shows exactly 4 products
- [ ] CategoryGrid shows all categories from TN API
- [ ] All links are correct (`/productos/{slug}`, category pages)
- [ ] No runtime API calls in network audit
- [ ] `pnpm vitest run` and `pnpm playwright test home` pass

---

## PR-4: Category / Catalog Page

### Data Fetching

- [ ] T4.1: Implement `getStaticPaths` for `[category-slug].astro`
  - Files: `src/pages/[category-slug].astro`
  - Fetches categories via `fetchCategories()`, then `fetchCategoryProducts(id)` for each
  - Generates one page per category slug
  - Depends on: PR-2
  - Test: Verify correct slugs generated from category data

### Catalog Components

- [ ] T4.2: 🧪 Create `ProductGrid.astro`
  - Files: `src/components/catalog/ProductGrid.astro`
  - Props: `products: TiendanubeProduct[]`, `storeUrl: string`
  - Renders: responsive grid (2-col mobile, 3-col tablet, 4-col desktop) of ProductCards
  - Test: 🧪 Verify grid renders ProductCard for each product

- [ ] T4.3: 🧪 Create `FilterSidebar.astro`
  - Files: `src/components/catalog/FilterSidebar.astro`
  - Props: `categories: TiendanubeCategory[]`, `currentCategory?: string`
  - Renders: `<details>`/`<summary>` accordion with category links (CSS-only, no JS)
  - Mobile: collapsible via `<details>`
  - Desktop: always visible in sidebar
  - Test: 🧪 Verify category links; current category highlighted with gold color

- [ ] T4.4: 🧪 Create `CatalogIsland.tsx` (Preact)
  - Files: `src/components/catalog/CatalogIsland.tsx`
  - Props: `products: TiendanubeProduct[]`, `storeUrl: string`, `initialSort: string`
  - Renders: `<select>` dropdown for sort (relevance, price_asc, price_desc) + ProductGrid
  - Hydration: `client:load`
  - Progressive enhancement: `<noscript>` wraps static ProductGrid with default order
  - Depends on: T4.2
  - Test: 🧪 Render with Preact testing library; verify sort dropdown changes product order

- [ ] T4.5: Compose `[category-slug].astro`
  - Files: `src/pages/[category-slug].astro`
  - Layout: sidebar (FilterSidebar) + main content (CatalogIsland with noscript fallback)
  - Mobile: FilterSidebar stacks above CatalogIsland in `<details>`
  - Desktop: 2-col layout (`grid grid-cols-[280px_1fr]` on lg+)
  - SEOHead: title with category name, description
  - Depends on: T4.1, T4.3, T4.4
  - Test: Verify page renders with sidebar, products sorted by default

### E2E

- [ ] T4.6: E2E test — catalog page
  - Files: `tests/e2e/catalog.spec.ts`
  - Scenarios: category page loads, products visible, filter links navigate, sort island loads, noscript fallback present

### PR-4 Completion Criteria

- [ ] Each category has its own static page
- [ ] FilterSidebar renders category links with `<details>`/`<summary>`
- [ ] CatalogIsland loads and sort dropdown functions
- [ ] Progressive enhancement: static ProductGrid visible without JS
- [ ] `pnpm vitest run` and `pnpm playwright test catalog` pass

---

## PR-5: Product Detail Page (PDP)

### Data Fetching

- [ ] T5.1: Implement `getStaticPaths` for `productos/[slug].astro`
  - Files: `src/pages/productos/[slug].astro`
  - Fetches all products via `fetchProducts()`, then `fetchProduct(id)` for each
  - Generates one page per product slug
  - Depends on: PR-2
  - Test: Verify correct slugs generated from product data

### PDP Components

- [ ] T5.2: 🧪 Create `ProductGallery.tsx` (Preact island)
  - Files: `src/components/product/ProductGallery.tsx`
  - Props: `images: TiendanubeImage[]`, `alt: string`
  - Renders: main image + thumbnail strip; click thumbnail → swap main image; keyboard arrows for navigation
  - Hydration: `client:load`
  - Static fallback: first image rendered by the server
  - Depends on: PR-1 (Preact setup in Astro)
  - Test: 🧪 Preact testing — verify thumbnail click swaps main image; keyboard arrow navigation

- [ ] T5.3: 🧪 Create `ProductInfo.astro`
  - Files: `src/components/product/ProductInfo.astro`
  - Props: `product: TiendanubeProduct`, `storeUrl: string`, `categoryName: string`
  - Renders: product name (Montserrat display), price (gold Inter),-description (Inter body-md), category badge
  - Layout: right column on desktop, full width on mobile
  - Test: 🧪 Verify name, price, description render; price uses gold color

- [ ] T5.4: 🧪 Create `VariantSelector.tsx` (Preact island)
  - Files: `src/components/product/VariantSelector.tsx`
  - Props: `variants: TiendanubeVariant[]`, `storeId: string`, `productSlug: string`
  - Renders: only if `variants.length > 1`; display variant options as buttons/chips
  - On variant select: update displayed price and AddToCartButton href (if Option B)
  - Hydration: `client:load`
  - Static fallback: AddToCartButton defaults to Option A (product page URL)
  - Test: 🧪 Preact testing — variant selection updates displayed price; variant count check

- [ ] T5.5: 🧪 Create `NutritionalInfo.astro`
  - Files: `src/components/product/NutritionalInfo.astro`
  - Props: `description: string` (parsed from product description, looking for nutritional table section)
  - Renders: `<details>`/`<summary>` accordion with nutritional info table (CSS-only, no JS)
  - Test: 🧪 Verify `<details>` renders; table content matches input description

- [ ] T5.6: 🧪 Create `AddToCartButton.astro`
  - Files: `src/components/product/AddToCartButton.astro`
  - Props: `href: string` (defaults to Option A: product page URL on TN), `label?: string`
  - Renders: `<a href>` styled as primary gold Button — NOT a `<button>`, NOT a JS action
  - Design: `bg-gold text-floor-primary font-semibold rounded py-4 px-8 text-lg hover:bg-gold-light`
  - Test: 🧪 Verify renders as `<a>` with correct href; NOT a `<button>`

- [ ] T5.7: 🧪 Create `RelatedProducts.astro`
  - Files: `src/components/product/RelatedProducts.astro`
  - Props: `products: TiendanubeProduct[]`, `storeUrl: string`
  - Renders: `SectionHeading` ("También te puede interesar") + horizontal scroll of ProductCards
  - Mobile: horizontal scroll with `overflow-x-auto`
  - Desktop: 4-column grid
  - Test: 🧪 Verify heading and product cards render

### Page Composition

- [ ] T5.8: Compose `productos/[slug].astro`
  - Files: `src/pages/productos/[slug].astro`
  - Layout: 2-col desktop (`grid grid-cols-[1fr_1fr]` on lg+), single col mobile
  - Left: ProductGallery
  - Right: ProductInfo + VariantSelector + NutritionalInfo + AddToCartButton
  - Below: RelatedProducts
  - Sections separated by `Divider`
  - SEOHead: title = product name, description = product description excerpt, OG image = first product image
  - Depends on: T5.1 through T5.7
  - Test: Verify full PDP renders with all components in correct layout

### E2E

- [ ] T5.9: E2E test — PDP
  - Files: `tests/e2e/pdp.spec.ts`
  - Scenarios: PDP loads, gallery displays first image, variant selector works (if variants), AddToCartButton href points to TN, related products visible, no runtime API calls

- [ ] T5.10: E2E test — cart redirect
  - Files: `tests/e2e/cart-redirect.spec.ts`
  - Scenarios: click AddToCartButton → verify href matches `{TIENDANUBE_STORE_URL}/productos/{product-slug}/` pattern

### PR-5 Completion Criteria

- [ ] Each product has its own static page
- [ ] ProductGallery switches images on thumbnail click
- [ ] VariantSelector updates price when variants exist
- [ ] AddToCartButton is an `<a href>` pointing to TN store
- [ ] No runtime API calls
- [ ] `pnpm vitest run` and `pnpm playwright test pdp cart-redirect` pass

---

## PR-6: Static Pages

- [ ] T6.1: 🧪 Create `nosotros.astro`
  - Files: `src/pages/nosotros.astro`
  - Content: brand story, mission, values (static es-AR copy)
  - Layout: centered content with `max-w-3xl`, Montserrat headings, Inter body
  - SEOHead: title="Sobre Nosotros | Suple Lugano"
  - Test: 🧪 Verify page renders with correct heading and content

- [ ] T6.2: 🧪 Create `contacto.astro`
  - Files: `src/pages/contacto.astro`
  - Content: `mailto:` fallback per OQ-4 ("Envianos un email" → `mailto:contacto@suplelugano.com`)
  - Design: contact info section with email, social links
  - SEOHead: title="Contacto | Suple Lugano"
  - Test: 🧪 Verify mailto link renders; contact info present

- [ ] T6.3: 🧪 Create `envios.astro`
  - Files: `src/pages/envios.astro`
  - Content: shipping policy, estimated delivery times (static es-AR copy)
  - Layout: same as nosotros
  - SEOHead: title="Política de Envíos | Suple Lugano"
  - Test: 🧪 Verify page renders with shipping content

- [ ] T6.4: SEO audit for all static pages
  - Verify: each page has unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, OG image
  - Test: Verify no duplicate titles across all pages

### PR-6 Completion Criteria

- [ ] All 3 static pages render correctly
- [ ] Each page has unique SEO metadata
- [ ] `mailto:` fallbacks work for newsletter and contact
- [ ] `pnpm vitest run` passes for all static page tests

---

## PR-7: E2E Suite + Lighthouse CI + Polish

### Full E2E Suite

- [ ] T7.1: Configure Playwright for full suite
  - Files: `playwright.config.ts` (extend existing)
  - Base URL: `http://localhost:4321` (Astro dev) or built site served statically
  - Depends on: PR-3, PR-4, PR-5, PR-6
  - Test: `pnpm playwright test` discovers all spec files

- [ ] T7.2: E2E — critical journey: home → category → product → cart redirect
  - Files: `tests/e2e/journey.spec.ts`
  - Scenario: load home → click category → see catalog → click product → see PDP → click AddToCart → verify TN URL
  - Test: Full journey completes without errors

- [ ] T7.3: E2E — accessibility spot checks
  - Files: `tests/e2e/a11y.spec.ts`
  - Scenarios: skip-to-content link present on all pages, focus rings visible on tab, contrast ratios pass, all images have alt text
  - Test: All accessibility checks pass

- [ ] T7.4: E2E — network audit (zero runtime API calls)
  - Files: `tests/e2e/network-audit.spec.ts`
  - Scenario: load each page type, intercept all network requests, assert zero calls to `api.tiendanube.com` or `api.nuvemshop.com.br`
  - Test: No runtime API calls detected

### Lighthouse CI

- [ ] T7.5: Configure Lighthouse CI
  - Files: `.lighthouserc.json` or `lighthouse-ci.config.js`
  - Thresholds: Performance ≥ 90, Accessibility ≥ 90, SEO = 100
  - Test: `pnpm lhci autorun` against built site

### Final Polish

- [ ] T7.6: Visual polish pass
  - Verify: all pages match Athletic Elite design system — dark palette, gold accents only on CTAs/prices/badges, Montserrat uppercase headings, Inter body, 8px spacing grid
  - Verify: hover states work (ProductCard border+scale, Button hover, link hover)
  - Verify: mobile responsive on all pages (320px, 375px, 768px breakpoints)
  - No code changes unless visual bugs found

- [ ] T7.7: README with setup instructions
  - Files: `README.md`
  - Content: project overview, prerequisites (Node 18+, pnpm), env vars setup, `pnpm install`, `pnpm dev`, `pnpm build`, deploy to Netlify
  - Test: A new developer can clone, set up `.env`, and run `pnpm dev` following only the README

### PR-7 Completion Criteria

- [ ] All E2E journeys pass
- [ ] Lighthouse CI thresholds met (Performance ≥ 90, Accessibility ≥ 90, SEO = 100)
- [ ] Zero runtime API calls confirmed
- [ ] All pages visually match Athletic Elite design system
- [ ] README is complete and accurate
- [ ] `pnpm vitest run` + `pnpm playwright test` + `pnpm lhci autorun` all pass

---

## Cross-Cutting Concerns (apply to all PRs)

### Accessibility
- Every interactive element is keyboard-navigable
- Focus rings use gold outline (`outline-gold outline-2 outline-offset-2`)
- Skip-to-content link on all pages
- All images have descriptive `alt` text
- ARIA labels on landmark elements

### Design System Compliance
- Dark palette only: `bg-floor` (#0A0A0A), `bg-surface` (#111111), `bg-surface-container` (#201f1f)
- Gold (#C8A45D) ONLY on: primary CTAs, prices, active nav, premium badges
- No box shadows — use tonal layering (`border border-on-surface/10`)
- 4px border radius for components, 2px for decorative elements
- 8px spacing grid — all padding/margins are multiples of 8px
- Montserrat ExtraBold uppercase for all headings
- Inter for all body text

### Progressive Enhancement
- Islands (`ProductGallery`, `VariantSelector`, `CatalogIsland`) degrade gracefully without JS
- `<noscript>` fallback for `CatalogIsland`
- All pages are navigable without JavaScript

### TypeScript Strictness
- No `any` types
- No type assertions (`as`) unless explicitly documented with a comment
- All component props have explicit TypeScript interfaces

### Build-Time Only API
- Zero runtime calls to Tiendanube API
- All data fetched during `astro build`
- Environment variables validated at build start, not runtime