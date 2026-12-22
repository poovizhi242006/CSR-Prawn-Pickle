import { useState, type ReactNode } from 'react'
import { Container } from '../ui/Container'
import { ACCOUNTS, CONTACT, DIRECT_ORDERS } from '../../data/site'
import { SectionHead } from './SectionHead'

const icon = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const

type Step = { k: string; title: string; text: string; options?: { name: string; note: string }[]; icon: ReactNode }

// Steps 3 and 4 when the website takes orders itself (DIRECT_ORDERS on).
const DIRECT_STEPS: Step[] = [
  {
    k: 'Step 03',
    title: 'Choose how to order',
    text: '',
    options: [
      { name: 'Place Order', note: 'Saved to your account. Pay with Cash on Delivery, or online.' },
      { name: 'Order via WhatsApp', note: 'Your order is typed into WhatsApp, and CSR confirms it in the chat.' },
    ],
    icon: (
      <svg {...icon}>
        <path d="M5 12l4 4 10-10" />
      </svg>
    ),
  },
  {
    k: 'Step 04',
    title: 'Track it live',
    text: 'A pop-up and a notification each time CSR accepts, prepares and sends out your order. WhatsApp orders are updated in the chat.',
    icon: (
      <svg {...icon}>
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
    ),
  },
]

// Steps 3 and 4 while CSR orders through WhatsApp only.
const WHATSAPP_STEPS: Step[] = [
  {
    k: 'Step 03',
    title: 'Send it on WhatsApp',
    text: 'Your order, with your jars and delivery details, is typed into WhatsApp for you. Just press send.',
    icon: (
      <svg {...icon}>
        <path d="M5 12l4 4 10-10" />
      </svg>
    ),
  },
  {
    k: 'Step 04',
    title: 'CSR confirms in the chat',
    text: 'CSR replies on WhatsApp to confirm the price, payment and delivery, and keeps you updated until your jars arrive.',
    icon: (
      <svg {...icon}>
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
    ),
  },
]

const STEPS: Step[] = [
  {
    k: 'Step 01',
    title: 'Explore & add to cart',
    text: 'Browse freely and add the jars you want. No account is needed to look around.',
    icon: (
      <svg {...icon}>
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      </svg>
    ),
  },
  {
    k: 'Step 02',
    title: ACCOUNTS ? 'Sign in & add your details' : 'Add your details',
    text: ACCOUNTS
      ? 'Sign in, then tell us your name, phone and delivery address. Review your jars before you order.'
      : 'Tell us your name, phone and delivery address, saved on your phone for next time. Review your jars before you order.',
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
      </svg>
    ),
  },
  ...(DIRECT_ORDERS ? DIRECT_STEPS : WHATSAPP_STEPS),
]

type Line = { text: string; strong?: boolean; muted?: boolean }

// The example WhatsApp message builds line by line when the phone comes into view.
const WA_LINES: Line[] = [
  { text: 'Hello CSR Prawn Pickle, I’d like to order:' },
  { text: '\u00a0' },
  { text: '1. Tiger Royyala Pachadi × 2 — ₹1,098' },
  { text: '2. Gongura Chicken Pachadi × 1 — ₹489' },
  { text: '\u00a0' },
  { text: 'Estimated subtotal: ₹1,587', strong: true },
  { text: 'Name: [Customer name]', muted: true },
  { text: 'Phone: [Phone]', muted: true },
  { text: 'Address: [Delivery address]', muted: true },
]

const TIMELINE = ['Order Placed', 'Order Accepted', 'Preparing', 'Out for Delivery', 'Delivered']

const delay = (i: number) => ({ animationDelay: `${0.25 + i * 0.14}s` })

