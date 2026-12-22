/** India's states and union territories, for the State dropdown. */
export const STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const

const squash = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '')
const OLD_NAMES: Record<string, string> = {
  orissa: 'Odisha',
  pondicherry: 'Puducherry',
  dadraandnagarhaveli: 'Dadra and Nagar Haveli and Daman and Diu',
  damananddiu: 'Dadra and Nagar Haveli and Daman and Diu',
  newdelhi: 'Delhi',
}

/** "tamilnadu", "TAMIL NADU" or India Post's "Andaman & Nicobar Islands" → the name in STATES; unknown names are kept as typed. */
export function matchState(name: string): string {
  const key = squash(name)
  if (!key) return ''
  return STATES.find((s) => squash(s) === key) ?? OLD_NAMES[key] ?? name.trim()
}

export type PinPlace = { district: string; state: string; areas: string[] }

const cache = new Map<string, PinPlace | null>()

/**
 * Looks up a 6-digit Indian PIN code with India Post's public directory (api.postalpincode.in, free, no key).
 * Resolves to the district, state and the post-office areas under that PIN, or null if the PIN does not exist.
 * Rejects when the service cannot be reached, so the customer just types the area and state.
 */
export async function lookupPin(pin: string, signal?: AbortSignal): Promise<PinPlace | null> {
  if (cache.has(pin)) return cache.get(pin)!
  const timeout = AbortSignal.timeout(8000)
  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
  if (!res.ok) throw new Error(`PIN lookup failed (${res.status})`)
  const [body] = (await res.json()) as { Status: string; PostOffice: { Name: string; District: string; State: string }[] | null }[]
  const offices = body?.Status === 'Success' ? (body.PostOffice ?? []) : []
  const place: PinPlace | null = offices.length
    ? {
        district: offices[0].District,
        state: matchState(offices[0].State),
        areas: [...new Set(offices.map((o) => o.Name))].sort((a, b) => a.localeCompare(b)),
      }
    : null
  cache.set(pin, place)
  return place
}
