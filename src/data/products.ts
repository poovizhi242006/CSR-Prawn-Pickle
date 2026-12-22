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

export type Product = {
  id: string
  /** Used in the page address: /collection/<slug> */
  slug: string
  name: string
  /** Other names customers may search for: the Andhra name (e.g. Tiger Royyala Pachadi) and, for natu kodi, "village chicken". Not shown. */
  searchAlso: string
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
  /** How far (in % of its height) the photo moves up on collection cards, so the dish sits above the name. */
  cardShift: number
  /** True while the photo is an AI-generated illustration rather than the real product. */
  illustrativeImage: boolean
}

const placeholderStory = {
  inspiration: '[What inspired this pickle, supplied by CSR.]',
  flavourIdentity: '[How this pickle tastes, in CSR’s words.]',
  preparation: '[How it is prepared, supplied by CSR.]',
  whatMakesItSpecial: '[What makes this jar special, supplied by CSR.]',
}

type Seed = { slug: string; name: string; also: string; category: Category; price: number; heat: HeatLevel; flavours: FlavourId[]; description: string; ingredients: string[] }

// Collection cards cover the bottom of each photo with the dish name. Photos with empty space at the top move up
// by this much (% of the photo height), measured from each photo: its empty top space less a small margin,
// at most about 15 so the gap left at the bottom stays under the name panel.
const CARD_SHIFT: Record<string, number> = {
  'chicken-pickle': 8,
  'village-chicken-pickle': 15,
  'tiger-prawn-pickle': 12,
  'vannamei-prawn-pickle': 12,
  'sea-prawn-pickle': 9,
  'gongura-tiger-prawn-pickle': 12,
  'gongura-vannamei-prawn-pickle': 12,
  'gongura-sea-prawn-pickle': 3,
  'gongura-village-chicken-pickle': 7,
}

const item = ({ slug, name, also, category, price, heat, flavours, description, ingredients }: Seed, n: number): Product => ({
  id: `p${n}`,
  slug,
  name,
  searchAlso: also,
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
  cardShift: CARD_SHIFT[slug] ?? 0,
  illustrativeImage: true,
})

