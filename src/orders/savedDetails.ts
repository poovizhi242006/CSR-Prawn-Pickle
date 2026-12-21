// Delivery details remembered on this device only (localStorage), per signed-in account.
// Nothing is stored on a server: Firestore is not used in Phase 1.
import type { CustomerDetails, Order } from './order'

const key = (uid: string) => `csr-details-${uid}`

export const EMPTY_DETAILS: CustomerDetails = { name: '', phone: '', address: '', city: '', state: '', pincode: '', notes: '' }

export function loadDetails(uid: string): CustomerDetails | null {
  try {
    const raw = JSON.parse(localStorage.getItem(key(uid)) ?? 'null')
    if (!raw || typeof raw !== 'object') return null
    const d = { ...EMPTY_DETAILS }
    for (const k of Object.keys(d) as (keyof CustomerDetails)[]) if (typeof raw[k] === 'string') d[k] = raw[k]
    return d
  } catch {
    return null
  }
}

export function saveDetails(uid: string, d: CustomerDetails) {
  try {
    // Notes are per order, so they are not remembered.
    localStorage.setItem(key(uid), JSON.stringify({ ...d, notes: '' }))
  } catch {
    // Storage blocked: nothing to remember.
  }
}

export function forgetDetails(uid: string) {
  try {
    localStorage.removeItem(key(uid))
  } catch {
    // ignore
  }
}

// The order just sent, so the confirmation page can show it and reopen WhatsApp.
const LAST = 'csr-last-order'
export type SentOrder = { ref: string; message: string; url: string }

export function rememberSentOrder(o: SentOrder) {
  try {
    sessionStorage.setItem(LAST, JSON.stringify(o))
  } catch {
    // ignore
  }
}

export function readSentOrder(): SentOrder | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(LAST) ?? 'null')
    return raw && typeof raw.ref === 'string' && typeof raw.message === 'string' && typeof raw.url === 'string' ? raw : null
  } catch {
    return null
  }
}

// Orders this account has sent on WhatsApp from this device. A record of what was sent,
// not a live status: CSR confirms each order on WhatsApp. Shared history needs an online database.
const ordersKey = (uid: string) => `csr-orders-${uid}`
const MAX_ORDERS = 20

export type SavedOrder = {
  ref: string
  createdAt: string
  lines: { slug: string; name: string; size: string; qty: number; lineTotal: number | null }[]
  subtotal: number | null
  url: string
}

export function loadOrders(uid: string): SavedOrder[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ordersKey(uid)) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter(
      (o): o is SavedOrder =>
        o && typeof o.ref === 'string' && typeof o.createdAt === 'string' && typeof o.url === 'string' && Array.isArray(o.lines),
    )
  } catch {
    return []
  }
}

export function recordOrder(uid: string, o: Order, url: string) {
  try {
    const saved: SavedOrder = {
      ref: o.ref,
      createdAt: o.createdAt,
      lines: o.lines.map(({ slug, name, size, qty, lineTotal }) => ({ slug, name, size, qty, lineTotal })),
      subtotal: o.subtotal,
      url,
    }
    localStorage.setItem(ordersKey(uid), JSON.stringify([saved, ...loadOrders(uid)].slice(0, MAX_ORDERS)))
  } catch {
    // Storage blocked: the order still goes out on WhatsApp.
  }
}

/** Clears this person's order history and last-sent order from this device (used when an account is deleted). */
export function forgetOrders(uid: string) {
  try {
    localStorage.removeItem(ordersKey(uid))
    sessionStorage.removeItem(LAST)
    localStorage.removeItem(LAST)
  } catch {
    /* storage unavailable */
  }
}
