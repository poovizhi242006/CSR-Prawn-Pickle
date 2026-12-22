import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { cartStore } from '../../cart/cartStore'
import { DEFAULT_JAR, formatPrice, jarOptions, type Product } from '../../data/products'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { HeatScale } from '../ui/HeatScale'
import { AvailabilityBadge } from './AvailabilityBadge'
import { ProductImage } from './ProductImage'

type ProductCardProps = {
  product: Product
  /** Position in the list, shown as 01, 02… */
  index: number
  /** On phones, a smaller card (details under the photo) so the collection shows two per row. */
  compact?: boolean
}

/** The approved collection card: 3D tilt and photo zoom on hover, details slide up. */
export function ProductCard({ product, index, compact = false }: ProductCardProps) {
  const inner = useRef<HTMLDivElement>(null)
  const [added, setAdded] = useState(false)
  const soldOut = product.availability === 'out-of-stock'

  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(false), 1800)
    return () => window.clearTimeout(t)
  }, [added])

  const add = () => {
    cartStore.add(product.slug, DEFAULT_JAR, 1)
    setAdded(true)
  }
  const reduce = useReducedMotion()
  const href = `/collection/${product.slug}`

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !inner.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    inner.current.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`
  }
  const onLeave = () => {
    if (inner.current) inner.current.style.transform = ''
  }

  return (
    <article className={`group [perspective:900px] ${compact ? 'pc-compact' : ''}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div
        ref={inner}
        className="relative block overflow-hidden rounded-[22px] border border-line bg-charcoal transition-[transform,border-color,box-shadow] duration-500 ease-brand group-hover:border-burgundy group-hover:shadow-[0_30px_60px_rgba(0,0,0,0.5),0_0_0_1px_rgba(181,18,27,0.25)]"
      >
        {/* The whole card opens the product page; the buttons sit above this layer. */}
        <Link to={href} aria-label={`${product.name}, ${formatPrice(product.price)}, view details`} className="absolute inset-0 z-[5] rounded-[22px]" />
        <span className="pc-num pointer-events-none absolute top-[18px] left-5 z-10 font-serif text-[15px] text-soft">
          {String(index + 1).padStart(2, '0')}
        </span>
        {/* Cards only flag what a shopper needs to know (limited or out of stock); the product page always shows it. */}
        {product.availability !== 'in-stock' && (
          <AvailabilityBadge value={product.availability} className="pc-badge pointer-events-none absolute top-4 right-4 z-10" />
        )}

        <ProductImage
          src={product.images[0]}
          alt={product.name}
          label={`Product photo ${index + 1}`}
          className="aspect-[4/5]"
          imgClassName="pc-shift transition-transform duration-[1100ms] ease-brand group-hover:scale-[1.07]"
          imgStyle={product.cardShift ? ({ '--card-shift': `${product.cardShift}%` } as CSSProperties) : undefined}
        />

        <div className="pc-info pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 bg-gradient-to-t from-ink from-55% to-transparent px-6 pt-7 pb-6">
          <div>
            <h3 className="pc-title font-serif text-[30px] leading-[1.05] font-semibold">{product.name}</h3>
            <p lang="te" className="te-name mt-1 text-[15px] text-soft">{product.teluguName}</p>
          </div>
          <div className="pc-meta flex items-center justify-between">
            <span className="pc-price text-[19px] font-bold">
              {formatPrice(product.price)}
              <span className="pc-size ml-2 text-[13px] font-medium text-soft">· {jarOptions(product)[0].label}</span>
            </span>
            <HeatScale level={product.heat} />
          </div>
          <div className="pc-more grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-brand group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
            <div className="flex flex-col gap-3 overflow-hidden">
              <p className="pc-desc mt-1.5 text-[13px] leading-relaxed text-soft">{product.shortDescription}</p>
              <div className="pc-actions pointer-events-auto relative z-10 grid grid-cols-[1fr_auto] gap-2">
                {soldOut ? (
                  <span className="inline-flex items-center justify-center rounded-full border border-line px-4 py-3 text-sm font-semibold text-mute">Out of stock</span>
                ) : (
                  <button
                    type="button"
                    onClick={add}
                    aria-label={`Add ${product.name} to cart`}
                    className={`card-add inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#feeee1] transition-colors duration-300 ${added ? 'is-added bg-burgundy' : 'bg-crimson-hi hover:bg-[#c0141e]'}`}
                  >
                    <span aria-live="polite" className="pc-add-long">{added ? '✓ Added to cart' : 'Add to cart'}</span>
                    <span aria-hidden="true" className="pc-add-short hidden">{added ? '✓ Added' : '+ Add'}</span>
                  </button>
                )}
                <Link to={href} className="pc-details fx-line inline-flex items-center justify-center rounded-full border border-line-2 px-4 py-3 text-sm font-semibold" aria-hidden="true" tabIndex={-1}>
                  Details <span className="ml-1.5">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
