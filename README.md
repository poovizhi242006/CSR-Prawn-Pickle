# CSR Prawn Pickle

Premium prawn pickle brand website: browse the collection, discover flavours, and order through WhatsApp.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run lint
```

## Stack

React + Vite + TypeScript, React Router, Tailwind CSS v4. Firebase Authentication is added in Stage 3.

## Structure

```
src/
  index.css              brand tokens (colours, fonts) as Tailwind theme
  App.tsx                all routes
  data/site.ts           nav links, footer links, contact placeholders
  data/products.ts       THE PRODUCT CATALOGUE (edit products here)
  data/heat.ts           Heat Scale levels
  data/flavours.ts       flavour directions (filters, Flavour Compass)
  components/product/    ProductCard, ProductImage, AvailabilityBadge, ShareJar
  components/layout/     Navbar, Footer, Layout
  components/ui/         Seal, Button, Eyebrow, HeatScale, Container, PageHeader, StagePanel
  pages/                 one file per page
```

Brand colours: crimson `#8B0000`, crimson highlight `#B5121B`, burgundy `#5C001E`, black `#0D0D0D`, charcoal `#1A1A1A`.
Fonts: Cormorant Garamond (headings), Manrope (body).

Text in `[BRACKETS]` is a placeholder until CSR supplies the real business details. Never invent product names,
prices, ingredients, history or contact details.

## Roadmap

1. Foundation: design system, navbar, footer, routing ✅
2. Product catalogue, collection and product pages ✅
3. Firebase Authentication, protected routes, profile ✅
4. Cart and WhatsApp ordering
5. Flavour Compass, pairings, Behind the Flavour
6. Full homepage, Our Story, Contact
7. Intro animation
8. QA and launch
