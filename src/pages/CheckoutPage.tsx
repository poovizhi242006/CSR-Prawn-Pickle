import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { useCart } from '../cart/useCart'
import { ProductImage } from '../components/product/ProductImage'
import { ButtonLink } from '../components/ui/Button'
import { Field, WhatsAppIcon } from '../components/ui/FormField'
import { inputClass as input } from '../components/ui/inputClass'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { formatPrice, jarSize } from '../data/products'
import { CheckoutSteps } from '../orders/CheckoutSteps'
import { buildOrder, formatOrderMessage, hasWhatsAppNumber, whatsappUrl, type CustomerDetails } from '../orders/order'
import { OrderSummary } from '../orders/OrderSummary'
import { EMPTY_DETAILS, forgetDetails, loadDetails, recordOrder, rememberSentOrder, saveDetails } from '../orders/savedDetails'
import { cleanDetails, validateDetails, type DetailErrors } from '../orders/validation'

const sendBtn =
  'fx fx-solid group relative inline-flex h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-crimson-hi px-8 font-semibold text-[#feeee1] before:absolute before:inset-y-0 before:-left-[60%] before:w-[45%] before:-skew-x-[18deg] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-[left] before:duration-700 before:ease-brand hover:bg-[#c0141e] hover:before:left-[120%]'
const editLink = 'border-b border-crimson-hi pb-0.5 text-sm font-semibold transition-colors hover:text-blush'

