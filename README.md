# Suple Lugano — Premium Sports Supplement Storefront

A premium e-commerce storefront for **Suple Lugano**, built with Astro (SSG), TypeScript, and Tailwind CSS. Integrates with Tiendanube for product data and checkout.

## Architecture

```
Tiendanube REST API ──(build time)──► Astro SSG ──► Static HTML on Netlify
                                            │
                                     "Agregar al carrito"
                                            │
                                            ▼
                                   Tiendanube Native Cart + Checkout
```

- **SSG** — All pages pre-rendered at build time, zero runtime API calls
- **Tiendanube** — Products, categories, and checkout handled natively
- **Preact islands** — Only 3 interactive components (ProductGallery, VariantSelector, CatalogIsland)
- **Dark-first design** — Athletic Elite design system with gold accent (#C8A45D)

## Quick Start

### Prerequisites

- **Node.js** 18+ (recommended: 22+)
- **pnpm** 8+

### Setup

```bash
# Clone the repo
git clone <repo-url>
cd suplelugano

# Install dependencies
pnpm install

# Create .env from example
cp .env.example .env
# Edit .env with your Tiendanube credentials
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `TIENDANUBE_API_TOKEN` | Yes | Bearer token for Tiendanube REST API |
| `TIENDANUBE_STORE_ID` | Yes | Your store's numeric ID |
| `TIENDANUBE_STORE_URL` | Yes | Your Tiendanube store URL (e.g., `https://yourstore.mitiendanube.com`) |
| `PUBLIC_SITE_URL` | Yes | Canonical URL of this Astro site (e.g., `https://suplelugano.com`) |

### Development

```bash
# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

### Testing

```bash
# Unit tests (Vitest)
pnpm test

# E2E tests (Playwright) — requires a running preview server
pnpm preview &  pnpm playwright test

# Lighthouse CI
pnpm lhci autorun
```

## Project Structure

```
src/
├── components/
│   ├── layout/          # SiteHeader, SiteFooter
│   ├── home/            # Hero, Categories, Featured, Trust, Newsletter
│   ├── catalog/         # ProductGrid, ProductCard, FilterSidebar, CatalogIsland
│   ├── product/         # Gallery, Info, VariantSelector, AddToCart, Related
│   └── shared/          # Button, Badge, SectionHeading, Divider, SEOHead
├── layouts/             # SiteLayout (root layout)
├── lib/
│   └── tiendanube/     # API client, types, helpers
├── pages/               # All routes (index, categories, products, static pages)
├── styles/              # global.css (Tailwind)
└── data/                # Placeholder data for development

tests/
├── components/          # Component structural tests
└── e2e/                 # Playwright E2E tests
```

## Design System

Based on **Athletic Elite** — dark mode first, gold accent, premium feel.

| Token | Value | Usage |
|---|---|---|
| `floor` | `#0A0A0A` | Page background |
| `surface` | `#111111` | Cards, nav, sections |
| `gold` | `#C8A45D` | CTAs, prices, active states |
| `gold-light` | `#E8C177` | Hover states |
| `on-surface` | `#E5E2E1` | Primary text |
| `on-surface-variant` | `#D1C5B4` | Secondary text |

Fonts: **Montserrat** (headings, uppercase) + **Inter** (body).

## Deployment

Designed for **Netlify** with zero configuration:

```bash
pnpm build  # outputs to dist/
```

Connect your Git repo to Netlify and it will auto-deploy on push to `main`.

## License

Private — all rights reserved.