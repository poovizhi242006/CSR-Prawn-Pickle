// An order, independent of how it is sent. Phase 1 sends it on WhatsApp;
// online payment can later take the same Order without changing the cart or checkout form.
import { BRAND, WHATSAPP_NUMBER } from '../data/site'
import { formatPrice, getProductBySlug } from '../data/products'
import type { CartLine } from '../cart/useCart'

export type CustomerDetails = {
  name: string
  phone: string
  address: string
  city: string
  state: string
  pincode: string
  notes: string
}

export type Order = {
  ref: string
  createdAt: string
  customer: CustomerDetails
  lines: { slug: string; name: string; size: string; qty: number; unitPrice: number | null; lineTotal: number | null }[]
  subtotal: number | null
}

/** A short reference both sides can quote, e.g. CSR-261218-7KQ4. */
export function makeOrderRef(now = new Date()) {
  const d = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => chars[b % chars.length]).join('')
  return `CSR-${d}-${rand}`
}

export function buildOrder(lines: CartLine[], subtotal: number | null, customer: CustomerDetails): Order {
  return {
    ref: makeOrderRef(),
    createdAt: new Date().toISOString(),
    customer,
    lines: lines.map((l) => ({
      slug: l.product.slug,
      name: l.product.name,
      size: l.jar.label,
      qty: l.qty,
      unitPrice: l.jar.price,
      lineTotal: l.lineTotal,
    })),
    subtotal,
  }
}

/** The WhatsApp message text. Plain text with WhatsApp *bold* markers. */
export function formatOrderMessage(o: Order) {
  const c = o.customer
  // Each jar in English with its Telugu name, e.g. "Tiger Prawn Pickle / టైగర్ రొయ్యల పచ్చడి (250 g) × 2".
  const items = o.lines.map((l, i) => {
    const te = getProductBySlug(l.slug)?.teluguName
    return `${i + 1}. ${l.name}${te ? ` / ${te}` : ''}${l.size ? ` (${l.size})` : ''} × ${l.qty} — ${formatPrice(l.lineTotal)}`
  })
  return [
    `Hello ${BRAND.name}! I'd like to place an order.`,
    '',
    `*Order ref:* ${o.ref}`,
    '',
    '*Items*',
    ...items,
    '',
    `*Estimated subtotal:* ${o.subtotal === null ? 'To be confirmed' : formatPrice(o.subtotal)}`,
    '_Final price, availability and delivery to be confirmed by CSR._',
    '',
    '*Delivery details*',
    `Name: ${c.name}`,
    `Phone: ${c.phone}`,
    `Address: ${c.address}, ${c.city}${c.state ? `, ${c.state}` : ''} – ${c.pincode}`,
    ...(c.notes ? [`Delivery instructions: ${c.notes}`] : []),
    '',
    'Please confirm availability, the final price and delivery. Thank you!',
  ].join('\n')
}

/** True once the real business number is set in site.ts. */
export const hasWhatsAppNumber = /^\d{10,15}$/.test(WHATSAPP_NUMBER)

/** Opens a chat with CSR with the message typed in. Without a number, WhatsApp asks who to send it to. */
export const whatsappUrl = (text: string) =>
  `https://wa.me/${hasWhatsAppNumber ? WHATSAPP_NUMBER : ''}?text=${encodeURIComponent(text)}`
