import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { StatusPill } from '../components/profile/DirectOrdersList'
import { formatDate, smallBtn } from '../components/profile/helpers'
import '../components/profile/profile.css'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { Seal } from '../components/ui/Seal'
import { markAllRead, markRead, useNotifications, type Notice } from '../orders/notifications'

export default function NotificationsPage() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''
  const navigate = useNavigate()
  const { notices, unread, loading, error } = useNotifications(uid)

  const open = (n: Notice) => {
    if (!n.read) markRead(uid, n.id).catch(() => {})
    navigate(`/orders?order=${encodeURIComponent(n.orderId)}`)
  }

  return (
    <>
      <PageHeader
        compact
        eyebrow="Notifications"
        title={
          <>
            Your <em className="font-medium">updates</em>
          </>
        }
        intro="Order updates from CSR appear here as soon as they happen."
      />

      <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
        <Container className="max-w-[860px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-soft" aria-live="polite">
              {loading ? 'Loading…' : unread > 0 ? `${unread} unread` : 'You’re all caught up.'}
            </p>
            {unread > 0 && (
              <button type="button" onClick={() => markAllRead(uid, notices).catch(() => {})} className={smallBtn}>
                Mark all as read
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="pf-empty px-6 py-5 text-sm text-soft">
              We couldn’t load your notifications. Please check your connection and try again.
            </p>
          )}

          {!loading && !error && notices.length === 0 && (
            <div className="pf-empty flex flex-col items-center gap-4 px-6 py-14 text-center">
              <Seal size={60} variant="solid" />
              <p className="max-w-sm font-serif text-[26px] leading-snug font-semibold">No notifications yet.</p>
              <p className="max-w-sm text-sm text-soft">When you place an order, its updates will appear here.</p>
            </div>
          )}

          <ul className="flex flex-col gap-3">
            {notices.map((n) => (
              <li key={n.id} className="nt-item bg-charcoal" data-read={n.read}>
                <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {!n.read && <span className="nt-dot" aria-label="Unread" />}
                      <p className="font-serif text-xl font-semibold">{n.title}</p>
                    </div>
                    <p className="mt-1.5 text-sm text-soft">{n.message}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mute">
                      <span>#{n.orderId}</span>
                      <span>{formatDate(n.createdAt, true)}</span>
                      <StatusPill status={n.status} />
                    </p>
                  </div>
                  <button type="button" onClick={() => open(n)} className={`${smallBtn} justify-self-start whitespace-nowrap`}>
                    View Order
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}
