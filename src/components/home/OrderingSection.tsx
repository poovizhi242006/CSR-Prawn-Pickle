import { Container } from '../ui/Container'
import { CONTACT } from '../../data/site'
import { SectionHead } from './SectionHead'

const icon = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const

const STEPS = [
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
    title: 'Sign in & add your details',
    text: 'Sign in, then tell us your name, phone and delivery address.',
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
      </svg>
    ),
  },
  {
    k: 'Step 03',
    title: 'Review & continue on WhatsApp',
    text: 'Check your estimated order, then send it on WhatsApp. We confirm the final price, availability and delivery with you.',
    icon: (
      <svg {...icon}>
        <path d="M4 5h16v11H9l-5 4V5z" />
      </svg>
    ),
  },
]

// The example message builds line by line when the phone comes into view.
const LINES: { text: string; strong?: boolean; muted?: boolean }[] = [
  { text: 'Hello CSR Prawn Pickle, I’d like to order:' },
  { text: '\u00a0' },
  { text: '1. [PRODUCT NAME 1] × 2 — ₹[PRICE]' },
  { text: '2. [PRODUCT NAME 3] × 1 — ₹[PRICE]' },
  { text: '\u00a0' },
  { text: 'Estimated subtotal: ₹[SUBTOTAL]', strong: true },
  { text: 'Name: [Customer name]', muted: true },
  { text: 'Phone: [Phone]', muted: true },
  { text: 'Address: [Delivery address]', muted: true },
]

/** How Ordering Works: three steps joined by a drawing line, beside a live-building WhatsApp message. */
export function OrderingSection() {
  return (
    <section className="h-sec bg-deep" id="ordering">
      <Container>
        <SectionHead
          eyebrow="How ordering works"
          title={
            <>
              Three steps to <em>your table</em>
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
                <p className="max-w-[440px] text-[15px] leading-relaxed text-soft">{s.text}</p>
              </div>
            ))}
          </div>

          <div className="h-phone h-rv h-d2" data-reveal role="img" aria-label="Example WhatsApp order message">
            <div className="flex items-center gap-2.5 border-b border-line px-1.5 pt-2 pb-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-crimson font-serif text-xs font-bold">CSR</span>
              <div>
                <div className="text-sm font-semibold">CSR Prawn Pickle</div>
                <div className="text-[11px] text-mute">{CONTACT.whatsapp}</div>
              </div>
            </div>
            <div className="flex min-h-[340px] flex-col justify-end px-1 pt-[18px] pb-1.5">
              <div className="h-bubble">
                {LINES.map((l, i) => (
                  <span
                    key={i}
                    className={`l ${l.strong ? 'font-bold' : ''} ${l.muted ? 'text-[#d9b8be]' : ''}`}
                    style={{ transitionDelay: `${0.3 + i * 0.17}s` }}
                  >
                    {l.text}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] text-mute">Example message. Final price is confirmed by CSR.</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
