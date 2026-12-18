// Delivery details remembered on this device only (localStorage), per signed-in account.
// Nothing is stored on a server: Firestore is not used in Phase 1.
import type { CustomerDetails } from './order'

const key = (uid: string) => `csr-details-${uid}`

export const EMPTY_DETAILS: CustomerDetails = { name: '', phone: '', address: '', city: '', pincode: '', notes: '' }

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
