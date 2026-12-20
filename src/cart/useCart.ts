import { useMemo, useSyncExternalStore } from 'react'
import { getProductBySlug, jarOption, type JarOption, type Product } from '../data/products'
import { cartStore } from './cartStore'

export type CartLine = { key: string; product: Product; jar: JarOption; qty: number; lineTotal: number | null }

/** The cart joined with the catalogue. Jars no longer in the catalogue are skipped. */
export function useCart() {
  const items = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot)

  return useMemo(() => {
    const lines: CartLine[] = []
    for (const i of items) {
      const product = getProductBySlug(i.slug)
      if (!product) continue
      const jar = jarOption(product, i.size)
      lines.push({ key: `${product.slug}:${jar.id}`, product, jar, qty: i.qty, lineTotal: jar.price === null ? null : jar.price * i.qty })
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
