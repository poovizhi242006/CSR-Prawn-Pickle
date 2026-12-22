import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DEVICE_ID } from '../../data/site'
import { loadOrders } from '../../orders/savedDetails'

const icon = (d: ReactNode) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const ICONS = {
  orders: icon(<><path d="M8 3h8v3H8z" /><path d="M7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9z" /><path d="M6 12h12" /></>),
  address: icon(<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
  settings: icon(<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></>),
}
const item = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-deep hover:text-blush focus-visible:bg-deep'

/**
 * Without customer accounts (ACCOUNTS off): the button in the navbar where the avatar used to be.
 * A small menu: the orders sent from this device, the saved delivery address and the settings (theme).
 */
export function SiteMenu({ buttonClass, onNavigate }: { buttonClass: string; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false)
  const [orders, setOrders] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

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
    if (!open) setOrders(loadOrders(DEVICE_ID).length)
    setOpen((o) => !o)
    onNavigate?.()
  }

  return (
    <div ref={root} className="relative">
      <button ref={button} type="button" onClick={toggle} aria-label="My orders, delivery address and settings" aria-haspopup="true" aria-expanded={open} aria-controls="site-menu" className={buttonClass}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
      </button>
      {open && (
        <div id="site-menu" className="acct-menu absolute top-[calc(100%+12px)] right-0 w-[260px] rounded-[22px] border border-line bg-charcoal p-2">
          <nav aria-label="My orders and settings" className="flex flex-col">
            <Link to="/orders" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.orders}</span>
              My orders
              {orders > 0 && <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold text-[#feeee1]">{orders}</span>}
            </Link>
            <Link to="/settings#delivery" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.address}</span>
              Delivery address
            </Link>
            <Link to="/settings#settings" onClick={() => setOpen(false)} className={item}>
              <span className="text-crimson-hi">{ICONS.settings}</span>
              Settings
            </Link>
          </nav>
        </div>
      )}
    </div>
  )
}
