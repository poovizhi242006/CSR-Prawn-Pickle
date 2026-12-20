import { useEffect, useState } from 'react'
import { cartStore } from '../../cart/cartStore'
import { formatPrice, getProductBySlug, jarIdFor } from '../../data/products'
import { STATUSES, paymentText, statusInfo, type DirectOrder } from '../../orders/directOrders'
import { formatDate, smallBtn } from './helpers'
import './profile.css'

const FLOW = STATUSES.filter((s) => s.id !== 'cancelled')

export function StatusPill({ status }: { status: string }) {
  const info = statusInfo(status)
  return (
    <span className="pf-status whitespace-nowrap" data-status={info.id}>
      {info.label}
    </span>
  )
}

/** Progress through the statuses CSR has actually set. Nothing moves on by itself. */
function Timeline({ status }: { status: DirectOrder['status'] }) {
  if (status === 'cancelled') return <p className="text-sm text-soft">This order was cancelled by CSR.</p>
  const at = FLOW.findIndex((s) => s.id === status)
  return (
    <ol className="pf-timeline" aria-label="Order status">
      {FLOW.map((s, i) => (
        <li key={s.id} data-done={i <= at} aria-current={i === at ? 'step' : undefined}>
          <span className="dot" aria-hidden="true" />
          <span className="label">{s.label}</span>
        </li>
      ))}
    </ol>
  )
}

/** Orders placed on the website, saved in the account. */
export function DirectOrdersList({ orders, focus, onToast }: { orders: DirectOrder[]; focus?: string; onToast: (text: string) => void }) {
  const [openOrder, setOpenOrder] = useState<string | null>(focus ?? null)

  // Opened from the confirmation screen or a notification: bring that order into view.
  useEffect(() => {
    if (!focus) return
    const el = document.getElementById(`order-${focus}`)
    el?.scrollIntoView({ behavior: 'instant', block: 'center' })
  }, [focus, orders.length])

  const orderAgain = (o: DirectOrder) => {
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

  return (
    <ul className="flex flex-col gap-4">
      {orders.map((o) => {
        const open = openOrder === o.ref
        const names = o.lines.map((l) => l.name)
        return (
          <li key={o.ref} id={`order-${o.ref}`} className="pf-order bg-charcoal" data-open={open} data-focus={focus === o.ref}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 p-5 sm:grid-cols-[200px_1fr_auto] sm:items-center sm:p-6">
              <div>
                <p className="text-[11px] tracking-[1.5px] text-mute uppercase">Order ID</p>
                <p className="font-semibold whitespace-nowrap">#{o.ref}</p>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] tracking-[1.5px] text-mute uppercase">{formatDate(o.createdAt)}</p>
                <p className="truncate">
                  {names[0]}
                  {names.length > 1 && <span className="text-soft"> +{names.length - 1} more</span>}
                  <span className="text-soft"> · {o.total === null ? 'Total to be confirmed' : formatPrice(o.total)}</span>
                </p>
              </div>
              <div className="flex items-center justify-between gap-5">
                <StatusPill status={o.status} />
                <button type="button" onClick={() => setOpenOrder(open ? null : o.ref)} aria-expanded={open} className={`${smallBtn} whitespace-nowrap`}>
                  {open ? 'Hide details' : 'View Details'}
                </button>
              </div>
            </div>
            <div className="pf-order-body">
              <div>
                <div className="mx-5 grid gap-6 border-t border-line pt-5 pb-6 sm:mx-6 md:grid-cols-[1.2fr_1fr]">
                  <div>
                    <ul className="flex flex-col gap-2 text-sm">
                      {o.lines.map((l) => (
                        <li key={l.slug} className="flex justify-between gap-4">
                          <span>
                            {l.name} <span className="text-soft">{l.size ? `(${l.size}) ` : ''}× {l.qty}</span>
                            <span className="block text-xs text-mute">{formatPrice(l.unitPrice)} each</span>
                          </span>
                          <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
                        </li>
                      ))}
                    </ul>
                    <dl className="mt-3 flex flex-col gap-1.5 border-t border-line pt-3 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-soft">Subtotal</dt>
                        <dd className="tabular-nums">{formatPrice(o.subtotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-soft">Delivery</dt>
                        <dd>{o.deliveryCharge === null ? 'Confirmed by CSR' : formatPrice(o.deliveryCharge)}</dd>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <dt>{o.deliveryCharge === null ? 'Estimated total' : 'Total'}</dt>
                        <dd className="tabular-nums">{o.total === null ? 'To be confirmed' : formatPrice(o.total)}</dd>
                      </div>
                      <div className="mt-1 flex justify-between gap-4">
                        <dt className="text-soft">Payment</dt>
                        <dd className={`text-right ${o.paymentStatus === 'paid' ? 'font-semibold text-[#2e7d4f]' : ''}`}>{paymentText(o.payment, o.paymentStatus, o.total)}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="flex flex-col gap-5">
                    <Timeline status={o.status} />
                    <div className="text-sm">
                      <p className="text-[11px] tracking-[1.5px] text-mute uppercase">Delivering to</p>
                      <p className="mt-1">
                        {o.customer.name} · {o.customer.phone}
                        <br />
                        <span className="text-soft">
                          {o.customer.address}, {o.customer.city}
                          {o.customer.state ? `, ${o.customer.state}` : ''} – {o.customer.pincode}
                        </span>
                      </p>
                      <p className="mt-2 text-xs text-mute">
                        Placed {formatDate(o.createdAt, true)}
                        {o.updatedAt && o.updatedAt !== o.createdAt ? ` · Updated ${formatDate(o.updatedAt, true)}` : ''}
                      </p>
                    </div>
                    <div>
                      <button type="button" onClick={() => orderAgain(o)} className={smallBtn}>
                        Order again
                      </button>
                    </div>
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
