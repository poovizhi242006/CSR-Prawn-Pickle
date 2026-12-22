import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { DirectOrdersList } from '../components/profile/DirectOrdersList'
import { useToast } from '../components/profile/helpers'
import { OrdersList } from '../components/profile/OrdersList'
import { Toast } from '../components/profile/Toast'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { useMyOrders } from '../orders/directOrders'
import { loadOrders } from '../orders/savedDetails'
import { ACCOUNTS, DEVICE_ID, DIRECT_ORDERS } from '../data/site'

export default function OrdersPage() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const focus = params.get('order') ?? undefined
  const { orders, loading, error } = useMyOrders(DIRECT_ORDERS ? user?.uid : undefined)
  const [sent] = useState(() => (ACCOUNTS ? (user ? loadOrders(user.uid) : []) : loadOrders(DEVICE_ID)))
  const [toast, setToast] = useToast()
  const nothing = !loading && !error && orders.length === 0 && sent.length === 0

  return (
    <>
      <PageHeader
        eyebrow="My orders"
        title={
          <>
            Your <em className="font-medium">orders</em>
          </>
        }
        intro={DIRECT_ORDERS ? 'Every order you’ve placed, with the latest status from CSR.' : 'Orders you sent to CSR on WhatsApp from this device. CSR confirms each one and shares updates in the chat.'}
      />

      <section className="py-14 sm:py-20">
        <Container className="max-w-[1040px]">
          {DIRECT_ORDERS && !nothing && (
            <div className="rise-in mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
              <p className="text-sm text-soft">
                <span className="font-serif text-3xl font-semibold text-white [font-variant-numeric:lining-nums]">{orders.length}</span> {orders.length === 1 ? 'order' : 'orders'} placed on the
                website
              </p>
              <Link to="/#collection" className="border-b border-crimson-hi pb-0.5 text-sm font-semibold">
                Browse the collection
              </Link>
            </div>
          )}

          {loading && (
            <div className="flex flex-col gap-4" aria-live="polite">
              <span className="sr-only">Loading your orders…</span>
              {[0, 1].map((i) => (
                <div key={i} className="h-[92px] animate-pulse rounded-[20px] border border-line bg-charcoal" />
              ))}
            </div>
          )}
          {error && (
            <p role="alert" className="pf-empty px-6 py-5 text-sm text-soft">
              {error}
            </p>
          )}

          {nothing ? (
            <OrdersList orders={[]} onToast={setToast} />
          ) : (
            orders.length > 0 && (
              <div className="rise-in" style={{ animationDelay: '80ms' }}>
                <DirectOrdersList orders={orders} focus={focus} onToast={setToast} />
              </div>
            )
          )}

          {sent.length > 0 && (
            <div className="mt-14">
              <h2 className="font-serif text-3xl font-semibold">Sent on WhatsApp</h2>
              <p className="mt-2 mb-6 max-w-2xl text-sm text-soft">
                Orders you sent as a WhatsApp message from this device. CSR confirms these on WhatsApp, so they have no status here.
              </p>
              <OrdersList orders={sent} onToast={setToast} />
            </div>
          )}
        </Container>
      </section>

      <Toast text={toast} />
    </>
  )
}
