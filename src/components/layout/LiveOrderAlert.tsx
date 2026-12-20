import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { db } from '../../lib/firebase'
import { chime, systemNotify } from '../../orders/liveNotify'
import { markRead } from '../../orders/notifications'

type Alert = { id: string; orderId: string; title: string; message: string; items: string[] }

const SHOW_FOR = 7000

/**
 * Food-app style pop-up: when a new notification reaches the account (order placed, status changed),
 * a card drops in from the top with a chime and the jars ordered. Only notifications confirmed by
 * the server are announced, and ones that existed before the page opened are not.
 */
export function LiveOrderAlert() {
  const { user } = useAuth()
  const uid = user?.uid
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const path = useRef(pathname)
  const [queue, setQueue] = useState<Alert[]>([])
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    path.current = pathname
  }, [pathname])

  useEffect(() => {
    if (!uid) return
    const seen = new Set<string>()
    let baseline = false
    const timers: number[] = []
    const unsub = onSnapshot(
      query(collection(db, 'users', uid, 'notifications'), orderBy('createdAt', 'desc'), limit(10)),
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.metadata.fromCache) return
        const fresh: Alert[] = []
        for (const d of snap.docs) {
          if (d.metadata.hasPendingWrites || seen.has(d.id)) continue
          seen.add(d.id)
          const x = d.data()
          if (!baseline || x.read === true) continue
          fresh.push({
            id: d.id,
            orderId: String(x.orderId ?? ''),
            title: String(x.title ?? ''),
            message: String(x.message ?? ''),
            items: Array.isArray(x.items) ? x.items.map(String) : [],
          })
        }
        baseline = true
        if (fresh.length === 0) return
        // Let the full-screen confirmation play first.
        const delay = path.current.startsWith('/order-placed') ? 2600 : 0
        timers.push(
          window.setTimeout(() => {
            chime()
            for (const a of fresh) {
              if (document.hidden) systemNotify(a.title, [a.message, a.items.join(', ')].filter(Boolean).join('\n'), a.id, () => navigate(`/orders?order=${encodeURIComponent(a.orderId)}`))
            }
            setQueue((q) => [...q, ...fresh])
          }, delay),
        )
      },
      () => {},
    )
    return () => {
      unsub()
      timers.forEach(clearTimeout)
    }
  }, [uid, navigate])

  const current = queue[0]

  // Each alert stays a few seconds, then slides away for the next.
  useEffect(() => {
    if (!current) return
    const out = window.setTimeout(() => setLeaving(true), SHOW_FOR)
    return () => clearTimeout(out)
  }, [current])

  const next = () => {
    setLeaving(false)
    setQueue((q) => q.slice(1))
  }

  if (!current || !uid) return null

  const open = () => {
    markRead(uid, current.id).catch(() => {})
    navigate(`/orders?order=${encodeURIComponent(current.orderId)}`)
    next()
  }

  return (
    <div className="la-wrap" aria-live="polite">
      <div key={current.id} className="la-card" data-leaving={leaving} onAnimationEnd={(e) => e.animationName === 'la-out' && next()}>
        <div className="la-head">
          <span className="la-seal" aria-hidden="true">
            CSR
          </span>
          <span className="la-app">CSR Prawn Pickle · now</span>
          <button type="button" className="la-close" aria-label="Dismiss" onClick={() => setLeaving(true)}>
            ×
          </button>
        </div>
        <p className="la-title">{current.title}</p>
        <p className="la-msg">{current.message}</p>
        {current.items.length > 0 && (
          <ul className="la-items" aria-label="Ordered">
            {current.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        )}
        <button type="button" className="la-view" onClick={open}>
          View order →
        </button>
        <span className="la-timer" aria-hidden="true" />
      </div>
    </div>
  )
}
