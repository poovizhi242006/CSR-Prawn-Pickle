import { useState } from 'react'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { CheckoutSteps } from '../orders/CheckoutSteps'
import { readSentOrder } from '../orders/savedDetails'

const NEXT = [
  { n: '01', title: 'Send the message in WhatsApp', text: 'Your order is typed in and ready. If WhatsApp didn’t open, use the button below.' },
  { n: '02', title: 'CSR reviews your request', text: 'Our team checks product availability, the final price and delivery details, then replies to you.' },
  { n: '03', title: 'Your order is confirmed', text: 'Your order is confirmed only once CSR replies and you agree the details. Then your jars are prepared and delivered.' },
]

export default function OrderSentPage() {
  const [order] = useState(readSentOrder)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!order) return
    try {
      await navigator.clipboard.writeText(order.message)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard blocked: the message is still visible to copy by hand.
    }
  }

  return (
    <>
      <PageHeader
        compact
        eyebrow={order ? `Order request ${order.ref}` : 'Order request'}
        title={
          <>
            Your order request is <em className="font-medium">ready!</em>
          </>
        }
        intro="Please send the prepared WhatsApp message to CSR Non Veg Pickle. Our team will review your request and confirm product availability, final pricing, and delivery details."
      />

      <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
        <Container>
          <CheckoutSteps current={3} />
          <p className="mb-10 flex gap-3 rounded-2xl border border-line border-l-2 border-l-crimson-hi bg-charcoal px-5 py-4 text-sm leading-relaxed text-soft">
            <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-crimson-hi" />
            <span>
              <strong className="font-semibold text-white">Not confirmed yet.</strong> Opening WhatsApp doesn’t place the order by itself. Your order is
              confirmed only after CSR replies to your message.
            </span>
          </p>
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_420px]">
          <ol className="flex flex-col gap-8">
            {NEXT.map((s) => (
              <li key={s.n} className="grid grid-cols-[56px_1fr] gap-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-crimson-hi font-serif text-xl font-semibold text-blush">{s.n}</span>
                <div className="flex flex-col gap-1.5 pt-2">
                  <h2 className="font-serif text-3xl font-semibold">{s.title}</h2>
                  <p className="max-w-md text-soft">{s.text}</p>
                </div>
              </li>
            ))}
            <div className="flex flex-wrap gap-3 pt-2">
              {order && (
                <a
                  href={order.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fx fx-solid fx-sweep inline-flex items-center justify-center gap-3 rounded-full bg-crimson-hi px-8 py-4 text-[15px] font-semibold hover:bg-[#c0141e]"
                >
                  Open WhatsApp message again <span aria-hidden="true">→</span>
                </a>
              )}
              <ButtonLink to="/#collection" variant="ghost">
                Back to the collection
              </ButtonLink>
            </div>
          </ol>

          {order && (
            <figure className="rounded-[28px] border border-line bg-charcoal p-5">
              <figcaption className="mb-4 flex items-center justify-between gap-3 text-xs tracking-[2px] text-soft uppercase">
                Your order message
                <button type="button" onClick={copy} className="fx fx-line rounded-full border border-line px-3 py-1.5 text-[11px] tracking-[1px] text-white normal-case">
                  {copied ? '✓ Copied' : 'Copy message'}
                </button>
              </figcaption>
              <pre className="rounded-2xl rounded-tr-sm bg-burgundy/90 px-4 py-3.5 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-[#feeee1]">
                {order.message.replace(/[*_]/g, '')}
              </pre>
            </figure>
          )}
          </div>
        </Container>
      </section>
    </>
  )
}
