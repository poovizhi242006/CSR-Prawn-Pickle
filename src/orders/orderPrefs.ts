import { useSyncExternalStore } from 'react'
import type { PaymentMethod } from './directOrders'

/** How the customer likes to order. Saved on this device only. */
export type OrderMethod = 'direct' | 'whatsapp'
export interface OrderPrefs {
  method: OrderMethod
  payment: PaymentMethod
}

const KEY = 'csr-order-prefs'
const DEFAULTS: OrderPrefs = { method: 'direct', payment: 'cod' }
const listeners = new Set<() => void>()
let cache: OrderPrefs | null = null

function read(): OrderPrefs {
  if (cache) return cache
  let saved: Partial<OrderPrefs> = {}
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    saved = {}
  }
  cache = {
    method: saved.method === 'whatsapp' ? 'whatsapp' : 'direct',
    payment: saved.payment === 'online-demo' ? 'online-demo' : 'cod',
  }
  return cache
}

export function getOrderPrefs(): OrderPrefs {
  return read()
}

export function setOrderPrefs(change: Partial<OrderPrefs>) {
  cache = { ...read(), ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify(cache))
  } catch {
    /* private mode: keep it for this visit */
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useOrderPrefs(): OrderPrefs {
  return useSyncExternalStore(subscribe, read, () => DEFAULTS)
}
