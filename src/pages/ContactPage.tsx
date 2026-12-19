import { useState, type FormEvent, type ReactNode } from 'react'
import '../components/contact/contact.css'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Field, WhatsAppIcon } from '../components/ui/FormField'
import { inputClass } from '../components/ui/inputClass'
import { Seal } from '../components/ui/Seal'
import { BRAND, CONTACT, isPlaceholder, SOCIALS } from '../data/site'
import { hasWhatsAppNumber, whatsappUrl } from '../orders/order'

const TOPICS = ['A question about my order', 'A question about a pickle', 'Bulk or gifting enquiry', 'Something else'] as const

type Message = { name: string; topic: string; text: string }
type Errors = Partial<Record<keyof Message, string>>

function validate(m: Message): Errors {
  const e: Errors = {}
  if (m.name.trim().length < 2) e.name = 'Please enter your name.'
  if (m.text.trim().length < 10) e.text = 'Please write a little more, at least 10 characters.'
  return e
}

/** The text the customer sends us on WhatsApp. */
function formatContactMessage(m: Message) {
  return [`Hello ${BRAND.name},`, '', `Name: ${m.name.trim()}`, `Topic: ${m.topic}`, '', m.text.trim()].join('\n')
}

const Icon = {
  phone: <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />,
  mail: <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4 7v10h16V7l-8 5.2zM5.3 7 12 11.2 18.7 7H5.3z" />,
  pin: <path d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z" />,
  clock: <path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm1 3v4.6l3.3 2-1 1.7L11 12.7V7h2z" />,
}

function DetailTile({ icon, label, value, href, delay }: { icon: ReactNode; label: string; value: string; href?: string; delay: number }) {
  const pending = isPlaceholder(value)
  const body = (
    <>
      <span className="ct-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          {icon}
        </svg>
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-[2.5px] text-mute uppercase">{label}</span>
        <span className={`break-words ${pending ? 'text-soft italic' : 'text-white'}`}>{value}</span>
      </span>
    </>
  )
  return href && !pending ? (
    <a href={href} className="ct-tile is-link rise-in" style={{ animationDelay: `${delay}ms` }}>
      {body}
      <span className="ct-arrow" aria-hidden="true">
        →
      </span>
    </a>
  ) : (
    <div className="ct-tile rise-in" style={{ animationDelay: `${delay}ms` }}>
      {body}
    </div>
  )
}

export default function ContactPage() {
  const [m, setM] = useState<Message>({ name: '', topic: TOPICS[0], text: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k: keyof Message) => (e: { target: { value: string } }) => {
    const next = { ...m, [k]: e.target.value }
    setM(next)
    setSent(false)
    if (tried) setErrors(validate(next))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const found = validate(m)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    window.open(whatsappUrl(formatContactMessage(m)), '_blank', 'noopener')
    setSent(true)
  }

  const chatUrl = whatsappUrl(`Hello ${BRAND.name}, I have a question.`)

  return (
    <div className="ct-page">
      <div className="ct-glow" aria-hidden="true" />

      <Container className="relative pt-32 pb-24 sm:pt-40">
        {/* Heading */}
        <div className="mb-14 flex flex-col gap-5">
          <Eyebrow className="rise-in">Contact us</Eyebrow>
          <h1 className="rise-in font-serif text-[clamp(52px,7vw,100px)] leading-[0.95] font-semibold" style={{ animationDelay: '80ms' }}>
            Let’s <em className="font-medium text-blush">talk</em>
          </h1>
          <p className="rise-in max-w-xl text-[17px] leading-relaxed text-soft" style={{ animationDelay: '160ms' }}>
            A question about an order, a pickle or a gift? Message us on WhatsApp and we’ll get back to you.
          </p>
        </div>

        <div className="ct-grid">
          {/* Left: WhatsApp card and details */}
          <div className="flex flex-col gap-5">
            <section className="ct-wa rise-in" style={{ animationDelay: '220ms' }} aria-labelledby="ct-wa-title">
              <div className="ct-wa-rings" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="relative flex items-center gap-4">
                <Seal size={58} variant="solid" />
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold tracking-[2.5px] text-blush/80 uppercase">Fastest reply</span>
                  <h2 id="ct-wa-title" className="font-serif text-[34px] leading-none font-semibold">
                    Chat on WhatsApp
                  </h2>
                </div>
              </div>
              <p className={`relative mt-6 text-lg ${isPlaceholder(CONTACT.whatsapp) ? 'text-blush/80 italic' : ''}`}>{CONTACT.whatsapp}</p>
              <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="ct-wa-btn fx fx-dark relative mt-7">
                <WhatsAppIcon />
                <span>Start a chat</span>
                <span aria-hidden="true">→</span>
              </a>
              {!hasWhatsAppNumber && (
                <p className="relative mt-4 text-xs text-blush/70">The business number isn’t set yet, so WhatsApp will ask who to send to.</p>
              )}
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              <DetailTile icon={Icon.phone} label="Phone" value={CONTACT.phone} href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`} delay={300} />
              <DetailTile icon={Icon.mail} label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} delay={360} />
              <DetailTile icon={Icon.pin} label="Address" value={CONTACT.address} delay={420} />
              <DetailTile icon={Icon.clock} label="Hours" value={CONTACT.hours} delay={480} />
            </div>

            <div className="rise-in flex items-center gap-3 pt-2" style={{ animationDelay: '540ms' }}>
              <span className="mr-1 text-[11px] font-semibold tracking-[2.5px] text-mute uppercase">Follow</span>
              {SOCIALS.map((s) => (
                <a key={s.short} href={s.href} aria-label={s.label} className="ct-social fx fx-icon">
                  {s.short}
                </a>
              ))}
            </div>
          </div>

          {/* Right: message form */}
          <section className="ct-form rise-in" style={{ animationDelay: '300ms' }} aria-labelledby="ct-form-title">
            <h2 id="ct-form-title" className="font-serif text-[38px] leading-none font-semibold">
              Send us a message
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-soft">Write it here and we’ll open WhatsApp with your message ready to send.</p>

            <form noValidate onSubmit={submit} className="mt-8 flex flex-col gap-5">
              <Field label="Your name" error={errors.name}>
                {(id, d) => (
                  <input id={id} aria-describedby={d} aria-invalid={!!errors.name} className={inputClass(errors.name)} value={m.name} onChange={set('name')} autoComplete="name" placeholder="Full name" />
                )}
              </Field>

              <fieldset className="flex flex-col gap-3">
                <legend className="mb-3 text-xs font-semibold tracking-[2px] text-soft uppercase">What’s it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <label key={t} className={`ct-chip ${m.topic === t ? 'is-on' : ''}`}>
                      <input type="radio" name="topic" value={t} checked={m.topic === t} onChange={set('topic')} className="sr-only" />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label="Message" error={errors.text}>
                {(id, d) => (
                  <textarea id={id} aria-describedby={d} aria-invalid={!!errors.text} rows={5} className={`${inputClass(errors.text)} resize-y`} value={m.text} onChange={set('text')} placeholder="How can we help?" />
                )}
              </Field>

              <Button type="submit" arrow className="mt-2 self-start">
                Continue on WhatsApp
              </Button>
              <p aria-live="polite" className="min-h-5 text-sm text-blush">
                {sent ? 'WhatsApp opened in a new tab. Press send there to reach us.' : ''}
              </p>
            </form>
          </section>
        </div>

        <p className="mt-14 text-xs tracking-[1px] text-mute">Details in [brackets] are placeholders until CSR supplies its own.</p>
      </Container>
    </div>
  )
}
