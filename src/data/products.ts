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

export type Category = 'prawn' | 'fish'
export const CATEGORY_LABEL: Record<Category, string> = { prawn: 'Prawn', fish: 'Fish' }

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
  description: '[Full product description, supplied by CSR. Two or three sentences about this dish.]',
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

// Working names are the dish types CSR chose for the photos. Prices follow CSR's rule of under ₹600
// (estimates, confirmed on WhatsApp). Heat levels and flavour tags are examples.
// CSR to confirm the real product names, sizes, heat levels and flavours.
export const PRODUCTS: Product[] = (
  [
    { slug: 'prawn-pickle', name: 'Prawn Pickle', category: 'prawn', price: 449, heat: 4, flavours: ['spicy', 'garlic', 'coastal'] },
    { slug: 'prawn-roast', name: 'Prawn Roast', category: 'prawn', price: 499, heat: 4, flavours: ['spicy', 'aromatic'] },
    { slug: 'prawn-biryani', name: 'Prawn Biryani', category: 'prawn', price: 399, heat: 3, flavours: ['aromatic'] },
    { slug: 'prawn-fry', name: 'Prawn Fry', category: 'prawn', price: 479, heat: 4, flavours: ['spicy', 'garlic'] },
    { slug: 'prawn-coconut-curry', name: 'Prawn Coconut Curry', category: 'prawn', price: 449, heat: 2, flavours: ['mild', 'coastal'] },
    { slug: 'grilled-tiger-prawns', name: 'Grilled Tiger Prawns', category: 'prawn', price: 579, heat: 3, flavours: ['garlic', 'spicy'] },
    { slug: 'prawn-thokku', name: 'Prawn Thokku', category: 'prawn', price: 429, heat: 5, flavours: ['spicy', 'coastal'] },
    { slug: 'fish-curry', name: 'Fish Curry', category: 'fish', price: 379, heat: 4, flavours: ['coastal', 'spicy'] },
    { slug: 'fish-fry', name: 'Fish Fry', category: 'fish', price: 399, heat: 3, flavours: ['coastal', 'aromatic'] },
    { slug: 'fish-pickle', name: 'Fish Pickle', category: 'fish', price: 399, heat: 4, flavours: ['spicy', 'garlic'] },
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
