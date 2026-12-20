import { useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { StatusPill } from '../components/profile/DirectOrdersList'
import { formatDate, smallBtn, useToast } from '../components/profile/helpers'
import '../components/profile/profile.css'
import { Toast } from '../components/profile/Toast'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { formatPrice } from '../data/products'
import { STATUSES, markPaid, setOrderStatus, useAllOrders, useIsOwner, type DirectOrder, type OrderStatus } from '../orders/directOrders'

const select =
  'h-11 rounded-full border border-line-2 bg-charcoal px-4 text-sm font-semibold focus:border-crimson-hi focus:outline-none'

function OwnerOrder({ o, onToast }: { o: DirectOrder; onToast: (t: string) => void }) {
  const [next, setNext] = useState<OrderStatus>(o.status)
  const [saving, setSaving] = useState(false)

  const [paying, setPaying] = useState(false)
  const cod = o.payment === 'cod'
  const paid = o.paymentStatus === 'paid' || o.paymentStatus === 'paid-demo'

  const collect = async () => {
    if (!window.confirm(`Mark #${o.ref} as paid? Only do this once the cash has been collected.`)) return
    setPaying(true)
    try {
      await markPaid(o)
      onToast(`#${o.ref} is marked as paid. The customer has been notified.`)
    } catch {
      onToast('The payment could not be saved. Please try again.')
    }
    setPaying(false)
  }

  const save = async () => {
    if (next === o.status) return
    setSaving(true)
    try {
      await setOrderStatus(o, next)
      onToast(`#${o.ref} is now “${STATUSES.find((s) => s.id === next)?.label}”. The customer has been notified.`)
    } catch {
      onToast('The status could not be saved. Please try again.')
      setNext(o.status)
    }
    setSaving(false)
  }

  return (
    <li className="pf-order bg-charcoal p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-semibold">#{o.ref}</p>
          <p className="text-xs text-mute">{formatDate(o.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="co-demo" data-paid={paid}>
            {cod ? 'COD' : o.payment === 'online-demo' ? 'Online (demo)' : 'Payment: CSR'}
            {' · '}
            {paid ? 'Paid' : cod ? 'Due' : 'Unpaid'}
          </span>
          <StatusPill status={o.status} />
        </div>
      </div>

      <div className="mt-5 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
        <div className="text-sm">
          <p className="text-[11px] tracking-[1.5px] text-mute uppercase">Customer</p>
          <p className="mt-1 font-semibold">{o.customer.name}</p>
          <p>
            <a href={`tel:${o.customer.phone.replace(/[^\d+]/g, '')}`} className="border-b border-crimson-hi">
              {o.customer.phone}
            </a>
            {o.email && <span className="text-soft"> · {o.email}</span>}
          </p>
          <p className="mt-2 text-soft">
            {o.customer.address}, {o.customer.city}
            {o.customer.state ? `, ${o.customer.state}` : ''} – {o.customer.pincode}
          </p>
          {o.customer.notes && <p className="mt-2 text-soft">Instructions: {o.customer.notes}</p>}
        </div>
        <div className="text-sm">
          <ul className="flex flex-col gap-1.5">
            {o.lines.map((l) => (
              <li key={l.slug} className="flex justify-between gap-4">
                <span>
                  {l.name} {l.size && <span className="text-soft">({l.size})</span>} <span className="text-soft">× {l.qty}</span>
                </span>
                <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between border-t border-line pt-2 font-semibold">
            <span>{o.deliveryCharge === null ? 'Total (delivery not set)' : 'Total'}</span>
            <span className="tabular-nums">{formatPrice(o.total)}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <label className="text-xs tracking-[1.5px] text-mute uppercase" htmlFor={`st-${o.ref}`}>
          Status
        </label>
        <select id={`st-${o.ref}`} value={next} onChange={(e) => setNext(e.target.value as OrderStatus)} className={select} disabled={saving}>
          {STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={save} disabled={saving || next === o.status} className={`${smallBtn} disabled:opacity-40`}>
          {saving ? 'Saving…' : 'Update status'}
        </button>
        {cod && !paid && (
          <button type="button" onClick={collect} disabled={paying} className={`${smallBtn} sm:ml-auto disabled:opacity-40`}>
            {paying ? 'Saving…' : 'Mark as paid (cash collected)'}
          </button>
        )}
      </div>
    </li>
  )
}

/** For CSR owners: every direct order, with status updates that notify the customer. */
export default function OwnerOrdersPage() {
  const { user } = useAuth()
  const { owner, checking } = useIsOwner(user?.uid)
  const { orders, loading, error } = useAllOrders(owner)
  const [filter, setFilter] = useState<'all' | OrderStatus>('all')
  const [toast, setToast] = useToast()
  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  return (
    <>
      <PageHeader compact eyebrow="CSR owners" title={<>Customer <em className="font-medium">orders</em></>} intro="Orders placed on the website. Change a status only when it has really happened: the customer is notified each time." />

      <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
        <Container className="max-w-[1040px]">
          {checking ? (
            <p className="text-sm text-soft">Checking access…</p>
          ) : !owner ? (
            <p className="pf-empty px-6 py-5 text-sm text-soft">This page is only for CSR owners.</p>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {(['all', ...STATUSES.map((s) => s.id)] as const).map((id) => {
                  const n = id === 'all' ? orders.length : orders.filter((o) => o.status === id).length
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFilter(id)}
                      aria-pressed={filter === id}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${filter === id ? 'border-crimson-hi bg-crimson-hi text-[#feeee1]' : 'border-line-2'}`}
                    >
                      {id === 'all' ? 'All' : STATUSES.find((s) => s.id === id)?.label} ({n})
                    </button>
                  )
                })}
              </div>
              {loading && <p className="text-sm text-soft">Loading orders…</p>}
              {error && <p role="alert" className="pf-empty px-6 py-5 text-sm text-soft">{error}</p>}
              {!loading && !error && shown.length === 0 && <p className="pf-empty px-6 py-5 text-sm text-soft">No orders here.</p>}
              <ul className="flex flex-col gap-4">
                {shown.map((o) => (
                  <OwnerOrder key={o.ref} o={o} onToast={setToast} />
                ))}
              </ul>
            </>
          )}
        </Container>
      </section>
      <Toast text={toast} />
    </>
  )
}
