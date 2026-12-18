// THE PRODUCT CATALOGUE: the single source of truth for every page
// (collection, product details, Flavour Compass, pairings, cart, WhatsApp orders).
//
// Everything below is PLACEHOLDER data until CSR supplies the real products.
// Do not invent names, prices, ingredients or stories: replace these entries with real ones.
//
// To add a product: copy an entry, give it a unique id and slug, and fill in the fields.
// Product photos go in /public/products/ and are referenced as '/products/<file>'.

import type { FlavourId } from './flavours'
import type { HeatLevel } from './heat'

export type Availability = 'in-stock' | 'limited' | 'out-of-stock'

export type Category = 'prawn' | 'seafood' | 'chicken'
export const CATEGORY_LABEL: Record<Category, string> = { prawn: 'Prawn', seafood: 'Fish & seafood', chicken: 'Chicken' }
export const CATEGORIES = Object.keys(CATEGORY_LABEL) as Category[]

export type Product = {
  id: string
  /** Used in the page address: /collection/<slug> */
  slug: string
  name: string
  category: Category
  /** One line for cards. */
  shortDescription: string
  /** A paragraph for the product page. */
  description: string
  /** Price in rupees, or null until confirmed. Final price is always confirmed on WhatsApp. */
  price: number | null
  /** Jar size, e.g. "250 g". */
  size: string
  heat: HeatLevel
  flavours: FlavourId[]
  /** Real ingredients only. Leave empty until CSR confirms them. */
  ingredients: string[]
  availability: Availability
  /** Foods this jar pairs well with (to be confirmed by CSR). */
  pairings: string[]
  /** "The Story Behind Every Jar". */
  story: {
    inspiration: string
    flavourIdentity: string
    preparation: string
    whatMakesItSpecial: string
  }
  /** Paths to photos in /public. Empty shows a placeholder. */
  images: string[]
  /** True while the photo is an AI-generated illustration rather than the real product. */
  illustrativeImage: boolean
}

const placeholderStory = {
  inspiration: '[What inspired this pickle, supplied by CSR.]',
  flavourIdentity: '[How this pickle tastes, in CSR’s words.]',
  preparation: '[How it is prepared, supplied by CSR.]',
  whatMakesItSpecial: '[What makes this jar special, supplied by CSR.]',
}

type Seed = { slug: string; name: string; category: Category; price: number; heat: HeatLevel; flavours: FlavourId[] }

const item = ({ slug, name, category, price, heat, flavours }: Seed, n: number): Product => ({
  id: `p${n}`,
  slug,
  name,
  category,
  shortDescription: '[Short description from the business]',
  description: '[Full product description, supplied by CSR. Two or three sentences about this pickle.]',
  price,
  size: '[SIZE]',
  heat,
  flavours,
  ingredients: [],
  availability: 'in-stock',
  pairings: ['Steamed rice', 'Curd rice', 'Dosa'],
  story: placeholderStory,
  images: [`/products/${slug}.webp`],
  illustrativeImage: true,
})

// Every product is a pickle (CSR's direction). Working names follow the photos CSR made; prices follow
// CSR's rule of under ₹600 (estimates, confirmed on WhatsApp). Heat levels and flavour tags are examples.
// CSR to confirm the real product list, names, sizes, heat levels and flavours.
export const PRODUCTS: Product[] = (
  [
    { slug: 'prawn-pickle', name: 'Prawn Pickle', category: 'prawn', price: 449, heat: 4, flavours: ['spicy', 'garlic', 'coastal'] },
    { slug: 'chilli-prawn-pickle', name: 'Extra Spicy Chilli Prawn Pickle', category: 'prawn', price: 479, heat: 5, flavours: ['spicy', 'garlic'] },
    { slug: 'gongura-prawn-pickle', name: 'Gongura Prawn Pickle', category: 'prawn', price: 499, heat: 4, flavours: ['aromatic', 'coastal'] },
    { slug: 'dry-prawn-pickle', name: 'Dry Prawn Pickle', category: 'prawn', price: 399, heat: 2, flavours: ['mild', 'coastal'] },
    { slug: 'prawn-thokku', name: 'Prawn Thokku', category: 'prawn', price: 429, heat: 5, flavours: ['spicy', 'coastal'] },
    { slug: 'fish-pickle', name: 'Fish Pickle', category: 'seafood', price: 399, heat: 4, flavours: ['spicy', 'garlic'] },
    { slug: 'dry-fish-pickle', name: 'Dry Fish Pickle', category: 'seafood', price: 379, heat: 4, flavours: ['coastal', 'spicy'] },
    { slug: 'tuna-pickle', name: 'Tuna Pickle', category: 'seafood', price: 429, heat: 3, flavours: ['garlic', 'aromatic'] },
    { slug: 'crab-pickle', name: 'Crab Pickle', category: 'seafood', price: 579, heat: 3, flavours: ['aromatic', 'coastal'] },
    { slug: 'squid-pickle', name: 'Squid Pickle', category: 'seafood', price: 499, heat: 3, flavours: ['garlic', 'coastal'] },
    { slug: 'chicken-pickle', name: 'Boneless Chicken Pickle', category: 'chicken', price: 449, heat: 4, flavours: ['spicy', 'garlic'] },
    { slug: 'chicken-fry-pickle', name: 'Chicken Fry Pickle', category: 'chicken', price: 499, heat: 2, flavours: ['mild', 'aromatic'] },
  ] satisfies Seed[]
).map(item)

/** CSR's pricing rule: every dish is priced under this amount. */
export const MAX_PRICE = 600

// While developing, flag any price that breaks the rule.
if (import.meta.env.DEV) {
  for (const p of PRODUCTS) if (p.price !== null && p.price >= MAX_PRICE) console.warn(`${p.name}: ₹${p.price} is not under ₹${MAX_PRICE}`)
}

export const getProductBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)

export const formatPrice = (price: number | null) =>
  price === null ? '₹[PRICE]' : `₹${price.toLocaleString('en-IN')}`

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  'in-stock': 'In stock',
  limited: 'Limited stock',
  'out-of-stock': 'Out of stock',
}
