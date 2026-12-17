import { useRef, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice, type Product } from '../../data/products'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { HeatScale } from '../ui/HeatScale'
import { AvailabilityBadge } from './AvailabilityBadge'
import { ProductImage } from './ProductImage'

type ProductCardProps = {
  product: Product
  /** Position in the list, shown as 01, 02… */
  index: number
}

/** The approved collection card: 3D tilt and photo zoom on hover, details slide up. */
export function ProductCard({ product, index }: ProductCardProps) {
  const inner = useRef<HTMLAnchorElement>(null)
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
    <article className="group [perspective:900px]" onPointerMove={onMove} onPointerLeave={onLeave}>
      <Link
        ref={inner}
        to={href}
        aria-label={`${product.name}, ${formatPrice(product.price)}, view details`}
        className="relative block overflow-hidden rounded-[22px] border border-line bg-charcoal transition-[transform,border-color,box-shadow] duration-500 ease-brand group-hover:border-burgundy group-hover:shadow-[0_30px_60px_rgba(0,0,0,0.5),0_0_0_1px_rgba(181,18,27,0.25)]"
      >
        <span className="absolute top-[18px] left-5 z-10 font-serif text-[15px] text-soft">
          {String(index + 1).padStart(2, '0')}
        </span>
        <AvailabilityBadge value={product.availability} className="absolute top-4 right-4 z-10" />

        <ProductImage
          src={product.images[0]}
          alt={product.name}
          label={`Product photo ${index + 1}`}
          className="aspect-[4/5]"
          imgClassName="transition-transform duration-[1100ms] ease-brand group-hover:scale-[1.07]"
        />

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 bg-gradient-to-t from-ink from-55% to-transparent px-6 pt-7 pb-6">
          <h3 className="font-serif text-[30px] leading-[1.05] font-semibold">{product.name}</h3>
          <div className="flex items-center justify-between">
            <span className="text-[19px] font-bold">{formatPrice(product.price)}</span>
            <HeatScale level={product.heat} />
          </div>
          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-brand group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
            <div className="flex flex-col gap-3 overflow-hidden">
              <p className="mt-1.5 text-[13px] leading-relaxed text-soft">{product.shortDescription}</p>
              <span className="inline-flex w-full items-center justify-center rounded-full bg-crimson-hi px-4 py-3 text-sm font-semibold transition-colors group-hover:bg-[#c0141e]">
                View details <span aria-hidden="true" className="ml-2">→</span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}
