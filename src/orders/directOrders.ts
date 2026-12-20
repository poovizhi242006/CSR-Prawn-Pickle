// Direct orders, saved in Firestore (collection "orders", one document per order, id = order ref).
// An order counts as placed only once Firestore has confirmed the write.
// Statuses change only when an owner changes them on the owner orders page.
import { collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, where, writeBatch, type DocumentData, type Timestamp } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { DELIVERY_CHARGE } from '../data/site'
import { db } from '../lib/firebase'
import { formatPrice } from '../data/products'
import { makeOrderRef, type CustomerDetails, type Order } from './order'

export const STATUSES = [
  { id: 'placed', label: 'Order Placed', note: 'CSR has received your order.' },
  { id: 'accepted', label: 'Order Accepted', note: 'CSR has accepted your order.' },
  { id: 'preparing', label: 'Preparing', note: 'Your jars are being prepared.' },
  { id: 'out-for-delivery', label: 'Out for Delivery', note: 'Your order is on its way.' },
  { id: 'delivered', label: 'Delivered', note: 'Your order has been delivered. Enjoy!' },
  { id: 'cancelled', label: 'Cancelled', note: 'This order has been cancelled.' },
] as const

export type OrderStatus = (typeof STATUSES)[number]['id']
export const statusInfo = (s: string) => STATUSES.find((x) => x.id === s) ?? STATUSES[0]

export type OrderLine = Order['lines'][number]

/** How the customer pays. "online-demo" is a demonstration: no money is taken. */
export type PaymentMethod = 'cod' | 'online-demo'
/** What the customer sees for payment. */
export const paymentText = (method: string, status: string, total: number | null) =>
  status === 'paid'
    ? 'Paid'
    : method === 'cod'
      ? `Cash on Delivery${total === null ? '' : ` · pay ${formatPrice(total)} when it arrives`}`
      : method === 'online-demo'
        ? 'Paid online (demo, no money taken)'
        : 'Confirmed by CSR'

export type DirectOrder = {
  ref: string
  uid: string
  email: string | null
  status: OrderStatus
  customer: CustomerDetails
  lines: OrderLine[]
  subtotal: number | null
  /** null: not set yet, CSR confirms it. */
  deliveryCharge: number | null
  total: number | null
  payment: string
  /** due-on-delivery (COD, not collected yet), paid (COD collected), paid-demo (online demo) */
  paymentStatus: string
  createdAt: string | null
  updatedAt: string | null
}

const iso = (t: unknown) => (t && typeof (t as Timestamp).toDate === 'function' ? (t as Timestamp).toDate().toISOString() : null)

function fromData(d: DocumentData): DirectOrder {
  return {
    ref: String(d.ref),
    uid: String(d.uid),
    email: d.email ?? null,
    status: statusInfo(d.status).id,
    customer: d.customer,
    lines: Array.isArray(d.lines) ? d.lines : [],
    subtotal: d.subtotal ?? null,
    deliveryCharge: d.deliveryCharge ?? null,
    total: d.total ?? null,
    payment: String(d.payment ?? ''),
    paymentStatus: String(d.paymentStatus ?? ''),
    createdAt: iso(d.createdAt),
    updatedAt: iso(d.updatedAt),
  }
}

const SAVE_TIMEOUT = 20000

/**
 * Saves the order and its "order placed" notification in one write.
 * Resolves with the saved order ref only after Firestore has stored both.
 */
export async function placeDirectOrder(user: { uid: string; email: string | null }, order: Order, payment: PaymentMethod): Promise<string> {
  const deliveryCharge = DELIVERY_CHARGE
  const total = order.subtotal === null ? null : order.subtotal + (deliveryCharge ?? 0)

  // A ref is random; on the rare clash with an existing order the rules refuse the write, so try a new one.
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = attempt === 0 ? order.ref : makeOrderRef()
    const batch = writeBatch(db)
    batch.set(doc(db, 'orders', ref), {
      ref,
      uid: user.uid,
      email: user.email,
      channel: 'direct',
      status: 'placed',
      customer: order.customer,
      lines: order.lines,
      subtotal: order.subtotal,
      deliveryCharge,
      total,
      payment,
      paymentStatus: payment === 'cod' ? 'due-on-delivery' : 'paid-demo',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    batch.set(doc(db, 'users', user.uid, 'notifications', `placed-${ref}`), {
      kind: 'placed',
      orderId: ref,
      status: 'placed',
      title: 'Order Placed Successfully!',
      message: `Your CSR Prawn Pickle order #${ref} has been received. We will update you when its status changes.`,
      items: order.lines.map((l) => `${l.name}${l.size ? ` (${l.size})` : ''} × ${l.qty}`),
      payment,
      read: false,
      createdAt: serverTimestamp(),
    })
    try {
      await Promise.race([
        batch.commit(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), SAVE_TIMEOUT)),
      ])
      return ref
    } catch (e) {
      lastError = e
      if ((e as { code?: string }).code !== 'permission-denied') break
    }
  }
  throw lastError
}

