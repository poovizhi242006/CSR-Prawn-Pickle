// In-app notifications, saved in Firestore under users/{uid}/notifications.
// Written only when something real happens: an order is placed, or an owner changes its status.
import { collection, doc, limit, onSnapshot, orderBy, query, updateDoc, writeBatch, type Timestamp } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'

export type Notice = {
  id: string
  kind: 'placed' | 'status'
  orderId: string
  status: string
  title: string
  message: string
  read: boolean
  createdAt: string | null
  /** e.g. ['Prawn Pickle × 2'] */
  items: string[]
}

export function useNotifications(uid: string | undefined) {
  const key = uid ?? ''
  const [state, setState] = useState<{ key: string; list: Notice[]; error: boolean }>({ key: '', list: [], error: false })
  useEffect(() => {
    if (!key) return
    return onSnapshot(
      query(collection(db, 'users', key, 'notifications'), orderBy('createdAt', 'desc'), limit(60)),
      (snap) =>
        setState({
          key,
          error: false,
          list: snap.docs.map((d) => {
            const x = d.data({ serverTimestamps: 'estimate' })
            const t = x.createdAt as Timestamp | null
            return {
              id: d.id,
              kind: x.kind === 'status' ? 'status' : 'placed',
              orderId: String(x.orderId ?? ''),
              status: String(x.status ?? ''),
              title: String(x.title ?? ''),
              message: String(x.message ?? ''),
              read: x.read === true,
              createdAt: t ? t.toDate().toISOString() : null,
              items: Array.isArray(x.items) ? x.items.map(String) : [],
            }
          }),
        }),
      () => setState({ key, list: [], error: true }),
    )
  }, [key])
  const ready = !!key && state.key === key
  const list = ready ? state.list : []
  return { notices: list, unread: list.filter((n) => !n.read).length, loading: !!key && !ready, error: ready && state.error }
}

export const markRead = (uid: string, id: string) => updateDoc(doc(db, 'users', uid, 'notifications', id), { read: true })

export async function markAllRead(uid: string, notices: Notice[]) {
  const unread = notices.filter((n) => !n.read)
  if (unread.length === 0) return
  const batch = writeBatch(db)
  for (const n of unread) batch.update(doc(db, 'users', uid, 'notifications', n.id), { read: true })
  await batch.commit()
}
