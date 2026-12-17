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

export type Product = {
  id: string
  /** Used in the page address: /collection/<slug> */
  slug: string
  name: string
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
}

const placeholderStory = {
  inspiration: '[What inspired this pickle, supplied by CSR.]',
  flavourIdentity: '[How this pickle tastes, in CSR’s words.]',
  preparation: '[How it is prepared, supplied by CSR.]',
  whatMakesItSpecial: '[What makes this jar special, supplied by CSR.]',
}

const placeholder = (n: number, heat: HeatLevel, flavours: FlavourId[], availability: Availability = 'in-stock'): Product => ({
  id: `p${n}`,
  slug: `product-${n}`,
  name: `[PRODUCT NAME ${n}]`,
  shortDescription: '[Short description from the business]',
  description: '[Full product description, supplied by CSR. Two or three sentences about the pickle.]',
  price: null,
  size: '[SIZE]',
  heat,
  flavours,
  ingredients: [],
  availability,
  pairings: ['Steamed rice', 'Curd rice', 'Dosa'],
  story: placeholderStory,
  images: [],
})

// Example heat levels and flavour tags so filters and the Flavour Compass can be tested.
export const PRODUCTS: Product[] = [
  placeholder(1, 4, ['spicy', 'coastal']),
  placeholder(2, 2, ['mild', 'aromatic']),
  placeholder(3, 5, ['spicy', 'garlic'], 'limited'),
  placeholder(4, 3, ['coastal', 'aromatic']),
  placeholder(5, 3, ['garlic', 'mild'], 'out-of-stock'),
]

export const getProductBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)

export const formatPrice = (price: number | null) =>
  price === null ? '₹[PRICE]' : `₹${price.toLocaleString('en-IN')}`

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  'in-stock': 'In stock',
  limited: 'Limited stock',
  'out-of-stock': 'Out of stock',
}
