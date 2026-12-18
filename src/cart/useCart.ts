import { useMemo, useSyncExternalStore } from 'react'
import { getProductBySlug, type Product } from '../data/products'
import { cartStore } from './cartStore'

export type CartLine = { product: Product; qty: number; lineTotal: number | null }

/** The cart joined with the catalogue. Jars no longer in the catalogue are skipped. */
export function useCart() {
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot)

  return useMemo(() => {
    const lines: CartLine[] = []
    for (const i of items) {
      const product = getProductBySlug(i.slug)
      if (product) lines.push({ product, qty: i.qty, lineTotal: product.price === null ? null : product.price * i.qty })
    }
    const count = lines.reduce((n, l) => n + l.qty, 0)
    // The subtotal is only a number when every jar has a confirmed price.
    const subtotal = lines.every((l) => l.lineTotal !== null) ? lines.reduce((s, l) => s + (l.lineTotal ?? 0), 0) : null
    const unavailable = lines.filter((l) => l.product.availability === 'out-of-stock')
    return { lines, count, subtotal, unavailable, ...cartActions }
  }, [items])
}

const cartActions = {
  add: cartStore.add,
  setQty: cartStore.setQty,
  remove: cartStore.remove,
  clear: cartStore.clear,
}
