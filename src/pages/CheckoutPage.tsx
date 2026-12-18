import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { useCart } from '../cart/useCart'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { buildOrder, formatOrderMessage, hasWhatsAppNumber, whatsappUrl, type CustomerDetails } from '../orders/order'
import { OrderSummary } from '../orders/OrderSummary'
import { EMPTY_DETAILS, forgetDetails, loadDetails, rememberSentOrder, saveDetails } from '../orders/savedDetails'
import { cleanDetails, validateDetails, type DetailErrors } from '../orders/validation'

const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
  </svg>
)

type FieldProps = {
  label: string
  error?: string
  hint?: string
  children: (id: string, describedBy: string | undefined) => ReactNode
}

function Field({ label, error, hint, children }: FieldProps) {
  const id = useId()
  const msg = `${id}-msg`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold tracking-[2px] text-soft uppercase">
        {label}
      </label>
      {children(id, error || hint ? msg : undefined)}
      {(error || hint) && (
        <span id={msg} className={`text-xs ${error ? 'text-[#ff8a8a]' : 'text-mute'}`} role={error ? 'alert' : undefined}>
          {error || hint}
        </span>
      )}
    </div>
  )
}

const input = (bad?: string) =>
  `w-full rounded-2xl border bg-charcoal px-5 py-4 text-[15px] text-white placeholder:text-mute outline-none transition-[border-color,box-shadow] duration-300 focus:border-crimson-hi focus:shadow-[0_0_0_4px_rgba(181,18,27,0.18)] ${bad ? 'border-[#ff8a8a]/70' : 'border-line hover:border-[#3a3a3a]'}`

export default function CheckoutPage() {
  const cart = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const uid = user?.uid ?? ''

  const [d, setD] = useState<CustomerDetails>(() => (uid && loadDetails(uid)) || { ...EMPTY_DETAILS, name: user?.displayName ?? '' })
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<DetailErrors>({})
  const [tried, setTried] = useState(false)

  const set = (k: keyof CustomerDetails) => (e: { target: { value: string } }) => {
    const next = { ...d, [k]: e.target.value }
    setD(next)
    if (tried) setErrors(validateDetails(next))
  }

  if (cart.lines.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title={<>Your cart is <em className="font-medium">empty</em></>} intro="Add a jar or two before continuing to your order." />
        <Container className="py-16">
          <ButtonLink to="/collection" arrow>
            Explore the collection
          </ButtonLink>
        </Container>
      </>
    )
  }
  if (cart.unavailable.length > 0) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title={<>One jar is <em className="font-medium">unavailable</em></>} intro="Please remove out-of-stock jars from your cart, then continue." />
        <Container className="py-16">
          <ButtonLink to="/cart" arrow>
            Back to cart
          </ButtonLink>
        </Container>
      </>
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const found = validateDetails(d)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      // Focus the first field with a problem once the messages are on screen.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    const details = cleanDetails(d)
    if (uid) {
      if (remember) saveDetails(uid, details)
      else forgetDetails(uid)
    }
    const order = buildOrder(cart.lines, cart.subtotal, details)
    const message = formatOrderMessage(order)
    const url = whatsappUrl(message)
    rememberSentOrder({ ref: order.ref, message, url })
    // Opened straight from the click, so browsers don't treat it as a pop-up.
    window.open(url, '_blank', 'noopener,noreferrer')
    navigate('/order-sent', { replace: true })
    cart.clear()
  }

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title={
          <>
            Your <em className="font-medium">details</em>
          </>
        }
        intro="Tell us where your jars are going. We’ll prepare a WhatsApp message with your order for you to send."
      />

      <section className="py-16 sm:py-20">
        <Container>
          <form noValidate onSubmit={submit} className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
            <div className="flex flex-col gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.name} className={input(errors.name)} autoComplete="name" value={d.name} onChange={set('name')} />}
                </Field>
                <Field label="Phone number" error={errors.phone} hint="We’ll reach you on WhatsApp or by phone.">
                  {(id, db) => (
                    <input id={id} aria-describedby={db} aria-invalid={!!errors.phone} className={input(errors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={d.phone} onChange={set('phone')} />
                  )}
                </Field>
              </div>
              <Field label="Delivery address" error={errors.address} hint="House / flat, street, area, landmark">
                {(id, db) => (
                  <textarea id={id} aria-describedby={db} aria-invalid={!!errors.address} rows={3} className={`${input(errors.address)} resize-none`} autoComplete="street-address" value={d.address} onChange={set('address')} />
                )}
              </Field>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="City / town" error={errors.city}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.city} className={input(errors.city)} autoComplete="address-level2" value={d.city} onChange={set('city')} />}
                </Field>
                <Field label="PIN code" error={errors.pincode}>
                  {(id, db) => (
                    <input id={id} aria-describedby={db} aria-invalid={!!errors.pincode} className={input(errors.pincode)} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={d.pincode} onChange={set('pincode')} />
                  )}
                </Field>
              </div>
              <Field label="Notes (optional)" error={errors.notes} hint="Anything CSR should know, e.g. a preferred delivery time.">
                {(id, db) => <textarea id={id} aria-describedby={db} aria-invalid={!!errors.notes} rows={2} className={`${input(errors.notes)} resize-none`} value={d.notes} onChange={set('notes')} />}
              </Field>
              <label className="flex cursor-pointer items-center gap-3 text-sm text-soft">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-crimson-hi" />
                Remember these details on this device for next time
              </label>
              {user?.email && <p className="text-xs text-mute">Ordering as {user.email}</p>}
            </div>

            <aside className="lg:sticky lg:top-28">
              <OrderSummary lines={cart.lines} count={cart.count} subtotal={cart.subtotal} compact>
                <button
                  type="submit"
                  className="group relative inline-flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-crimson-hi px-8 font-semibold transition-colors duration-300 ease-brand before:absolute before:inset-y-0 before:-left-[60%] before:w-[45%] before:-skew-x-[18deg] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-[left] before:duration-700 before:ease-brand hover:bg-[#c0141e] hover:before:left-[120%]"
                >
                  <WhatsAppIcon />
                  <span className="relative">Send order on WhatsApp</span>
                </button>
                <p className="text-center text-xs leading-relaxed text-soft">WhatsApp opens with your order typed in. Just press send.</p>
                {!hasWhatsAppNumber && (
                  <p className="rounded-2xl border border-dashed border-[#555] px-4 py-3 text-center text-xs text-soft">
                    [WHATSAPP NUMBER] not set yet. Until it is, WhatsApp will ask who to send the message to.
                  </p>
                )}
              </OrderSummary>
            </aside>
          </form>
        </Container>
      </section>
    </>
  )
}
