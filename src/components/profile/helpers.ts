import { useEffect, useState } from 'react'
import type { SavedOrder } from '../../orders/savedDetails'

export const smallBtn = 'fx fx-line rounded-full border border-line-2 px-5 py-2.5 text-sm font-semibold'

export const formatDate = (value: string | null, withTime = false) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
      })
    : '—'

export const jarCount = (o: Pick<SavedOrder, 'lines'>) => o.lines.reduce((n, l) => n + l.qty, 0)

/** A short confirmation that fades away by itself. */
export function useToast() {
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])
  return [toast, setToast] as const
}