/** Owner action: change the status and tell the customer. */
export async function setOrderStatus(order: DirectOrder, status: OrderStatus) {
  const info = statusInfo(status)
  const batch = writeBatch(db)
  batch.update(doc(db, 'orders', order.ref), { status, updatedAt: serverTimestamp() })
  batch.set(doc(collection(db, 'users', order.uid, 'notifications')), {
    kind: 'status',
    orderId: order.ref,
    status,
    title: `Order ${info.label}`,
    message: `Your CSR Prawn Pickle order #${order.ref}: ${info.note}`,
    items: order.lines.map((l) => `${l.name}${l.size ? ` (${l.size})` : ''} × ${l.qty}`),
    read: false,
    createdAt: serverTimestamp(),
  })
  await batch.commit()
}

/** Owner action: cash collected for a Cash on Delivery order. Tells the customer. */
export async function markPaid(order: DirectOrder) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'orders', order.ref), { paymentStatus: 'paid', updatedAt: serverTimestamp() })
  batch.set(doc(collection(db, 'users', order.uid, 'notifications')), {
    kind: 'status',
    orderId: order.ref,
    status: order.status,
    title: 'Payment received',
    message: `Thank you! We’ve received the cash payment for your CSR Prawn Pickle order #${order.ref}.`,
    items: order.lines.map((l) => `${l.name}${l.size ? ` (${l.size})` : ''} × ${l.qty}`),
    read: false,
    createdAt: serverTimestamp(),
  })
  await batch.commit()
}

type Live<T> = { key: string; data: T; error: string }

const friendly = (e: { code?: string }) =>
  e.code === 'permission-denied' ? 'You don’t have access to this.' : 'We couldn’t reach our order service. Please check your connection and try again.'

/** The signed-in customer's direct orders, newest first, updating live. */
export function useMyOrders(uid: string | undefined) {
  const key = uid ?? ''
  const [state, setState] = useState<Live<DirectOrder[]>>({ key: '', data: [], error: '' })
  useEffect(() => {
    if (!key) return
    return onSnapshot(
      query(collection(db, 'orders'), where('uid', '==', key)),
      (snap) => {
        const list = snap.docs.map((d) => fromData(d.data({ serverTimestamps: 'estimate' })))
        list.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
        setState({ key, data: list, error: '' })
      },
      (e) => setState({ key, data: [], error: friendly(e) }),
    )
  }, [key])
  const ready = !!key && state.key === key
  return { orders: ready ? state.data : [], loading: !!key && !ready, error: ready ? state.error : '' }
}

/** Every order, newest first: owners only (the rules refuse anyone else). */
export function useAllOrders(enabled: boolean) {
  const key = enabled ? 'all' : ''
  const [state, setState] = useState<Live<DirectOrder[]>>({ key: '', data: [], error: '' })
  useEffect(() => {
    if (!key) return
    return onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => setState({ key, data: snap.docs.map((d) => fromData(d.data({ serverTimestamps: 'estimate' }))), error: '' }),
      (e) => setState({ key, data: [], error: friendly(e) }),
    )
  }, [key])
  const ready = !!key && state.key === key
  return { orders: ready ? state.data : [], loading: !!key && !ready, error: ready ? state.error : '' }
}

/** One order by ref, read back from Firestore. */
export function useOrder(ref: string | undefined) {
  const key = ref ?? ''
  const [state, setState] = useState<Live<DirectOrder | null>>({ key: '', data: null, error: '' })
  useEffect(() => {
    if (!key) return
    return onSnapshot(
      doc(db, 'orders', key),
      (snap) => setState({ key, data: snap.exists() ? fromData(snap.data({ serverTimestamps: 'estimate' })) : null, error: '' }),
      (e) => setState({ key, data: null, error: friendly(e) }),
    )
  }, [key])
  const ready = !!key && state.key === key
  return { order: ready ? state.data : null, loading: !!key && !ready, error: ready ? state.error : '' }
}

/** True when this account is listed in /admins (set by hand in the Firebase console). */
export function useIsOwner(uid: string | undefined) {
  const key = uid ?? ''
  const [state, setState] = useState<{ key: string; owner: boolean }>({ key: '', owner: false })
  useEffect(() => {
    if (!key) return
    let live = true
    getDoc(doc(db, 'admins', key))
      .then((s) => live && setState({ key, owner: s.exists() }))
      .catch(() => live && setState({ key, owner: false }))
    return () => {
      live = false
    }
  }, [key])
  const ready = !!key && state.key === key
  return { owner: ready && state.owner, checking: !!key && !ready }
}