export default function CheckoutPage() {
  const cart = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const uid = user?.uid ?? ''

  const [step, setStep] = useState<'details' | 'review'>('details')
  const [d, setD] = useState<CustomerDetails>(() => (uid && loadDetails(uid)) || { ...EMPTY_DETAILS, name: user?.displayName ?? '' })
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<DetailErrors>({})
  const [tried, setTried] = useState(false)
  const prefilled = !!(uid && loadDetails(uid))

  const set = (k: keyof CustomerDetails) => (e: { target: { value: string } }) => {
    const next = { ...d, [k]: e.target.value }
    setD(next)
    if (tried) setErrors(validateDetails(next))
  }

  if (cart.lines.length === 0) {
    return (
      <>
        <PageHeader compact eyebrow="Checkout" title={<>Your cart is <em className="font-medium">empty</em></>} intro="Add a jar or two before continuing to your order." />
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
        <PageHeader compact eyebrow="Checkout" title={<>One jar is <em className="font-medium">unavailable</em></>} intro="Please remove out-of-stock jars from your cart, then continue." />
        <Container className="py-16">
          <ButtonLink to="/cart" arrow>
            Back to cart
          </ButtonLink>
        </Container>
      </>
    )
  }

  /** Checks the form; focuses the first problem. Returns true when everything is valid. */
  const check = () => {
    setTried(true)
    const found = validateDetails(d)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setStep('details')
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return false
    }
    return true
  }

  const toReview = (e: FormEvent) => {
    e.preventDefault()
    if (!check()) return
    setD(cleanDetails(d))
    setStep('review')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  const editDetails = () => {
    setStep('details')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  const placeOrder = () => {
    if (!check()) return
    const details = cleanDetails(d)
    if (uid) {
      if (remember) saveDetails(uid, details)
      else forgetDetails(uid)
    }
    const order = buildOrder(cart.lines, cart.subtotal, details)
    const message = formatOrderMessage(order)
    const url = whatsappUrl(message)
    rememberSentOrder({ ref: order.ref, message, url })
    if (uid) recordOrder(uid, order, url)
    // Opened straight from the click, so browsers don't treat it as a pop-up.
    window.open(url, '_blank', 'noopener,noreferrer')
    navigate('/order-sent', { replace: true })
    cart.clear()
  }

  const numberNote = !hasWhatsAppNumber && (
    <p className="rounded-2xl border border-dashed border-ghost px-4 py-3 text-center text-xs text-soft">
      [WHATSAPP NUMBER] not set yet. Until it is, WhatsApp will ask who to send the message to.
    </p>
  )

  return (
    <>
      <PageHeader
        compact
        eyebrow="Checkout"
        title={
          step === 'details' ? (
            <>
              Your <em className="font-medium">details</em>
            </>
          ) : (
            <>
              Review your <em className="font-medium">order</em>
            </>
          )
        }
        intro={
          step === 'details'
            ? 'Tell us where your jars are going. You’ll review everything next.'
            : 'Check your jars and details, then place your order on WhatsApp.'
        }
      />

      <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
        <Container>
          <CheckoutSteps current={step === 'details' ? 1 : 2} />

          {step === 'details' ? (
            <form noValidate onSubmit={toReview} className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
              <div className="flex flex-col gap-6">
                {prefilled && (
                  <p className="rounded-2xl border border-line bg-charcoal px-5 py-3.5 text-sm text-soft">
                    We’ve filled in your saved details. Change anything you need before continuing.
                  </p>
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Full name" error={errors.name}>
                    {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.name} className={input(errors.name)} autoComplete="name" value={d.name} onChange={set('name')} />}
                  </Field>
                  <Field label="Mobile number" error={errors.phone} hint="We’ll reach you on WhatsApp or by phone.">
                    {(id, db) => (
                      <input id={id} aria-describedby={db} aria-invalid={!!errors.phone} className={input(errors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={d.phone} onChange={set('phone')} />
                    )}
                  </Field>
                </div>
                <Field label="Delivery address" error={errors.address} hint="House / flat, street, landmark">
                  {(id, db) => (
                    <textarea id={id} aria-describedby={db} aria-invalid={!!errors.address} rows={3} className={`${input(errors.address)} resize-none`} autoComplete="street-address" value={d.address} onChange={set('address')} />
                  )}
                </Field>
                <div className="grid gap-6 sm:grid-cols-3">
                  <Field label="Area / City" error={errors.city}>
                    {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.city} className={input(errors.city)} autoComplete="address-level2" value={d.city} onChange={set('city')} />}
                  </Field>
                  <Field label="State" error={errors.state}>
                    {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.state} className={input(errors.state)} autoComplete="address-level1" placeholder="Tamil Nadu" value={d.state} onChange={set('state')} />}
                  </Field>
                  <Field label="PIN code" error={errors.pincode}>
                    {(id, db) => (
                      <input id={id} aria-describedby={db} aria-invalid={!!errors.pincode} className={input(errors.pincode)} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={d.pincode} onChange={set('pincode')} />
                    )}
                  </Field>
                </div>
                <Field label="Delivery instructions (optional)" error={errors.notes} hint="Anything CSR should know, e.g. a preferred delivery time.">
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
                  <button type="submit" className={sendBtn}>
                    <span className="relative">Continue to review</span>
                    <span aria-hidden="true" className="relative">
                      →
                    </span>
                  </button>
                  <Link to="/cart" className="text-center text-sm text-soft hover:text-white">
                    ← Edit cart
                  </Link>
                </OrderSummary>
              </aside>
            </form>
          ) : (
            <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
              <div className="flex flex-col gap-8">
                {/* Jars */}
                <div className="rounded-[28px] border border-line bg-charcoal p-6 sm:p-8">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <h2 className="font-serif text-3xl font-semibold">Your jars</h2>
                    <Link to="/cart" className={editLink}>
                      Edit cart
                    </Link>
                  </div>
                  <ul className="mt-5 flex flex-col divide-y divide-line">
                    {cart.lines.map(({ product, qty, lineTotal }) => (
                      <li key={product.slug} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 py-4">
                        <ProductImage src={product.images[0]} alt={product.name} label="Photo" className="aspect-[4/5] rounded-xl border border-line" />
                        <div className="min-w-0">
                          <p className="font-serif text-xl leading-tight font-semibold">{product.name}</p>
                          <p className="mt-1 text-sm text-soft">
                            {jarSize(product) && `${jarSize(product)} · `}
                            {formatPrice(product.price)} each · × {qty}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums">{formatPrice(lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Delivery */}
                <div className="rounded-[28px] border border-line bg-charcoal p-6 sm:p-8">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <h2 className="font-serif text-3xl font-semibold">Delivering to</h2>
                    <button type="button" onClick={editDetails} className={editLink}>
                      Edit details
                    </button>
                  </div>
                  <dl className="mt-5 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
                    <div>
                      <dt className="text-xs tracking-[1.5px] text-mute uppercase">Name</dt>
                      <dd className="mt-1">{d.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs tracking-[1.5px] text-mute uppercase">Mobile</dt>
                      <dd className="mt-1">{d.phone}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs tracking-[1.5px] text-mute uppercase">Address</dt>
                      <dd className="mt-1">
                        {d.address}
                        <br />
                        {d.city}
                        {d.state ? `, ${d.state}` : ''} – {d.pincode}
                      </dd>
                    </div>
                    {d.notes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs tracking-[1.5px] text-mute uppercase">Delivery instructions</dt>
                        <dd className="mt-1">{d.notes}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              <aside className="lg:sticky lg:top-28">
                <OrderSummary lines={cart.lines} count={cart.count} subtotal={cart.subtotal} totalLabel="Estimated total">
                  <button type="button" onClick={placeOrder} className={sendBtn}>
                    <WhatsAppIcon />
                    <span className="relative">Place Order on WhatsApp</span>
                  </button>
                  <p className="text-center text-xs leading-relaxed text-soft">
                    WhatsApp opens with your order typed in. Your order is confirmed only after CSR replies.
                  </p>
                  {numberNote}
                </OrderSummary>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </>
  )
}
