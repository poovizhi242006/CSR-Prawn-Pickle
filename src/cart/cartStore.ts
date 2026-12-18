// The cart lives in the browser (localStorage), so guests keep their jars without an account.
// It stores only product slugs and quantities; names and prices always come from the catalogue.

export type CartItem = { slug: string; qty: number }

const KEY = 'csr-cart'
export const MAX_QTY = 20

let items: CartItem[] = read()
const listeners = new Set<() => void>()

function read(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw)
      ? raw.filter((i) => typeof i?.slug === 'string' && Number.isInteger(i?.qty) && i.qty > 0).map((i) => ({ slug: i.slug, qty: Math.min(i.qty, MAX_QTY) }))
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

const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n)))

export const cartStore = {
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  getSnapshot: () => items,
  getServerSnapshot: (): CartItem[] => [],

  add(slug: string, qty = 1) {
    const found = items.find((i) => i.slug === slug)
    commit(found ? items.map((i) => (i.slug === slug ? { ...i, qty: clamp(i.qty + qty) } : i)) : [...items, { slug, qty: clamp(qty) }])
  },
  setQty(slug: string, qty: number) {
    commit(items.map((i) => (i.slug === slug ? { ...i, qty: clamp(qty) } : i)))
  },
  remove(slug: string) {
    commit(items.filter((i) => i.slug !== slug))
  },
  clear() {
    commit([])
  },
}
