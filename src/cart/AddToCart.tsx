import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DEFAULT_JAR, formatPrice, jarOption, jarOptions, SIZES_ARE_DEMO, type Product } from '../data/products'
import { cartStore } from './cartStore'
import { QtyStepper } from './QtyStepper'
import { useCart } from './useCart'

/** Jar size + quantity + Add to cart, with a short "Added" confirmation. */
export function AddToCart({ product }: { product: Product }) {
  const [qty, setQty] = useState(1)
  const [size, setSize] = useState<string>(DEFAULT_JAR)
  const [added, setAdded] = useState(0)
  const { lines } = useCart()
  const jar = jarOption(product, size)
  const inCart = lines.find((l) => l.product.slug === product.slug && l.jar.id === jar.id)?.qty ?? 0
  const soldOut = product.availability === 'out-of-stock'

  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(0), 2400)
    return () => window.clearTimeout(t)
  }, [added])

  const add = () => {
    cartStore.add(product.slug, jar.id, qty)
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
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-soft uppercase">
          Jar size
          {SIZES_ARE_DEMO && <span className="co-demo">Demo sizes</span>}
        </legend>
        <div className="jar-sizes">
          {jarOptions(product).map((o) => (
            <label key={o.id} className="jar-size">
              <input
                type="radio"
                name={`jar-${product.slug}`}
                value={o.id}
                checked={o.id === jar.id}
                onChange={() => {
                  setSize(o.id)
                  setAdded(0)
                }}
              />
              <span className="jar-size-label">{o.label}</span>
              <span className="jar-size-price">{formatPrice(o.price)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <QtyStepper value={qty} onChange={setQty} label={`Quantity of ${product.name}`} />
        <button
          type="button"
          onClick={add}
          className={`fx fx-solid group relative inline-flex h-14 min-w-[200px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-8 font-semibold before:absolute before:inset-y-0 before:-left-[60%] before:w-[45%] before:-skew-x-[18deg] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-[left] before:duration-700 before:ease-brand hover:before:left-[120%] ${added ? 'bg-burgundy' : 'bg-crimson-hi hover:bg-[#c0141e]'}`}
        >
          <span className="relative" aria-live="polite">
            {added ? `✓  Added ${added} × ${jar.label} to cart` : `Add to cart · ${formatPrice(jar.price === null ? null : jar.price * qty)}`}
          </span>
        </button>
      </div>
      <span className="text-xs text-soft">
        {inCart > 0 ? (
          <>
            {inCart} × {jar.label} in your cart ·{' '}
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
