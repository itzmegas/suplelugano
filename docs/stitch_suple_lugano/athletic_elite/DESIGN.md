---
name: Athletic Elite
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#d1c5b4'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#9a8f80'
  outline-variant: '#4d4639'
  surface-tint: '#e8c177'
  primary: '#e8c177'
  on-primary: '#402d00'
  primary-container: '#c8a45d'
  on-primary-container: '#513a00'
  inverse-primary: '#775a1a'
  secondary: '#c6c6c7'
  on-secondary: '#2f3131'
  secondary-container: '#454747'
  on-secondary-container: '#b4b5b5'
  tertiary: '#c8c6c5'
  on-tertiary: '#313030'
  tertiary-container: '#aaa8a8'
  on-tertiary-container: '#3e3d3d'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdea3'
  primary-fixed-dim: '#e8c177'
  on-primary-fixed: '#261900'
  on-primary-fixed-variant: '#5c4202'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1c1b1b'
  on-tertiary-fixed-variant: '#474646'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 72px
    fontWeight: '900'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '800'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 64px
---

## Brand & Style

The design system is anchored in "Athletic Sophistication"—a visual language that bridges the gap between high-performance sports and luxury lifestyle. It targets a discerning athlete who values discipline, quality, and technical precision. 

The aesthetic is a fusion of **Minimalism** and **High-Contrast Boldness**. It utilizes a dark-mode-first approach to evoke a sense of exclusivity and power, reminiscent of premium boutique fitness spaces and high-end tech. Large, confident typography is balanced by generous whitespace (or "dark space"), ensuring the product remains the undisputed hero. Avoid all decorative elements that do not serve a functional or structural purpose.

## Colors

The palette is strictly curated to maintain a premium "Dark Mode" experience. 

- **Neutral/Background:** Use `#0A0A0A` for the primary canvas. Use `#111111` for surface containers, cards, and section offsets to create subtle depth without relying on shadows.
- **Primary (Gold):** Use `#C8A45D` sparingly as a "high-performance" accent. It should be reserved for primary calls to action, active states, and critical brand moments.
- **Typography:** Primary text must be `#FFFFFF` for maximum legibility against the dark background. Secondary text should use a 60% opacity white to establish hierarchy.
- **Accents:** Feedback colors (success/error) should be highly desaturated to avoid breaking the minimalist aesthetic, appearing only when user interaction is required.

## Typography

Typography is used as a structural element. **Montserrat** is the voice of the brand—bold, heavy, and unapologetic. It must always be used in uppercase for headlines to reinforce the athletic, "poster-style" aesthetic. 

**Inter** provides the functional counter-balance. It handles all instructional, descriptive, and data-heavy content. Maintain a strict hierarchy; the jump between headline sizes and body text should be significant to create a dramatic, editorial feel. Use increased letter spacing for labels to enhance the premium, "engineered" look.

## Layout & Spacing

The layout philosophy is based on a **Fixed Grid** for desktop and a **Fluid Fluid** approach for mobile. 

- **Desktop:** 12-column grid with 24px gutters. Content is centered within a 1280px max-width container.
- **Mobile:** 4-column grid with 16px gutters and 20px side margins.
- **Rhythm:** All spacing (padding, margins, component gaps) must be multiples of the 8px base unit. 
- **Vertical Air:** Implement exaggerated vertical padding (80px - 120px) between major sections on desktop to maintain the minimalist, high-end feel.

## Elevation & Depth

This design system rejects traditional heavy shadows in favor of **Tonal Layering**. 

1.  **Level 0 (Floor):** `#0A0A0A` - The base background.
2.  **Level 1 (Surface):** `#111111` - Used for product cards, navigation bars, and modals.
3.  **Stroke:** Use a subtle 1px border of `rgba(255, 255, 255, 0.1)` on Surface elements to define edges against the Floor, rather than using shadows.

When elevation is required for floating elements (like dropdowns), use a "Hard Shadow" style: a very dark, high-blur shadow with 0% offset to create a subtle glow effect rather than a directional drop.

## Shapes

The shape language is "Technical & Precise." We use a **Soft (4px)** corner radius for most UI components (buttons, input fields, cards). This small radius softens the harshness of the high-contrast palette while maintaining a disciplined, architectural feel. 

Avoid fully rounded "pill" shapes for buttons; stick to the standard 4px radius to ensure they feel sturdy and "built." Exceptions are made for purely decorative tags or status indicators, which may use a pill shape.

## Components

- **Primary Buttons:** Solid Gold (`#C8A45D`) with Black (`#0A0A0A`) text. No icons, unless it's a "Buy" or "Arrow" indicating progression.
- **Secondary Buttons:** Transparent background with a 1px White border and White text.
- **Product Cards:** Minimalist approach. Solid `#111111` background, no border. The product image should be professionally shot with high-key lighting, potentially breaking the top container edge for a dynamic look.
- **Input Fields:** Bottom-border only (`rgba(255, 255, 255, 0.3)`) or a very subtle dark fill (`#161616`). The label should be Montserrat Bold, 12px, Uppercase, positioned above the field.
- **Lists:** Clean rows with 1px dividers in `rgba(255, 255, 255, 0.05)`.
- **Chips/Badges:** Small, uppercase labels with a dark gray background. Gold text is used only for "Premium" or "New" highlights.
- **Navigation:** Sticky top bar with high transparency and a backdrop-blur (10px) to maintain focus on content while scrolling.