import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../data/products'
import { cartStore } from './cartStore'
import { QtyStepper } from './QtyStepper'
import { useCart } from './useCart'

/** Quantity + Add to cart, with a short "Added" confirmation. */
export function AddToCart({ product }: { product: Product }) {
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(0)
  const { lines } = useCart()
  const inCart = lines.find((l) => l.product.slug === product.slug)?.qty ?? 0
  const soldOut = product.availability === 'out-of-stock'

  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(0), 2400)
    return () => window.clearTimeout(t)
  }, [added])

  const add = () => {
    cartStore.add(product.slug, qty)
    setAdded(qty)
    setQty(1)
  }

  if (soldOut) {
    return (
      <div className="flex flex-col gap-3">
        <button type="button" disabled className="inline-flex h-14 items-center justify-center rounded-full border border-line px-8 font-semibold text-mute">
          Out of stock
        </button>
        <span className="text-xs text-mute">This jar is not available right now.</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper value={qty} onChange={setQty} label={`Quantity of ${product.name}`} />
        <button
          type="button"
          onClick={add}
          className={`group relative inline-flex h-14 min-w-[200px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-8 font-semibold transition-colors duration-300 ease-brand before:absolute before:inset-y-0 before:-left-[60%] before:w-[45%] before:-skew-x-[18deg] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-[left] before:duration-700 before:ease-brand hover:before:left-[120%] ${added ? 'bg-burgundy' : 'bg-crimson-hi hover:bg-[#c0141e]'}`}
        >
          <span className="relative" aria-live="polite">
            {added ? `✓  Added ${added} to cart` : 'Add to cart'}
          </span>
        </button>
      </div>
      <span className="text-xs text-soft">
        {inCart > 0 ? (
          <>
            {inCart} in your cart ·{' '}
            <Link to="/cart" className="font-semibold text-white underline decoration-crimson-hi underline-offset-4 hover:decoration-white">
              View cart
            </Link>
          </>
        ) : (
          'No account needed to add to your cart.'
        )}
      </span>
    </div>
  )
}
