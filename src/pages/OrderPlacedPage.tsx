import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { formatDate } from '../components/profile/helpers'
import { formatPrice } from '../data/products'
import { paymentText, useOrder } from '../orders/directOrders'
import '../orders/orderPlaced.css'

/**
 * Full-screen confirmation, shown after a direct order is saved.
 * The order is read back from Firestore, so this only celebrates an order that really exists.
 */
export default function OrderPlacedPage() {
  const { ref } = useParams()
  const { user } = useAuth()
  const { order, loading, error } = useOrder(ref)
  const heading = useRef<HTMLHeadingElement>(null)
  const found = !!order && order.uid === user?.uid

  // Covers the whole screen: no page scroll behind it.
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (found) heading.current?.focus({ preventScroll: true })
  }, [found])

  return (
    <div className="op-screen" role="region" aria-label="Order confirmation">
      <div className="op-glow" aria-hidden="true" />

      {loading ? (
        <div className="op-wait" aria-live="polite">
          <span className="op-wait-seal">CSR</span>
          <span className="sr-only">Loading your order…</span>
        </div>
      ) : !found ? (
        <div className="op-body">
          <h1 className="op-title">We couldn’t find this order</h1>
          <p className="op-sub">{error || 'It may belong to another account, or the link is incomplete.'}</p>
          <div className="op-actions">
            <Link to="/orders" className="op-btn op-btn-solid">
              My orders
            </Link>
            <Link to="/#collection" className="op-btn op-btn-line">
              Continue Exploring
            </Link>
          </div>
        </div>
      ) : (
        <div className="op-body">
          <div className="op-emblem" aria-hidden="true">
            <span className="op-ring" />
            <span className="op-ring op-ring-2" />
            <svg className="op-seal" viewBox="0 0 200 200">
              <defs>
                <path id="op-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
              </defs>
              <circle cx="100" cy="100" r="96" className="op-seal-disc" />
              <circle cx="100" cy="100" r="88" className="op-seal-line" />
              <circle cx="100" cy="100" r="58" className="op-seal-line op-seal-dash" />
              <text className="op-seal-ring-text" textLength="462" lengthAdjust="spacing">
                <textPath href="#op-circle" startOffset="0">
                  CSR NON VEG PICKLE · ORDER PLACED · CSR NON VEG PICKLE · ORDER PLACED ·
                </textPath>
              </text>
              <text x="100" y="112" textAnchor="middle" className="op-seal-csr">
                CSR
              </text>
            </svg>
            <span className="op-check">
              <svg viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>

          <h1 ref={heading} tabIndex={-1} className="op-title op-in" style={{ animationDelay: '1.35s' }}>
            Your order is <em>placed!</em>
          </h1>
          <p className="op-sub op-in" style={{ animationDelay: '1.5s' }}>
            Something delicious is on its way.
          </p>

          <dl className="op-facts op-in" style={{ animationDelay: '1.65s' }}>
            <div>
              <dt>Order ID</dt>
              <dd>#{order.ref}</dd>
            </div>
            <div>
              <dt>Order date</dt>
              <dd>{formatDate(order.createdAt, true)}</dd>
            </div>
            <div>
              <dt>Estimated total</dt>
              <dd>{order.total === null ? 'To be confirmed' : formatPrice(order.total)}</dd>
            </div>
          </dl>
          <ul className="op-items op-in" style={{ animationDelay: '1.72s' }} aria-label="Your order">
            {order.lines.map((l) => (
              <li key={l.slug}>
                <span>
                  {l.name} <span className="op-dim">× {l.qty}</span>
                </span>
                <span>{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
            <li className="op-pay">
              <span className="op-dim">Payment</span>
              <span>{paymentText(order.payment, order.paymentStatus, order.total)}</span>
            </li>
          </ul>
          <p className="op-note op-in" style={{ animationDelay: '1.8s' }}>
            {order.deliveryCharge === null ? 'Delivery charge is confirmed by CSR. ' : ''}
            We’ll notify you here when your order’s status changes.
          </p>

          <div className="op-actions op-in" style={{ animationDelay: '1.85s' }}>
            <Link to={`/orders?order=${encodeURIComponent(order.ref)}`} className="op-btn op-btn-solid">
              View My Order
            </Link>
            <Link to="/#collection" className="op-btn op-btn-line">
              Continue Exploring
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
