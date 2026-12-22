import type { ReactNode } from 'react'
import { ThemeSwitch } from '../../theme/ThemeSwitch'
import { Segmented } from '../ui/Segmented'
import { setOrderPrefs, useOrderPrefs, type OrderMethod } from '../../orders/orderPrefs'
import type { PaymentMethod } from '../../orders/directOrders'
import { DIRECT_ORDERS } from '../../data/site'
import './profile.css'

const icon = (d: ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const Palette = icon(
  <>
    <path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.3 1.3-2.4-.8-1.2 0-2.6 1.4-2.6H17a4 4 0 0 0 4-4c0-5-4-9-9-9z" />
    <circle cx="7.5" cy="11" r="1.2" />
    <circle cx="10.5" cy="7" r="1.2" />
    <circle cx="15" cy="7.5" r="1.2" />
  </>,
)
const Bell = icon(
  <>
    <path d="M6 9a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </>,
)
const Basket = icon(
  <>
    <path d="M4 9h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z" />
    <path d="M8.5 9 12 4l3.5 5" />
    <path d="M9.5 13v3M14.5 13v3" />
  </>,
)
/* A chat bubble, a quiet nod to WhatsApp, drawn in crimson. */
const Chat = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z" />
    <path d="M8.5 10.5h7M8.5 13.5h4.5" />
  </svg>
)

function Card({ ico, title, text, children, wide = false }: { ico: ReactNode; title: string; text: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`pf-pref ${wide ? 'md:col-span-2' : ''}`}>
      <div className="flex items-center gap-4">
        <span className="pf-icon">{ico}</span>
        <h3 className="font-serif text-[26px] leading-tight font-semibold">{title}</h3>
      </div>
      <p className="text-[15px] leading-relaxed text-soft md:min-h-[49px]">{text}</p>
      <div className="mt-1">{children}</div>
    </div>
  )
}

/** Appearance, ordering and notifications. Only what the site really supports. */
export function Preferences() {
  const prefs = useOrderPrefs()
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card ico={Palette} title="Appearance" text="Choose how CSR Prawn Pickle looks on your device.">
        <ThemeSwitch />
      </Card>

      <Card ico={Bell} title="Notifications" text="Stay informed about your prawn pickle orders.">
        {DIRECT_ORDERS && (
        <div className="pf-info mb-3">
          <span className="pf-info-icon">{Bell}</span>
          <p className="text-[14px] leading-relaxed text-soft">
            <strong className="font-semibold text-white">Website orders:</strong> the bell at the top and My Orders show each step as CSR accepts, prepares, sends out and
            delivers your jars.
          </p>
        </div>
        )}
        <div className="pf-info">
          <span className="pf-info-icon">{Chat}</span>
          <p className="text-[14px] leading-relaxed text-soft">
            <strong className="font-semibold text-white">WhatsApp orders:</strong> CSR confirms and shares updates with you directly on WhatsApp.
          </p>
        </div>
      </Card>

      {DIRECT_ORDERS && (
      <Card ico={Basket} title="Ordering" text="Your usual way to order. Checkout opens with these ready, and you can still change them there." wide>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-mute uppercase">Order with</p>
            <Segmented<OrderMethod>
              label="Preferred way to order"
              options={[
                { value: 'direct', label: 'Place Order' },
                { value: 'whatsapp', label: 'WhatsApp' },
              ]}
              value={prefs.method}
              onChange={(method) => setOrderPrefs({ method })}
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-mute uppercase">Pay with</p>
            <Segmented<PaymentMethod>
              label="Preferred payment"
              options={[
                { value: 'cod', label: 'Cash on Delivery' },
                { value: 'online-demo', label: 'Online (demo)' },
              ]}
              value={prefs.payment}
              onChange={(payment) => setOrderPrefs({ payment })}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-mute">Saved on this device.</p>
      </Card>
      )}
    </div>
  )
}
