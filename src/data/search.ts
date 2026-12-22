import { FLAVOURS } from './flavours'
import { CATEGORY_LABEL, COLLECTION_ORDER, type Product } from './products'

/** Everything a customer might type to find a jar: name, other names, type, flavours, description, ingredients. */
const searchText = (p: Product) =>
  [
    p.name,
    p.searchAlso,
    CATEGORY_LABEL[p.category],
    ...p.flavours.map((id) => FLAVOURS.find((f) => f.id === id)?.label ?? ''),
    p.description,
    ...p.ingredients,
  ]
    .join(' ')
    .toLowerCase()

/** Every word typed must appear somewhere in the text. */
export const matchesSearchIn = (text: string, query: string) => {
  const hay = text.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word))
}

/**
 * Jars matching the search, in collection order, with jars named after the search first
 * ("gongura" → Gongura Tiger Prawn… before jars that only use gongura). Empty search: every jar.
 */
export function searchProducts(query: string): Product[] {
  if (!query.trim()) return COLLECTION_ORDER
  const nameHit = (p: Product) => (matchesSearchIn(`${p.name} ${p.searchAlso}`, query) ? 0 : 1)
  return COLLECTION_ORDER.filter((p) => matchesSearchIn(searchText(p), query)).sort((a, b) => nameHit(a) - nameHit(b))
}
