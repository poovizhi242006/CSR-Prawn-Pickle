import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { smallBtn, useToast } from '../components/profile/helpers'
import '../components/profile/profile.css'
import { PrawnLine, Waves } from '../components/profile/CoastDecor'
import { Preferences } from '../components/profile/Preferences'
import { Toast } from '../components/profile/Toast'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Field } from '../components/ui/FormField'
import { inputClass as input } from '../components/ui/inputClass'
import { PageHeader } from '../components/ui/PageHeader'
import { DEVICE_ID } from '../data/site'
import type { CustomerDetails } from '../orders/order'
import { EMPTY_DETAILS, forgetDetails, loadDetails, saveDetails } from '../orders/savedDetails'
import { cleanDetails, validateDetails, type DetailErrors } from '../orders/validation'

/* Small line icons, drawn in the crimson accent. */
const icon = (d: ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const Icons = {
  user: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  phone: icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  pin: icon(<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
}

function CardHead({ eyebrow, title, action }: { eyebrow: string; title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold tracking-[3px] text-blush uppercase">{eyebrow}</p>
        <h2 className="mt-2 font-serif text-[clamp(28px,3vw,36px)] leading-none font-semibold">{title}</h2>
      </div>
      {action}
    </div>
  )
}

function Row({ ico, label, children }: { ico: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="pf-row">
      <span className="pf-icon">{ico}</span>
      <span className="text-sm text-soft">{label}</span>
      <span className="col-start-2 break-all sm:col-start-auto sm:text-right">{children}</span>
    </div>
  )
}

/**
 * With customer accounts off: the delivery address saved on this device (the one checkout fills in) and the
 * site settings. Opened from the top-bar menu: /settings#delivery or /settings#settings.
 */
export default function SettingsPage() {
  const location = useLocation()
  const [toast, setToast] = useToast()
  const [saved, setSaved] = useState<CustomerDetails | null>(() => loadDetails(DEVICE_ID))
  const [editing, setEditing] = useState(false)
  const [addr, setAddr] = useState<CustomerDetails>(EMPTY_DETAILS)
  const [errors, setErrors] = useState<DetailErrors>({})

  // Arriving from the menu: bring that card into view.
  useEffect(() => {
    const target = location.hash.slice(1)
    if (!['delivery', 'settings'].includes(target)) return
    const id = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [location.hash])

  const startEdit = () => {
    setAddr(saved ?? EMPTY_DETAILS)
    setErrors({})
    setEditing(true)
  }
  const set = (k: keyof CustomerDetails) => (e: { target: { value: string } }) => setAddr((d) => ({ ...d, [k]: e.target.value }))
  const save = (e: FormEvent) => {
    e.preventDefault()
    const details = { ...addr, notes: '' }
    const found = validateDetails(details)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.pf-addr [aria-invalid="true"]')?.focus())
      return
    }
    const clean = cleanDetails(details)
    saveDetails(DEVICE_ID, clean)
    setSaved(clean)
    setEditing(false)
    setToast('Delivery details saved on this device.')
  }
  const remove = () => {
    forgetDetails(DEVICE_ID)
    setSaved(null)
    setEditing(false)
    setToast('Delivery details removed from this device.')
  }

  return (
    <>
      <PageHeader eyebrow="My details" title="Delivery & settings" intro="Your delivery address for checkout, and how the site looks on your device." />

      <section className="relative overflow-clip py-14 sm:py-20">
        <PrawnLine className="pf-decor -top-6 -right-16 hidden w-[360px] rotate-[18deg] md:block" />
        <Waves className="pf-decor bottom-24 -left-10 h-[150px] w-[520px]" />
        <Container className="relative mx-auto grid max-w-[920px] gap-8">
          <form id="delivery" onSubmit={save} noValidate className="pf-card pf-addr pf-lift rise-in scroll-mt-28 p-7 sm:p-9">
            <CardHead
              eyebrow="Delivery address"
              title="Where your jars go"
              action={
                !editing && (
                  <button type="button" onClick={startEdit} className={smallBtn}>
                    {saved ? 'Edit address' : 'Add address'}
                  </button>
                )
              }
            />
            {editing ? (
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <Field label="Your name" error={errors.name}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.name} className={input(errors.name)} autoComplete="name" value={addr.name} onChange={set('name')} />}
                </Field>
                <Field label="Mobile number" error={errors.phone}>
                  {(id, db) => (
                    <input id={id} aria-describedby={db} aria-invalid={!!errors.phone} className={input(errors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={addr.phone} onChange={set('phone')} />
                  )}
                </Field>
                <Field label="House / street" error={errors.address} hint="House / flat, street, area, landmark">
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.address} className={input(errors.address)} autoComplete="street-address" value={addr.address} onChange={set('address')} />}
                </Field>
                <Field label="City / town" error={errors.city}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.city} className={input(errors.city)} autoComplete="address-level2" value={addr.city} onChange={set('city')} />}
                </Field>
                <Field label="State" error={errors.state}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.state} className={input(errors.state)} autoComplete="address-level1" placeholder="Tamil Nadu" value={addr.state} onChange={set('state')} />}
                </Field>
                <Field label="PIN code" error={errors.pincode}>
                  {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!errors.pincode} className={input(errors.pincode)} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={addr.pincode} onChange={set('pincode')} />}
                </Field>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                  <Button type="submit">Save address</Button>
                  <button type="button" onClick={() => setEditing(false)} className={smallBtn}>
                    Cancel
                  </button>
                  {saved && (
                    <button type="button" onClick={remove} className="ml-auto border-b border-transparent pb-0.5 text-sm text-soft transition-colors hover:border-error hover:text-error">
                      Remove from this device
                    </button>
                  )}
                </div>
              </div>
            ) : saved ? (
              <div className="mt-4">
                <Row ico={Icons.user} label="Name">{saved.name}</Row>
                <Row ico={Icons.phone} label="Mobile number">{saved.phone}</Row>
                <Row ico={Icons.pin} label="Address">
                  {saved.address}
                  <span className="block">
                    {saved.city}
                    {saved.state ? `, ${saved.state}` : ''} – {saved.pincode}
                  </span>
                </Row>
              </div>
            ) : (
              <div className="pf-empty mt-7 px-6 py-10 text-center">
                <p className="font-serif text-2xl font-semibold">No delivery address yet</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-soft">Add it once and checkout fills it in for you next time. Your first order saves it too.</p>
              </div>
            )}
            <p className="mt-6 text-xs text-mute">Saved on this device only, and used to fill in your checkout. Nothing is stored on a server.</p>
          </form>

          <div id="settings" className="pf-card rise-in scroll-mt-28 p-7 sm:p-9" style={{ animationDelay: '120ms' }}>
            <CardHead
              eyebrow="Settings"
              title={
                <>
                  Make your experience <em className="font-medium text-blush">yours.</em>
                </>
              }
            />
            <div className="mt-7">
              <Preferences />
            </div>
          </div>
        </Container>
      </section>
      <Toast text={toast} />
    </>
  )
}
