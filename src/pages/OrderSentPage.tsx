import { useState } from 'react'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { readSentOrder } from '../orders/savedDetails'

const NEXT = [
  { n: '01', title: 'Press send in WhatsApp', text: 'Your order is typed in and ready. If WhatsApp didn’t open, use the button below.' },
  { n: '02', title: 'CSR confirms with you', text: 'We reply with the final price, availability and delivery details.' },
  { n: '03', title: 'Your jars are on their way', text: 'Once you’ve agreed the details, your order is prepared and delivered.' },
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
        eyebrow={order ? `Order ${order.ref}` : 'Order sent'}
        title={
          <>
            Thank you, we’ll <em className="font-medium">confirm</em> on WhatsApp
          </>
        }
        intro="CSR will confirm the final price, availability and delivery with you directly."
      />

      <section className="py-16 sm:py-20">
        <Container className="grid items-start gap-12 lg:grid-cols-[1fr_420px]">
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
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-crimson-hi px-8 py-4 text-[15px] font-semibold transition-colors duration-300 hover:bg-[#c0141e]"
                >
                  Open WhatsApp again <span aria-hidden="true">→</span>
                </a>
              )}
              <ButtonLink to="/collection" variant="ghost">
                Back to the collection
              </ButtonLink>
            </div>
          </ol>

          {order && (
            <figure className="rounded-[28px] border border-line bg-[#0b0b0b] p-5">
              <figcaption className="mb-4 flex items-center justify-between gap-3 text-xs tracking-[2px] text-soft uppercase">
                Your order message
                <button type="button" onClick={copy} className="rounded-full border border-line px-3 py-1.5 text-[11px] tracking-[1px] text-white normal-case transition-colors hover:border-crimson-hi">
                  {copied ? '✓ Copied' : 'Copy message'}
                </button>
              </figcaption>
              <pre className="rounded-2xl rounded-tr-sm bg-burgundy/90 px-4 py-3.5 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-white">
                {order.message.replace(/[*_]/g, '')}
              </pre>
            </figure>
          )}
        </Container>
      </section>
    </>
  )
}
