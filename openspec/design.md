# Suple Lugano — Design Specification

**SDD Phase:** Design  
**Change:** `suple-lugano-storefront`  
**Date:** 2026-05-29  
**Status:** Active  
**Skill resolution:** `paths-injected`

---

## Table of Contents

1. [Design Invariants](#1-design-invariants)
2. [Responsive Breakpoints](#2-responsive-breakpoints)
3. [Tailwind Class Sets per Component](#3-tailwind-class-sets-per-component)
4. [Island Hydration Map](#4-island-hydration-map)
5. [Layout Grid Specification](#5-layout-grid-specification)
6. [Typography Application](#6-typography-application)
7. [Color Usage Rules](#7-color-usage-rules)
8. [Page-Level Layout Designs](#8-page-level-layout-designs)
9. [Interaction Design](#9-interaction-design)
10. [Accessibility Design](#10-accessibility-design)
11. [Image Strategy](#11-image-strategy)
12. [Animation & Motion](#12-animation--motion)

---

## 1. Design Invariants

These rules are **absolute**. Every component, every page, every element must comply. No exceptions without an SDD change request.

### 1.1 Dark-First Palette

- **All pages are dark by default.** The `<body>` carries `bg-floor` (`#0A0A0A`). There is no light mode. No `dark:` Tailwind prefix is ever needed.
- Never set `background-color: white`, `bg-white`, or any light neutral on any visible surface.
- Content areas that need elevation use the tonal surface scale (`surface` → `surface-container-lowest` → `surface-container-low` → … → `surface-container-highest`) — never CSS shadows for elevation.

### 1.2 No Box Shadows

- `box-shadow` and Tailwind `shadow-*` classes are **forbidden** on cards, modals, headers, and containers.
- The only permitted shadow-like effect is the design system's "Hard Shadow" for floating dropdowns: a very dark, zero-offset glow — implemented as `ring-1 ring-white/5` plus a slight background contrast step.
- Depth is achieved exclusively through tonal color layering (darker floor → lighter surface containers) and 1 px border strokes.

### 1.3 Gold Accent Usage Contract

Gold (`#C8A45D` / `gold-dim`) appears **only** in these exact contexts:

| Allowed use | Tailwind token |
|---|---|
| Primary CTA button background | `bg-gold-dim` |
| Primary CTA button hover background | `bg-gold` |
| Product price display | `text-gold-dim` |
| Active / current navigation link | `text-gold-dim` with `border-b border-gold-dim` |
| Premium / Nuevo badge text | `text-gold-dim` |
| Eyebrow / category label above PDP headline | `text-gold-dim` |
| Brand wordmark (SiteHeader + SiteFooter) | `text-gold-dim` |
| Active sort/filter link | `text-gold-dim` |
| Active filter sidebar link | `text-gold-dim font-semibold` |
| Feature checklist icon (PDP) | `text-gold-dim` |

Gold **must NOT** appear as:
- Background fill for large section areas or page backgrounds
- Card backgrounds, sidebar backgrounds, or hero overlays
- Body text or general paragraph text
- Decorative borders (except active nav underline)
- Icon fills unrelated to the above list

### 1.4 Tonal Layering Order

Every surface must respect this stacking order:

```
Floor (#0A0A0A)                         ← <body>, page background
  └─ Surface / section background       ← bg-surface (#131313)
       └─ Card / container              ← bg-surface-container-low (#1C1B1B)
            └─ Elevated element (modal, dropdown)  ← bg-surface-container-high (#2A2A2A)
```

A component must NEVER sit on a surface lighter than itself (i.e., a card cannot float on `bg-floor` using a lighter card color without the intermediate surface level unless the card has a visible 1px `border-white/10` stroke to define its edge).

### 1.5 Typography Casing Rules

- **Montserrat (`font-display`) is ALWAYS uppercase.** This applies to: all `<h1>`–`<h3>` headlines, nav links, button labels, badge text, section headings, eyebrow labels. Apply `uppercase` class universally to all `font-display` instances.
- **Inter (`font-body`) is sentence case.** Body copy, descriptions, labels, prices, footnotes — never uppercase.
- Exception: `text-label-md` labels that serve as column headers or UI chrome (e.g., "SORT BY", sidebar section titles "CATEGORY", "PRICE RANGE") — these are uppercase even if rendered in Inter.

### 1.6 Stroke Borders (Not Shadows)

Surface elements that sit on a darker floor MUST define their edge with a 1 px border:
- On `bg-floor`: use `border border-white/10`
- On `bg-surface`: use `border border-white/5`
- Dividers between content rows: `<hr>` with `bg-white/5 h-px border-none`
- Header bottom border: `border-b border-white/10`
- Footer top border: `border-t border-outline-variant`

### 1.7 Corner Radius Discipline

- **Buttons, cards, inputs, containers:** `rounded` (4 px DEFAULT) — the standard for all interactive and content components.
- **Badges / status chips only:** `rounded-full` (pill) — the only exception to the 4 px rule.
- **Hairline decorative borders:** `rounded-sm` (2 px) — reserved for purely ornamental elements.
- Never use `rounded-lg`, `rounded-xl` on component-level containers (violates the "Technical & Precise" aesthetic).

### 1.8 No CSS-in-JS

All styling is expressed exclusively via Tailwind utility classes. No `style` prop bindings for colors, no `styled-components`, no `@emotion`, no runtime CSS variables injected from JavaScript.

### 1.9 No JS Animation Libraries

No GSAP, Framer Motion, Anime.js, or equivalent. All transitions are CSS (`transition-*` utilities). Motion is minimal and purposeful.

### 1.10 Spacing on 8px Grid

Every padding, margin, and gap value must land on a multiple of 8 px (Tailwind spacing units 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, etc.). Values of 1, 3, 5, 7, 9 are forbidden in component-level spacing (though 1 px borders are permitted as strokes).

---

## 2. Responsive Breakpoints

### 2.1 Tailwind Screen Values

Defined in `tailwind.config.ts` `theme.extend.screens` (these are the default Tailwind values — no overrides needed):

| Breakpoint | Value | Grid | Usage |
|---|---|---|---|
| `sm` | 640px | 4 col → 8 col transition | Small tablets, large phones landscape |
| `md` | 768px | 8-col | Tablet portrait |
| `lg` | 1024px | 12-col | Tablet landscape, small desktop |
| `xl` | 1280px | 12-col max-width reached | Desktop — container width locks at 1280px |
| `2xl` | 1536px | 12-col | Wide desktop — container stays at 1280px |

### 2.2 Athletic Elite Grid Mapping

| Context | Columns | Gutter | Side margin | Container max |
|---|---|---|---|---|
| Mobile (< sm) | 4 | 16px (`gap-4`) | 20px (`px-5`) | fluid |
| Tablet sm–md | 8 | 16px (`gap-4`) | 24px (`px-6`) | fluid |
| Desktop lg+ | 12 | 24px (`gap-6`) | 64px (`px-16`) | — |
| Desktop xl+ | 12 | 24px (`gap-6`) | auto (centered) | 1280px |

### 2.3 Mobile-First Authoring Rule

All Tailwind classes are written mobile-first. The base (unprefixed) class describes the mobile layout. Breakpoint prefixes override for larger screens:

```html
<!-- Correct — mobile-first -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">

<!-- Wrong — desktop-first, never do this -->
<div class="grid grid-cols-4 max-lg:grid-cols-2 max-lg:grid-cols-1">
```

### 2.4 Standard Container Wrapper

Every page section uses this outer wrapper pattern consistently:

```html
<section class="px-5 md:px-8 lg:px-16 py-section-sm lg:py-section-lg">
  <div class="max-w-container mx-auto">
    <!-- section content -->
  </div>
</section>
```

Where:
- `px-5` = 20px mobile side margin
- `md:px-8` = 32px tablet side margin  
- `lg:px-16` = 64px desktop side margin
- `max-w-container` = 1280px max-width
- `mx-auto` = horizontal centering
- `py-section-sm` = 80px vertical padding (desktop min)
- `py-section-lg` = 120px vertical padding (desktop max)

Section vertical padding rhythm:
- `py-section-sm` (80px) — TrustBar, NewsletterSection, compact sections
- `py-section-md` (96px) — CategoryGrid, FeaturedProducts
- `py-section-lg` (120px) — HeroSection (not applicable — full viewport), RelatedProducts

---

## 3. Tailwind Class Sets per Component

### 3.1 Layout Components

#### `SiteLayout.astro`

```html
<!-- <html> tag -->
<html lang="es-AR" class="scroll-smooth">

<!-- <body> tag -->
<body class="bg-floor text-on-surface font-body antialiased min-h-screen flex flex-col">

<!-- Skip-to-content link (accessibility — see §10) -->
<a href="#main-content"
   class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4
          focus:z-[100] focus:px-4 focus:py-2 focus:bg-gold-dim focus:text-gold-on
          focus:rounded focus:text-label-md focus:uppercase focus:outline-none">
  Saltar al contenido principal
</a>

<!-- Main content slot wrapper -->
<main id="main-content" class="flex-1">
  <slot />
</main>
```

---

#### `SiteHeader.astro`

```html
<!-- Outer header -->
<header class="sticky top-0 z-50 w-full border-b border-white/10
               bg-surface/80 backdrop-blur-nav">

  <!-- Inner container -->
  <div class="max-w-container mx-auto px-5 md:px-8 lg:px-16
              flex items-center justify-between h-16 lg:h-20">

    <!-- Logo / wordmark -->
    <a href="/"
       class="font-display uppercase text-label-md tracking-widest text-gold-dim
              hover:text-gold transition-colors duration-150
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim">
      Suple Lugano
    </a>

    <!-- Desktop nav — hidden on mobile -->
    <nav aria-label="Navegación principal"
         class="hidden lg:flex items-center gap-8">
      <!-- Nav links (see §9 for active state) -->
      <a href="/{slug}"
         class="font-display uppercase text-label-md text-on-surface
                hover:text-gold-dim transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim
                [&.active]:text-gold-dim [&.active]:border-b [&.active]:border-gold-dim
                pb-1">
        {category name}
      </a>
      <!-- Static pages links share same class -->
    </nav>

    <!-- Right controls -->
    <div class="flex items-center gap-4">
      <!-- Cart icon link -->
      <a href="{TIENDANUBE_STORE_URL}/carrito"
         aria-label="Ir al carrito"
         class="text-on-surface-variant hover:text-on-surface
                transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim
                p-2 rounded">
        <!-- Cart SVG icon, 20×20 -->
      </a>

      <!-- Mobile hamburger — lg:hidden -->
      <button type="button"
              aria-controls="mobile-menu"
              aria-expanded="false"
              aria-label="Abrir menú"
              class="lg:hidden text-on-surface p-2 rounded
                     hover:text-gold-dim transition-colors duration-150
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim">
        <!-- Hamburger SVG -->
      </button>
    </div>
  </div>

  <!-- Mobile drawer -->
  <div id="mobile-menu"
       aria-hidden="true"
       class="lg:hidden bg-surface border-t border-white/10
              overflow-hidden transition-all duration-200
              [&[aria-hidden=true]]:max-h-0
              [&[aria-hidden=false]]:max-h-screen">
    <nav class="px-5 py-6 flex flex-col gap-4">
      <!-- Mobile nav links — same text classes as desktop -->
    </nav>
  </div>
</header>
```

**Responsive notes:**
- Height: `h-16` (64px) mobile → `h-20` (80px) lg+
- Nav: `hidden lg:flex` — desktop only
- Hamburger: `lg:hidden` — mobile only
- Wordmark text size: `text-label-md` on mobile, same on desktop (small + caps is intentional)

---

#### `SiteFooter.astro`

```html
<!-- Outer footer -->
<footer class="bg-surface border-t border-outline-variant mt-auto">

  <!-- Main content grid -->
  <div class="max-w-container mx-auto px-5 md:px-8 lg:px-16 py-16 lg:py-20">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

      <!-- Col 1: Brand -->
      <div class="lg:col-span-1">
        <p class="font-display uppercase text-label-md tracking-widest text-gold-dim mb-3">
          Suple Lugano
        </p>
        <p class="text-body-md text-on-surface-variant leading-relaxed">
          {tagline}
        </p>
        <!-- Social icons -->
        <div class="flex gap-4 mt-6">
          <a href="#" aria-label="Instagram"
             class="text-on-surface-variant hover:text-on-surface transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
            <!-- Instagram SVG 20×20 -->
          </a>
        </div>
      </div>

      <!-- Col 2: Navigation -->
      <div>
        <p class="font-body uppercase text-label-md tracking-wider text-on-surface-variant mb-4">
          Shop
        </p>
        <ul class="flex flex-col gap-3">
          <li>
            <a href="/{slug}"
               class="text-body-md text-on-surface-variant hover:text-on-surface
                      transition-colors duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
              {category name}
            </a>
          </li>
        </ul>
      </div>

      <!-- Col 3: Soporte -->
      <div>
        <p class="font-body uppercase text-label-md tracking-wider text-on-surface-variant mb-4">
          Soporte
        </p>
        <ul class="flex flex-col gap-3">
          <!-- Nosotros, Contacto, Envíos links — same anchor class as Col 2 -->
        </ul>
      </div>

      <!-- Col 4: Newsletter -->
      <div>
        <p class="font-body uppercase text-label-md tracking-wider text-on-surface-variant mb-4">
          Newsletter
        </p>
        <p class="text-body-md text-on-surface-variant mb-4">
          Inscribite para actualizaciones exclusivas.
        </p>
        <!-- Compact email input — see NewsletterSection for full form classes -->
        <div class="flex gap-2">
          <input type="email" placeholder="Email"
                 class="flex-1 bg-surface-container-low border-b border-outline/40
                        text-body-md text-on-surface placeholder:text-on-surface-variant/50
                        px-0 py-2 outline-none focus:border-gold-dim transition-colors" />
          <button type="submit"
                  class="bg-gold-dim text-gold-on px-4 py-2 rounded
                         font-display uppercase text-label-sm
                         hover:bg-gold transition-colors duration-150">
            →
          </button>
        </div>
      </div>

    </div>
  </div>

  <!-- Bottom bar -->
  <div class="border-t border-white/5">
    <div class="max-w-container mx-auto px-5 md:px-8 lg:px-16 py-6
                flex flex-col sm:flex-row items-center justify-between gap-4">
      <p class="text-label-sm text-on-surface-variant">
        © {year} Suple Lugano. Athletic Precision.
      </p>
      <div class="flex gap-6">
        <a href="/envios"
           class="text-label-sm text-on-surface-variant hover:text-on-surface
                  transition-colors duration-150">
          Política de Envíos
        </a>
      </div>
    </div>
  </div>
</footer>
```

---

### 3.2 Home Section Components

#### `HeroSection.astro`

```html
<!-- Full viewport section -->
<section class="relative min-h-screen flex items-center justify-center overflow-hidden">

  <!-- Background image + overlay -->
  <div class="absolute inset-0 z-0">
    <Image src={heroImg} alt="" width={1920} height={1080} loading="eager"
           class="w-full h-full object-cover object-center" />
    <!-- Dark overlay: 60% floor -->
    <div class="absolute inset-0 bg-floor/60"></div>
  </div>

  <!-- Content -->
  <div class="relative z-10 max-w-container mx-auto px-5 md:px-8 lg:px-16
              w-full py-24 lg:py-32">
    <div class="max-w-2xl">

      <!-- Eyebrow (optional) -->
      <p class="font-body uppercase text-label-md tracking-wider text-gold-dim mb-4">
        Athletic Precision
      </p>

      <!-- H1 headline — mobile uses headline-lg-mobile, desktop display-lg -->
      <h1 class="font-display uppercase text-headline-lg-mobile lg:text-display-lg
                 text-on-surface leading-none mb-6">
        El Rendimiento<br />
        <span class="text-gold-dim">Que Mereces</span>
      </h1>

      <!-- Subheadline -->
      <p class="text-body-lg text-on-surface-variant max-w-lg mb-10">
        Suplementación de grado técnico para atletas que no aceptan compromisos.
        Precisión, pureza y potencia en cada dosis.
      </p>

      <!-- Primary CTA -->
      <!-- Button component with variant="primary" -->
      <a href="/{first-category-handle}"
         class="inline-flex items-center justify-center rounded
                bg-gold-dim text-gold-on px-8 py-4
                font-display uppercase text-label-md tracking-wide
                hover:bg-gold transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
                focus-visible:ring-offset-2 focus-visible:ring-offset-floor">
        Comprar Ahora
      </a>

    </div>
  </div>
</section>
```

**Responsive notes:**
- Headline: `text-headline-lg-mobile` (32px) → `lg:text-display-lg` (72px)
- CTA padding: `px-8 py-4` constant across breakpoints (visually prominent)
- Content max-width: `max-w-2xl` — keeps copy readable against hero image

---

#### `CategoryGrid.astro`

```html
<section class="px-5 md:px-8 lg:px-16 py-section-md bg-floor">
  <div class="max-w-container mx-auto">

    <!-- Section heading -->
    <!-- SectionHeading component -->
    <h2 class="font-display uppercase text-headline-md text-on-surface mb-2">
      Categorías
    </h2>
    <hr class="border-none h-px bg-white/5 mt-4 mb-8" />

    <!-- Grid: 1 large card + 3 smaller on desktop -->
    <!--
      Visual from screenshot shows asymmetric layout:
        - Mobile: 1-col stack
        - sm: 2-col grid
        - lg: first card spans 2 rows (large), rest fill right
      Implemented as CSS grid with explicit spans:
    -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">

      <!-- First category — large card, spans 2 rows on desktop -->
      <a href="/{category.handle}"
         class="block relative overflow-hidden rounded aspect-[4/5] lg:row-span-2
                group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim">
        <Image src={img} alt={t(category.name)} width={600} height={750}
               class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="absolute inset-0 bg-gradient-to-t from-floor/80 via-transparent to-transparent"></div>
        <div class="absolute bottom-0 left-0 p-6">
          <p class="font-display uppercase text-headline-md text-on-surface">
            {t(category.name)}
          </p>
          <p class="font-body uppercase text-label-sm text-on-surface-variant mt-1">
            {subtitle / tag}
          </p>
        </div>
      </a>

      <!-- Remaining categories — standard square aspect -->
      <a href="/{category.handle}"
         class="block relative overflow-hidden rounded aspect-square
                group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim">
        <Image src={img} alt={t(category.name)} width={400} height={400}
               class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div class="absolute inset-0 bg-gradient-to-t from-floor/70 via-transparent to-transparent"></div>
        <div class="absolute bottom-0 left-0 p-4">
          <p class="font-display uppercase text-headline-md text-on-surface">
            {t(category.name)}
          </p>
        </div>
      </a>

    </div>
  </div>
</section>
```

**Responsive notes:**
- First card `aspect-[4/5]` mobile, `lg:row-span-2` desktop (tall card alongside 2 smaller)
- Other cards `aspect-square`
- Image scale on hover: `group-hover:scale-105` (CSS transform, no JS)

---

#### `FeaturedProducts.astro`

```html
<section class="px-5 md:px-8 lg:px-16 py-section-md bg-surface">
  <div class="max-w-container mx-auto">

    <!-- Header row: heading + "Ver todo" link -->
    <div class="flex items-end justify-between mb-2">
      <div>
        <h2 class="font-display uppercase text-headline-md text-on-surface">
          Lo Más Vendido
        </h2>
        <p class="text-body-md text-on-surface-variant mt-2">
          Selección premium para resultados extraordinarios.
        </p>
      </div>
      <a href="/{first-category-handle}"
         class="font-body uppercase text-label-md text-on-surface-variant
                hover:text-gold-dim transition-colors duration-150 shrink-0 mb-1
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
        Ver Todo
      </a>
    </div>

    <hr class="border-none h-px bg-white/5 mt-4 mb-8" />

    <!-- Product grid: 1 → 2 → 4 columns -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {products.map(p => <ProductCard product={p} />)}
    </div>

  </div>
</section>
```

---

#### `TrustBar.astro`

```html
<section class="bg-surface-container-low border-y border-white/5">
  <div class="max-w-container mx-auto px-5 md:px-8 lg:px-16 py-section-sm">

    <!-- Centered heading -->
    <h2 class="font-display uppercase text-headline-md text-on-surface text-center mb-12 lg:mb-16">
      Por Qué Elegirnos
    </h2>

    <!-- Trust items: 1-col → 3-col -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 lg:gap-12 text-center">

      <div class="flex flex-col items-center gap-4">
        <!-- SVG icon: 40×40, text-gold-dim -->
        <div class="w-12 h-12 flex items-center justify-center
                    text-gold-dim opacity-80">
          {/* icon svg */}
        </div>
        <h3 class="font-display uppercase text-label-md text-on-surface tracking-wide">
          Alta Calidad
        </h3>
        <p class="text-body-md text-on-surface-variant max-w-xs mx-auto">
          Materias primas testeadas bajo los estándares más estrictos del mundo.
        </p>
      </div>

      <!-- Repeat for Envío Rápido, Soporte Experto -->

    </div>
  </div>
</section>
```

**Notes:**
- Icon color: the ONLY use of gold-adjacent color on icons is these trust icons, which are not "primary CTA" gold but serve as brand accents. Use `text-gold-dim opacity-80` (slightly dimmed) to differentiate from CTAs.

---

#### `NewsletterSection.astro`

```html
<section class="px-5 md:px-8 lg:px-16 py-section-lg bg-floor">
  <div class="max-w-container mx-auto text-center">

    <h2 class="font-display uppercase text-headline-md lg:text-headline-lg text-on-surface mb-4">
      Únete al Élite
    </h2>
    <p class="text-body-lg text-on-surface-variant max-w-lg mx-auto mb-10">
      Recibí ofertas exclusivas, guías de entrenamiento y lanzamientos anticipados de productos.
    </p>

    <!-- Email form -->
    <form
      aria-label="Suscripción al newsletter"
      method="POST"
      action="#"
      class="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">

      <input
        type="email"
        name="email"
        required
        placeholder="Tu correo electrónico"
        autocomplete="email"
        class="flex-1 bg-surface-container-low border-b-2 border-outline/40
               text-body-md text-on-surface placeholder:text-on-surface-variant/50
               px-4 py-3 outline-none rounded-t
               focus:border-gold-dim transition-colors duration-150" />

      <button
        type="submit"
        class="bg-gold-dim text-gold-on px-8 py-3 rounded
               font-display uppercase text-label-md tracking-wide
               hover:bg-gold transition-colors duration-150
               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
               focus-visible:ring-offset-2 focus-visible:ring-offset-floor
               shrink-0">
        Suscribirse
      </button>

    </form>
  </div>
</section>
```

---

### 3.3 Catalog Components

#### `ProductGrid.astro`

```html
<!-- main content area within catalog layout -->
<div class="flex-1 min-w-0">

  <!-- When products exist -->
  <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 list-none"
      aria-label="Lista de productos">
    {products.map(p => (
      <li><ProductCard product={p} /></li>
    ))}
  </ul>

  <!-- Empty state -->
  {products.length === 0 && (
    <p class="text-body-lg text-on-surface-variant py-16 text-center">
      No hay productos en esta categoría.
    </p>
  )}

</div>
```

---

#### `ProductCard.astro`

```html
<!-- Outer link — the entire card is interactive -->
<a href="/productos/{product.handle}"
   class="group block rounded overflow-hidden
          bg-surface-container-low border border-white/5
          hover:border-gold-dim/30 transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim">

  <!-- Image area with badge overlay -->
  <div class="relative aspect-square overflow-hidden bg-surface-container">

    {primaryImage ? (
      <Image
        src={primaryImage.src}
        alt={t(product.name)}
        width={600}
        height={600}
        loading="lazy"
        class="w-full h-full object-cover object-center
               transition-transform duration-300 group-hover:scale-105" />
    ) : (
      <!-- No-image placeholder -->
      <div class="w-full h-full flex items-center justify-center
                  bg-surface-container-high">
        <span class="font-display uppercase text-headline-lg text-on-surface-variant/30">
          SL
        </span>
      </div>
    )}

    <!-- "Agotado" badge — top-right overlay -->
    {!isInStock(product) && (
      <div class="absolute top-3 right-3">
        <Badge variant="agotado">Agotado</Badge>
      </div>
    )}

    <!-- Category eyebrow or "TOP CHOICE" badge — top-left overlay, optional -->
    <!-- Rendered only if a tag/badge prop is passed -->

  </div>

  <!-- Card body -->
  <div class="p-4 lg:p-5">

    <!-- Category label (eyebrow, optional) -->
    <p class="font-body uppercase text-label-sm text-on-surface-variant/70 mb-1 tracking-wider">
      {categoryName}
    </p>

    <!-- Product name — sentence or title case, Inter, NOT uppercase -->
    <h3 class="text-body-md font-semibold text-on-surface leading-snug mb-1 line-clamp-2">
      {t(product.name)}
    </h3>

    <!-- Short description — optional, shown in catalog view -->
    <p class="text-label-sm text-on-surface-variant/70 mb-3 line-clamp-2">
      {shortDescription}
    </p>

    <!-- Price row -->
    <div class="flex items-baseline gap-3">
      <span class="text-body-lg font-semibold text-gold-dim">
        {formatPrice(product.price, currency)}
      </span>
      {product.compare_at_price && (
        <span class="text-body-md text-on-surface-variant/50 line-through">
          {formatPrice(product.compare_at_price, currency)}
        </span>
      )}
    </div>

  </div>
</a>
```

**Hover/focus states:**
- Card border: `border-white/5` → `hover:border-gold-dim/30`
- Image scale: `transition-transform duration-300 group-hover:scale-105`
- Focus: `focus-visible:ring-2 focus-visible:ring-gold-dim`

---

#### `FilterSidebar.astro`

```html
<!-- Sidebar wrapper -->
<aside class="w-full lg:w-56 xl:w-64 shrink-0" aria-label="Filtros de categoría">

  <!-- Mobile toggle — CSS-only <details> element -->
  <details class="lg:open group">
    <summary class="lg:hidden flex items-center justify-between
                    font-body uppercase text-label-md text-on-surface-variant
                    tracking-wider py-3 px-4 rounded bg-surface-container-low
                    cursor-pointer select-none list-none
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim
                    [&::-webkit-details-marker]:hidden">
      Filtrar
      <!-- Chevron icon — rotates when open via group -->
      <svg class="w-4 h-4 transition-transform duration-200 group-open:rotate-180"
           ...>
      </svg>
    </summary>

    <!-- Filter content — always visible lg+ -->
    <div class="mt-4 lg:mt-0 space-y-6">

      <!-- CATEGORY section -->
      <div>
        <p class="font-body uppercase text-label-md tracking-wider
                  text-on-surface-variant mb-3 px-1">
          Categoría
        </p>
        <ul class="space-y-1 list-none">
          {categories.map(cat => (
            <li>
              <a href="/{cat.handle}"
                 class:list={[
                   'block px-3 py-2 rounded text-body-md transition-colors duration-150',
                   'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim',
                   cat.handle === activeHandle
                     ? 'text-gold-dim font-semibold bg-gold-dim/5'
                     : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                 ]}>
                {t(cat.name)}
              </a>
            </li>
          ))}
        </ul>
      </div>

    </div>
  </details>
</aside>
```

**Mobile behavior:** The `<details>` element is collapsed by default on mobile (no `open` attribute). The `lg:open` class applies `open` attribute via Tailwind (requires `details[open]` CSS selector — use the `open:` variant in Tailwind, or add `lg:[&]:open` pattern). Implement as:
```html
<!-- lg: the details is always visually open (overflow visible, marker hidden via CSS) -->
<details class="group [&>summary]:lg:hidden">
```
This hides the `<summary>` on desktop, showing all content, while keeping the accordion behavior on mobile.

---

#### `SortControls.astro` — ⚡ Island Decision

**Decision: `client:load` minimal Preact island.**

**Justification:**

| Criterion | URL-path approach | `client:load` island |
|---|---|---|
| Static path count | Multiplies by 3 per category (N×3 total pages) | No extra paths |
| Build complexity | `getStaticPaths` must generate sort variants | Zero build change |
| SEO value of sorted pages | Minimal — sort order pages rarely rank | Non-issue |
| UX | Full page reload to change sort | Instant client-side re-sort |
| JS payload | Zero | ~3–5 KB (Preact + sort logic) |
| Data source | Pre-rendered HTML | Products JSON injected as Astro prop |
| Catalog visual | Dropdown select UI (per design reference) | Native `<select>` in island |

The catalog visual reference clearly shows a **dropdown select** (`SORT BY Featured ▼`). This UX is inherently interactive. URL-based sort would require either (a) rendering sort as `<a>` links (departs from visual) or (b) a `<form method="GET">` with a native `<select>` — which would work without JS but requires query-string routing incompatible with Astro SSG.

The `client:load` island approach is minimal (no API calls, all data from static props) and faithfully matches the design reference. Build complexity is zero. The island receives `products: Product[]` as serialized props and re-orders them in the browser; no server is involved.

**Island component:** `src/components/catalog/CatalogIsland.tsx` (Preact)

This single island wraps both `SortControls` and `ProductGrid` rendering, taking `products` as a prop and managing sort state:

```tsx
// src/components/catalog/CatalogIsland.tsx
import { useState } from 'preact/hooks';

type SortKey = 'default' | 'price-asc' | 'price-desc';

interface Props {
  products: SerializedProduct[];  // serialized from Astro
}

export default function CatalogIsland({ products }: Props) {
  const [sort, setSort] = useState<SortKey>('default');

  const sorted = [...products].sort((a, b) => {
    if (sort === 'price-asc') return parseFloat(a.price) - parseFloat(b.price);
    if (sort === 'price-desc') return parseFloat(b.price) - parseFloat(a.price);
    return 0; // default order preserved
  });

  return (
    <div>
      {/* Sort bar */}
      <div class="flex justify-end items-center gap-3 mb-6">
        <span class="font-body uppercase text-label-sm text-on-surface-variant tracking-wider">
          Sort By
        </span>
        <select
          value={sort}
          onChange={(e) => setSort(e.currentTarget.value as SortKey)}
          class="bg-surface-container-high border border-white/10 rounded
                 text-body-md text-on-surface px-3 py-2
                 focus:outline-none focus:ring-2 focus:ring-gold-dim
                 cursor-pointer">
          <option value="default">Destacados</option>
          <option value="price-asc">Precio: Menor a Mayor</option>
          <option value="price-desc">Precio: Mayor a Menor</option>
        </select>
      </div>

      {/* Product grid */}
      <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {sorted.map(p => <ProductCardItem product={p} key={p.id} />)}
      </ul>
    </div>
  );
}
```

The `ProductCardItem` sub-component inside the island renders the same visual structure as `ProductCard.astro` but as a Preact functional component. It accepts the same serialized product data.

**In `[category-slug].astro`:**
```astro
<CatalogIsland client:load products={JSON.parse(JSON.stringify(products))} />
```

**No-JS fallback:** The Astro page renders a static `<noscript>`-scoped `ProductGrid` before the island. When JS is disabled, the static grid is visible; the island is hidden. This requires:
```html
<noscript>
  <!-- Static ProductGrid rendered as plain Astro -->
</noscript>
<div class="[.js-loaded_&]:block hidden">
  <CatalogIsland client:load ... />
</div>
```
Simplification: since SSG renders the page shell and Preact hydrates, the island `client:load` means the grid renders on the server pass then hydrates. The no-JS experience shows the default (unsorted) grid — acceptable.

---

### 3.4 Product Detail Components

#### `ProductGallery.astro` — ⚡ `client:load` Island

**File:** `src/components/product/ProductGallery.tsx` (Preact)

```tsx
// ProductGallery.tsx
import { useState } from 'preact/hooks';

export default function ProductGallery({ images, productName }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = images[activeIdx];

  // Keyboard navigation
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setActiveIdx(i => Math.min(i + 1, images.length - 1));
    if (e.key === 'ArrowLeft')  setActiveIdx(i => Math.max(i - 1, 0));
  };

  return (
    <div
      role="region"
      aria-label="Galería de imágenes del producto"
      class="flex flex-col gap-4"
      onKeyDown={handleKeyDown}
      tabIndex={-1}>

      {/* Main image */}
      <div class="aspect-square lg:aspect-[4/3] rounded overflow-hidden
                  bg-surface-container-low border border-white/5">
        <img
          src={active?.src}
          alt={`${productName} — imagen ${activeIdx + 1} de ${images.length}`}
          class="w-full h-full object-contain" />
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div class="flex gap-3 overflow-x-auto pb-1">
          {images.slice(0, 6).map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Ver imagen ${idx + 1}`}
              aria-pressed={idx === activeIdx}
              class:list={[
                'shrink-0 w-20 h-20 rounded overflow-hidden',
                'border-2 transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim',
                idx === activeIdx
                  ? 'border-gold-dim'
                  : 'border-white/10 hover:border-white/30'
              ]}>
              <img src={img.src} alt="" class="w-full h-full object-cover" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

    </div>
  );
}
```

**In `productos/[slug].astro`:**
```astro
<ProductGallery client:load images={product.images} productName={t(product.name)} />
```

---

#### `ProductInfo.astro`

`ProductInfo` is a **static `.astro`** component. The only interactive sub-part (variant selection) is extracted to `VariantSelector.tsx` island.

```html
<div class="flex flex-col gap-6">

  <!-- Eyebrow (category label) -->
  <p class="font-body uppercase text-label-md tracking-wider text-gold-dim">
    {categoryName}
  </p>

  <!-- Product name H1 -->
  <h1 class="font-display uppercase text-headline-lg-mobile lg:text-headline-lg text-on-surface leading-tight">
    {t(product.name)}
  </h1>

  <!-- Price block -->
  <div class="flex items-baseline gap-4">
    <span class="font-body text-display-lg text-gold-dim font-bold leading-none">
      {formatPrice(product.price, currency)}
    </span>
    {product.compare_at_price && (
      <span class="text-body-lg text-on-surface-variant/60 line-through">
        {formatPrice(product.compare_at_price, currency)}
      </span>
    )}
  </div>

  <!-- Out-of-stock badge -->
  {!isInStock(product) && <Badge variant="agotado">Agotado</Badge>}

  <!-- Short description -->
  <p class="text-body-lg text-on-surface-variant leading-relaxed max-w-prose">
    {shortDescription}
  </p>

  <!-- Feature list (parsed from tags or first description paragraph) -->
  <ul class="space-y-2 list-none">
    {features.map(feature => (
      <li class="flex items-center gap-3 text-body-md text-on-surface">
        <!-- Gold checkmark icon -->
        <svg class="w-4 h-4 text-gold-dim shrink-0" ...>✓</svg>
        <span class="font-body uppercase text-label-md tracking-wide">{feature}</span>
      </li>
    ))}
  </ul>

  <!-- Variant selector island (if product has variants) -->
  {product.variants.length > 1 && (
    <VariantSelector client:load product={product} currency={currency} />
  )}

  <!-- Add to cart button (static href — see §8) -->
  <AddToCartButton href={buildProductUrl(product.handle)} disabled={!isInStock(product)} />

  <!-- Free shipping note -->
  <p class="text-label-sm text-on-surface-variant/60 text-center">
    Envío gratis en compras superiores a $150.000
  </p>

</div>
```

---

#### `VariantSelector.tsx` — ⚡ `client:load` Island

```tsx
export default function VariantSelector({ product, currency }) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id);

  const selected = product.variants.find(v => v.id === selectedVariantId);
  const cartUrl = buildVariantCartUrl(selectedVariantId, 1);

  return (
    <div class="space-y-4">
      {/* Variant attribute groups */}
      {/* Render one group per distinct attribute (Sabor, Tamaño, etc.) */}
      <div>
        <p class="font-body uppercase text-label-md text-on-surface-variant tracking-wider mb-2">
          {attributeName}
        </p>
        <div class="flex flex-wrap gap-2">
          {variantOptions.map(opt => (
            <button
              type="button"
              onClick={() => setSelectedVariantId(opt.variantId)}
              class:list={[
                'px-4 py-2 rounded border text-body-md transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim',
                opt.variantId === selectedVariantId
                  ? 'border-gold-dim bg-gold-dim/10 text-gold-dim'
                  : 'border-white/10 text-on-surface-variant hover:border-white/30 hover:text-on-surface'
              ]}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected variant price (updates on selection) */}
      {selected?.price && selected.price !== product.price && (
        <p class="text-body-lg text-gold-dim font-semibold">
          {formatPrice(selected.price, currency)}
        </p>
      )}
    </div>
  );
}
```

---

#### `NutritionalInfo.astro`

```html
{description && description.trim().length > 0 && (
  <section class="px-5 md:px-8 lg:px-16 py-section-sm bg-floor border-t border-white/5">
    <div class="max-w-container mx-auto max-w-3xl">

      <!-- Nutritional info accordion -->
      <details class="group border-b border-white/10">
        <summary class="flex items-center justify-between py-5 cursor-pointer list-none
                        [&::-webkit-details-marker]:hidden
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
          <span class="font-display uppercase text-label-md tracking-wider text-on-surface">
            Información Nutricional
          </span>
          <svg class="w-4 h-4 text-on-surface-variant transition-transform duration-200 group-open:rotate-180"
               ...></svg>
        </summary>
        <div class="pb-6 text-body-md text-on-surface-variant prose prose-invert max-w-none
                    [&_table]:w-full [&_td]:py-2 [&_td]:border-b [&_td]:border-white/5
                    [&_tr:last-child_td]:border-none">
          <Fragment set:html={description} />
        </div>
      </details>

      <!-- Optional "Uso Sugerido" accordion (second accordion, same pattern) -->
      <details class="group border-b border-white/10">
        <summary class="flex items-center justify-between py-5 cursor-pointer list-none
                        [&::-webkit-details-marker]:hidden
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
          <span class="font-display uppercase text-label-md tracking-wider text-on-surface">
            Uso Sugerido
          </span>
          <svg class="w-4 h-4 text-on-surface-variant transition-transform duration-200 group-open:rotate-180"
               ...></svg>
        </summary>
        <div class="pb-6 text-body-md text-on-surface-variant">
          <!-- Usage instructions if available -->
        </div>
      </details>

    </div>
  </section>
)}
```

---

#### `AddToCartButton.astro`

```html
{disabled ? (
  <!-- Out of stock — non-interactive, no href -->
  <button
    type="button"
    disabled
    aria-disabled="true"
    class="w-full inline-flex items-center justify-center gap-3 rounded
           bg-surface-container-high text-on-surface-variant/40
           px-8 py-4 font-display uppercase text-label-md tracking-wide
           cursor-not-allowed opacity-40">
    Agotado
  </button>
) : (
  <!-- In stock — external link -->
  <a href={href}
     rel="noopener"
     target="_self"
     aria-label="Agregar al carrito — ir a Tiendanube"
     class="w-full inline-flex items-center justify-center gap-3 rounded
            bg-gold-dim text-gold-on px-8 py-4
            font-display uppercase text-label-md tracking-wide
            hover:bg-gold transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
            focus-visible:ring-offset-2 focus-visible:ring-offset-floor">
    Agregar al Carrito
    <!-- Arrow icon SVG -->
    <svg class="w-4 h-4" aria-hidden="true" ...></svg>
  </a>
)}
```

---

#### `RelatedProducts.astro`

```html
{products.length > 0 && (
  <section class="px-5 md:px-8 lg:px-16 py-section-lg bg-surface border-t border-white/5">
    <div class="max-w-container mx-auto">

      <!-- Heading row -->
      <div class="mb-2">
        <p class="font-body uppercase text-label-md text-gold-dim tracking-wider mb-2">
          Build Your Elite Kit
        </p>
        <div class="flex items-end justify-between">
          <h2 class="font-display uppercase text-headline-md text-on-surface">
            Completa Tu Stack
          </h2>
          <a href="/{category-handle}"
             class="font-body uppercase text-label-sm text-on-surface-variant
                    hover:text-gold-dim transition-colors duration-150 mb-1 shrink-0
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim rounded">
            Ver Todos los Productos
          </a>
        </div>
      </div>

      <hr class="border-none h-px bg-white/5 mt-4 mb-8" />

      <!-- Mobile: horizontal scroll; Desktop: 3-col grid -->
      <div class="flex gap-4 lg:gap-6 overflow-x-auto pb-4 lg:pb-0
                  lg:grid lg:grid-cols-3
                  snap-x snap-mandatory lg:snap-none">
        {products.map(p => (
          <div class="min-w-72 lg:min-w-0 snap-start">
            <ProductCard product={p} />
          </div>
        ))}
      </div>

    </div>
  </section>
)}
```

---

### 3.5 Shared / Primitive Components

#### `Button.astro`

```html
---
// Variant classes map
const variantClasses = {
  primary:   'bg-gold-dim text-gold-on hover:bg-gold',
  secondary: 'bg-transparent text-on-surface border border-on-surface hover:border-gold-dim hover:text-gold-dim',
  ghost:     'bg-transparent text-on-surface-variant hover:text-on-surface',
};
const baseClasses = 'inline-flex items-center justify-center rounded px-6 py-3 font-display uppercase text-label-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim focus-visible:ring-offset-2 focus-visible:ring-offset-floor';
const disabledClasses = 'opacity-40 pointer-events-none';
---

{href ? (
  <a href={href}
     class:list={[baseClasses, variantClasses[variant], disabled && disabledClasses, class]}
     aria-disabled={disabled ? 'true' : undefined}>
    <slot />
  </a>
) : (
  <button
    type={type ?? 'button'}
    disabled={disabled}
    aria-disabled={disabled ? 'true' : undefined}
    class:list={[baseClasses, variantClasses[variant], disabled && disabledClasses, class]}>
    <slot />
  </button>
)}
```

---

#### `Badge.astro`

```html
---
const variantClasses = {
  nuevo:   'bg-gold-dim/15 text-gold-dim',
  premium: 'bg-gold-dim/15 text-gold-dim',
  agotado: 'bg-surface-container-highest text-on-surface-variant/60',
};
---
<span class:list={[
  'inline-flex items-center rounded-full px-3 py-1',
  'font-body uppercase text-label-sm tracking-wider',
  variantClasses[variant]
]}>
  <slot />
</span>
```

---

#### `SectionHeading.astro`

```html
<div class:list={['mb-8', centered && 'text-center']}>
  <h2 class="font-display uppercase text-headline-md text-on-surface">
    {title}
  </h2>
  {subtitle && (
    <p class="text-body-lg text-on-surface-variant mt-2 max-w-prose"
       class:list={[centered && 'mx-auto']}>
      {subtitle}
    </p>
  )}
  <hr class="border-none h-px bg-white/5 mt-4" />
</div>
```

---

#### `Divider.astro`

```html
<hr class="border-none h-px bg-white/5 my-0" />
```

---

#### `SEOHead.astro`

```html
<title>{title}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta property="og:type" content="website" />
<meta property="og:image" content={ogImage ?? `${PUBLIC_SITE_URL}/og-default.jpg`} />
<meta name="twitter:card" content="summary_large_image" />
{noIndex && <meta name="robots" content="noindex, nofollow" />}
{structuredData && <script type="application/ld+json" set:html={structuredData} />}
```

---

## 4. Island Hydration Map

All components not listed here are **static `.astro`** — zero client-side JS.

| Component | File type | Hydration directive | Reason | JS payload est. |
|---|---|---|---|---|
| `SiteHeader` | `.astro` with inline `<script>` | `<script>` tag (vanilla JS toggle) | Mobile hamburger menu DOM toggle — too simple to warrant Preact | < 200 B |
| `ProductGallery` | `.tsx` (Preact) | `client:load` | Thumbnail click swaps main image; keyboard arrow navigation requires DOM event listeners | ~8 KB (Preact + component) |
| `VariantSelector` | `.tsx` (Preact) | `client:load` | Variant selection updates displayed price and cart URL — requires reactive state | ~6 KB (shared Preact runtime) |
| `CatalogIsland` | `.tsx` (Preact) | `client:load` | Sort dropdown re-orders product list client-side; no API calls | ~10 KB (Preact + component) |

### 4.1 SiteHeader — Vanilla JS Exception

The hamburger toggle is implemented with an inline `<script>` tag (vanilla JS, no framework) rather than `client:load` because it requires only a single `classList.toggle()` call. This avoids loading Preact for a trivial interaction:

```html
<script>
  const btn = document.getElementById('hamburger-btn');
  const menu = document.getElementById('mobile-menu');
  btn?.addEventListener('click', () => {
    const isOpen = menu?.getAttribute('aria-hidden') === 'false';
    menu?.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
    btn?.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    btn?.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
  });
</script>
```

### 4.2 Preact as Island Framework

Preact is chosen over React for islands to minimize bundle size:
- Preact runtime: ~3 KB vs React ~40 KB
- All three Preact islands (`ProductGallery`, `VariantSelector`, `CatalogIsland`) share the **same Preact runtime bundle** — Astro deduplicates it. Total framework overhead: ~3 KB amortized.
- No other UI frameworks (Vue, Solid, Svelte) are introduced.

### 4.3 Island Placement Contract

- `ProductGallery client:load` — rendered in `productos/[slug].astro` left column.
- `VariantSelector client:load` — rendered **only** when `product.variants.length > 1`, inside the PDP right column.
- `CatalogIsland client:load` — rendered in `[category-slug].astro` main content area, replacing the static `ProductGrid`.
- No island is rendered in: Home, About, Contact, Shipping, 404 pages (exception: SiteHeader vanilla JS on all pages).

### 4.4 Progressive Enhancement

All islands must degrade gracefully without JS:
- `ProductGallery`: Server renders the first image statically. Without JS, only the main image is visible (no thumbnail switching). This is acceptable.
- `VariantSelector`: Without JS, the AddToCartButton defaults to Option A (product page URL, no variant pre-selection). The static `AddToCartButton` always renders with the product-page URL as fallback.
- `CatalogIsland`: A `<noscript>` block renders a static `ProductGrid` with default product order. When JS loads, the island replaces it.

---

## 5. Layout Grid Specification

### 5.1 `SiteLayout.astro` Wrapper

```
<html>
  <head> — fonts, meta, SEO
  <body class="bg-floor text-on-surface font-body antialiased min-h-screen flex flex-col">
    <SiteHeader />             ← sticky, z-50
    <main id="main-content" class="flex-1">
      <slot />                 ← page content
    </main>
    <SiteFooter />             ← auto pushed to bottom via flex-col + flex-1
  </body>
</html>
```

### 5.2 SiteHeader Positioning

```
position: sticky
top: 0
z-index: 50 (z-50)
height: 64px mobile (h-16) / 80px desktop (h-20)
background: bg-surface/80 (rgba(19,19,19,0.8))
backdrop-filter: blur(10px) (backdrop-blur-nav)
border-bottom: 1px solid rgba(255,255,255,0.1)
```

The header spans full viewport width but constrains its inner content to 1280px:
```
<header class="sticky top-0 z-50 w-full ...">
  <div class="max-w-container mx-auto px-5 md:px-8 lg:px-16 flex items-center justify-between h-16 lg:h-20">
```

### 5.3 Page Container Pattern

Every page section follows this exact pattern:

```
Section outer:   w-full {bg-token}
Section inner:   max-w-[1280px] mx-auto px-5 md:px-8 lg:px-16 py-{section-rhythm}
```

No section ever exceeds 1280px in content width. Side padding provides the gutters.

### 5.4 Catalog Page Layout

The catalog page uses a two-column layout:

```
<div class="max-w-container mx-auto px-5 md:px-8 lg:px-16 py-section-md">

  <!-- Page heading + sort (full width) -->
  <div class="mb-8"> ... </div>

  <!-- Two-column: sidebar + main -->
  <div class="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">

    <!-- Sidebar: full width mobile, fixed width desktop -->
    <FilterSidebar class="w-full lg:w-56 xl:w-64 shrink-0" />

    <!-- Main grid: takes remaining width -->
    <div class="flex-1 min-w-0">
      <CatalogIsland client:load products={products} />
    </div>

  </div>
</div>
```

Sidebar width: `w-56` (224px) default desktop, `xl:w-64` (256px) on wide desktop.

### 5.5 PDP Page Layout

The product detail page uses a two-column layout above the fold:

```
<section class="px-5 md:px-8 lg:px-16 py-section-md">
  <div class="max-w-container mx-auto">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">

      <!-- Left: Gallery -->
      <ProductGallery client:load ... />

      <!-- Right: Product info -->
      <ProductInfo product={product} currency={store.currency} />

    </div>
  </div>
</section>

<!-- Full-width sections below the fold -->
<NutritionalInfo description={t(product.description)} />
<RelatedProducts products={relatedProducts} />
```

### 5.6 Section Vertical Padding Rhythm

| Section | Mobile | Desktop | Token |
|---|---|---|---|
| HeroSection | — (min-h-screen, py-24) | — (min-h-screen, py-32) | custom |
| CategoryGrid | `py-12` | `py-section-md` (96px) | `section-md` |
| FeaturedProducts | `py-12` | `py-section-md` (96px) | `section-md` |
| TrustBar | `py-12` | `py-section-sm` (80px) | `section-sm` |
| NewsletterSection | `py-16` | `py-section-lg` (120px) | `section-lg` |
| Catalog page header | `py-8` | `py-12` | custom |
| ProductGrid section | `py-8` | `py-section-md` | `section-md` |
| PDP above-fold | `py-8` | `py-section-md` | `section-md` |
| NutritionalInfo | `py-8` | `py-section-sm` | `section-sm` |
| RelatedProducts | `py-12` | `py-section-lg` | `section-lg` |
| SiteFooter main | `py-12` | `py-20` | custom |

---

## 6. Typography Application

### 6.1 Scale → Tailwind Class Mapping

| Athletic Elite role | Tailwind class | Mobile | Desktop | Font | Weight | Use |
|---|---|---|---|---|---|---|
| `display-lg` | `text-display-lg` | — (not used mobile) | 72px / lh 1.1 | Montserrat | 900 | Hero `<h1>` headline desktop only |
| `headline-lg-mobile` | `text-headline-lg-mobile` | 32px / lh 1.2 | — | Montserrat | 800 | Hero `<h1>` mobile, PDP `<h1>` mobile |
| `headline-lg` | `text-headline-lg` | — | 48px / lh 1.2 | Montserrat | 800 | PDP `<h1>` desktop |
| `headline-md` | `text-headline-md` | 32px / lh 1.3 | 32px / lh 1.3 | Montserrat | 700 | Section `<h2>`, category card names |
| `body-lg` | `text-body-lg` | 18px | 18px | Inter | 400 | Hero subheadline, TrustBar descriptions, card descriptions |
| `body-md` | `text-body-md` | 16px | 16px | Inter | 400 | ProductCard names, general body copy, form labels |
| `label-md` | `text-label-md` | 14px / ls +0.05em | 14px / ls +0.05em | Inter | 600 | Nav links, button labels, sidebar section headers, price labels |
| `label-sm` | `text-label-sm` | 12px | 12px | Inter | 500 | Badge text, footnotes, product count, secondary meta |

### 6.2 Responsive Typography Rules

**Hero headline:**
```html
<h1 class="font-display uppercase text-headline-lg-mobile lg:text-display-lg">
```
Mobile: 32px (headline-lg-mobile) → Desktop: 72px (display-lg)

**PDP product name:**
```html
<h1 class="font-display uppercase text-headline-lg-mobile lg:text-headline-lg">
```
Mobile: 32px → Desktop: 48px

**Section headings (`<h2>`):**
```html
<h2 class="font-display uppercase text-headline-md">
```
32px constant across breakpoints (no responsive change needed).

**Newsletter heading:**
```html
<h2 class="font-display uppercase text-headline-md lg:text-headline-lg">
```
Mobile: 32px → Desktop: 48px (larger for dramatic centered layout)

**Body text — no responsive changes.** All body/label sizes are constant across breakpoints.

### 6.3 Font Class Application Rules

- Every headline (`<h1>`, `<h2>`, `<h3>`) receives `font-display uppercase`.
- Every nav link, button label receives `font-display uppercase`.
- Every body paragraph, product description, price receives `font-body` (implicit — `font-sans` is set to Inter in `tailwind.config.ts`).
- `text-label-md` and `text-label-sm` are always used with `font-body` (Inter, not Montserrat). The `tracking-wider` or `tracking-widest` class must be added for label-md to achieve the `0.05em` letter spacing.
- Never mix `font-display` (Montserrat) with lowercase text.
- Never apply `font-display` to body paragraphs, descriptions, or prices.

### 6.4 Price Formatting

Prices use `text-body-lg` or `text-display-lg` (PDP) + `text-gold-dim` + `font-body font-semibold`. They are NOT set in Montserrat — they are numerical data, Inter is correct:
```html
<!-- PDP price (prominent) -->
<span class="font-body font-bold text-display-lg text-gold-dim leading-none">
  $45.900
</span>

<!-- ProductCard price -->
<span class="font-body font-semibold text-body-lg text-gold-dim">
  $44.50
</span>
```

---

## 7. Color Usage Rules

### 7.1 Background Token Decision Tree

```
Is this the page background / root canvas?
  → YES: bg-floor (#0A0A0A)

Is this a full-width section that needs subtle visual separation from floor?
  → YES: bg-surface (#131313)

Is this a card, product card, nav bar, sidebar?
  → YES: bg-surface-container-low (#1C1B1B)

Is this a container that needs to stand out more (hover state, active card, elevated dropdown)?
  → YES: bg-surface-container-high (#2A2A2A)

Is this a placeholder (no-image state, skeleton loader)?
  → YES: bg-surface-container (#201F1F) or bg-surface-container-highest (#353534)
```

**Alternating section backgrounds (Home page):**
```
HeroSection          → bg-floor (absorbed into image/overlay)
TrustBar             → bg-surface-container-low (subtle lift)
FeaturedProducts     → bg-surface (distinct from floor)
CategoryGrid         → bg-floor (returns to base)
NewsletterSection    → bg-floor (consistent dark end)
```

This alternation creates visual rhythm without relying on shadows.

### 7.2 Gold Usage — When to Use

| Context | Token | Example |
|---|---|---|
| Primary button fill | `bg-gold-dim` | "Comprar Ahora", "Agregar al carrito" |
| Primary button hover | `bg-gold` | hover:bg-gold |
| Product price text | `text-gold-dim` | "$45.900" |
| Brand wordmark | `text-gold-dim` | "SUPLE LUGANO" in header/footer |
| Active nav link | `text-gold-dim border-b border-gold-dim` | Current page in nav |
| Eyebrow label | `text-gold-dim` | "PERFORMANCE SERIES" above PDP h1 |
| Active filter/sort | `text-gold-dim font-semibold` | Selected category in sidebar |
| Premium/Nuevo badge text | `text-gold-dim` | Badge inside product card |
| Feature checklist icon | `text-gold-dim` | ✓ icon in PDP feature list |
| Selected variant button | `border-gold-dim bg-gold-dim/10 text-gold-dim` | Selected flavor/size |
| Active thumbnail border | `border-gold-dim` | Selected gallery thumbnail |
| Input focus border | `focus:border-gold-dim` | Email input on focus |
| Focus ring on interactive | `focus-visible:ring-gold-dim` | All focusable elements |

### 7.3 Gold Usage — Must NOT Use

- Background fill of entire sections or large areas
- Decorative borders unrelated to active/selected state
- Body text or paragraph copy
- Secondary or ghost button backgrounds
- Card backgrounds
- Neutral icon fills (non-feature, non-trust icons)
- Overlays or gradient endpoints

### 7.4 Border / Divider Rules

| Element | Border rule | Tailwind |
|---|---|---|
| SiteHeader bottom | 1px white 10% | `border-b border-white/10` |
| SiteFooter top | outline-variant | `border-t border-outline-variant` |
| ProductCard | 1px white 5% → gold 30% on hover | `border border-white/5 hover:border-gold-dim/30` |
| Sidebar section separator | None — spacing only | `mt-6` gap |
| Content row dividers | 1px white 5% | `bg-white/5 h-px` |
| Gallery thumbnail inactive | 2px white 10% | `border-2 border-white/10` |
| Gallery thumbnail active | 2px gold | `border-2 border-gold-dim` |
| NutritionalInfo accordion | 1px white 10% | `border-b border-white/10` |
| Footer bottom bar | 1px white 5% | `border-t border-white/5` |
| Section separation | 1px white 5% hr | `<Divider />` = `bg-white/5 h-px` |

### 7.5 Text Color Hierarchy

| Use | Token | Hex |
|---|---|---|
| Primary text (headings, main body) | `text-on-surface` | #E5E2E1 |
| Secondary text (descriptions, labels) | `text-on-surface-variant` | #D1C5B4 |
| Muted text (meta, footnotes, 60% secondary) | `text-on-surface-variant/60` | rgba(209,197,180,0.6) |
| Placeholder text | `text-on-surface-variant/50` | rgba(209,197,180,0.5) |
| Accent text (prices, active states) | `text-gold-dim` | #C8A45D |
| Brand wordmark | `text-gold-dim` | #C8A45D |
| Button label on gold bg | `text-gold-on` | #402D00 |
| Disabled / agotado badge | `text-on-surface-variant/60` | muted |

---

## 8. Page-Level Layout Designs

### 8.1 Home Page (`/`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader (sticky, h-16/h-20, bg-surface/80 backdrop-blur)     │ z-50
├─────────────────────────────────────────────────────────────────┤
│ HeroSection                                                      │ min-h-screen
│  bg-floor, full-bleed hero image + bg-floor/60 overlay           │
│  Content: max-w-container, left-aligned                          │
│  ├─ Eyebrow label (text-gold-dim, label-md, uppercase)           │
│  ├─ H1 headline (display-lg desktop, headline-lg-mobile mobile)  │
│  │   Line 1: white / Line 2: gold                                │
│  ├─ Subheadline paragraph (body-lg, on-surface-variant)          │
│  └─ Primary CTA button (bg-gold-dim, px-8 py-4)                  │
├─────────────────────────────────────────────────────────────────┤
│ TrustBar                                                         │ py-section-sm
│  bg-surface-container-low, border-y border-white/5               │
│  3-col centered grid (1-col mobile)                              │
│  Each: icon (gold-dim) + headline (Montserrat) + body (Inter)    │
├─────────────────────────────────────────────────────────────────┤
│ FeaturedProducts                                                 │ py-section-md
│  bg-surface                                                      │
│  Header row: "Lo Más Vendido" h2 (headline-md) + "Ver Todo" link │
│  Divider                                                         │
│  Product grid: 1→2→4 columns, gap-4/gap-6                        │
│  4× ProductCard                                                   │
├─────────────────────────────────────────────────────────────────┤
│ CategoryGrid                                                     │ py-section-md
│  bg-floor                                                        │
│  "Categorías" h2 (headline-md) + Divider                         │
│  Asymmetric grid: 1 large card (left, 2-row) + 3 smaller cards   │
│  Each card: aspect-square/aspect-[4/5], gradient scrim, name     │
├─────────────────────────────────────────────────────────────────┤
│ NewsletterSection                                                │ py-section-lg
│  bg-floor                                                        │
│  Centered: h2 (headline-md → headline-lg desktop) + subtitle     │
│  Email form: input + submit button, max-w-md centered            │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                       │ py-16/py-20
│  bg-surface, border-t border-outline-variant                     │
│  4-col grid (1-col mobile, 2-col sm, 4-col desktop)              │
│  Bottom bar: copyright + legal links                             │
└─────────────────────────────────────────────────────────────────┘
```

**Spacing between sections:** No explicit margin between sections — sections use their own vertical padding. Background color alternation creates the visual separation. Section order top to bottom: Hero → TrustBar → FeaturedProducts → CategoryGrid → Newsletter → Footer.

---

### 8.2 Catalog Page (`/[category-slug]`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader (sticky, active nav link = gold underline)           │
├─────────────────────────────────────────────────────────────────┤
│ Page header section                                             │ py-12
│  bg-floor                                                       │
│  H1: category name (headline-md, Montserrat, uppercase)          │
│  Subtitle: body-md, on-surface-variant                          │
├─────────────────────────────────────────────────────────────────┤
│ Main content section                                            │ py-section-md
│  bg-floor                                                       │
│  Two-column layout (flex-col mobile → flex-row lg)              │
│  ├─ FilterSidebar (w-full → w-56/w-64)                          │
│  │   Mobile: <details> collapsed toggle "Filtrar"               │
│  │   Desktop: always visible                                    │
│  │   Active category: text-gold-dim font-semibold               │
│  │                                                              │
│  └─ Main area (flex-1)                                          │
│      ├─ CatalogIsland (client:load)                              │
│      │   ├─ Sort bar: "SORT BY" label + <select> dropdown        │
│      │   │   (right-aligned, bg-surface-container-high)         │
│      │   └─ ProductGrid: 1→2→3 columns, gap-4/gap-6             │
│      │       N× ProductCard                                      │
│      └─ Empty state (if no products)                            │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                      │
└─────────────────────────────────────────────────────────────────┘
```

**ProductCard in catalog view** includes short description snippet (2-line clamp) and category eyebrow label. The card layout follows the visual reference: image (square), name (bold white), price (gold inline or below name), short description, implicit "ADD TO CART" button. 

Note: The visual reference shows an "ADD TO CART" button on each card. Per spec, `ProductCard` is a link to the PDP — the "ADD TO CART" label on the card navigates to the product page (Option A), not directly to checkout. The button renders as part of the card body using `Button variant="primary"` style classes but is structurally part of the `<a>` link wrapper.

---

### 8.3 Product Detail Page (`/productos/[slug]`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader (sticky)                                             │
├─────────────────────────────────────────────────────────────────┤
│ PDP above-fold section                                          │ py-section-md
│  bg-floor                                                       │
│  2-col grid (1-col mobile → 2-col lg), gap-8/gap-16             │
│  ├─ LEFT: ProductGallery (client:load)                          │
│  │   ├─ Main image: aspect-square lg:aspect-[4/3], rounded      │
│  │   └─ Thumbnails: flex row, max 6, 80×80px each               │
│  │                                                              │
│  └─ RIGHT: ProductInfo (static)                                 │
│      ├─ Badge "NEW FORMULA" (optional, badge variant="nuevo")   │
│      ├─ Eyebrow: category name (text-gold-dim, label-md)        │
│      ├─ H1: product name (headline-lg-mobile → headline-lg)     │
│      ├─ Price: display-lg text-gold-dim + compare strikethrough │
│      ├─ Short description: body-lg text-on-surface-variant      │
│      ├─ Feature list: gold ✓ icon + label-md uppercase          │
│      ├─ VariantSelector (client:load, if variants > 1)          │
│      ├─ AddToCartButton: w-full, bg-gold-dim, prominent         │
│      └─ Free shipping note: label-sm centered, muted            │
├─────────────────────────────────────────────────────────────────┤
│ NutritionalInfo section                                         │ py-section-sm
│  bg-floor, border-t border-white/5                              │
│  <details>/<summary> accordion, max-w-3xl                       │
│  "INFORMACIÓN NUTRICIONAL" + chevron                            │
│  "USO SUGERIDO" accordion (second)                              │
├─────────────────────────────────────────────────────────────────┤
│ RelatedProducts section                                         │ py-section-lg
│  bg-surface, border-t border-white/5                            │
│  Eyebrow: "BUILD YOUR ELITE KIT" (text-gold-dim)                │
│  H2: "COMPLETA TU STACK" (headline-md) + "Ver Todos" link       │
│  Divider                                                        │
│  Mobile: horizontal scroll with snap + min-w-72 cards           │
│  Desktop: 3-col grid                                            │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8.4 About Page (`/nosotros`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader                                                      │
├─────────────────────────────────────────────────────────────────┤
│ Hero-lite header                                                │ py-16
│  bg-floor                                                       │
│  H1: "Nosotros" (headline-md, Montserrat, uppercase)            │
│  Divider                                                        │
├─────────────────────────────────────────────────────────────────┤
│ Content section                                                 │ py-section-md
│  bg-surface                                                     │
│  max-w-2xl mx-auto (prose width)                                │
│  <article> with brand story copy                                │
│  Typography: body-lg for intro, body-md for body, headline-md   │
│  for sub-sections                                               │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8.5 Contact Page (`/contacto`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader                                                      │
├─────────────────────────────────────────────────────────────────┤
│ Page header                                                     │ py-16
│  bg-floor                                                       │
│  H1: "Contacto" (headline-md)                                   │
├─────────────────────────────────────────────────────────────────┤
│ Contact form section                                            │ py-section-md
│  bg-surface                                                     │
│  max-w-lg mx-auto                                               │
│  Form fields: name, email, message                              │
│  Input style: bg-surface-container-low, border-b border-white/20│
│  focus:border-gold-dim                                          │
│  Submit: Button variant="primary" full-width                    │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

### 8.6 Shipping Policy Page (`/envios`)

Same structural pattern as About page. `max-w-2xl mx-auto prose` content area. `<article>` with policy copy. `noindex` meta tag applied.

---

### 8.7 Not Found Page (`/404`)

```
┌─────────────────────────────────────────────────────────────────┐
│ SiteHeader                                                      │
├─────────────────────────────────────────────────────────────────┤
│ 404 section                                                     │ min-h-[60vh]
│  bg-floor                                                       │
│  Centered: H1 "404" (display-lg, gold), subheadline (headline-md)│
│  Body copy: body-lg text-on-surface-variant                     │
│  CTA: Button variant="primary" href="/" "Volver al inicio"       │
├─────────────────────────────────────────────────────────────────┤
│ SiteFooter                                                      │
└─────────────────────────────────────────────────────────────────┘
```

404 section uses `flex flex-col items-center justify-center text-center min-h-[60vh]`.

---

## 9. Interaction Design

### 9.1 ProductCard Hover State

```
Default:
  border: border-white/5 (invisible at rest)
  image: scale-100

Hover (group-hover):
  border: border-gold-dim/30 (subtle gold accent)
  image: scale-105 (CSS transform, 300ms ease)
  
Transition:
  border: transition-colors duration-150 (fast color change)
  image: transition-transform duration-300 ease-in-out (smooth scale)

Focus (keyboard):
  focus-visible:ring-2 focus-visible:ring-gold-dim (2px gold ring)
  No border change on focus (ring replaces it visually)
```

No box shadows on hover. No card "lift" effect (no translateY). The image scale provides motion without violating the no-shadow rule.

### 9.2 Button Variants Hover/Focus States

**Primary (bg-gold-dim):**
```
Rest:    bg-gold-dim (#C8A45D)  text-gold-on (#402D00)
Hover:   bg-gold (#E8C177)      text-gold-on (unchanged)
Active:  bg-gold-dim/80         (slight darken on press — via active:opacity-80)
Focus:   ring-2 ring-gold ring-offset-2 ring-offset-floor
Disabled: opacity-40 pointer-events-none
Transition: transition-colors duration-150
```

**Secondary (outline):**
```
Rest:    bg-transparent   border-on-surface   text-on-surface
Hover:   bg-transparent   border-gold-dim     text-gold-dim
Focus:   ring-2 ring-gold-dim ring-offset-2 ring-offset-floor
Transition: transition-colors duration-150
```

**Ghost:**
```
Rest:    bg-transparent  text-on-surface-variant
Hover:   bg-transparent  text-on-surface
Focus:   ring-2 ring-gold-dim
Transition: transition-colors duration-150
```

### 9.3 SiteHeader Scroll Behavior

The header uses `backdrop-blur-nav` (10px blur) + `bg-surface/80` (80% opacity). This creates the "frosted glass" effect that reveals as content scrolls under the header. No JavaScript is needed for this — the CSS `backdrop-filter: blur(10px)` is always active.

**Active nav link detection:** Determined at build time by comparing `Astro.url.pathname` to each nav link href. The active link receives `text-gold-dim border-b border-gold-dim pb-1`.

### 9.4 ProductGallery Thumbnail Interaction

```
Thumbnail rest:      border-2 border-white/10   opacity-80
Thumbnail hover:     border-2 border-white/30   opacity-100
Thumbnail active:    border-2 border-gold-dim   opacity-100

Main image swap:     src replacement (no CSS transition on image itself)
                     — browser handles natural load; no skeleton on swap

Keyboard navigation:
  ArrowRight → next image (clamped at last)
  ArrowLeft  → previous image (clamped at first)
  Focus management: gallery region has tabIndex={-1} to receive focus;
                    thumbnails are individually focusable buttons
```

### 9.5 FilterSidebar on Mobile

**Decision: CSS-only `<details>`/`<summary>` collapsible. No JS island.**

Rationale:
- Filter in this project is URL-based navigation (links to category pages), not client-side JS filtering
- A CSS-only `<details>` accordion is fully keyboard-accessible
- Avoids any additional JS island purely for a show/hide toggle
- The design reference shows a left sidebar — on mobile, collapsing it behind a "Filtrar" toggle keeps the layout clean

Implementation:
```html
<details class="group lg:open [&[open]>summary_svg]:rotate-180">
  <summary class="lg:hidden ... cursor-pointer">
    Filtrar
    <svg class="transition-transform duration-200" />
  </summary>
  <!-- filter links always visible lg+ due to lg:open -->
  <div class="pt-4 lg:pt-0"> ... </div>
</details>
```

On `lg+` screens, the `<details>` is always open (use `lg:[&]:open` workaround or hide the `<summary>` with `lg:hidden`, leaving content always visible).

### 9.6 AddToCartButton CTA Prominence

The "Agregar al carrito" button is the **highest-prominence element** on the PDP. Design rules:
- Full width on both mobile and desktop: `w-full`
- Large padding: `px-8 py-4` (56px height minimum)
- Largest button text: `text-label-md` (standard) — consistent with all buttons
- Arrow icon `→` appended to reinforce progression
- Single gold button on the page — it must be the only `bg-gold-dim` element visible in the viewport at any scroll position (exception: brand wordmark which is much smaller)
- Minimum 48px touch target height for mobile accessibility

### 9.7 VariantSelector Interaction

```
Variant button rest:     border-white/10  text-on-surface-variant  bg-transparent
Variant button hover:    border-white/30  text-on-surface
Variant button selected: border-gold-dim  bg-gold-dim/10  text-gold-dim

Selection effect:
  - AddToCartButton href updates to buildVariantCartUrl(selectedVariantId) when OQ-6 resolves to Option B
  - Displayed price updates if variant has a different price
  - Transition: border + background transition-colors duration-150
```

### 9.8 Input Focus States

```
Form inputs (email, contact form):
  Rest:    border-b border-outline/40  (bottom-border only, per design spec)
  Focus:   border-b-2 border-gold-dim  transition-colors duration-150
  Error:   border-b-2 border-error
  
No outline rings on inputs — only border-bottom transitions.
Exception: button/link elements still use ring for focus-visible.
```

---

## 10. Accessibility Design

### 10.1 Focus Ring Styles

**Universal focus rule:** All interactive elements use `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dim focus-visible:ring-offset-2 focus-visible:ring-offset-floor`.

The `focus-visible:` prefix ensures rings appear only for keyboard navigation (not mouse clicks). This uses the CSS `:focus-visible` pseudo-class.

```css
/* Applied via Tailwind classes on every interactive element: */
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-gold-dim        /* gold ring color */
focus-visible:ring-offset-2        /* 2px gap between element and ring */
focus-visible:ring-offset-floor    /* offset matches bg-floor */
```

For elements on lighter surfaces (e.g., surface-container-low card backgrounds):
```
focus-visible:ring-offset-surface-container-low
```

### 10.2 Color Contrast Ratios

| Combination | Foreground | Background | Ratio | WCAG AA (4.5:1) | WCAG AAA (7:1) |
|---|---|---|---|---|---|
| Primary text on floor | `#E5E2E1` on `#0A0A0A` | 19.8:1 | ✅ AAA | ✅ AAA |
| Primary text on surface | `#E5E2E1` on `#131313` | 16.5:1 | ✅ AAA | ✅ AAA |
| Secondary text on floor | `#D1C5B4` on `#0A0A0A` | 13.8:1 | ✅ AAA | ✅ AAA |
| Gold on floor | `#C8A45D` on `#0A0A0A` | 7.1:1 | ✅ AA | ✅ AAA |
| Gold on surface | `#C8A45D` on `#131313` | 6.5:1 | ✅ AA | ✅ AAA |
| Gold on surface-container-low | `#C8A45D` on `#1C1B1B` | 5.8:1 | ✅ AA | ✗ |
| Button text on gold button | `#402D00` on `#C8A45D` | 7.1:1 | ✅ AA | ✅ AAA |
| Muted text (60%) on floor | `#D1C5B4` at 60% on `#0A0A0A` | ~5.2:1 | ✅ AA | ✗ |

**Critical finding:** Gold (#C8A45D) on the darkest backgrounds meets both WCAG AA and AAA. Gold on `surface-container-low` (#1C1B1B) meets AA (5.8:1) but not AAA — this is acceptable for non-body-text uses (prices, labels).

**Warning:** Do not use `text-on-surface-variant/50` or dimmer for meaningful text content — the reduced opacity may drop below WCAG AA. Use `/50` and `/60` only for placeholder text and purely decorative footnotes.

### 10.3 Skip-to-Content Link

Rendered in `SiteLayout.astro` as the **first child of `<body>`**:

```html
<a href="#main-content"
   class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4
          focus:z-[100] focus:px-4 focus:py-2
          focus:bg-gold-dim focus:text-gold-on
          focus:rounded focus:text-label-md focus:uppercase
          focus:shadow-none focus:outline-none
          focus:ring-2 focus:ring-gold">
  Saltar al contenido principal
</a>

<!-- Later in the document: -->
<main id="main-content" ...>
```

This link is invisible until focused via keyboard Tab, then appears in the top-left corner with gold styling.

### 10.4 ARIA Requirements per Component

| Component | ARIA requirements |
|---|---|
| `SiteHeader` | `<nav aria-label="Navegación principal">` — wraps all nav links |
| `SiteHeader` | Hamburger: `aria-controls="mobile-menu"` `aria-expanded="{open}"` `aria-label="Abrir/Cerrar menú"` |
| `SiteHeader` | Mobile drawer: `id="mobile-menu"` `aria-hidden="{!open}"` |
| `SiteHeader` | Cart icon: `aria-label="Ir al carrito"` |
| `SiteFooter` | `<nav aria-label="Navegación de pie de página">` |
| `HeroSection` | Hero image: `alt=""` (decorative — content conveyed by text) |
| `CategoryGrid` | Category images: `alt={t(category.name)}` |
| `ProductCard` | Image: `alt={t(product.name)}` — card link must have complete accessible name |
| `ProductGrid` | Outer `<ul>`: `aria-label="Lista de productos"` |
| `FilterSidebar` | `<aside aria-label="Filtros de categoría">` |
| `ProductGallery` | `role="region" aria-label="Galería de imágenes del producto"` |
| `ProductGallery` | Main image: `alt="{productName} — imagen {n} de {total}"` |
| `ProductGallery` | Thumbnails: `aria-label="Ver imagen {n}"` `aria-pressed="{isActive}"` |
| `AddToCartButton` | `<a aria-label="Agregar al carrito — ir a Tiendanube">` |
| `AddToCartButton` | Disabled state: `aria-disabled="true"` |
| `NutritionalInfo` | Native `<details>`/`<summary>` — accessible by default |
| `NewsletterSection` | `<form aria-label="Suscripción al newsletter">` |
| `Button` | `<button aria-disabled="true">` when disabled (even for `<a>` variant) |
| `Badge` | When conveying status: ensure parent element communicates context to SR |
| `CatalogIsland` | `<select>` has visible label "Sort By" via adjacent `<span>` + `aria-label` |

### 10.5 Keyboard Navigation Requirements

- **Tab order:** Skip link → Header logo → Nav links → Cart icon → Main content → Footer links.
- **ProductCard:** The entire card `<a>` is the tab stop — single Tab stop per card.
- **ProductGallery:** Gallery region receives focus; ArrowLeft/ArrowRight navigate images; thumbnails are individually focusable via Tab.
- **FilterSidebar `<details>`:** `<summary>` is keyboard-activatable with Enter/Space (native behavior).
- **NutritionalInfo `<details>`:** Same — native keyboard behavior.
- **Variant buttons:** Tab-navigable within VariantSelector; Enter/Space activates.
- **Mobile menu:** After opening with Enter/Space on hamburger, focus is trapped within the menu (implement via vanilla JS focus trap); Escape closes the menu.
- **All hover states also trigger on `:focus-visible`** to maintain parity.

### 10.6 Semantic HTML Requirements

- Use `<h1>` exactly once per page.
- Heading hierarchy: `<h1>` page title → `<h2>` section headings → `<h3>` card titles (ProductCard).
- `<nav>` only for navigation landmark regions.
- `<main>` wraps all page content (one per page).
- `<aside>` for FilterSidebar.
- `<footer>` for SiteFooter.
- `<header>` for SiteHeader.
- `<article>` for About/Shipping policy prose content.
- `<section>` for named page sections with aria-label when appropriate.

---

## 11. Image Strategy

### 11.1 Aspect Ratios by Context

| Context | Aspect ratio | Tailwind class | Reason |
|---|---|---|---|
| Hero background | Full viewport (16/9 implied) | `w-full h-full object-cover` on absolute positioned image | Full-bleed; ratio is screen-determined |
| CategoryGrid — large card | 4:5 portrait | `aspect-[4/5]` | Tall card creates visual hierarchy |
| CategoryGrid — small cards | 1:1 square | `aspect-square` | Uniform alongside the tall card |
| ProductCard image | 1:1 square | `aspect-square` | Grid alignment; supplement containers are approximately square |
| ProductGallery main image | 1:1 square on mobile, 4:3 on desktop | `aspect-square lg:aspect-[4/3]` | Desktop gives more width than height on the image pane |
| ProductGallery thumbnails | 1:1 square | `w-20 h-20` fixed | Thumbnail strip — fixed size |
| RelatedProducts card | 1:1 (via ProductCard) | `aspect-square` | Consistent with catalog |
| SiteFooter (logo if image) | Natural | `h-8 w-auto` | Logo should not be stretched |

### 11.2 Astro `<Image />` Usage

All `<img>` tags in static `.astro` components MUST use Astro's `<Image />` component for:
- WebP format conversion
- Responsive `srcset` generation
- Automatic `width`/`height` to prevent CLS
- `loading="lazy"` by default (except hero which uses `loading="eager"`)

```astro
---
import { Image } from 'astro:assets';
---

<!-- Product card image -->
<Image
  src={primaryImage.src}
  alt={t(product.name)}
  width={600}
  height={600}
  loading="lazy"
  decoding="async"
  class="w-full h-full object-cover object-center" />

<!-- Hero image (above fold — eager) -->
<Image
  src={heroImg}
  alt=""
  width={1920}
  height={1080}
  loading="eager"
  fetchpriority="high"
  class="w-full h-full object-cover object-center" />
```

**Remote images (Tiendanube CDN):** Use `<Image src={url} ...>` with the `image.domains` whitelist in `astro.config.ts`. Width and height are obtained from the Tiendanube API `image.width` and `image.height` fields (nullable — fallback to `600/600` if null).

**Inside Preact islands** (`ProductGallery.tsx`, `CatalogIsland.tsx`): Use plain `<img>` tags (Astro `<Image />` is not available in client-side components). The images from Tiendanube CDN are already optimized; Astro image optimization happens at build time for static components.

### 11.3 Placeholder / Loading States

**No-image placeholder (ProductCard, ProductGallery):**
```html
<div class="w-full h-full flex items-center justify-center bg-surface-container-high">
  <span class="font-display uppercase text-display-lg text-on-surface/10">SL</span>
</div>
```

**Image loading state:** No custom skeleton loaders (per "minimal animation" constraint). Browser-native image loading behavior is used. Aspect-ratio boxes prevent CLS — the container maintains its dimensions while the image loads.

**Gallery thumbnail skeleton:** Since thumbnails are small (80×80px), no skeleton is shown. The container background (`bg-surface-container-low`) is visible until images load.

### 11.4 OG / Social Images

- Default OG image: `public/og-default.jpg` (1200×630px, manually crafted). Gold wordmark on dark background.
- PDP OG image: `product.images[0]?.src` — uses Tiendanube CDN URL directly in `<meta property="og:image">` (no Astro processing for OG tags — external URL is fine).

---

## 12. Animation & Motion

### 12.1 Philosophy

**Minimal and purposeful.** Animation exists only to:
1. Confirm interaction (hover state feedback)
2. Indicate state transitions (open/close)
3. Provide gentle image scale on hover for visual interest

No entrances, no page transitions, no scroll-triggered animations, no loading spinners with complex motion.

### 12.2 Transition Durations

| Element | Property | Duration | Easing | Tailwind |
|---|---|---|---|---|
| Navigation link color | color | 150ms | ease | `transition-colors duration-150` |
| Button background | background-color | 150ms | ease | `transition-colors duration-150` |
| ProductCard border | border-color | 150ms | ease | `transition-colors duration-150` |
| ProductCard image scale | transform | 300ms | ease-in-out | `transition-transform duration-300` |
| CategoryGrid image scale | transform | 300ms | ease-in-out | `transition-transform duration-300` |
| Input border (focus) | border-color | 150ms | ease | `transition-colors duration-150` |
| Variant button border/bg | border-color, background | 150ms | ease | `transition-colors duration-150` |
| Gallery thumbnail border | border-color | 150ms | ease | `transition-colors duration-150` |
| FilterSidebar chevron | transform (rotate) | 200ms | ease | `transition-transform duration-200` |
| NutritionalInfo chevron | transform (rotate) | 200ms | ease | `transition-transform duration-200` |
| Mobile menu height | max-height | 200ms | ease | `transition-all duration-200` |
| SiteHeader backdrop-blur | — | Always active (CSS) | — | No transition needed |

### 12.3 Image Scale on Hover

Product cards and category cards apply a subtle `scale-105` on hover using `group` + `group-hover:scale-105`:

```html
<a href="..." class="group block overflow-hidden rounded ...">
  <Image class="transition-transform duration-300 group-hover:scale-105 ..." />
</a>
```

The parent element has `overflow-hidden` to clip the scaled image at the rounded corners. The scale is `1.05` (5%) — barely perceptible but adds life without being distracting.

### 12.4 `details`/`summary` Accordion Animation

CSS-only expand/collapse using `max-height` technique. The `<details>` element's content cannot be CSS-animated directly (browser quirk), so we use the `group-open:` Tailwind variant for the chevron rotation only:

```html
<details class="group">
  <summary>
    Label
    <svg class="transition-transform duration-200 group-open:rotate-180" />
  </summary>
  <div>Content</div>
</details>
```

The content appears/disappears without transition — this is acceptable per "minimal animation" constraint. If a smooth slide is required in a future iteration, a CSS max-height transition would need explicit height values (a separate SDD change).

### 12.5 Skeleton Loaders

Not implemented. The site is SSG — full HTML is delivered on first load. Islands hydrate after initial paint. During the ~50–100ms hydration window for islands:
- `ProductGallery`: the server-rendered first image is visible; thumbnail switching is the only missing functionality
- `CatalogIsland`: the `<noscript>` static grid is visible; sort controls are not yet functional
- `VariantSelector`: no visible change — the static fallback shows the product without variant selectors

This is acceptable for the "minimal JS" philosophy. No skeleton screen implementation is required.

### 12.6 Scroll Behavior

```html
<html class="scroll-smooth">
```

This enables smooth scrolling for anchor links (`href="#main-content"` skip link) using native CSS `scroll-behavior: smooth`. No JS scroll library is needed.

### 12.7 `prefers-reduced-motion` Compliance

All `transition-*` and `duration-*` classes must be wrapped with the OS motion preference:

```css
/* In a global CSS base layer (via tailwind.config.ts plugin or base styles): */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

Or applied per-class:
```html
<div class="transition-transform duration-300 motion-reduce:transition-none motion-reduce:duration-0">
```

Use the Tailwind `motion-reduce:` variant on all animated elements.

---

## Appendix A: Component–File Map

| Component | File path | Type | Island |
|---|---|---|---|
| `SiteLayout` | `src/layouts/SiteLayout.astro` | `.astro` | No |
| `SiteHeader` | `src/components/layout/SiteHeader.astro` | `.astro` + inline `<script>` | Vanilla JS |
| `SiteFooter` | `src/components/layout/SiteFooter.astro` | `.astro` | No |
| `HeroSection` | `src/components/home/HeroSection.astro` | `.astro` | No |
| `CategoryGrid` | `src/components/home/CategoryGrid.astro` | `.astro` | No |
| `FeaturedProducts` | `src/components/home/FeaturedProducts.astro` | `.astro` | No |
| `TrustBar` | `src/components/home/TrustBar.astro` | `.astro` | No |
| `NewsletterSection` | `src/components/home/NewsletterSection.astro` | `.astro` | No |
| `ProductGrid` | `src/components/catalog/ProductGrid.astro` | `.astro` | No |
| `ProductCard` | `src/components/catalog/ProductCard.astro` | `.astro` | No |
| `FilterSidebar` | `src/components/catalog/FilterSidebar.astro` | `.astro` | No |
| `SortControls` | `src/components/catalog/SortControls.astro` | `.astro` | Wrapper only |
| `CatalogIsland` | `src/components/catalog/CatalogIsland.tsx` | `.tsx` (Preact) | `client:load` |
| `ProductGallery` | `src/components/product/ProductGallery.tsx` | `.tsx` (Preact) | `client:load` |
| `ProductInfo` | `src/components/product/ProductInfo.astro` | `.astro` | No |
| `VariantSelector` | `src/components/product/VariantSelector.tsx` | `.tsx` (Preact) | `client:load` |
| `NutritionalInfo` | `src/components/product/NutritionalInfo.astro` | `.astro` | No |
| `AddToCartButton` | `src/components/product/AddToCartButton.astro` | `.astro` | No |
| `RelatedProducts` | `src/components/product/RelatedProducts.astro` | `.astro` | No |
| `Button` | `src/components/shared/Button.astro` | `.astro` | No |
| `Badge` | `src/components/shared/Badge.astro` | `.astro` | No |
| `SectionHeading` | `src/components/shared/SectionHeading.astro` | `.astro` | No |
| `Divider` | `src/components/shared/Divider.astro` | `.astro` | No |
| `SEOHead` | `src/components/shared/SEOHead.astro` | `.astro` | No |

---

## Appendix B: Key Design Decisions Log

| Decision | Choice | Justification |
|---|---|---|
| SortControls implementation | `client:load` Preact island (`CatalogIsland`) | Visual reference shows dropdown select; URL path multiplication (N×3) adds build complexity; data is static JSON injected at build time — no API calls; Preact runtime ~3 KB |
| FilterSidebar mobile | CSS-only `<details>`/`<summary>` | Filter is URL-based navigation — no JS state needed; native HTML keyboard-accessible; zero JS overhead |
| ProductGallery | `client:load` Preact island | Thumbnail switching + keyboard arrow navigation require DOM event listeners; confirmed as required island on PDP |
| VariantSelector | `client:load` Preact island (separate from ProductInfo) | Variant selection updates price display and cart URL — requires reactive state; extracted from ProductInfo so ProductInfo itself stays static |
| SiteHeader hamburger | Inline vanilla JS `<script>` (not Preact) | Single `classList.toggle()` — too simple to warrant framework overhead; vanilla JS < 200 B |
| Image scale on hover | CSS `scale-105` group-hover | Provides visual feedback without JS; 300ms ease-in-out is smooth and not distracting |
| Accordion (NutritionalInfo, FilterSidebar) | Native `<details>`/`<summary>` | Zero JS; keyboard-accessible natively; matches minimalist design philosophy |
| No skeleton loaders | SSG delivers full HTML — islands are progressive enhancement | Acceptable hydration gap (~50–100ms); first paint shows complete static content |
| Gold accent scope | Only: CTAs, prices, active nav, badges, eyebrow labels, brand wordmark | Ensures gold retains premium signal value; overuse would dilute hierarchy |
| Corner radius | 4px DEFAULT for components; `rounded-full` for badges only | Per design spec "Technical & Precise" — 4px softens harshness while staying disciplined |
| No box shadows | Tonal layering + 1px border strokes | Design system explicitly rejects shadows in favor of color depth |
| `prefers-reduced-motion` | Global CSS rule + `motion-reduce:` Tailwind variants | WCAG 2.1 AA compliance; users with vestibular disorders |

---

## Appendix C: Tailwind Config Additions Required

The following must be present in `tailwind.config.ts` beyond what was specified in `spec.md` §4:

```typescript
// Required for group-open: variant on <details>
// (built into Tailwind v3 — no plugin needed)

// Required for motion-reduce: variant
// (built into Tailwind v3 — no plugin needed)

// Required for focus-visible: variant
// (built into Tailwind v3 — no plugin needed)

// Additional custom utilities needed:
plugins: [
  plugin(function({ addBase }) {
    addBase({
      // Reduce motion global rule
      '@media (prefers-reduced-motion: reduce)': {
        '*, *::before, *::after': {
          'transition-duration': '0.01ms !important',
          'animation-duration': '0.01ms !important',
          'scroll-behavior': 'auto !important',
        },
      },
      // Smooth scroll on html
      'html': {
        'scroll-behavior': 'smooth',
      },
      // Hide native details marker cross-browser
      'details > summary': {
        'list-style': 'none',
      },
      'details > summary::-webkit-details-marker': {
        'display': 'none',
      },
    });
  }),
],
```

The `backdropBlur` extension for `backdrop-blur-nav`:
```typescript
theme: {
  extend: {
    backdropBlur: {
      nav: '10px',
    },
  },
},
```

---

_Design produced by SDD Design Executor — Gentle AI_  
_Next phase: Tasks (`openspec/tasks.md`) — implementation task breakdown._