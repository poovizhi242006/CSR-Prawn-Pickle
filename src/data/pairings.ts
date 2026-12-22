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
export const PAIRINGS_ARE_SUGGESTIONS = false

export const MEALS: MealPairing[] = [
  {
    id: 'steamed-rice',
    name: 'Steamed rice',
    note: 'The classic',
    tip: 'Mix a spoonful into hot steamed rice with a little ghee or gingelly oil.',
    image: '/meals/steamed-rice.webp',
    pickles: ['tiger-prawn-pickle', 'sea-prawn-pickle', 'gongura-tiger-prawn-pickle', 'village-chicken-pickle', 'gongura-village-chicken-pickle', 'gongura-sea-prawn-pickle', 'chitti-prawn-pickle'],
  },
  {
    id: 'curd-rice',
    name: 'Curd rice',
    note: 'Cool and comforting',
    tip: 'A small spoonful beside cool curd rice: the curd softens the heat of the fiery pickles.',
    image: '/meals/curd-rice.webp',
    pickles: ['gongura-tiger-prawn-pickle', 'village-chicken-pickle', 'gongura-village-chicken-pickle', 'tiger-prawn-pickle', 'gongura-sea-prawn-pickle', 'chitti-prawn-pickle'],
  },
  {
    id: 'dosa',
    name: 'Dosa',
    note: 'Crisp and golden',
    tip: 'Spread a thin layer inside a crisp dosa, or serve a spoonful on the side.',
    image: '/meals/dosa.webp',
    pickles: ['gongura-chicken-pickle', 'vannamei-prawn-pickle', 'gongura-vannamei-prawn-pickle', 'chicken-pickle', 'chitti-prawn-pickle'],
  },
  {
    id: 'idli',
    name: 'Idli',
    note: 'Soft and light',
    tip: 'Loosen a little pickle with its own oil and dip soft, warm idlis into it.',
    image: '/meals/idli.webp',
    pickles: ['vannamei-prawn-pickle', 'gongura-vannamei-prawn-pickle', 'chicken-pickle', 'sea-prawn-pickle'],
  },
  {
    id: 'chapati',
    name: 'Chapati',
    note: 'Warm and hearty',
    tip: 'Roll a warm chapati around a spoonful of pickle for a quick, bold bite.',
    image: '/meals/chapati.webp',
    pickles: ['chicken-pickle', 'gongura-chicken-pickle', 'village-chicken-pickle', 'tiger-prawn-pickle', 'gongura-village-chicken-pickle'],
  },
]

export const getMeal = (id: string | null) => MEALS.find((m) => m.id === id)

/** Meal names a pickle pairs with, in meal order. */
export const mealsForPickle = (slug: string): MealName[] => MEALS.filter((m) => m.pickles.includes(slug)).map((m) => m.name)
