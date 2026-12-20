// Meals and the pickles that pair with them: one list used by the Pairings page, product pages,
// the homepage and the Flavour Compass. These are SUGGESTED pairings, to be confirmed by CSR.
// (Refers to products by slug only, so it can be imported by products.ts without a loop.)

export const MEAL_NAMES = ['Steamed rice', 'Curd rice', 'Dosa', 'Idli', 'Chapati'] as const
export type MealName = (typeof MEAL_NAMES)[number]

export type MealPairing = {
  id: string
  name: MealName
  note: string
  /** How to serve the pickle with this meal. */
  tip: string
  /** Photo in /public/meals, once supplied. */
  image?: string
  /** Pickle slugs, best first. */
  pickles: string[]
}

/** Set to false once CSR has approved the pairings below. */
export const PAIRINGS_ARE_SUGGESTIONS = true

export const MEALS: MealPairing[] = [
  {
    id: 'steamed-rice',
    name: 'Steamed rice',
    note: 'The classic',
    tip: 'Mix a spoonful into hot steamed rice with a little ghee or gingelly oil.',
    image: '/meals/steamed-rice.webp',
    pickles: ['prawn-pickle', 'dry-fish-pickle', 'crab-pickle', 'dry-prawn-pickle', 'fish-pickle', 'chettinad-prawn-pickle', 'kerala-crab-roast-pickle', 'seer-fish-pickle', 'coastal-chicken-pickle', 'tamarind-crab-pickle', 'kerala-mackerel-pickle', 'nethili-anchovy-pickle'],
  },
  {
    id: 'curd-rice',
    name: 'Curd rice',
    note: 'Cool and comforting',
    tip: 'A small spoonful beside cool curd rice: the curd softens the heat of the fiery pickles.',
    image: '/meals/curd-rice.webp',
    pickles: ['chilli-prawn-pickle', 'fish-pickle', 'dry-fish-pickle', 'prawn-pickle', 'red-chilli-fish-pickle', 'goan-prawn-balchao', 'crab-claw-pickle', 'mango-prawn-pickle', 'nethili-anchovy-pickle', 'kerala-mackerel-pickle'],
  },
  {
    id: 'dosa',
    name: 'Dosa',
    note: 'Crisp and golden',
    tip: 'Spread a thin layer inside a crisp dosa, or serve a spoonful on the side.',
    image: '/meals/dosa.webp',
    pickles: ['gongura-prawn-pickle', 'squid-pickle', 'chilli-prawn-pickle', 'tuna-pickle', 'pepper-prawn-pickle', 'garlic-crab-pickle', 'chilli-squid-pickle', 'lemon-chicken-pickle', 'kerala-mackerel-pickle'],
  },
  {
    id: 'idli',
    name: 'Idli',
    note: 'Soft and light',
    tip: 'Loosen a little pickle with its own oil and dip soft, warm idlis into it.',
    image: '/meals/idli.webp',
    pickles: ['gongura-prawn-pickle', 'dry-prawn-pickle', 'squid-pickle', 'lemon-prawn-pickle', 'lemon-fish-pickle', 'clam-pickle', 'tamarind-crab-pickle'],
  },
  {
    id: 'chapati',
    name: 'Chapati',
    note: 'Warm and hearty',
    tip: 'Roll a warm chapati around a spoonful of pickle for a quick, bold bite.',
    image: '/meals/chapati.webp',
    pickles: ['chicken-pickle', 'chicken-fry-pickle', 'tuna-pickle', 'crab-pickle', 'gongura-chicken-pickle', 'coastal-chicken-pickle', 'lemon-chicken-pickle', 'pepper-prawn-pickle', 'kerala-mackerel-pickle'],
  },
]

export const getMeal = (id: string | null) => MEALS.find((m) => m.id === id)

/** Meal names a pickle pairs with, in meal order. */
export const mealsForPickle = (slug: string): MealName[] => MEALS.filter((m) => m.pickles.includes(slug)).map((m) => m.name)
