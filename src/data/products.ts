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
import { mealsForPickle } from './pairings'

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
  /** Meals this jar pairs well with, from data/pairings.ts (suggested, to be confirmed by CSR). */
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

type Seed = { slug: string; name: string; category: Category; price: number; heat: HeatLevel; flavours: FlavourId[]; description: string; ingredients: string[] }

const item = ({ slug, name, category, price, heat, flavours, description, ingredients }: Seed, n: number): Product => ({
  id: `p${n}`,
  slug,
  name,
  category,
  // The first sentence doubles as the short line on cards.
  shortDescription: description.split(/(?<=[.!?])\s/)[0],
  description,
  price,
  size: '[SIZE]',
  heat,
  flavours,
  ingredients,
  availability: 'in-stock',
  pairings: mealsForPickle(slug),
  story: placeholderStory,
  images: [`/products/${slug}.webp`],
  illustrativeImage: true,
})

// Every product is a pickle (CSR's direction). Working names follow the photos CSR made; prices follow
// CSR's rule of under ₹600 (estimates, confirmed on WhatsApp). Heat levels and flavour tags are examples.
// CSR to confirm the real product list, names, sizes, heat levels and flavours.
export const PRODUCTS: Product[] = (
  [
    { slug: 'prawn-pickle', name: 'Prawn Pickle', category: 'prawn', price: 449, heat: 4, flavours: ['spicy', 'garlic', 'coastal'], description: 'Plump, juicy prawns in a fiery red masala that clings to every bite. Our signature jar, made for anyone who believes every meal deserves a bold coastal kick.', ingredients: ['Prawns', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'chilli-prawn-pickle', name: 'Extra Spicy Chilli Prawn Pickle', category: 'prawn', price: 479, heat: 5, flavours: ['spicy', 'garlic'], description: 'For true spice lovers only: prawns drenched in a blazing chilli masala that turns up the heat with every spoonful. Bold, fearless and impossible to stop at one bite.', ingredients: ['Prawns', 'Red chilli powder', 'Dried red chillies', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'dry-prawn-pickle', name: 'Dry Prawn Pickle', category: 'prawn', price: 399, heat: 2, flavours: ['mild', 'coastal'], description: 'Small prawns, big flavour: gentle, savoury and full of the taste of the coast. A mild, easy-going jar that suits every plate and every palate.', ingredients: ['Dried prawns', 'Red chilli powder', 'Garlic', 'Tamarind', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'fish-pickle', name: 'Fish Pickle', category: 'seafood', price: 399, heat: 4, flavours: ['spicy', 'garlic'], description: 'Tender pieces of fish wrapped in a rich, spicy masala with a warm garlic finish. A coastal classic that makes a simple plate of rice feel like a feast.', ingredients: ['Fish', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Fenugreek', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'dry-fish-pickle', name: 'Dry Fish Pickle', category: 'seafood', price: 379, heat: 4, flavours: ['coastal', 'spicy'], description: 'Bold, intense and unmistakably coastal, with a deep spicy flavour that lingers. A little goes a long way, and you will keep coming back for more.', ingredients: ['Dried fish', 'Red chilli powder', 'Garlic', 'Tamarind', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'tuna-pickle', name: 'Tuna Pickle', category: 'seafood', price: 429, heat: 3, flavours: ['garlic', 'aromatic'], description: 'Hearty tuna in a smooth, aromatic masala with a gentle garlic warmth. Satisfying, flavourful and perfect with your everyday meals.', ingredients: ['Tuna', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'crab-pickle', name: 'Crab Pickle', category: 'seafood', price: 579, heat: 3, flavours: ['aromatic', 'coastal'], description: 'A rare treat from the sea: crab in a rich, aromatic masala full of coastal character. Indulgent, flavourful and made for special meals.', ingredients: ['Crab', 'Red chilli powder', 'Garlic', 'Ginger', 'Black pepper', 'Curry leaves', 'Tamarind', 'Gingelly oil'] },
    { slug: 'squid-pickle', name: 'Squid Pickle', category: 'seafood', price: 499, heat: 3, flavours: ['garlic', 'coastal'], description: 'Tender squid rings in a lively masala with a garlicky coastal twist. Something a little different for the adventurous food lover.', ingredients: ['Squid', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'chicken-pickle', name: 'Boneless Chicken Pickle', category: 'chicken', price: 449, heat: 4, flavours: ['spicy', 'garlic'], description: 'Juicy, boneless chicken in a fiery masala with a bold garlic punch. Hearty, spicy and ready to bring excitement to every meal.', ingredients: ['Boneless chicken', 'Red chilli powder', 'Garlic', 'Ginger', 'Garam masala', 'Mustard seeds', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'chicken-fry-pickle', name: 'Chicken Fry Pickle', category: 'chicken', price: 499, heat: 2, flavours: ['mild', 'aromatic'], description: 'Golden pieces of chicken in a mellow, aromatic masala. Comforting, flavourful and gentle enough for the whole family to enjoy.', ingredients: ['Chicken', 'Red chilli powder', 'Ginger', 'Garlic', 'Garam masala', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'gongura-prawn-pickle', name: 'Gongura Prawn Pickle', category: 'prawn', price: 499, heat: 4, flavours: ['aromatic', 'coastal'], description: 'The tangy taste of gongura meets juicy prawns in a bold, aromatic masala. A beloved flavour pairing that is tangy, spicy and wonderfully different.', ingredients: ['Prawns', 'Gongura leaves', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
  ] satisfies Seed[]
).map(item)

/** CSR's pricing rule: every dish is priced under this amount. */
export const MAX_PRICE = 600

// While developing, flag any price that breaks the rule.
if (import.meta.env.DEV) {
  for (const p of PRODUCTS) if (p.price !== null && p.price >= MAX_PRICE) console.warn(`${p.name}: ₹${p.price} is not under ₹${MAX_PRICE}`)
}

// DEMO JAR SIZES: placeholders until CSR confirms the real sizes and prices.
// The 250 g price is the product's price; bigger jars are worked out from it and rounded to end in 9.
// To use real sizes, replace DEMO_SIZES (or give each product its own list) and set SIZES_ARE_DEMO to false.
export const SIZES_ARE_DEMO = true
const DEMO_SIZES = [
  { id: '250g', label: '250 g', factor: 1 },
  { id: '500g', label: '500 g', factor: 1.9 },
  { id: '1kg', label: '1 kg', factor: 3.6 },
] as const
export const DEFAULT_JAR = DEMO_SIZES[0].id

export type JarOption = { id: string; label: string; price: number | null }

const endIn9 = (n: number) => Math.round((n + 1) / 10) * 10 - 1

/** Every jar size a product comes in, with its price. */
export const jarOptions = (p: Pick<Product, 'price'>): JarOption[] =>
  DEMO_SIZES.map((s) => ({ id: s.id, label: s.label, price: p.price === null ? null : s.factor === 1 ? p.price : endIn9(p.price * s.factor) }))

/** One size of a product; an unknown id falls back to the smallest jar. */
export const jarOption = (p: Pick<Product, 'price'>, id: string): JarOption => {
  const all = jarOptions(p)
  return all.find((o) => o.id === id) ?? all[0]
}

/** The size id for a size label saved on an order ("500 g" → "500g"), for Order again. */
export const jarIdFor = (label: string) => DEMO_SIZES.find((d) => d.label === label)?.id ?? DEFAULT_JAR

/** The jar size to show customers, or '' while it is still a [SIZE] placeholder. */
export const jarSize = (p: Pick<Product, 'size'>) => (/^\s*\[.*\]\s*$/.test(p.size) ? '' : p.size.trim())

export const getProductBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug)

export const formatPrice = (price: number | null) =>
  price === null ? '₹[PRICE]' : `₹${price.toLocaleString('en-IN')}`

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  'in-stock': 'In stock',
  limited: 'Limited stock',
  'out-of-stock': 'Out of stock',
}
