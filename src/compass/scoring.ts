// Flavour Compass matching: scores every dish in the catalogue against the customer's answers.
// Only real catalogue data is used (heat, category, flavour tags, pairings), so results stay honest.
import { FLAVOURS, flavourLabel, type FlavourId } from '../data/flavours'
import { heatName, type HeatLevel } from '../data/heat'
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, type Category, type Product } from '../data/products'

export type TypeAnswer = Category | 'any'

export const MEALS = ['Steamed rice', 'Curd rice', 'Dosa', 'Idli', 'Chapati'] as const
export type Meal = (typeof MEALS)[number]

export type Answers = { heat: HeatLevel; type: TypeAnswer; flavour: FlavourId; meal: Meal }

export type Match = { product: Product; score: number; reasons: string[] }

// Points: heat 40, type 25, flavour 30 (25 + 5 when it is the dish's leading flavour), meal 5. Total 100.
const HEAT_POINTS = [40, 28, 14, 4, 0]

export function scoreProduct(p: Product, a: Answers): Match {
  const reasons: string[] = []
  const diff = Math.abs(p.heat - a.heat)
  let score = HEAT_POINTS[diff]
  if (diff === 0) reasons.push(`${heatName(p.heat)} heat`)
  else if (diff === 1) reasons.push(`Close to your heat (${heatName(p.heat)})`)

  if (a.type === 'any' || p.category === a.type) {
    score += 25
    if (a.type !== 'any') reasons.push(CATEGORY_LABEL[p.category])
  }

  const fi = p.flavours.indexOf(a.flavour)
  if (fi >= 0) {
    score += fi === 0 ? 30 : 25
    reasons.push(flavourLabel(a.flavour))
  }

  if (p.pairings.includes(a.meal)) {
    score += 5
    reasons.push(`Pairs with ${a.meal.toLowerCase()}`)
  }

  return { product: p, score, reasons }
}

/** Best matches first. Only the chosen type (prawn, seafood or chicken) is shown; out-of-stock dishes are left out. */
export function rankProducts(a: Answers, products: Product[] = PRODUCTS): Match[] {
  return products
    .filter((p) => p.availability !== 'out-of-stock' && (a.type === 'any' || p.category === a.type))
    .map((p) => scoreProduct(p, a))
    .sort(
      (x, y) =>
        y.score - x.score ||
        Math.abs(x.product.heat - a.heat) - Math.abs(y.product.heat - a.heat) ||
        (x.product.price ?? Infinity) - (y.product.price ?? Infinity),
    )
}

/** Compass angle (degrees) for a flavour: the five flavours sit evenly around the dial. */
export const flavourAngle = (id: FlavourId) => FLAVOURS.findIndex((f) => f.id === id) * (360 / FLAVOURS.length)

// Answers <-> page address, so a result can be shared as a link.
const isHeat = (n: number): n is HeatLevel => Number.isInteger(n) && n >= 1 && n <= 5

export function answersFromParams(p: URLSearchParams): Partial<Answers> {
  const out: Partial<Answers> = {}
  const heat = Number(p.get('heat'))
  if (isHeat(heat)) out.heat = heat
  const type = p.get('type')
  if (type === 'any' || CATEGORIES.includes(type as Category)) out.type = type as TypeAnswer
  const flavour = p.get('flavour')
  if (FLAVOURS.some((f) => f.id === flavour)) out.flavour = flavour as FlavourId
  const meal = p.get('meal')
  if ((MEALS as readonly string[]).includes(meal ?? '')) out.meal = meal as Meal
  return out
}

export const answersToParams = (a: Answers) =>
  new URLSearchParams({ heat: String(a.heat), type: a.type, flavour: a.flavour, meal: a.meal })

export const isComplete = (a: Partial<Answers>): a is Answers =>
  a.heat !== undefined && a.type !== undefined && a.flavour !== undefined && a.meal !== undefined