/** How Ordering Works: four steps joined by a drawing line, beside a phone showing either ordering method. */
export function OrderingSection() {
  const [view, setView] = useState<'direct' | 'whatsapp'>(DIRECT_ORDERS ? 'direct' : 'whatsapp')

  return (
    <section className="h-sec bg-deep" id="ordering">
      <Container>
        <SectionHead
          eyebrow="How ordering works"
          title={
            <>
              Four steps to <em>your table</em>
            </>
          }
        />
        <div className="h-order-grid">
          <div className="h-steps" data-reveal>
            <div className="track">
              <i />
            </div>
            {STEPS.map((s, i) => (
              <div key={s.k} className={`h-step h-rv h-d${i}`}>
                <div className="dot">{s.icon}</div>
                <span className="text-xs tracking-[3px] text-soft uppercase">{s.k}</span>
                <h3 className="font-serif text-[34px] font-semibold">{s.title}</h3>
                {s.text && <p className="max-w-[440px] text-[15px] leading-relaxed text-soft">{s.text}</p>}
                {s.options && (
                  <div className="h-ways">
                    {s.options.map((o, j) => (
                      <button
                        key={o.name}
                        type="button"
                        className="h-way"
                        data-on={(j === 0 ? 'direct' : 'whatsapp') === view}
                        aria-pressed={(j === 0 ? 'direct' : 'whatsapp') === view}
                        onClick={() => setView(j === 0 ? 'direct' : 'whatsapp')}
                      >
                        <span className="font-semibold">{o.name}</span>
                        <span className="text-[13px] leading-snug text-soft">{o.note}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="h-phone-wrap h-rv h-d2 flex flex-col items-center gap-4" data-reveal>
            <div
              className="h-phone"
              role="img"
              aria-label={view === 'direct' ? 'Example of an order placed on the website, with its live status' : 'Example WhatsApp order message'}
            >
              <div className="flex items-center gap-2.5 border-b border-line px-1.5 pt-2 pb-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson font-serif text-xs font-bold text-[#feeee1]">CSR</span>
                <div>
                  <div className="text-sm font-semibold">CSR Prawn Pickle</div>
                  <div className="text-[11px] text-mute">{view === 'direct' ? 'My orders' : CONTACT.whatsapp}</div>
                </div>
              </div>

              {view === 'direct' ? (
                <div key="direct" className="flex min-h-[340px] flex-col gap-3 px-1 pt-[16px] pb-1.5">
                  <div className="h-pop l" style={delay(0)}>
                    <span className="text-[10px] tracking-[1.5px] uppercase opacity-75">CSR Prawn Pickle · now</span>
                    <span className="font-serif text-[17px] leading-tight font-semibold">Order Placed Successfully!</span>
                    <span className="text-[11px] opacity-85">#CSR-261220-GVZ8 · Cash on Delivery</span>
                  </div>
                  <div className="h-ordercard">
                    <span className="l flex justify-between" style={delay(1)}>
                      <span>Tiger Royyala Pachadi × 2</span>
                      <span>₹1,098</span>
                    </span>
                    <span className="l flex justify-between" style={delay(2)}>
                      <span>Gongura Chicken × 1</span>
                      <span>₹489</span>
                    </span>
                    <span className="l mt-1 flex justify-between border-t border-line pt-2 font-bold" style={delay(3)}>
                      <span>Estimated total</span>
                      <span>₹1,587</span>
                    </span>
                    <ol className="mt-2 flex flex-col gap-1">
                      {TIMELINE.map((t, i) => (
                        <li key={t} className={`l h-tl ${i === 0 ? 'is-done' : ''}`} style={delay(4 + i)}>
                          <i aria-hidden="true" />
                          {t}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              ) : (
                <div key="whatsapp" className="flex min-h-[340px] flex-col justify-end px-1 pt-[18px] pb-1.5">
                  <div className="h-bubble">
                    {WA_LINES.map((l, i) => (
                      <span key={i} className={`l ${l.strong ? 'font-bold' : ''} ${l.muted ? 'm' : ''}`} style={{ animationDelay: `${0.3 + i * 0.17}s` }}>
                        {l.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-3 text-center text-[11px] text-mute">
                {view === 'direct' ? 'Example order. Status changes only when CSR updates it.' : 'Example message. Final price is confirmed by CSR.'}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
