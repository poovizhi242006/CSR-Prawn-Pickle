import { matchState } from './pincode'
import type { CustomerDetails } from './order'

export type DetailErrors = Partial<Record<keyof CustomerDetails, string>>

const digits = (s: string) => s.replace(/\D/g, '')

export function validateDetails(d: CustomerDetails): DetailErrors {
  const e: DetailErrors = {}
  if (d.name.trim().length < 2) e.name = 'Please enter your full name.'
  const p = digits(d.phone)
  if (!/^[\d\s+()-]+$/.test(d.phone.trim()) || p.length < 10 || p.length > 13) e.phone = 'Please enter a valid phone number.'
  if (d.address.trim().length < 8) e.address = 'Please enter your full delivery address.'
  if (d.city.trim().length < 2) e.city = 'Please enter your city or town.'
  if (d.state.trim().length < 2) e.state = 'Please enter your state.'
  if (!/^\d{6}$/.test(d.pincode.trim())) e.pincode = 'Please enter a 6-digit PIN code.'
  if (d.notes.length > 300) e.notes = 'Please keep notes under 300 characters.'
  return e
}

/** Trim everything before it goes into the message. */
export const cleanDetails = (d: CustomerDetails): CustomerDetails => ({
  name: d.name.trim(),
  phone: d.phone.trim(),
  address: d.address.trim().replace(/\s*\n\s*/g, ', '),
  city: d.city.trim(),
  state: matchState(d.state),
  pincode: d.pincode.trim(),
  notes: d.notes.trim().replace(/\s*\n\s*/g, ' '),
})
