import { useState } from 'react'
import { cartStore } from '../../cart/cartStore'
import { formatPrice, getProductBySlug, jarIdFor } from '../../data/products'
import type { SavedOrder } from '../../orders/savedDetails'
import { ButtonLink } from '../ui/Button'
import { Seal } from '../ui/Seal'
import { formatDate, jarCount, smallBtn } from './helpers'
import './profile.css'

/** Orders sent on WhatsApp from this device, each one opening to its items. */
export function OrdersList({ orders, onToast }: { orders: SavedOrder[]; onToast: (text: string) => void }) {
  const [openOrder, setOpenOrder] = useState<string | null>(orders[0]?.ref ?? null)

  const orderAgain = (o: SavedOrder) => {
    let added = 0
    for (const l of o.lines) {
      const p = getProductBySlug(l.slug)
      if (p && p.availability !== 'out-of-stock') {
        cartStore.add(l.slug, jarIdFor(l.size), l.qty)
        added++
      }
    }
    onToast(added ? 'Added to your cart.' : 'These jars are not available right now.')
  }

  if (orders.length === 0) {
    return (
      <div className="pf-empty flex flex-col items-center gap-5 px-6 py-14 text-center">
        <Seal size={64} variant="solid" />
        <p className="max-w-sm font-serif text-[26px] leading-snug font-semibold">
          No orders yet. Your next delicious discovery is <em className="font-medium text-blush">waiting!</em>
        </p>
        <ButtonLink to="/#collection" arrow>
          Explore the collection
        </ButtonLink>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-4">
      {orders.map((o) => {
        const open = openOrder === o.ref
        const qty = jarCount(o)
        const first = o.lines[0]?.name ?? 'Order'
        return (
          <li key={o.ref} className="pf-order bg-charcoal" data-open={open}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 p-5 sm:grid-cols-[210px_1fr_auto] sm:items-center sm:p-6">
              <div>
                <p className="text-[11px] tracking-[1.5px] text-mute uppercase">Order</p>
                <p className="font-semibold whitespace-nowrap">{o.ref}</p>
              </div>
              <div>
                <p className="text-[11px] tracking-[1.5px] text-mute uppercase">{formatDate(o.createdAt)}</p>
                <p>
                  {first}
                  {o.lines.length > 1 && <span className="text-soft"> +{o.lines.length - 1} more</span>}
                  <span className="text-soft">
                    {' '}
                    · {qty} {qty === 1 ? 'jar' : 'jars'}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between gap-5">
                <span className="pf-status whitespace-nowrap text-blush" title="CSR confirms price, availability and delivery on WhatsApp">
                  Sent on WhatsApp
                </span>
                <button type="button" onClick={() => setOpenOrder(open ? null : o.ref)} aria-expanded={open} className={`${smallBtn} whitespace-nowrap`}>
                  {open ? 'Hide' : 'View order'}
                </button>
              </div>
            </div>
            <div className="pf-order-body">
              <div>
                <div className="mx-5 border-t border-line pt-4 pb-5 sm:mx-6">
                  <ul className="flex flex-col gap-2 text-sm">
                    {o.lines.map((l) => (
                      <li key={l.slug} className="flex justify-between gap-4">
                        <span>
                          {l.name}{' '}
                          <span className="text-soft">
                            {l.size && /^\s*\[.*\]\s*$/.test(l.size) === false ? `(${l.size}) ` : ''}× {l.qty}
                          </span>
                        </span>
                        <span>{formatPrice(l.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm font-semibold">
                    <span>Estimated subtotal</span>
                    <span>{o.subtotal === null ? 'To be confirmed' : formatPrice(o.subtotal)}</span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={() => orderAgain(o)} className={smallBtn}>
                      Order again
                    </button>
                    <a href={o.url} target="_blank" rel="noopener noreferrer" className={smallBtn}>
                      Open WhatsApp message
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
