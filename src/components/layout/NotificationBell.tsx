import { Link } from 'react-router-dom'
import { useNotifications } from '../../orders/notifications'

/** Navbar bell with the number of unread notifications. */
export function NotificationBell({ uid, onNavigate }: { uid: string; onNavigate?: () => void }) {
  const { unread } = useNotifications(uid)
  return (
    <Link
      to="/notifications"
      onClick={onNavigate}
      className="fx fx-icon relative hidden h-11 w-11 sm:flex items-center justify-center rounded-full border border-line"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
      {unread > 0 && (
        <span key={unread} className="cart-pop absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold text-[#feeee1]">
          {unread}
        </span>
      )}
    </Link>
  )
}
