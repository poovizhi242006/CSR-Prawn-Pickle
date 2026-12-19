import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { jarCount, useToast } from '../components/profile/helpers'
import { OrdersList } from '../components/profile/OrdersList'
import { Toast } from '../components/profile/Toast'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { loadOrders } from '../orders/savedDetails'

export default function OrdersPage() {
  const { user } = useAuth()
  const [orders] = useState(() => (user ? loadOrders(user.uid) : []))
  const [toast, setToast] = useToast()

  const jars = orders.reduce((n, o) => n + jarCount(o), 0)

  return (
    <>
      <PageHeader
        eyebrow="My orders"
        title={
          <>
            Your <em className="font-medium">orders</em>
          </>
        }
        intro="Every order you’ve sent to CSR on WhatsApp from this device, ready to view or order again."
      />

      <section className="py-14 sm:py-20">
        <Container className="max-w-[1040px]">
          {orders.length > 0 && (
            <div className="rise-in mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
              <p className="text-sm text-soft">
                <span className="font-serif text-3xl font-semibold text-white">{orders.length}</span> {orders.length === 1 ? 'order' : 'orders'} ·{' '}
                {jars} {jars === 1 ? 'jar' : 'jars'}
              </p>
              <Link to="/collection" className="border-b border-crimson-hi pb-0.5 text-sm font-semibold">
                Browse the collection
              </Link>
            </div>
          )}

          <div className="rise-in" style={{ animationDelay: '80ms' }}>
            <OrdersList orders={orders} onToast={setToast} />
          </div>

          <div className="pf-empty mt-10 flex gap-4 p-6">
            <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-crimson-hi" />
            <p className="text-sm text-soft">
              These are orders sent from this device. CSR confirms price, availability and delivery with you on WhatsApp, so each order shows “Sent on
              WhatsApp”, not live tracking. Status updates and order history on every device need an online database, which isn’t switched on yet.
            </p>
          </div>
        </Container>
      </section>

      <Toast text={toast} />
    </>
  )
}
