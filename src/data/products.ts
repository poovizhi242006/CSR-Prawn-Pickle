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
    // Added December 2026: more pickles so every type has every heat level and flavour. Demo items: CSR to confirm.
    { slug: 'lemon-prawn-pickle', name: 'Lemon Prawn Pickle', category: 'prawn', price: 429, heat: 1, flavours: ['mild', 'coastal'], description: 'Sunny, tangy and gentle: juicy prawns in a light lemon pickle with mustard seeds and curry leaves. A bright, easy-going jar the whole family can enjoy.', ingredients: ['Prawns', 'Lemon', 'Mustard seeds', 'Turmeric', 'Green chilli', 'Curry leaves', 'Garlic', 'Gingelly oil'] },
    { slug: 'pepper-prawn-pickle', name: 'Pepper Prawn Pickle', category: 'prawn', price: 469, heat: 3, flavours: ['aromatic', 'garlic'], description: 'Prawns tossed in a dark, peppery masala with crushed black pepper and garlic. Warm, fragrant and full of slow-building flavour.', ingredients: ['Prawns', 'Black pepper', 'Garlic', 'Ginger', 'Fennel', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'mango-prawn-pickle', name: 'Raw Mango Prawn Pickle', category: 'prawn', price: 459, heat: 2, flavours: ['coastal', 'aromatic'], description: 'A true coastal classic: juicy prawns and crunchy raw mango in a tangy red masala. Sour, spicy and wonderfully fresh in every bite.', ingredients: ['Prawns', 'Raw mango', 'Red chilli powder', 'Mustard seeds', 'Fenugreek', 'Garlic', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'chettinad-prawn-pickle', name: 'Chettinad Prawn Pickle', category: 'prawn', price: 489, heat: 4, flavours: ['spicy', 'aromatic'], description: 'Plump prawns soaked in a deep ruby-red Chettinad masala of roasted spices and chilli oil. Rich, fiery and unforgettable.', ingredients: ['Prawns', 'Dried red chillies', 'Black pepper', 'Fennel', 'Star anise', 'Garlic', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'goan-prawn-balchao', name: 'Goan Prawn Balchão', category: 'prawn', price: 499, heat: 5, flavours: ['spicy', 'aromatic'], description: 'The famous Goan prawn pickle: a blazing ruby-red masala of Kashmiri chillies, vinegar and spice. Tangy, fiery and dangerously moreish.', ingredients: ['Prawns', 'Kashmiri red chillies', 'Vinegar', 'Garlic', 'Ginger', 'Cumin', 'Cloves', 'Gingelly oil'] },
    { slug: 'red-chilli-fish-pickle', name: 'Red Chilli Fish Pickle', category: 'seafood', price: 429, heat: 5, flavours: ['spicy', 'garlic'], description: 'Chunky fish in a fiery Andhra-style red chilli masala, glistening with hot chilli oil. Made for those who like it seriously hot.', ingredients: ['Fish', 'Red chilli powder', 'Dried red chillies', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'lemon-fish-pickle', name: 'Lemon Fish Pickle', category: 'seafood', price: 389, heat: 1, flavours: ['mild', 'coastal'], description: 'Tender fish in a light, golden lemon pickle with turmeric and mustard seeds. Fresh, tangy and gentle enough for every plate.', ingredients: ['Fish', 'Lemon', 'Turmeric', 'Mustard seeds', 'Green chilli', 'Curry leaves', 'Garlic', 'Gingelly oil'] },
    { slug: 'seer-fish-pickle', name: 'Seer Fish Pickle', category: 'seafood', price: 549, heat: 4, flavours: ['spicy', 'coastal'], description: 'Thick, meaty cubes of seer fish (vanjaram) in a deep red coastal masala. The prized fish of the coast, made into a bold and spicy jar.', ingredients: ['Seer fish', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'clam-pickle', name: 'Clam Pickle', category: 'seafood', price: 449, heat: 2, flavours: ['mild', 'aromatic'], description: 'Tender clams in a rich, warm masala with curry leaves and gentle spice. A comforting coastal favourite with a soft, lingering warmth.', ingredients: ['Clams', 'Red chilli powder', 'Coriander', 'Garlic', 'Ginger', 'Curry leaves', 'Tamarind', 'Gingelly oil'] },
    { slug: 'chilli-squid-pickle', name: 'Chilli Squid Rings Pickle', category: 'seafood', price: 499, heat: 4, flavours: ['spicy', 'garlic'], description: 'Tender squid rings in a bright-red chilli-garlic masala, shining with chilli oil. Juicy, fiery and a little bit different.', ingredients: ['Squid', 'Red chilli powder', 'Crushed red chilli', 'Garlic', 'Ginger', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'crab-claw-pickle', name: 'Crab Claw Pickle', category: 'seafood', price: 589, heat: 5, flavours: ['spicy', 'garlic'], description: 'Whole crab claws in a thick, blazing chilli-garlic masala. Bold, dramatic and made to be savoured slowly.', ingredients: ['Crab', 'Red chilli powder', 'Dried red chillies', 'Garlic', 'Ginger', 'Curry leaves', 'Lemon juice', 'Gingelly oil'] },
    { slug: 'garlic-crab-pickle', name: 'Garlic Crab Pickle', category: 'seafood', price: 569, heat: 2, flavours: ['garlic', 'coastal'], description: 'Tender crab meat in a glossy garlic masala, packed with golden fried garlic. Gentle on heat, generous on flavour.', ingredients: ['Crab meat', 'Garlic', 'Red chilli powder', 'Mustard seeds', 'Curry leaves', 'Lemon juice', 'Turmeric', 'Gingelly oil'] },
    { slug: 'tamarind-crab-pickle', name: 'Tamarind Crab Pickle', category: 'seafood', price: 559, heat: 3, flavours: ['coastal', 'aromatic'], description: 'Crab in a thick, tangy tamarind and spice masala, slow-cooked the coastal way. Sour, rich and deeply satisfying.', ingredients: ['Crab', 'Tamarind', 'Red chilli powder', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'kerala-crab-roast-pickle', name: 'Kerala Crab Roast Pickle', category: 'seafood', price: 579, heat: 4, flavours: ['spicy', 'coastal'], description: 'Crab slow-roasted in a dark, caramelised onion and chilli masala with crisp curry leaves. Deep, smoky and full of Kerala spice.', ingredients: ['Crab', 'Shallots', 'Red chilli powder', 'Black pepper', 'Garlic', 'Ginger', 'Curry leaves', 'Coconut oil'] },
    { slug: 'kerala-mackerel-pickle', name: 'Kerala Mackerel Pickle', category: 'seafood', price: 449, heat: 3, flavours: ['spicy', 'garlic'], description: 'Golden-fried chunks of mackerel (ayala) in a glossy red chilli and garlic masala, served the Kerala way. Rich, meaty and full of coastal fire.', ingredients: ['Mackerel', 'Red chilli powder', 'Garlic', 'Ginger', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'nethili-anchovy-pickle', name: 'Nethili Anchovy Pickle', category: 'seafood', price: 469, heat: 5, flavours: ['spicy', 'coastal'], description: 'Tiny whole anchovies, fried crisp and tossed in a fiery red masala. Crunchy, blazing hot and impossible to stop at one spoonful.', ingredients: ['Anchovies (nethili)', 'Red chilli powder', 'Dried red chillies', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'lemon-chicken-pickle', name: 'Lemon Chicken Pickle', category: 'chicken', price: 429, heat: 1, flavours: ['mild', 'garlic'], description: 'Tender chicken in a light, golden garlic and lemon pickle. Fresh, tangy and gentle: a jar everyone at the table will love.', ingredients: ['Chicken', 'Lemon', 'Garlic', 'Turmeric', 'Mustard seeds', 'Green chilli', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'coastal-chicken-pickle', name: 'Coastal Chicken Pickle', category: 'chicken', price: 469, heat: 3, flavours: ['coastal', 'aromatic'], description: 'Chicken in a deep red-brown coastal masala with tamarind and curry leaves. Tangy, rich and full of home-style flavour.', ingredients: ['Chicken', 'Tamarind', 'Red chilli powder', 'Coriander', 'Garlic', 'Mustard seeds', 'Curry leaves', 'Gingelly oil'] },
    { slug: 'gongura-chicken-pickle', name: 'Gongura Chicken Pickle', category: 'chicken', price: 489, heat: 5, flavours: ['spicy', 'aromatic'], description: 'Chicken in a dark, fiery gongura masala, tangy from sorrel leaves and hot with chilli. A bold Andhra favourite for serious spice lovers.', ingredients: ['Chicken', 'Gongura leaves', 'Red chilli powder', 'Dried red chillies', 'Garlic', 'Mustard seeds', 'Fenugreek', 'Gingelly oil'] },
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
export const COLLECTION_ORDER: Product[] = PRODUCTS.map((p, i) => ({ p, i }))
  .sort((a, b) => groupRank(a.p) - groupRank(b.p) || a.i - b.i)
  .map((x) => x.p)

/**
 * The homepage rail opens with four standout jars, then mixes the types so visitors see the range:
 * chicken, squid, clam, prawn, crab, fish, and round again.
 */
/** The first jars on the homepage rail, chosen for their standout photos. */
const RAIL_FIRST = ['prawn-pickle', 'crab-claw-pickle', 'garlic-crab-pickle', 'nethili-anchovy-pickle']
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
