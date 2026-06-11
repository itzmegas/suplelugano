# Suple Lugano — Technical Specification

**SDD Phase:** Spec  
**Change:** `suple-lugano-storefront`  
**Date:** 2026-05-29  
**Status:** Active

---

## Table of Contents

1. [Overview](#1-overview)
2. [File & Folder Structure](#2-file--folder-structure)
3. [Environment Variables](#3-environment-variables)
4. [Tailwind Config Specification](#4-tailwind-config-specification)
5. [Tiendanube API Client Spec](#5-tiendanube-api-client-spec)
6. [Page Specifications](#6-page-specifications)
7. [Component Specifications](#7-component-specifications)
8. [Cart Redirect Spec](#8-cart-redirect-spec)
9. [Font Loading Spec](#9-font-loading-spec)
10. [Build Process Spec](#10-build-process-spec)
11. [Testing Spec](#11-testing-spec)
12. [CI/CD Spec](#12-cicd-spec)

---

## 1. Overview

Suple Lugano is a production-ready, fully static e-commerce storefront for a premium sports supplement brand. It is built with **Astro 4+ (SSG)**, **TypeScript strict mode**, and **Tailwind CSS v3** themed to the Athletic Elite design system. All product and category data is fetched from the **Tiendanube REST API at build time only**; the resulting static HTML is deployed to **Netlify** (with Cloudflare Pages as fallback). The checkout and cart experience is handled entirely by Tiendanube — the storefront never processes payments or manages cart state.

### Locked Decisions

| Decision | Value |
|---|---|
| Framework | Astro 4+ with `output: 'static'` |
| Language | TypeScript strict mode |
| Styling | Tailwind CSS v3 with Athletic Elite design tokens |
| Rendering | Build-time SSG — zero runtime API calls (invariant) |
| Hosting | Netlify (primary); Cloudflare Pages (fallback) |
| Cart strategy | `<a href>` redirect to Tiendanube native URL — no JS cart |
| Featured products on home | 4 |
| Font loading | Google Fonts — Montserrat + Inter via `<link>` with `preconnect` |
| Languages | UI copy in `es-AR`; code identifiers in English |

### Open Questions (do not block implementation — spec both paths where needed)

| # | Question | Blocking |
|---|---|---|
| OQ-2 | Tiendanube store ID and API token availability | First build only |
| OQ-3 | Newsletter provider (Mailchimp / Klaviyo / mailto) | `NewsletterSection` implementation |
| OQ-4 | Contact form handling (Formspree / Netlify Forms / mailto) | `contacto.astro` implementation |
| OQ-6 | Variant UX — product page link vs. direct variant cart URL | `AddToCartButton` (both URL formats are specified in §8) |

---

## 2. File & Folder Structure

The repository root MUST follow this exact tree. All file names are kebab-case; component files use `.astro` unless a framework island is required (see §7 for island decisions).

```
.                                      # repository root
├── astro.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
├── netlify.toml
├── .env.example                       # committed — safe template
├── .env                               # gitignored — secrets
├── .gitignore
├── playwright.config.ts
├── vitest.config.ts
│
├── openspec/
│   ├── config.yaml
│   ├── proposal.md
│   └── spec.md                        # this file
│
├── public/
│   ├── favicon.svg
│   └── robots.txt
│
├── src/
│   ├── env.d.ts                       # triple-slash Astro env types
│   │
│   ├── lib/
│   │   └── tiendanube/
│   │       ├── client.ts              # fetch functions
│   │       ├── types.ts               # all TypeScript types
│   │       └── helpers.ts             # t(), buildCartUrl(), etc.
│   │
│   ├── layouts/
│   │   └── SiteLayout.astro           # root layout — head, fonts, nav, footer
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.astro
│   │   │   └── SiteFooter.astro
│   │   ├── home/
│   │   │   ├── HeroSection.astro
│   │   │   ├── CategoryGrid.astro
│   │   │   ├── FeaturedProducts.astro
│   │   │   ├── TrustBar.astro
│   │   │   └── NewsletterSection.astro
│   │   ├── catalog/
│   │   │   ├── ProductGrid.astro
│   │   │   ├── ProductCard.astro
│   │   │   ├── FilterSidebar.astro
│   │   │   └── SortControls.astro
│   │   ├── product/
│   │   │   ├── ProductGallery.astro
│   │   │   ├── ProductInfo.astro
│   │   │   ├── NutritionalInfo.astro
│   │   │   ├── AddToCartButton.astro
│   │   │   └── RelatedProducts.astro
│   │   └── shared/
│   │       ├── Button.astro
│   │       ├── Badge.astro
│   │       ├── SectionHeading.astro
│   │       ├── Divider.astro
│   │       └── SEOHead.astro
│   │
│   └── pages/
│       ├── index.astro                # /
│       ├── nosotros.astro             # /nosotros
│       ├── contacto.astro             # /contacto
│       ├── envios.astro               # /envios
│       ├── 404.astro                  # /404 (Netlify custom 404)
│       ├── [category-slug].astro      # /[category-slug]
│       └── productos/
│           └── [slug].astro           # /productos/[slug]
│
├── tests/
│   ├── unit/
│   │   ├── tiendanube-client.test.ts
│   │   └── helpers.test.ts
│   ├── components/
│   │   ├── ProductCard.test.ts
│   │   ├── Button.test.ts
│   │   └── SEOHead.test.ts
│   └── e2e/
│       ├── home.spec.ts
│       ├── catalog.spec.ts
│       ├── pdp.spec.ts
│       └── cart-redirect.spec.ts
│
└── docs/
    └── stitch_suple_lugano/
        └── athletic_elite/
            └── DESIGN.md
```

### Key Constraints on Structure

- The `src/lib/tiendanube/` module MUST NOT be imported from browser-executed code. Its functions are called only in Astro frontmatter or `getStaticPaths()`.
- All Astro page files under `src/pages/` are pre-rendered. The `output: 'static'` setting in `astro.config.ts` enforces this globally.
- The `tests/` directory lives at repository root, outside `src/`, so Vitest and Playwright can share the same config without conflicting with Astro's build.

---

## 3. Environment Variables

All four variables are consumed **at build time only**. None are exposed to the browser. `PUBLIC_SITE_URL` uses the `PUBLIC_` prefix per Astro convention but is only used in SSG metadata generation.

| Variable | Type | Required | Example | Purpose |
|---|---|---|---|---|
| `TIENDANUBE_API_TOKEN` | `string` | Required | `abc123...xyz` | Bearer token for all Tiendanube REST API requests |
| `TIENDANUBE_STORE_ID` | `string` (numeric) | Required | `1234567` | Store identifier — forms the API base URL path segment |
| `TIENDANUBE_STORE_URL` | `string` (URL, no trailing slash) | Required | `https://suplelugano.mitiendanube.com` | Native store URL used to construct cart redirect links |
| `PUBLIC_SITE_URL` | `string` (URL, no trailing slash) | Required | `https://suplelugano.com` | Canonical base URL for OG tags, `<link rel="canonical">`, and sitemap |

### Validation Contract

- The build process MUST validate that all four variables are non-empty strings at startup (before any API call).
- If any required variable is absent or empty, the build MUST exit with a non-zero code and print a human-readable error identifying the missing variable by name.
- Validation logic lives in `src/lib/tiendanube/client.ts` and is called at module initialization.

### `.env.example`

```dotenv
# Tiendanube API credentials — obtain from Tiendanube partner dashboard
TIENDANUBE_API_TOKEN=your_bearer_token_here
TIENDANUBE_STORE_ID=your_numeric_store_id

# Tiendanube native store URL (no trailing slash)
TIENDANUBE_STORE_URL=https://yourstore.mitiendanube.com

# Canonical URL of this Astro site (no trailing slash)
PUBLIC_SITE_URL=https://suplelugano.com
```

---

## 4. Tailwind Config Specification

`tailwind.config.ts` MUST extend (not replace) Tailwind defaults. All Athletic Elite design tokens from `docs/stitch_suple_lugano/athletic_elite/DESIGN.md` are mapped below.

### 4.1 Colors

The `theme.extend.colors` object MUST contain every token listed. Implementors MUST NOT rename these keys; template classes like `bg-floor`, `text-on-surface`, `border-outline-variant` depend on these exact names.

```typescript
colors: {
  // ── Background / floor ─────────────────────────────────────────
  floor:                    '#0A0A0A',  // Level-0 canvas (from design prose)

  // ── Surface scale ──────────────────────────────────────────────
  surface: {
    DEFAULT:                '#131313',  // surface
    dim:                    '#131313',  // surface-dim
    bright:                 '#3a3939',  // surface-bright
    'container-lowest':     '#0e0e0e',  // surface-container-lowest
    'container-low':        '#1c1b1b',  // surface-container-low  ← cards, nav
    'container':            '#201f1f',  // surface-container
    'container-high':       '#2a2a2a',  // surface-container-high
    'container-highest':    '#353534',  // surface-container-highest
    variant:                '#353534',  // surface-variant
    tint:                   '#e8c177',  // surface-tint
  },

  // ── On-surface text ────────────────────────────────────────────
  'on-surface':             '#e5e2e1',  // primary text
  'on-surface-variant':     '#d1c5b4',  // secondary text

  // ── Inverse ────────────────────────────────────────────────────
  'inverse-surface':        '#e5e2e1',
  'inverse-on-surface':     '#313030',

  // ── Outline ────────────────────────────────────────────────────
  outline:                  '#9a8f80',
  'outline-variant':        '#4d4639',

  // ── Gold (primary brand accent) ────────────────────────────────
  gold: {
    DEFAULT:                '#e8c177',  // primary — hover / glow states
    dim:                    '#c8a45d',  // primary-container — CTA button fill
    'on':                   '#402d00',  // on-primary — button text
    'on-dim':               '#513a00',  // on-primary-container
    'inverse':              '#775a1a',
    'fixed':                '#ffdea3',
    'fixed-dim':            '#e8c177',
    'on-fixed':             '#261900',
    'on-fixed-variant':     '#5c4202',
  },

  // ── Secondary (neutral silver) ─────────────────────────────────
  secondary: {
    DEFAULT:                '#c6c6c7',
    'on':                   '#2f3131',
    container:              '#454747',
    'on-container':         '#b4b5b5',
    fixed:                  '#e2e2e2',
    'fixed-dim':            '#c6c6c7',
    'on-fixed':             '#1a1c1c',
    'on-fixed-variant':     '#454747',
  },

  // ── Tertiary ───────────────────────────────────────────────────
  tertiary: {
    DEFAULT:                '#c8c6c5',
    'on':                   '#313030',
    container:              '#aaa8a8',
    'on-container':         '#3e3d3d',
    fixed:                  '#e5e2e1',
    'fixed-dim':            '#c8c6c5',
    'on-fixed':             '#1c1b1b',
    'on-fixed-variant':     '#474646',
  },

  // ── Semantic ───────────────────────────────────────────────────
  error: {
    DEFAULT:                '#ffb4ab',
    'on':                   '#690005',
    container:              '#93000a',
    'on-container':         '#ffdad6',
  },
}
```

### 4.2 Font Family

```typescript
fontFamily: {
  display: ['Montserrat', 'sans-serif'],  // headlines — always uppercase
  body:    ['Inter',       'sans-serif'],  // all body, label, data text
  sans:    ['Inter',       'sans-serif'],  // Tailwind's `font-sans` override
}
```

### 4.3 Typography Scale Extensions

These extensions map each Athletic Elite typography role to a Tailwind utility name. They MUST be added to `theme.extend` so default Tailwind sizes remain available.

```typescript
fontSize: {
  'display-lg':   ['4.5rem',  { lineHeight: '1.1',  letterSpacing: '-0.02em', fontWeight: '900' }],
  'headline-lg':  ['3rem',    { lineHeight: '1.2',  letterSpacing: '-0.01em', fontWeight: '800' }],
  'headline-lg-mobile': ['2rem', { lineHeight: '1.2', fontWeight: '800' }],
  'headline-md':  ['2rem',    { lineHeight: '1.3',  fontWeight: '700' }],
  'body-lg':      ['1.125rem',{ lineHeight: '1.6',  fontWeight: '400' }],
  'body-md':      ['1rem',    { lineHeight: '1.6',  fontWeight: '400' }],
  'label-md':     ['0.875rem',{ lineHeight: '1.2',  letterSpacing: '0.05em', fontWeight: '600' }],
  'label-sm':     ['0.75rem', { lineHeight: '1.2',  fontWeight: '500' }],
}
```

### 4.4 Spacing

Tailwind's default scale is 4px-based. All spacing usage in components MUST land on multiples of 8px (i.e., Tailwind spacing units of 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40 …). The following semantic aliases are added:

```typescript
spacing: {
  'section-sm':   '80px',   // 10 × 8px — min vertical section padding
  'section-md':   '96px',   // 12 × 8px
  'section-lg':   '120px',  // 15 × 8px — max vertical section padding
  'gutter':       '24px',   // column gutter (desktop)
  'margin-mobile':'20px',   // side margin (mobile)
  'margin-desktop':'64px',  // side margin (desktop)
  'container':    '1280px', // max content width
}
```

### 4.5 Border Radius

```typescript
borderRadius: {
  'none': '0',
  'sm':   '0.125rem',   // 2px — default for components (spec says sm)
  DEFAULT:'0.25rem',    // 4px — cards, inputs, buttons (design prose: 4px)
  'md':   '0.375rem',
  'lg':   '0.5rem',
  'xl':   '0.75rem',
  'full': '9999px',     // pills — badges/chips only
}
```

> **Note:** The DESIGN.md `rounded` table and design prose differ slightly (prose specifies 4px as the standard for buttons/cards; the token table lists `sm: 0.125rem` as default). This spec resolves the conflict: **buttons and cards use `rounded` (4px DEFAULT)**; the `rounded-sm` (2px) token is reserved for hairline decorative borders only.

### 4.6 Screens

```typescript
screens: {
  sm:  '640px',
  md:  '768px',
  lg:  '1024px',
  xl:  '1280px',   // container max-width breakpoint
  '2xl':'1536px',
}
```

### 4.7 Additional Extensions

```typescript
maxWidth: {
  container: '1280px',
},
backdropBlur: {
  nav: '10px',   // SiteHeader backdrop blur per design spec
},
```

---

## 5. Tiendanube API Client Spec

### 5.1 TypeScript Types (`src/lib/tiendanube/types.ts`)

All types MUST be exported. No `any`. No type assertions in business logic — use type guards where needed.

```typescript
// Multilingual string field — API returns { "es": "...", "en": "..." }
export type LocalizedString = Record<string, string>;

export type Image = {
  id: number;
  src: string;
  alt: string | null;
  position: number;
  width: number | null;
  height: number | null;
};

export type VariantValue = {
  en: string;
  es: string;
};

export type Variant = {
  id: number;
  price: string;            // decimal string, e.g. "4500.00"
  compare_at_price: string | null;
  stock: number | null;     // null means unlimited
  values: VariantValue[];   // one entry per variant attribute (flavor, size, …)
  sku: string | null;
  position: number;
};

export type Product = {
  id: number;
  name: LocalizedString;
  description: LocalizedString;
  handle: string;           // URL slug, e.g. "proteina-whey-chocolate"
  price: string;            // price of the cheapest variant
  compare_at_price: string | null;
  images: Image[];
  variants: Variant[];
  categories: number[];     // array of category IDs
  tags: string;             // comma-separated tag string
  published: boolean;
  free_shipping: boolean;
  video_url: string | null;
  created_at: string;       // ISO 8601
  updated_at: string;       // ISO 8601
};

export type Category = {
  id: number;
  name: LocalizedString;
  description: LocalizedString;
  handle: string;
  parent: number | null;
  subcategories: number[];
  google_shopping_category: string | null;
};

export type Store = {
  id: number;
  name: string;
  url: string;
  logo: { src: string } | null;
  currency: string;         // e.g. "ARS"
  country: string;          // e.g. "AR"
  contact_email: string | null;
};

// Internal pagination cursor returned by paginated fetch functions
export type PaginatedResult<T> = {
  items: T[];
  totalPages: number;
  totalItems: number;
};
```

### 5.2 Client Module (`src/lib/tiendanube/client.ts`)

#### Constants & Initialization

```typescript
const BASE_URL = `https://api.tiendanube.com/v1/${TIENDANUBE_STORE_ID}`;
const HEADERS = {
  Authorization: `Bearer ${TIENDANUBE_API_TOKEN}`,
  'Content-Type': 'application/json',
  'User-Agent': 'suplelugano-storefront/1.0 (build)',
};
const PAGE_SIZE = 200;           // Tiendanube max per page
const RATE_LIMIT_DELAY_MS = 1600; // 40 req/min → 1 req/1.5s minimum; 1600ms is conservative
```

The module MUST call the env-var validation function synchronously at module load time (before any function is exported or callable). If validation fails, it MUST throw an `Error` with a clear message listing the missing variable names.

#### Public Function Signatures

All functions are `async`, return typed Promises, and MUST NOT be called from browser context.

```typescript
// Fetch all published categories (auto-paginates)
export async function fetchAllCategories(): Promise<Category[]>

// Fetch all published products (auto-paginates)
export async function fetchAllProducts(): Promise<Product[]>

// Fetch up to 4 featured products.
// Strategy: try GET /products?featured=true&per_page=4 first.
// If the API returns an empty array or doesn't support the flag,
// fall back to the first 4 items from fetchAllProducts().
export async function fetchFeaturedProducts(): Promise<Product[]>

// Fetch a single product by numeric ID
export async function fetchProduct(id: number): Promise<Product>

// Fetch products belonging to a specific category (auto-paginates)
export async function fetchProductsByCategory(categoryId: number): Promise<Product[]>

// Fetch store metadata (name, logo, currency)
export async function fetchStore(): Promise<Store>
```

#### Pagination Logic

The system MUST implement the following pagination contract for any function that auto-paginates:

```
function fetchAllPages<T>(path: string, extraParams?: Record<string,string>): Promise<T[]>
  items = []
  page = 1
  loop:
    url = BASE_URL + path + "?page=" + page + "&per_page=" + PAGE_SIZE + (extraParams)
    response = await fetch(url, { headers: HEADERS })
    if !response.ok → throw ApiError
    batch = await response.json() as T[]
    items.push(...batch)
    if batch.length < PAGE_SIZE → break   // last page
    page++
    await sleep(RATE_LIMIT_DELAY_MS)      // respect 40 req/min
  return items
```

The `sleep` helper is a simple `(ms: number) => new Promise(r => setTimeout(r, ms))`.

The `RATE_LIMIT_DELAY_MS` constant MUST be overridable via a `BUILD_API_DELAY_MS` environment variable (optional, numeric string). If `BUILD_API_DELAY_MS` is set and parses to a non-negative integer, it overrides `RATE_LIMIT_DELAY_MS`.

#### Error Handling Contract

The client MUST define and export an `ApiError` class:

```typescript
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
    message: string,
  ) {
    super(`Tiendanube API error ${status} on ${endpoint}: ${message}`);
    this.name = 'ApiError';
  }
}
```

- Any non-2xx HTTP response MUST throw `ApiError` with the HTTP status, endpoint path, and response body text.
- Network-level errors (DNS failure, timeout) MUST propagate as-is — no swallowing.
- The build fails loudly; no silent empty-data fallbacks.

### 5.3 Helpers (`src/lib/tiendanube/helpers.ts`)

```typescript
// Extract the correct locale string from a LocalizedString.
// Always prefers 'es'; falls back to 'es-AR', then first available key, then ''.
export function t(field: LocalizedString): string

// Build the Tiendanube native product page URL (see §8 for full cart redirect spec)
export function buildProductUrl(handle: string): string

// Build the Tiendanube variant cart URL (OQ-6 Option B — see §8)
export function buildVariantCartUrl(variantId: number, quantity?: number): string

// Format a price string to ARS currency display (e.g., "4500.00" → "$4.500")
export function formatPrice(price: string, currency: string): string

// Return true if ANY variant of the product has stock > 0 (or stock === null)
// Returns false only if all variants have stock === 0
export function isInStock(product: Product): boolean

// Return the primary image for a product (position: 1 or first available)
export function getPrimaryImage(product: Product): Image | null
```

---

## 6. Page Specifications

### Invariant

**Zero runtime API calls.** All data fetching happens exclusively in Astro frontmatter or `getStaticPaths()` during `astro build`. No `fetch()` call MAY appear in `<script>` tags or client-side component code.

### 6.1 Home Page (`src/pages/index.astro`)

**Route:** `/`

**Props interface:**
```typescript
interface Props {
  featuredProducts: Product[];   // exactly 4 items
  categories: Category[];
  store: Store;
}
```

**Data fetching (frontmatter):**
```typescript
const featuredProducts = await fetchFeaturedProducts();   // → 4 items
const categories       = await fetchAllCategories();
const store            = await fetchStore();
```

**Component tree (render order):**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    HeroSection           (store name for headline copy)
    TrustBar
    FeaturedProducts      (featuredProducts)
    CategoryGrid          (categories)
    NewsletterSection
  SiteFooter
```

**SEO metadata:**
- `<title>` = `{store.name} — Suplementos Premium`
- `<meta name="description">` = Static string (es-AR): "Descubrí suplementos deportivos premium en Suple Lugano. Proteínas, creatina y más para atletas exigentes."
- OG image: hero image (static asset in `public/`)
- Canonical: `{PUBLIC_SITE_URL}/`

---

### 6.2 Category / Catalog Page (`src/pages/[category-slug].astro`)

**Route:** `/[category-slug]`

**`getStaticPaths()` contract:**
```typescript
export async function getStaticPaths() {
  const categories = await fetchAllCategories();
  return await Promise.all(
    categories.map(async (category) => {
      const products = await fetchProductsByCategory(category.id);
      return {
        params:  { 'category-slug': category.handle },
        props:   { category, products },
      };
    })
  );
}
```

> Rate-limit note: The `Promise.all` above issues concurrent per-category fetches. If the store has more than ~10 categories this may hit the rate limit. Implementors MUST replace `Promise.all` with a sequential loop that awaits each call and sleeps `RATE_LIMIT_DELAY_MS` between calls when `categories.length > 8`.

**Props interface:**
```typescript
interface Props {
  category: Category;
  products: Product[];
}
```

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    SectionHeading          (category name, product count)
    section.flex
      FilterSidebar         (categories — for cross-category navigation)
      ProductGrid           (products)
  SiteFooter
```

**SEO metadata:**
- `<title>` = `{t(category.name)} — Suple Lugano`
- `<meta name="description">` = `t(category.description)` — truncated to 160 chars; if empty, fallback: "Explorá los productos de {t(category.name)} en Suple Lugano."
- Canonical: `{PUBLIC_SITE_URL}/{category.handle}/`

---

### 6.3 Product Detail Page (`src/pages/productos/[slug].astro`)

**Route:** `/productos/[slug]`

**`getStaticPaths()` contract:**
```typescript
export async function getStaticPaths() {
  const products = await fetchAllProducts();
  return products.map((product) => ({
    params: { slug: product.handle },
    props:  { product },
  }));
}
```

**Props interface:**
```typescript
interface Props {
  product: Product;
}
```

> Related products are derived from `product.categories[0]` by re-using the `fetchProductsByCategory` result that Astro caches in memory during the same build. Astro does not deduplicate `fetch` calls automatically — implementors MUST use an in-memory module-level Map in `client.ts` to cache category product arrays for the duration of the build (memoization by `categoryId`).

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    section.product-detail
      ProductGallery        (product.images)
      ProductInfo           (product, store.currency)
        AddToCartButton     (product — generates cart URL)
    NutritionalInfo         (product.description — rendered if non-empty)
    RelatedProducts         (first 4 products from same primary category, excluding self)
  SiteFooter
```

**SEO metadata:**
- `<title>` = `{t(product.name)} — Suple Lugano`
- `<meta name="description">` = Plaintext strip of `t(product.description)`, max 160 chars; fallback: "Comprá {t(product.name)} en Suple Lugano. Envíos a todo el país."
- OG image: `product.images[0]?.src` or site default
- Canonical: `{PUBLIC_SITE_URL}/productos/{product.handle}/`
- `<script type="application/ld+json">` = Product schema with name, image, description, offers (price, currency, availability)

---

### 6.4 About Page (`src/pages/nosotros.astro`)

**Route:** `/nosotros`

**Props:** none (static content)

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    SectionHeading ("Nosotros")
    article         (brand story copy, es-AR, hard-coded or MDX)
  SiteFooter
```

**SEO metadata:**
- `<title>` = `Nosotros — Suple Lugano`
- `<meta name="description">` = "Conocé la historia detrás de Suple Lugano, la marca de suplementos premium para atletas de élite."
- Canonical: `{PUBLIC_SITE_URL}/nosotros/`

---

### 6.5 Contact Page (`src/pages/contacto.astro`)

**Route:** `/contacto`

**Props:** none (static content)

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    SectionHeading ("Contacto")
    ContactForm     (OQ-4: Formspree embed / Netlify Forms / mailto — TBD)
  SiteFooter
```

**Open question OQ-4:** Until resolved, the form MUST render as a `<form method="POST" action="mailto:{contact_email}">` fallback so the page is never blank.

**SEO metadata:**
- `<title>` = `Contacto — Suple Lugano`
- `<meta name="description">` = "Contactá a Suple Lugano. Respondemos consultas sobre productos, envíos y distribución mayorista."
- Canonical: `{PUBLIC_SITE_URL}/contacto/`

---

### 6.6 Shipping Policy Page (`src/pages/envios.astro`)

**Route:** `/envios`

**Props:** none (static content)

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)
  SiteHeader
  main
    SectionHeading ("Política de Envíos")
    article         (shipping policy copy, es-AR, hard-coded)
  SiteFooter
```

**SEO metadata:**
- `<title>` = `Envíos — Suple Lugano`
- `<meta name="description">` = "Información sobre envíos y tiempos de entrega de Suple Lugano. Envíos a todo el país."
- Canonical: `{PUBLIC_SITE_URL}/envios/`
- `<meta name="robots" content="noindex">` — SHOULD be applied (shipping policy pages do not need to rank independently).

---

### 6.7 Not Found Page (`src/pages/404.astro`)

**Route:** `404` (Netlify maps all unmatched routes here via `netlify.toml`)

**Props:** none

**Component tree:**
```
SiteLayout
  SEOHead (slot: head)  ← noindex, nofollow
  SiteHeader
  main
    SectionHeading ("404 — Página no encontrada")
    p               (es-AR copy)
    Button          (link to /, "Volver al inicio")
  SiteFooter
```

**SEO metadata:**
- `<title>` = `Página no encontrada — Suple Lugano`
- `<meta name="robots" content="noindex, nofollow">`

---

## 7. Component Specifications

### 7.1 Islands Policy

All components are `.astro` files (server-rendered at build time) **unless** client-side interactivity is required. The following two components REQUIRE client-side islands; all others MUST be static `.astro`:

| Component | Island reason |
|---|---|
| `ProductGallery.astro` | Thumbnail click navigation requires DOM event handling |
| `SiteHeader.astro` | Mobile hamburger menu toggle requires DOM event handling |

Both islands MUST use `client:load` directive. No other components may use hydration directives without an explicit SDD change request.

---

### 7.2 Layout Components

#### `SiteLayout.astro`

**Props:**
```typescript
interface Props {
  title: string;
  description: string;
  ogImage?: string;
  canonical: string;
  noIndex?: boolean;
}
```

**Behavior:**
- Renders the full HTML document (`<!DOCTYPE html>`, `<html lang="es-AR">`, `<head>`, `<body>`).
- `<head>` contains: charset, viewport, title, description, OG tags, canonical link, favicon, font `<link>` tags (see §9), and a `<slot name="head">` for page-specific head injections.
- `<body>` renders `<SiteHeader>` → `<slot>` (page content) → `<SiteFooter>` in that order.
- Applies `class="bg-floor text-on-surface font-body antialiased"` to `<body>`.

---

#### `SiteHeader.astro`

**Props:**
```typescript
interface Props {
  categories: Category[];
  storeName: string;
}
```

**Behavior:**
- Sticky (`position: sticky; top: 0; z-index: 50`).
- Background: `bg-surface/80 backdrop-blur-nav` (surface color at 80% opacity, 10px blur).
- 1px bottom border: `border-b border-white/10`.
- Left: logo / brand wordmark linking to `/`.
- Center (desktop): primary nav links — one per category, plus `Nosotros`, `Contacto`, `Envíos`.
- Right: cart icon — `<a href="{TIENDANUBE_STORE_URL}/carrito">` with `aria-label="Ir al carrito"`.
- Mobile: hamburger icon button; clicking it toggles visibility of a drawer nav. This interaction requires the `client:load` island.
- All nav links use `font-display uppercase text-label-md text-on-surface hover:text-gold transition-colors`.

**Accessibility:**
- `<nav aria-label="Navegación principal">` wraps the link list.
- Mobile hamburger: `<button type="button" aria-controls="mobile-menu" aria-expanded="{open}">`.
- `<div id="mobile-menu" aria-hidden="{!open}">` wraps the mobile drawer.

---

#### `SiteFooter.astro`

**Props:**
```typescript
interface Props {
  storeName: string;
}
```

**Behavior:**
- Three-column layout on desktop; stacked on mobile.
- Column 1: Brand wordmark + tagline.
- Column 2: Navigation links (same pages as header).
- Column 3: Social icons (Instagram, optional others) — links are configurable via hard-coded constants.
- Bottom bar: `© {year} {storeName}. Todos los derechos reservados.` — year rendered with `new Date().getFullYear()` at build time.
- Top border: `border-t border-outline-variant`.

---

### 7.3 Home Section Components

#### `HeroSection.astro`

**Props:**
```typescript
interface Props {
  storeName: string;
}
```

**Behavior:**
- Full-viewport height (`min-h-screen`) section.
- Background: full-bleed high-impact image (`public/hero.jpg`) with a `bg-floor/60` overlay.
- Headline: `<h1>` in `font-display uppercase text-display-lg text-on-surface`.
- Subheadline: `text-body-lg text-on-surface-variant` — brand tagline (hard-coded es-AR string).
- Primary CTA: `<Button variant="primary" href="/[first-category-handle]">Ver Productos</Button>`.
- Content centered horizontally and vertically; max-width `container`.

---

#### `CategoryGrid.astro`

**Props:**
```typescript
interface Props {
  categories: Category[];
}
```

**Behavior:**
- Renders up to the first 4 categories (if more exist, extras are silently truncated).
- Grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.
- Each category card: `<a href="/{category.handle}">` wrapping an image, category name overlay.
- Card: `bg-surface-container-low rounded overflow-hidden relative aspect-square`.
- Category name: `font-display uppercase text-headline-md text-on-surface` positioned bottom-left with gradient scrim.

---

#### `FeaturedProducts.astro`

**Props:**
```typescript
interface Props {
  products: Product[];  // exactly 4 items guaranteed by fetchFeaturedProducts()
}
```

**Behavior:**
- `<SectionHeading title="Productos Destacados" />` above grid.
- Grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.
- Renders four `<ProductCard>` components.

---

#### `TrustBar.astro`

**Props:** none

**Behavior:**
- Full-width bar with 3 trust items (icon + label):
  1. 🚚 "Envío rápido a todo el país"
  2. ✅ "Calidad garantizada"
  3. 🔒 "Pago seguro en Tiendanube"
- Flex row on desktop; stacked on mobile.
- Background: `bg-surface-container-low`.
- Text: `text-label-md uppercase text-on-surface-variant`.

---

#### `NewsletterSection.astro`

**Props:** none

**Behavior:**
- Renders a headline (es-AR) and an email subscribe form.
- OQ-3 is open: implementation placeholder MUST render a visible "Suscribite" heading and an `<input type="email">` with a submit button that targets a `#` action until OQ-3 is resolved.
- When OQ-3 resolves: replace the `action` and method with the chosen provider's embed.
- The form MUST have `aria-label="Suscripción al newsletter"`.

---

### 7.4 Catalog Components

#### `ProductGrid.astro`

**Props:**
```typescript
interface Props {
  products: Product[];
}
```

**Behavior:**
- `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`.
- Renders one `<ProductCard>` per product.
- If `products` is empty: renders a `<p>` with "No hay productos en esta categoría." (es-AR).

---

#### `ProductCard.astro`

**Props:**
```typescript
interface Props {
  product: Product;
}
```

**Behavior:**
- Outer: `<a href="/productos/{product.handle}" class="block ...">`.
- Image area: Astro `<Image>` component, `src={getPrimaryImage(product)?.src}`, `alt={t(product.name)}`, `width=600 height=600`, `loading="lazy"`, `class="object-cover w-full aspect-square"`.
- If no image: shows a `bg-surface-container-highest` placeholder with centered brand initial.
- Body: `bg-surface-container-low rounded p-4`.
  - Product name: `text-body-md font-body text-on-surface` (NOT uppercase — design uses uppercase only for Montserrat headlines).
  - Price: `text-body-lg text-gold-dim font-body`.
  - If `!isInStock(product)`: render `<Badge variant="agotado">Agotado</Badge>` overlaid top-right.
- Hover: `ring-1 ring-gold-dim/40 transition-shadow` on the outer anchor.
- Card: `rounded` (4px — DEFAULT).

**Accessibility:**
- The outer `<a>` is the interactive element; it MUST have a visually complete accessible name via the `alt` on the image and the product name text.

---

#### `FilterSidebar.astro`

**Props:**
```typescript
interface Props {
  categories: Category[];
  activeHandle: string;
}
```

**Behavior:**
- Renders a vertical list of category links.
- Active category: `text-gold-dim font-semibold`.
- Non-active: `text-on-surface-variant hover:text-on-surface`.
- This is a static `.astro` component — filtering is URL-param-based (navigating to `/[category-slug]`), not client-side JS filtering.
- On mobile: SHOULD be collapsed behind a "Filtrar" toggle. Implementation note: the toggle can be a `<details>/<summary>` element (no JS required).

---

#### `SortControls.astro`

**Props:**
```typescript
interface Props {
  currentSort: 'default' | 'price-asc' | 'price-desc';
}
```

**Behavior:**
- Static `.astro` renders three `<a>` links with `?sort=` query parameters.
- Astro `getStaticPaths()` for the category page MUST generate one path per sort option per category (3 × n paths) so sort pages are also static.
- Active sort link: `text-gold-dim`.

> **Note:** This significantly multiplies static paths. Implementors SHOULD consider whether sort-by-price pages warrant static generation or if client-side sort (a tiny island) is preferable given the review budget constraint. This is flagged as a risk below. The default spec mandates static; an SDD change can convert to an island.

---

### 7.5 Product Detail Components

#### `ProductGallery.astro`

**Props:**
```typescript
interface Props {
  images: Image[];
  productName: string;
}
```

**Behavior:**
- Main image: large `<Image>` component, `width=800 height=800`.
- Thumbnail strip: row of smaller images (max 6 thumbnails shown).
- Clicking a thumbnail swaps the main image — requires `client:load` island.
- Left/right arrow keyboard navigation on the main image (`ArrowLeft`, `ArrowRight`).
- If `images.length === 0`: render a branded placeholder.

**Accessibility:**
- Main image `alt="{productName} — imagen {index + 1} de {images.length}"`.
- Thumbnail buttons: `aria-label="Ver imagen {index + 1}"`, `aria-pressed="{isActive}"`.
- Gallery container: `role="region" aria-label="Galería de imágenes del producto"`.

---

#### `ProductInfo.astro`

**Props:**
```typescript
interface Props {
  product: Product;
  currency: string;
}
```

**Behavior:**
- `<h1>` with product name: `font-display uppercase text-headline-lg text-on-surface`.
- Price: `formatPrice(product.price, currency)` — `text-display-lg text-gold-dim`.
- Compare-at price (if present): `line-through text-on-surface-variant text-body-lg`.
- Stock badge: if `!isInStock(product)`: `<Badge variant="agotado">Agotado</Badge>`.
- Short description: first 300 chars of `t(product.description)` rendered as prose, `text-body-md text-on-surface-variant`.
- Variants section: if `product.variants.length > 1`, render one group of selector buttons per variant attribute (e.g. Sabor, Tamaño). Selected variant state updates the `AddToCartButton` href — this requires a small `client:load` island *within* `ProductInfo` for variant selection only.
- `<AddToCartButton>` below variant selectors.

**Island note:** Variant selection is the only client-interactive piece. The rest of `ProductInfo` is static. Implementors SHOULD extract a `VariantSelector.astro` island component and keep `ProductInfo` static.

---

#### `NutritionalInfo.astro`

**Props:**
```typescript
interface Props {
  description: string;  // HTML string from t(product.description)
}
```

**Behavior:**
- Renders inside a `<details>` / `<summary>` collapsible (no JS required).
- Summary label: `font-display uppercase text-label-md` — "Información Nutricional / Descripción".
- Content: `set:html={description}` inside a `prose` section styled with `text-on-surface-variant`.
- If description is empty or whitespace-only: component MUST render nothing (Astro conditional).

---

#### `AddToCartButton.astro`

**Props:**
```typescript
interface Props {
  href: string;         // pre-built cart URL from buildProductUrl() or buildVariantCartUrl()
  disabled?: boolean;   // true when product is out of stock
}
```

**Behavior:**
- Renders an `<a>` element — **never** a `<button>`. No JavaScript click handler.
- `href` points to Tiendanube (see §8 for URL format).
- Default (in-stock): `<Button variant="primary">Agregar al carrito</Button>` wrapped in `<a>`.
- Out-of-stock (`disabled=true`): renders `<Button variant="ghost" disabled>Agotado</Button>` — not a link, not interactive.
- `target="_self"` (same tab — not a new tab).
- `rel="noopener"` (Tiendanube is a separate domain).

---

#### `RelatedProducts.astro`

**Props:**
```typescript
interface Props {
  products: Product[];   // first 4 products from same primary category, excluding self
}
```

**Behavior:**
- `<SectionHeading title="Productos Relacionados" />`.
- Horizontal scroll container on mobile; 4-column grid on desktop.
- Renders `<ProductCard>` for each product.
- If empty: renders nothing.

---

### 7.6 Shared / Primitive Components

#### `Button.astro`

**Props:**
```typescript
interface Props {
  variant: 'primary' | 'secondary' | 'ghost';
  href?: string;         // if present, renders <a>; otherwise renders <button>
  type?: 'button' | 'submit';
  disabled?: boolean;
  class?: string;        // additional Tailwind classes via Astro.props
}
```

**Variants:**
| Variant | Background | Text | Border |
|---|---|---|---|
| `primary` | `bg-gold-dim` | `text-gold-on` (`#402d00`) | none |
| `secondary` | transparent | `text-on-surface` | `border border-on-surface` |
| `ghost` | transparent | `text-on-surface-variant` | none |

**Behavior:**
- Base classes: `inline-flex items-center justify-center rounded px-6 py-3 font-display uppercase text-label-md transition-colors`.
- Hover (primary): `hover:bg-gold` (lighter gold on hover).
- Hover (secondary): `hover:border-gold-dim hover:text-gold-dim`.
- Disabled: `opacity-40 pointer-events-none`.
- When `href` is set: renders `<a href="{href}" class="...">`.
- When `href` is absent: renders `<button type="{type ?? 'button'}" disabled="{disabled}" class="...">`.

**Accessibility:**
- No `<button>` with `role="link"` — use `href` for links, no `href` for actions.
- Disabled state sets `aria-disabled="true"` (not just the HTML `disabled` attribute) so screen readers announce the state for `<a>` buttons.

---

#### `Badge.astro`

**Props:**
```typescript
interface Props {
  variant: 'nuevo' | 'premium' | 'agotado';
}
```

**Variants:**
| Variant | Background | Text |
|---|---|---|
| `nuevo` | `bg-gold-dim/20` | `text-gold-dim` |
| `premium` | `bg-gold-dim/20` | `text-gold-dim` |
| `agotado` | `bg-surface-container-highest` | `text-on-surface-variant` |

**Behavior:**
- `inline-flex items-center rounded-full px-3 py-1 text-label-sm uppercase`.
- Pill shape (`rounded-full`) — exception to the 4px rule per design spec.

---

#### `SectionHeading.astro`

**Props:**
```typescript
interface Props {
  title: string;
  subtitle?: string;
  centered?: boolean;
}
```

**Behavior:**
- `<h2 class="font-display uppercase text-headline-md text-on-surface">`.
- Optional `<p class="text-body-lg text-on-surface-variant mt-2">` for subtitle.
- `centered=true` adds `text-center`.
- Followed by `<Divider />` with `mt-4 mb-8`.

---

#### `Divider.astro`

**Props:** none

**Behavior:**
- `<hr class="border-none h-px bg-white/5" />` — matches design spec: `1px rgba(255,255,255,0.05)`.

---

#### `SEOHead.astro`

**Props:**
```typescript
interface Props {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  noIndex?: boolean;
  structuredData?: string;  // JSON-LD string, injected as-is
}
```

**Behavior:**
- Renders into `<slot name="head">` of `SiteLayout`.
- Tags emitted:
  ```html
  <title>{title}</title>
  <meta name="description" content="{description}" />
  <link rel="canonical" href="{canonical}" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{description}" />
  <meta property="og:url" content="{canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="{ogImage ?? PUBLIC_SITE_URL + '/og-default.jpg'}" />
  <meta name="twitter:card" content="summary_large_image" />
  ```
- If `noIndex=true`: `<meta name="robots" content="noindex, nofollow" />`.
- If `structuredData` is provided: `<script type="application/ld+json" set:html={structuredData} />`.
- Title MUST NOT exceed 60 characters. Description MUST NOT exceed 160 characters. Implementors MUST truncate at the call site (not inside the component).

---

## 8. Cart Redirect Spec

### Invariant

`AddToCartButton` MUST render as `<a href="...">` — never `<button>`, never a JS event handler. There is no in-app cart.

### URL Construction

All URLs are built by helper functions in `src/lib/tiendanube/helpers.ts` using the `TIENDANUBE_STORE_URL` environment variable.

#### Option A — Product Page Link (no variant pre-selection)

Used when: product has no variants, or OQ-6 resolves to "navigate to product page".

```
{TIENDANUBE_STORE_URL}/productos/{product.handle}/
```

Example:
```
https://suplelugano.mitiendanube.com/productos/proteina-whey-chocolate/
```

#### Option B — Variant-specific Cart URL (direct add to cart)

Used when: OQ-6 resolves to "direct variant cart URL" (product has variants and user has selected one).

```
{TIENDANUBE_STORE_URL}/checkout/v3/start?items[0][variant_id]={variantId}&items[0][quantity]=1
```

Example:
```
https://suplelugano.mitiendanube.com/checkout/v3/start?items[0][variant_id]=9876543&items[0][quantity]=1
```

> **Note on OQ-6:** Until OQ-6 is resolved, the default implementation MUST use **Option A** (product page link). Option B is implemented as `buildVariantCartUrl()` but not wired to the UI. When OQ-6 resolves, the SDD tasks phase will route the implementation to the correct option.

### Default Variant

When a product has multiple variants and Option A is used, `AddToCartButton` links to the product page. The variant selection happens on Tiendanube's native product page. The Astro PDP still shows the `VariantSelector` island for UX (allows users to preview pricing), but the add-to-cart href updates to Option A URL regardless of selection.

### Out-of-Stock Handling

If `isInStock(product)` returns `false`, `AddToCartButton` MUST render a non-interactive disabled state (no `href`). The `href` MUST NOT be set to a Tiendanube URL for out-of-stock products.

---

## 9. Font Loading Spec

### Google Fonts URLs

The following two `<link>` tags MUST appear in `<head>` in this exact order, placed after the `<meta charset>` and before any CSS `<link>`:

```html
<!-- Step 1: preconnect hints (must precede the stylesheet link) -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />

<!-- Step 2: Font stylesheet with display=swap -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Inter:wght@400;500;600&display=swap"
/>
```

### Weight Mapping

| Font | Weights Loaded | Usage |
|---|---|---|
| Montserrat | 700 (Bold), 800 (ExtraBold), 900 (Black) | All `font-display` headlines; `text-display-lg`, `text-headline-*`, nav links, buttons |
| Inter | 400 (Regular), 500 (Medium), 600 (SemiBold) | All `font-body` text; `text-body-*`, `text-label-*` |

### `font-display: swap`

The `display=swap` query parameter is appended to the Google Fonts URL. This ensures body text renders in a fallback system font while the custom fonts load, preventing invisible text (FOIT). No additional CSS `font-face` declarations are needed — Google Fonts injects them.

### Performance Notes

- The `preconnect` to `fonts.gstatic.com` with `crossorigin` MUST be present; it pre-establishes the TLS connection to the font file CDN, reducing latency.
- Fonts are NOT preloaded (`<link rel="preload">`) to avoid over-prioritizing them above hero images.
- If Lighthouse CI reports font loading as a performance bottleneck, self-hosting via `@fontsource/montserrat` and `@fontsource/inter` is the documented fallback (separate SDD change required).

---

## 10. Build Process Spec

### 10.1 Build Flow

`pnpm build` executes `astro build`. The Astro build pipeline for this project proceeds in this order:

1. **Env var validation** — Module `src/lib/tiendanube/client.ts` is loaded; its top-level validation code checks all 4 required vars. Missing vars → `process.exit(1)` with a descriptive message.
2. **`getStaticPaths()` execution** — Astro calls `getStaticPaths()` for each dynamic page (`[category-slug].astro`, `productos/[slug].astro`). These trigger API fetch calls.
3. **Pagination loop** — `fetchAllPages()` for each collection. Each loop iteration: fetch page → append → check if `batch.length < PAGE_SIZE` → break or sleep → increment.
4. **Component rendering** — All page component trees are rendered to static HTML.
5. **Asset optimization** — Astro `<Image>` processes remote images (WebP conversion, srcset generation). This requires `output: 'static'` and the `@astrojs/image` or built-in image service.
6. **Output** — `dist/` directory contains all static HTML, CSS, JS bundles, and image assets.

### 10.2 Pagination Pseudocode

```
async function fetchAllPages<T>(path, params = {}):
  allItems = []
  page = 1

  while true:
    queryString = buildQuery({ ...params, page, per_page: PAGE_SIZE })
    url = BASE_URL + path + "?" + queryString
    
    response = await fetch(url, { headers: HEADERS })
    
    if response.status == 429:                    // rate limited
      retryAfter = parseInt(response.headers.get("Retry-After") ?? "60")
      await sleep(retryAfter * 1000)
      continue                                    // retry same page
    
    if !response.ok:
      throw new ApiError(response.status, path, await response.text())
    
    batch = await response.json()
    allItems.push(...batch)
    
    if batch.length < PAGE_SIZE:
      break                                       // last page reached
    
    page++
    await sleep(RATE_LIMIT_DELAY_MS)

  return allItems
```

### 10.3 `astro.config.ts` Contract

```typescript
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE_URL,
  integrations: [
    tailwind({ applyBaseStyles: false }),
  ],
  image: {
    domains: ['cdn.tiendanube.com', 'd3ugyf4cmr760.cloudfront.net'],
  },
});
```

The `image.domains` whitelist MUST include Tiendanube's CDN domain(s). If the actual CDN domain differs, it MUST be updated here to allow Astro's image optimization to process remote images.

### 10.4 `netlify.toml` Config

```toml
[build]
  command   = "pnpm build"
  publish   = "dist"

[build.environment]
  NODE_VERSION = "20"
  PNPM_VERSION = "9"

# Custom 404 — Netlify serves this for all unmatched routes
[[redirects]]
  from   = "/*"
  to     = "/404/index.html"
  status = 404

# Trailing slash normalization — redirect /path to /path/
[[redirects]]
  from   = "/:splat"
  to     = "/:splat/"
  status = 301
  conditions = { Splat = ["*[^/]"] }
```

---

## 11. Testing Spec

### 11.1 Vitest Configuration (`vitest.config.ts`)

```typescript
import { defineConfig } from 'vitest/config';
import { getViteConfig } from 'astro/config';

export default defineConfig(
  getViteConfig({
    test: {
      include: ['tests/unit/**/*.test.ts', 'tests/components/**/*.test.ts'],
      environment: 'node',
      globals: true,
    },
  })
);
```

### 11.2 Unit Test Scope (`tests/unit/`)

**`tiendanube-client.test.ts`** MUST cover:

| Test case | Assertion |
|---|---|
| `fetchAllPages` returns all items across 2 pages | Items array has `PAGE_SIZE + n` items |
| `fetchAllPages` stops at partial last page | Loop exits when batch < PAGE_SIZE |
| `fetchAllPages` retries on 429 | After Retry-After sleep, re-fetches same page |
| `fetchAllPages` throws `ApiError` on 500 | `ApiError` with `status=500` |
| `fetchFeaturedProducts` returns exactly 4 items | `result.length === 4` |
| `fetchFeaturedProducts` falls back when API returns 0 featured | Returns first 4 from full product list |
| Env var validation throws when var is missing | `Error` with var name in message |

All tests MUST use `vi.stubGlobal('fetch', ...)` to mock the global `fetch`. No real network calls in unit tests.

**`helpers.test.ts`** MUST cover:

| Test case | Assertion |
|---|---|
| `t({ es: 'Chocolate', en: 'Chocolate' })` | Returns `'Chocolate'` |
| `t({ en: 'Chocolate' })` (no es key) | Returns `'Chocolate'` (first available) |
| `t({})` | Returns `''` |
| `formatPrice('4500.00', 'ARS')` | Returns `'$4.500'` |
| `formatPrice('1234567.89', 'ARS')` | Returns `'$1.234.567,89'` |
| `isInStock` — all variants stock 0 | Returns `false` |
| `isInStock` — one variant stock null | Returns `true` |
| `buildProductUrl('proteina-whey')` | Returns correct Tiendanube URL |
| `buildVariantCartUrl(12345, 1)` | Returns correct checkout URL |

### 11.3 Component Tests (`tests/components/`)

Uses the [Astro Container API](https://docs.astro.build/en/reference/container-reference/) (`@astrojs/container`).

**`ProductCard.test.ts`** MUST cover:

| Test case | Assertion |
|---|---|
| Renders product name | HTML contains `t(product.name)` |
| Renders formatted price | HTML contains `formatPrice(product.price, 'ARS')` |
| Renders "Agotado" badge when stock = 0 | HTML contains "Agotado" text |
| Does NOT render "Agotado" when stock > 0 | HTML does NOT contain "Agotado" |
| `href` points to `/productos/{handle}` | Anchor href is correct |

**`Button.test.ts`** MUST cover:

| Test case | Assertion |
|---|---|
| `variant="primary"` renders `<a>` when `href` set | Tag is `a`, not `button` |
| `variant="primary"` renders `<button>` when no `href` | Tag is `button` |
| `disabled=true` adds `aria-disabled="true"` | Attribute present |
| Primary variant has gold background class | Class includes `bg-gold-dim` |

**`SEOHead.test.ts`** MUST cover:

| Test case | Assertion |
|---|---|
| Title tag renders correctly | `<title>` text matches prop |
| Description meta present | `<meta name="description">` content matches |
| `noIndex=true` adds robots meta | `<meta name="robots" content="noindex, nofollow">` present |
| Canonical link rendered | `<link rel="canonical" href="...">` present |

### 11.4 Playwright E2E Configuration (`playwright.config.ts`)

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL: 'http://localhost:4321',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'pnpm preview',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 11.5 Critical E2E Scenarios

All scenarios MUST pass in CI before merge.

**`home.spec.ts`**

| Scenario | Steps | Assertion |
|---|---|---|
| Home page renders | Navigate to `/` | Status 200; `<h1>` visible |
| Featured products visible | Navigate to `/` | 4 `ProductCard` elements visible |
| No runtime fetches | Navigate to `/`; intercept network | Zero XHR/fetch requests to `api.tiendanube.com` |
| Trust bar visible | Navigate to `/` | 3 trust items visible |

**`catalog.spec.ts`**

| Scenario | Steps | Assertion |
|---|---|---|
| Category navigation | Click a category link in nav | URL matches `/{category-handle}` |
| Product grid renders | Navigate to a category page | At least 1 `ProductCard` visible |
| Filter sidebar renders | Navigate to category page | Sidebar with category links visible |

**`pdp.spec.ts`**

| Scenario | Steps | Assertion |
|---|---|---|
| PDP renders from catalog | Click a ProductCard | URL matches `/productos/{slug}` |
| H1 is product name | Navigate to PDP | `<h1>` text matches product name |
| Gallery renders | Navigate to PDP | At least 1 image visible |
| AddToCartButton present | Navigate to PDP | Element with text "Agregar al carrito" visible |

**`cart-redirect.spec.ts`**

| Scenario | Steps | Assertion |
|---|---|---|
| CTA is an anchor | Navigate to PDP | `AddToCartButton` element tag is `<a>`, NOT `<button>` |
| CTA href points to Tiendanube | Navigate to PDP | `href` contains `TIENDANUBE_STORE_URL` value |
| CTA does not trigger JS | Navigate to PDP; click CTA | No JS error thrown (external navigation intercepted) |

### 11.6 Lighthouse CI (LHCI) Thresholds

Run via `@lhci/cli` on the built `dist/` output.

```json
{
  "ci": {
    "assert": {
      "assertions": {
        "categories:performance":    ["error", { "minScore": 0.90 }],
        "categories:accessibility":  ["error", { "minScore": 0.90 }],
        "categories:seo":            ["error", { "minScore": 1.00 }],
        "categories:best-practices": ["warn",  { "minScore": 0.90 }]
      }
    }
  }
}
```

LHCI MUST run against the mobile Lighthouse preset (simulated mobile device, 4G throttling).

---

## 12. CI/CD Spec

### 12.1 Netlify Build Settings

| Setting | Value |
|---|---|
| Build command | `pnpm build` |
| Publish directory | `dist` |
| Node version | `20` |
| Package manager | `pnpm 9` |
| Build minutes limit | No change from Netlify default |

### 12.2 Environment Variable Injection

All four environment variables MUST be configured in the Netlify dashboard under **Site Settings → Environment Variables** for the production context:

- `TIENDANUBE_API_TOKEN` — marked "Sensitive" (encrypted).
- `TIENDANUBE_STORE_ID`
- `TIENDANUBE_STORE_URL`
- `PUBLIC_SITE_URL`

For deploy previews (branch/PR builds), the same variables MUST be available. The `TIENDANUBE_STORE_URL` and `PUBLIC_SITE_URL` MAY differ between environments (e.g., staging store URL for preview builds).

### 12.3 Deploy Preview on PRs

Netlify automatically generates a deploy preview URL for each PR. The following MUST be true:

- Every PR triggers a full `pnpm build`.
- Build failures (including env var validation failures and API errors) block the PR.
- The deploy preview URL is posted as a status check on the PR.
- Playwright E2E tests MUST run against the deploy preview URL in CI (not localhost).

### 12.4 CI Pipeline (GitHub Actions)

A `ci.yml` workflow MUST exist at `.github/workflows/ci.yml` with the following jobs, in order:

```
jobs:
  lint-typecheck:
    runs-on: ubuntu-latest
    steps:
      - pnpm install
      - pnpm tsc --noEmit
      - pnpm astro check

  unit-tests:
    needs: lint-typecheck
    runs-on: ubuntu-latest
    steps:
      - pnpm install
      - pnpm vitest run

  build:
    needs: unit-tests
    runs-on: ubuntu-latest
    env: (all 4 vars from GitHub Secrets)
    steps:
      - pnpm install
      - pnpm build

  e2e:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - pnpm playwright install --with-deps
      - pnpm playwright test

  lhci:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - pnpm lhci autorun
```

All jobs MUST pass before a PR is mergeable. The `TIENDANUBE_API_TOKEN` MUST be stored as a GitHub Secret (not a repository variable) and injected only in the `build` job.

---

## Appendix A: Risks

| Risk | Impact | Mitigation |
|---|---|---|
| `SortControls` static path multiplication | Medium — 3× path count per category | Flag for tasks phase; island alternative available |
| Tiendanube CDN domain mismatch in `astro.config.ts` | High — images fail to optimize | Document as first-build task; update `image.domains` |
| `VariantSelector` island complexity | Medium — may exceed 400-line PR budget | Extracted as its own island component; separate PR if needed |
| OQ-3/OQ-4 unresolved at implementation time | Low — pages render with placeholders | Placeholder implementation is spec'd; no build failure |
| Rate limit hit during `getStaticPaths` parallel fetches | Medium — build fails | Sequential fetch loop mandated for >8 categories |

## Appendix B: Spec Coverage of Open Questions

| OQ | Status | Spec coverage |
|---|---|---|
| OQ-2 (API token availability) | Open | §3 documents token as required build prerequisite; `.env.example` provided |
| OQ-3 (Newsletter provider) | Open | §7 specifies mailto fallback; swap-in documented |
| OQ-4 (Contact form) | Open | §6.5 specifies mailto fallback; swap-in documented |
| OQ-6 (Variant UX) | Open | §8 specifies both Option A and Option B; default is Option A |

---

_Spec produced by SDD Spec Executor — Gentle AI_  
_Next phase: Design (`openspec/design.md`) — Tailwind implementation details and component layout decisions._
