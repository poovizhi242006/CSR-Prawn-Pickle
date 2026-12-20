import { DELIVERY_CHARGE } from '../data/site'
import type { ReactNode } from 'react'
import type { CartLine } from '../cart/useCart'
import { formatPrice } from '../data/products'

type Props = { lines: CartLine[]; count: number; subtotal: number | null; compact?: boolean; totalLabel?: string; children?: ReactNode }

/** The crimson-edged summary card used on the cart and checkout pages. */
export function OrderSummary({ lines, count, subtotal, compact, totalLabel = 'Estimated subtotal', children }: Props) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-crimson/60 bg-charcoal p-7 shadow-[0_30px_80px_-30px_rgba(139,0,0,0.45)]">
      <div aria-hidden="true" className="theme-glow pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(181,18,27,0.22),transparent_65%)]" />
      <h2 className="relative font-serif text-3xl font-semibold">Your order</h2>

      {compact && (
        <ul className="relative mt-5 flex flex-col gap-2 text-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-4">
              <span className="min-w-0 text-soft">
                {l.product.name} <span className="text-mute">({l.jar.label}) × {l.qty}</span>
              </span>
              <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
      )}

      <dl className="relative mt-6 flex flex-col gap-3 border-t border-line pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-soft">Jars</dt>
          <dd className="tabular-nums">{count}</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-soft">{totalLabel}</dt>
          <dd className="font-serif text-3xl font-semibold tabular-nums">{subtotal === null ? '₹[SUBTOTAL]' : formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-soft">Delivery charge</dt>
          <dd className="text-right text-soft">{DELIVERY_CHARGE === null ? 'Confirmed by CSR' : formatPrice(DELIVERY_CHARGE)}</dd>
        </div>
      </dl>
      <p className="relative mt-4 rounded-2xl border border-line bg-ink/60 px-4 py-3 text-xs leading-relaxed text-soft">
        This is an estimate. CSR confirms the final price, availability and delivery with you. No payment is taken on this website.
      </p>
      {children && <div className="relative mt-6 flex flex-col gap-4">{children}</div>}
    </div>
  )
}