// CSR's dish list (December 2026): 11 prawn and chicken pickles, in the order the collection shows them.
// Names and photos are CSR's. Prices, heat levels, flavour tags, descriptions and ingredients are DEMO values:
// CSR to confirm each one (prices to be updated by CSR, always under ₹600).
export const PRODUCTS: Product[] = (
  [
    { slug: 'tiger-prawn-pickle', name: 'Tiger Prawn Pickle', also: 'Tiger Royyala Pachadi', category: 'prawn', price: 549, heat: 4, flavours: ['spicy', 'garlic', 'coastal'], description: 'Big, juicy tiger prawns in a glossy red chilli-garlic masala. A bold, meaty jar for anyone who wants every bite to count.', ingredients: ['Tiger prawns', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'vannamei-prawn-pickle', name: 'Vannamei Prawn Pickle', also: 'Vanami Royyala Pachadi', category: 'prawn', price: 479, heat: 3, flavours: ['coastal', 'garlic'], description: 'Tender vannamei prawns packed in a thick tamarind and chilli masala. Tangy, rich and easy to love with every meal.', ingredients: ['Vannamei prawns', 'Tamarind', 'Red chilli powder', 'Garlic', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'sea-prawn-pickle', name: 'Sea Prawn Pickle', also: 'Samudrapu Royyala Pachadi', category: 'prawn', price: 499, heat: 4, flavours: ['coastal', 'spicy', 'aromatic'], description: 'Wild sea prawns slow-roasted in a deep red masala with black pepper and garlic. The true taste of the coast in a jar.', ingredients: ['Sea prawns', 'Red chilli powder', 'Black pepper', 'Garlic', 'Kudampuli', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'chitti-prawn-pickle', name: 'Chitti Prawn Pickle', also: 'Chitti Royyala Pachadi', category: 'prawn', price: 429, heat: 3, flavours: ['coastal', 'garlic'], description: 'Tiny chitti prawns fried crisp and tossed in a tangy chilli, garlic and tamarind masala. Crunchy, spicy and full of flavour.', ingredients: ['Chitti prawns', 'Red chilli powder', 'Garlic', 'Tamarind', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'gongura-tiger-prawn-pickle', name: 'Gongura Tiger Prawn Pickle', also: 'Gongura Tiger Royyala Pachadi', category: 'prawn', price: 569, heat: 5, flavours: ['spicy', 'aromatic'], description: 'Tiger prawns in a fiery, tangy gongura and red chilli masala. A bold Andhra favourite made with big, juicy prawns.', ingredients: ['Tiger prawns', 'Gongura leaves', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Gingelly oil'] },
    { slug: 'gongura-vannamei-prawn-pickle', name: 'Gongura Vannamei Prawn Pickle', also: 'Gongura Vanami Royyala Pachadi', category: 'prawn', price: 499, heat: 4, flavours: ['aromatic', 'coastal'], description: 'Vannamei prawns in a tangy gongura and chilli masala with crisp garlic. Sour, spicy and wonderfully different.', ingredients: ['Vannamei prawns', 'Gongura leaves', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'gongura-sea-prawn-pickle', name: 'Gongura Sea Prawn Pickle', also: 'Gongura Samudrapu Royyala Pachadi', category: 'prawn', price: 519, heat: 4, flavours: ['spicy', 'coastal'], description: 'Wild sea prawns in a tangy gongura and roasted chilli masala with black pepper. The coast and Andhra in one jar.', ingredients: ['Sea prawns', 'Gongura leaves', 'Red chilli powder', 'Black pepper', 'Garlic', 'Gingelly oil'] },
    { slug: 'chicken-pickle', name: 'Chicken Pickle', also: 'Chicken Pachadi', category: 'chicken', price: 449, heat: 2, flavours: ['mild', 'garlic'], description: 'Tender boneless chicken fried and coated in a bright red chilli, ginger and garlic masala. A homely jar everyone at the table will enjoy.', ingredients: ['Chicken', 'Kashmiri red chilli', 'Ginger', 'Garlic', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'village-chicken-pickle', name: 'Natu Kodi Pickle', also: 'Natu Kodi Pachadi Village Chicken Pickle', category: 'chicken', price: 529, heat: 5, flavours: ['spicy', 'aromatic'], description: 'Country chicken (naatu kodi) slow-roasted in a fiery masala of roasted chillies, pepper and shallots. Earthy, bold and full of village flavour.', ingredients: ['Country chicken', 'Red chilli powder', 'Black pepper', 'Shallots', 'Garlic', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'gongura-chicken-pickle', name: 'Gongura Chicken Pickle', also: 'Gongura Chicken Pachadi', category: 'chicken', price: 489, heat: 4, flavours: ['spicy', 'aromatic'], description: 'Boneless chicken in a tangy gongura and red chilli masala. Sour from sorrel leaves and hot with chilli: a true Andhra classic.', ingredients: ['Chicken', 'Gongura leaves', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Gingelly oil'] },
    { slug: 'gongura-village-chicken-pickle', name: 'Gongura Natu Kodi Pickle', also: 'Gongura Natu Kodi Pachadi Gongura Village Chicken Pickle', category: 'chicken', price: 559, heat: 5, flavours: ['spicy', 'aromatic'], description: 'Country chicken (naatu kodi) in a fiery, tangy gongura masala. Our boldest chicken jar, made for serious spice lovers.', ingredients: ['Country chicken', 'Gongura leaves', 'Red chilli powder', 'Garlic', 'Shallots', 'Gingelly oil'] },
  ] satisfies Seed[]
).map(item)

/**
 * The order the collection shows: prawn, crab, fish, squid, then chicken.
 * Clam has no group of its own, so it sits after squid with the other shellfish.
 * Each group keeps its order from the list above.
 */
const groupRank = (p: Product) => {
  if (p.category === 'prawn') return 0
  if (p.category === 'chicken') return 5
  if (p.slug.includes('crab')) return 1
  if (p.slug.includes('squid')) return 3
  if (p.slug.includes('clam')) return 4
  return 2 // fish: fish, dry fish, tuna, seer, mackerel, anchovy
}
/** The types that have dishes, so filters never offer an empty type. */
export const CATEGORIES = (Object.keys(CATEGORY_LABEL) as Category[]).filter((c) => PRODUCTS.some((p) => p.category === c))

export const COLLECTION_ORDER: Product[] = PRODUCTS.map((p, i) => ({ p, i }))
  .sort((a, b) => groupRank(a.p) - groupRank(b.p) || a.i - b.i)
  .map((x) => x.p)

/**
 * The homepage rail opens with four standout jars, then mixes the types so visitors see the range:
 * chicken, squid, clam, prawn, crab, fish, and round again.
 */
/** The first jars on the homepage rail, chosen for their standout photos. */
const RAIL_FIRST = ['gongura-sea-prawn-pickle', 'gongura-chicken-pickle', 'chitti-prawn-pickle', 'gongura-village-chicken-pickle']
export const RAIL_ORDER: Product[] = (() => {
  const first = RAIL_FIRST.map((slug) => COLLECTION_ORDER.find((p) => p.slug === slug)).filter((p): p is Product => !!p)
  const rest = COLLECTION_ORDER.filter((p) => !first.includes(p))
  const groups = [5, 3, 4, 0, 1, 2].map((g) => rest.filter((p) => groupRank(p) === g)) // after the pinned four: chicken, squid, clam, then prawn, crab, fish
  const out: Product[] = [...first]
  for (let round = 0; out.length < COLLECTION_ORDER.length; round++)
    for (const g of groups) if (g[round]) out.push(g[round])
  return out
})()

/** A jar's number on its card (01, 02…), matching its place in the collection. */
export const collectionNumber = (p: Product) => COLLECTION_ORDER.indexOf(p)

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
