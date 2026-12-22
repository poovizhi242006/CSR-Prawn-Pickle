import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { AuthUser } from '../../auth/context'
import { useAuth } from '../../auth/useAuth'
import { useIsOwner, useMyOrders } from '../../orders/directOrders'
import { useNotifications } from '../../orders/notifications'
import { loadOrders } from '../../orders/savedDetails'
import { DIRECT_ORDERS } from '../../data/site'

const icon = (d: ReactNode) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const ICONS = {
  orders: icon(<><path d="M8 3h8v3H8z" /><path d="M7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9z" /><path d="M6 12h12" /></>),
  profile: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  address: icon(<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
  bell: icon(<><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>),
  owner: icon(<><path d="M4 6h16M4 12h16M4 18h10" /></>),
  settings: icon(<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></>),
  signout: icon(<><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></>),
}

/** The avatar in the navbar: opens a small menu with orders, profile, address and sign out. */
export function AccountMenu({ user, onNavigate }: { user: AuthUser; onNavigate?: () => void }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  // WhatsApp-only: no website orders or notifications to fetch; the count is the orders sent from this device.
  const live = DIRECT_ORDERS ? user.uid : undefined
  const placed = useMyOrders(live).orders.length
  const [sentCount] = useState(() => (DIRECT_ORDERS ? 0 : loadOrders(user.uid).length))
  const orderCount = DIRECT_ORDERS ? placed : sentCount
  const { unread } = useNotifications(live)
  const { owner } = useIsOwner(live)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  const initial = (user.displayName || user.email || '?').trim().charAt(0).toUpperCase()

  // Close on outside click and Escape (links close it on click).
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const toggle = () => {
    setOpen((o) => !o)
    onNavigate?.()
  }

  const onSignOut = async () => {
    setOpen(false)
    await signOut()
    navigate('/', { replace: true })
  }

  const item = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-deep hover:text-blush focus-visible:bg-deep'

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `My account, ${unread} unread notifications` : 'My account'}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="account-menu"
        className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-crimson font-serif text-lg font-semibold text-[#feeee1] shadow-[0_0_0_1px_var(--color-crimson-hi)] transition-shadow duration-300 hover:shadow-[0_0_0_2px_var(--color-crimson-hi)]"
      >
        {/* Always the CSR-style initial: Google's default pictures come in colours outside the brand. */}
        {initial}
      </button>
      {/* Phones have no bell in the bar: a dot on the avatar says there's something unread. */}
      {unread > 0 && (
        <span aria-hidden="true" className="pointer-events-none absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-ink bg-crimson-hi sm:hidden" />
      )}

      {open && (
        <div id="account-menu" className="acct-menu absolute top-[calc(100%+12px)] right-0 w-[272px] rounded-[22px] border border-line bg-charcoal p-2">
          <div className="border-b border-line px-3 pt-2 pb-3">
            <p className="text-[10px] font-bold tracking-[2.5px] text-blush">CSR MEMBER</p>
            <p className="mt-1 truncate font-serif text-xl font-semibold">{user.displayName || 'Your account'}</p>
            <p className="truncate text-xs text-soft">{user.email}</p>
          </div>
          <nav aria-label="Account" className="flex flex-col py-2">
            <Link to="/orders" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.orders}</span>
              My orders
              {orderCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold text-[#feeee1]">{orderCount}</span>
              )}
            </Link>
            {DIRECT_ORDERS && (
            <Link to="/notifications" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.bell}</span>
              Notifications
              {unread > 0 && <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold text-[#feeee1]">{unread}</span>}
            </Link>
            )}
            <Link to="/profile" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.profile}</span>
              My profile
            </Link>
            <Link to="/profile#delivery" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.address}</span>
              Delivery address
            </Link>
            <Link to="/profile#settings" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.settings}</span>
              Settings
            </Link>
            {owner && (
              <Link to="/owner/orders" onClick={() => setOpen(false)} className={item}>
                <span className="text-crimson-hi">{ICONS.owner}</span>
                Owner: customer orders
              </Link>
            )}
          </nav>
          <div className="border-t border-line pt-2">
            <button type="button" onClick={onSignOut} className={item}>
              <span className="text-crimson-hi">{ICONS.signout}</span>
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
