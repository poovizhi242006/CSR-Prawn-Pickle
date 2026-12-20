// The cart lives in the browser (localStorage), so guests keep their jars without an account.
// It stores only product slugs, jar sizes and quantities; names and prices always come from the catalogue.

import { DEFAULT_JAR } from '../data/products'

export type CartItem = { slug: string; size: string; qty: number }

const KEY = 'csr-cart'
export const MAX_QTY = 20

let items: CartItem[] = read()
const listeners = new Set<() => void>()

function read(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw)
      ? raw.filter((i) => typeof i?.slug === 'string' && Number.isInteger(i?.qty) && i.qty > 0)// Carts saved before sizes existed get the smallest jar.
          .map((i) => ({ slug: i.slug, size: typeof i.size === 'string' ? i.size : DEFAULT_JAR, qty: Math.min(i.qty, MAX_QTY) }))
      : []
  } catch {
    return []
  }
}

function commit(next: CartItem[]) {
  items = next
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // Storage full or blocked: the cart still works for this visit.
  }
  listeners.forEach((l) => l())
}

// Keep tabs in step: a jar added in one tab shows up in the others.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      items = read()
      listeners.forEach((l) => l())
    }
  })
}

const same = (i: CartItem, slug: string, size: string) => i.slug === slug && i.size === size
const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n)))

export const cartStore = {
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  getSnapshot: () => items,
  getServerSnapshot: (): CartItem[] => [],

  add(slug: string, size: string, qty = 1) {
    const found = items.find((i) => same(i, slug, size))
    commit(found ? items.map((i) => (same(i, slug, size) ? { ...i, qty: clamp(i.qty + qty) } : i)) : [...items, { slug, size, qty: clamp(qty) }])
  },
  setQty(slug: string, size: string, qty: number) {
    commit(items.map((i) => (same(i, slug, size) ? { ...i, qty: clamp(qty) } : i)))
  },
  remove(slug: string, size: string) {
    commit(items.filter((i) => !same(i, slug, size)))
  },
  clear() {
    commit([])
  },
}
