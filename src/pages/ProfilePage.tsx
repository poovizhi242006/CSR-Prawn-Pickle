import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { leaveTo } from '../auth/context'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isName, MIN_PASSWORD } from '../auth/validation'
import { useCart } from '../cart/useCart'
import { formatDate, jarCount, smallBtn, useToast } from '../components/profile/helpers'
import '../components/profile/profile.css'
import { PrawnLine, Waves } from '../components/profile/CoastDecor'
import { Preferences } from '../components/profile/Preferences'
import { Toast } from '../components/profile/Toast'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Field } from '../components/ui/FormField'
import { inputClass as input } from '../components/ui/inputClass'
import { PageHeader } from '../components/ui/PageHeader'
import { Seal } from '../components/ui/Seal'
import { formatPrice } from '../data/products'
import type { CustomerDetails } from '../orders/order'
import { EMPTY_DETAILS, forgetDetails, forgetOrders, loadDetails, loadOrders, saveDetails } from '../orders/savedDetails'
import { useMyOrders } from '../orders/directOrders'
import { StatusPill } from '../components/profile/DirectOrdersList'
import { cleanDetails, validateDetails, type DetailErrors } from '../orders/validation'

const PROVIDER_LABEL: Record<string, string> = { password: 'Email and password', 'google.com': 'Google' }

const initials = (name: string | null, email: string | null) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return (parts[0]?.[0] || email?.[0] || '?').toUpperCase()
}

/* Small line icons, drawn in the crimson accent. */
const icon = (d: ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const Icons = {
  mail: icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  key: icon(<><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 7l3 3" /></>),
  calendar: icon(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  clock: icon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  shield: icon(<><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></>),
  lock: icon(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  user: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  phone: icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  pin: icon(<><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>),
  jar: icon(<><path d="M8 3h8v3H8z" /><path d="M7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9z" /><path d="M6 12h12" /></>),
  trash: icon(<><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></>),
  db: icon(<><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>),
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

function Row({ ico, label, value, children }: { ico: ReactNode; label: string; value?: ReactNode; children?: ReactNode }) {
  return (
    <div className="pf-row">
      <span className="pf-icon">{ico}</span>
      <span className="text-sm text-soft">{label}</span>
      <span className="col-start-2 break-all sm:col-start-auto sm:text-right">{value ?? children}</span>
    </div>
  )
}

export default function ProfilePage() {
  const { user, updateName, sendReset, signOut, changePassword, deleteAccount } = useAuth()
  const cart = useCart()
  const navigate = useNavigate()
  const uid = user?.uid ?? ''

  const [toast, setToast] = useToast()
  const location = useLocation()

  // Arriving from the account menu (#delivery, #settings): bring that card into view.
  useEffect(() => {
    const target = location.hash.slice(1)
    if (!['details', 'delivery', 'settings'].includes(target)) return
    const id = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [location.hash])

  // Personal information
  const [editingName, setEditingName] = useState(false)
  const [name, setName] = useState(user?.displayName ?? '')
  const [nameError, setNameError] = useState('')
  const [saving, setSaving] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  // Delivery information (this device only)
  const [saved, setSaved] = useState<CustomerDetails | null>(() => (uid ? loadDetails(uid) : null))
  const [editingAddr, setEditingAddr] = useState(false)
  const [addr, setAddr] = useState<CustomerDetails>(EMPTY_DETAILS)
  const [addrErrors, setAddrErrors] = useState<DetailErrors>({})

  // Orders sent from this device
  const [sentOrders] = useState(() => (uid ? loadOrders(uid) : []))
  const { orders: placed } = useMyOrders(uid || undefined)
  const sentLatest = sentOrders[0]
  // Newest of: orders placed on the website, or WhatsApp messages sent from this device.
  const placedLatest = placed[0]
  const latest =
    placedLatest && (!sentLatest || (placedLatest.createdAt ?? '') >= sentLatest.createdAt)
      ? { ref: placedLatest.ref, createdAt: placedLatest.createdAt ?? '', lines: placedLatest.lines, subtotal: placedLatest.total, status: placedLatest.status as string | null }
      : sentLatest
        ? { ...sentLatest, status: null as string | null }
        : undefined
  const orders = { length: placed.length + sentOrders.length }

  const dialog = useRef<HTMLDialogElement>(null)

  // Change password (email sign-ins)
  const [pwOpen, setPwOpen] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState<{ current?: string; next?: string; confirm?: string; form?: string }>({})
  const [pwSaving, setPwSaving] = useState(false)

  // Delete account
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const [delPassword, setDelPassword] = useState('')
  const [delError, setDelError] = useState('')
  const [deleting, setDeleting] = useState(false)

  if (!user) return null // ProtectedRoute guarantees a user; this keeps TypeScript happy.

  const hasPassword = user.providers.includes('password')
  const providerText = user.providers.map((p) => PROVIDER_LABEL[p] ?? p).join(', ')
  const firstName = user.displayName?.split(' ')[0] || 'there'

  /* ---- Name ---- */
  const startEditName = () => {
    setName(user.displayName ?? '')
    setNameError('')
    setEditingName(true)
  }
  const editFromCard = () => {
    startEditName()
    requestAnimationFrame(() => document.getElementById('details')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    const v = name.trim()
    if (!isName(v)) return setNameError('Please enter your full name (at least 2 letters).')
    if (v.length > 60) return setNameError('Please keep your name under 60 characters.')
    if (v === (user.displayName ?? '')) return setEditingName(false)
    setSaving(true)
    setNameError('')
    try {
      await updateName(v)
      setEditingName(false)
      setToast('Your name has been updated.')
    } catch (err) {
      setNameError(authErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const resetPassword = async () => {
    if (!user.email) return
    try {
      await sendReset(user.email)
      setResetSent(true)
      setToast('Password reset link sent to your email.')
    } catch (err) {
      setToast(authErrorMessage(err))
    }
  }

  const setP = (k: keyof typeof pw) => (e: { target: { value: string } }) => setPw((v) => ({ ...v, [k]: e.target.value }))
  const closePw = () => {
    setPwOpen(false)
    setPw({ current: '', next: '', confirm: '' })
    setPwErrors({})
  }
  const savePassword = async (e: FormEvent) => {
    e.preventDefault()
    const found: typeof pwErrors = {}
    if (!pw.current) found.current = 'Please enter your current password.'
    if (pw.next.length < MIN_PASSWORD) found.next = `Use at least ${MIN_PASSWORD} characters.`
    else if (pw.next === pw.current) found.next = 'Choose a password different from your current one.'
    if (!found.next && pw.confirm !== pw.next) found.confirm = 'The two new passwords don’t match.'
    setPwErrors(found)
    if (Object.keys(found).length > 0) return
    setPwSaving(true)
    try {
      await changePassword(pw.current, pw.next)
      closePw()
      setToast('Your password has been changed.')
    } catch (err) {
      const code = (err as { code?: string }).code ?? ''
      if (['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(code)) setPwErrors({ current: 'Your current password is incorrect.' })
      else setPwErrors({ form: authErrorMessage(err) || 'Something went wrong. Please try again.' })
    } finally {
      setPwSaving(false)
    }
  }

  /* ---- Delete account ---- */
  const openDelete = () => {
    setDelPassword('')
    setDelError('')
    deleteDialog.current?.showModal()
  }
  const confirmDelete = async (e: FormEvent) => {
    e.preventDefault()
    if (hasPassword && !delPassword) return setDelError('Please enter your password to confirm.')
    setDeleting(true)
    setDelError('')
    leaveTo.path = '/'
    try {
      await deleteAccount(hasPassword ? delPassword : undefined)
      forgetDetails(uid)
      forgetOrders(uid)
      deleteDialog.current?.close()
      navigate('/', { replace: true })
    } catch (err) {
      const code = (err as { code?: string }).code ?? ''
      if (['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(code)) setDelError('That password is incorrect.')
      else setDelError(authErrorMessage(err))
      leaveTo.path = null
      setDeleting(false)
    }
  }

  /* ---- Delivery ---- */
  const startEditAddr = () => {
    setAddr(saved ?? { ...EMPTY_DETAILS, name: user.displayName ?? '' })
    setAddrErrors({})
    setEditingAddr(true)
  }
  const setA = (k: keyof CustomerDetails) => (e: { target: { value: string } }) => setAddr((d) => ({ ...d, [k]: e.target.value }))
  const saveAddr = (e: FormEvent) => {
    e.preventDefault()
    const withName = { ...addr, name: addr.name.trim() || user.displayName || '', notes: '' }
    const found = validateDetails(withName)
    setAddrErrors(found)
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.pf-addr [aria-invalid="true"]')?.focus())
      return
    }
    const clean = cleanDetails(withName)
    saveDetails(uid, clean)
    setSaved(clean)
    setEditingAddr(false)
    setToast('Delivery details saved on this device.')
  }
  const removeAddr = () => {
    forgetDetails(uid)
    setSaved(null)
    setEditingAddr(false)
    setToast('Delivery details removed from this device.')
  }

  const onSignOut = async () => {
    dialog.current?.close()
    leaveTo.path = '/'
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <>
      <PageHeader
        eyebrow="My account"
        title={
          <>
            Hello, <em className="font-medium">{firstName}</em>
          </>
        }
        intro="Your details, your delivery address, your settings and your latest order, all in one place."
      />

      <section className="relative overflow-clip py-14 sm:py-20">
        <PrawnLine className="pf-decor -top-6 -right-16 hidden w-[360px] rotate-[18deg] md:block" />
        <Waves className="pf-decor bottom-24 -left-10 h-[150px] w-[520px]" />
        <PrawnLine className="pf-decor bottom-[38%] -left-24 hidden w-[260px] -scale-x-100 -rotate-12 lg:block" />
        <Container className="relative grid grid-cols-1 items-start gap-8 lg:grid-cols-[340px_1fr] lg:gap-10">
          {/* 1. Member card */}
          <aside className="pf-card pf-member rise-in w-full max-w-[460px] justify-self-center text-center lg:max-w-none">
            <div className="band-top">
              <Waves />
            </div>
            <div className="flex flex-col items-center gap-5 px-7 pb-7">
              <div className="pf-avatar">
                <span className="ring" />
                <span className="face font-serif text-[40px] font-semibold">
                  {initials(user.displayName, user.email)}
                </span>
              </div>
              <span className="pf-badge">
                <i aria-hidden="true" />
                CSR MEMBER
              </span>
              <div>
                <p className="font-serif text-[28px] leading-tight font-semibold">{user.displayName || 'Your name'}</p>
                <p className="mt-1 text-sm break-all text-soft">{user.email}</p>
              </div>

              <div className="grid w-full grid-cols-2 border-y border-line">
                <Link to="/orders" className="py-4 transition-colors hover:text-blush">
                  <p className="font-serif text-3xl font-semibold">{orders.length}</p>
                  <p className="mt-1 text-[11px] tracking-[1.5px] text-mute uppercase">Orders sent</p>
                </Link>
                <Link to="/cart" className="border-l border-line py-4 transition-colors hover:text-blush">
                  <p className="font-serif text-3xl font-semibold">{cart.count}</p>
                  <p className="mt-1 text-[11px] tracking-[1.5px] text-mute uppercase">Jars in cart</p>
                </Link>
              </div>

              <p className="text-xs text-mute">Member since {formatDate(user.createdAt)}</p>

              <div className="flex w-full flex-col gap-3">
                <Button onClick={editFromCard} className="w-full">
                  Edit profile
                </Button>
                <button type="button" onClick={() => dialog.current?.showModal()} className="py-2 text-sm font-semibold text-soft transition-colors hover:text-blush">
                  Sign out
                </button>
              </div>
            </div>
            <div className="band-bottom px-6 py-4 font-serif text-[17px] italic">From coastal flavours to your dining table.</div>
          </aside>

          <div className="flex flex-col gap-8">
            {/* 2. Personal information */}
            <form id="details" onSubmit={saveName} noValidate className="pf-card pf-lift rise-in scroll-mt-28 p-7 sm:p-9" style={{ animationDelay: '80ms' }}>
              <CardHead
                eyebrow="Personal information"
                title="Your details"
                action={
                  !editingName && (
                    <button type="button" onClick={startEditName} className={smallBtn}>
                      Edit profile
                    </button>
                  )
                }
              />
              {editingName ? (
                <div className="mt-7 grid gap-6 sm:grid-cols-2">
                  <Field label="Full name" error={nameError}>
                    {(id, db) => (
                      <input
                        id={id}
                        aria-describedby={db}
                        aria-invalid={!!nameError}
                        className={input(nameError)}
                        autoComplete="name"
                        autoFocus
                        maxLength={60}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    )}
                  </Field>
                  <Field label="Email address" hint={`Managed by ${providerText} sign-in, so it can’t be changed here.`}>
                    {(id, db) => <input id={id} aria-describedby={db} readOnly value={user.email ?? ''} className={`${input()} cursor-not-allowed opacity-70`} />}
                  </Field>
                  <div className="flex flex-wrap gap-3 sm:col-span-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                    <button type="button" onClick={() => setEditingName(false)} className={smallBtn}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <Row ico={Icons.user} label="Full name" value={user.displayName || '—'} />
                  <Row ico={Icons.lock} label="Email address">
                    {user.email}
                    <span className="block text-xs text-mute">Managed by {providerText}</span>
                  </Row>
                </div>
              )}
            </form>

            {/* 5. Delivery information */}
            <form id="delivery" onSubmit={saveAddr} noValidate className="pf-card pf-addr pf-lift rise-in scroll-mt-28 p-7 sm:p-9" style={{ animationDelay: '160ms' }}>
              <CardHead
                eyebrow="Delivery information"
                title="Where your jars go"
                action={
                  !editingAddr && (
                    <button type="button" onClick={startEditAddr} className={smallBtn}>
                      {saved ? 'Edit address' : 'Add address'}
                    </button>
                  )
                }
              />
              {editingAddr ? (
                <div className="mt-7 grid gap-6 sm:grid-cols-2">
                  <Field label="Mobile number" error={addrErrors.phone}>
                    {(id, db) => (
                      <input id={id} aria-describedby={db} aria-invalid={!!addrErrors.phone} className={input(addrErrors.phone)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" value={addr.phone} onChange={setA('phone')} />
                    )}
                  </Field>
                  <Field label="House / street" error={addrErrors.address} hint="House / flat, street, area, landmark">
                    {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!addrErrors.address} className={input(addrErrors.address)} autoComplete="street-address" value={addr.address} onChange={setA('address')} />}
                  </Field>
                  <Field label="City / town" error={addrErrors.city}>
                    {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!addrErrors.city} className={input(addrErrors.city)} autoComplete="address-level2" value={addr.city} onChange={setA('city')} />}
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="State" error={addrErrors.state}>
                      {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!addrErrors.state} className={input(addrErrors.state)} autoComplete="address-level1" placeholder="Tamil Nadu" value={addr.state} onChange={setA('state')} />}
                    </Field>
                    <Field label="PIN code" error={addrErrors.pincode}>
                      {(id, db) => <input id={id} aria-describedby={db} aria-invalid={!!addrErrors.pincode} className={input(addrErrors.pincode)} inputMode="numeric" maxLength={6} autoComplete="postal-code" value={addr.pincode} onChange={setA('pincode')} />}
                    </Field>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                    <Button type="submit">Save changes</Button>
                    <button type="button" onClick={() => setEditingAddr(false)} className={smallBtn}>
                      Cancel
                    </button>
                    {saved && (
                      <button type="button" onClick={removeAddr} className="ml-auto border-b border-transparent pb-0.5 text-sm text-soft transition-colors hover:border-error hover:text-error">
                        Remove from this device
                      </button>
                    )}
                  </div>
                </div>
              ) : saved ? (
                <div className="mt-4">
                  <Row ico={Icons.phone} label="Mobile number" value={saved.phone} />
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
                  <p className="mx-auto mt-2 max-w-sm text-sm text-soft">Add it once and checkout fills it in for you next time.</p>
                </div>
              )}
              <p className="mt-6 text-xs text-mute">Saved on this device only, and used to fill in your checkout. Nothing is stored on a server.</p>
            </form>

            {/* Preferences & settings */}
            <div id="settings" className="pf-card rise-in scroll-mt-28 p-7 sm:p-9" style={{ animationDelay: '240ms' }}>
              <CardHead eyebrow="Preferences & settings" title={<>Make your experience <em className="font-medium text-blush">yours.</em></>} />
              <div className="mt-7">
                <Preferences />
              </div>
            </div>

            {/* 4. Latest order (the full list lives on /orders) */}
            <div className="pf-card pf-lift rise-in p-7 sm:p-9" style={{ animationDelay: '300ms' }}>
              <CardHead
                eyebrow="My orders"
                title="Latest order"
                action={
                  <Link to="/orders" className={smallBtn}>
                    {orders.length > 1 ? `See all ${orders.length} orders` : 'My orders'}
                  </Link>
                }
              />
              {latest ? (
                <div className="mt-6 grid gap-4 rounded-[20px] border border-line p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6">
                  <span className="pf-icon">{Icons.jar}</span>
                  <div>
                    <p className="font-semibold">{latest.ref}</p>
                    <p className="text-sm text-soft">
                      {formatDate(latest.createdAt)} · {latest.lines[0]?.name}
                      {latest.lines.length > 1 && ` +${latest.lines.length - 1} more`} · {jarCount(latest)} {jarCount(latest) === 1 ? 'jar' : 'jars'}
                      {latest.subtotal !== null && ` · ${formatPrice(latest.subtotal)}`}
                    </p>
                  </div>
                  {latest.status ? <StatusPill status={latest.status} /> : <span className="pf-status whitespace-nowrap text-blush">Sent on WhatsApp</span>}
                </div>
              ) : (
                <div className="pf-empty mt-6 flex flex-col items-center gap-3 px-6 py-9 text-center">
                  <p className="font-serif text-2xl font-semibold">
                    No orders yet. Your next delicious discovery is <em className="font-medium text-blush">waiting!</em>
                  </p>
                  <Link to="/collection" className="border-b border-crimson-hi pb-0.5 text-sm font-semibold">
                    Explore the collection
                  </Link>
                </div>
              )}
            </div>

            {/* 3. Account information */}
            <div className="pf-card rise-in p-7 sm:p-9" style={{ animationDelay: '320ms' }}>
              <CardHead eyebrow="Account information" title="Account" />
              <div className="mt-4">
                <Row ico={Icons.mail} label="Registered email" value={user.email} />
                <Row ico={Icons.key} label="Sign-in method" value={providerText} />
                <Row ico={Icons.calendar} label="Member since" value={formatDate(user.createdAt)} />
                <Row ico={Icons.clock} label="Last signed in" value={formatDate(user.lastSignInAt, true)} />
                <Row ico={Icons.shield} label="Account status">
                  <span className="pf-status text-[#2e7d4f]">Active</span>
                  <span className="block text-xs text-mute">{user.emailVerified ? 'Email verified' : 'Email not verified yet'}</span>
                </Row>
                <Row ico={Icons.lock} label="Password">
                  {!hasPassword ? (
                    <span className="text-sm text-soft">Managed by Google</span>
                  ) : pwOpen ? (
                    <span className="text-sm text-soft">Changing…</span>
                  ) : (
                    <button type="button" onClick={() => setPwOpen(true)} className="border-b border-crimson-hi pb-0.5 text-sm font-semibold">
                      Change password
                    </button>
                  )}
                </Row>
                {hasPassword && pwOpen && (
                  <form onSubmit={savePassword} noValidate className="rise-in grid gap-4 border-b border-line py-5 sm:grid-cols-3">
                    {(
                      [
                        ['current', 'Current password', 'current-password'],
                        ['next', 'New password', 'new-password'],
                        ['confirm', 'Confirm new password', 'new-password'],
                      ] as const
                    ).map(([k, label, auto]) => (
                      <Field key={k} label={label} error={pwErrors[k]}>
                        {(id, db) => (
                          <input
                            id={id}
                            type="password"
                            autoComplete={auto}
                            aria-describedby={db}
                            aria-invalid={!!pwErrors[k]}
                            className={input(pwErrors[k])}
                            value={pw[k]}
                            onChange={setP(k)}
                          />
                        )}
                      </Field>
                    ))}
                    {pwErrors.form && (
                      <p role="alert" className="text-sm text-error sm:col-span-3">
                        {pwErrors.form}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                      <Button type="submit" disabled={pwSaving}>
                        {pwSaving ? 'Saving…' : 'Save new password'}
                      </Button>
                      <button type="button" onClick={closePw} className={`${smallBtn} py-3.5`}>
                        Cancel
                      </button>
                      <span className="text-xs text-mute">
                        Forgot it?{' '}
                        {resetSent ? (
                          'Reset link sent ✓'
                        ) : (
                          <button type="button" onClick={resetPassword} className="border-b border-crimson-hi pb-0.5 font-semibold text-ink">
                            Send a reset link
                          </button>
                        )}
                      </span>
                    </div>
                  </form>
                )}
                <Row ico={Icons.trash} label="Delete account">
                  <button type="button" onClick={openDelete} className="border-b border-crimson-hi pb-0.5 text-sm font-semibold text-crimson-hi">
                    Delete my account
                  </button>
                </Row>
              </div>
            </div>

            {/* What needs an online database */}
            <div className="pf-empty rise-in flex gap-4 p-6 text-left" style={{ animationDelay: '400ms' }}>
              <span className="pf-icon shrink-0">{Icons.db}</span>
              <div>
                <p className="font-semibold">Coming with an online database</p>
                <p className="mt-1 text-sm text-soft">
                  Order status updates from CSR, your order history on every device, and more than one saved address. These need an online database, which isn’t switched on yet.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <dialog ref={dialog} className="pf-dialog" aria-labelledby="pf-signout-title" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className="flex flex-col items-center gap-4 p-8 text-center">
          <Seal size={58} variant="solid" />
          <h2 id="pf-signout-title" className="font-serif text-3xl font-semibold">
            Sign out of CSR?
          </h2>
          <p className="text-sm text-soft">Your cart and saved delivery details stay on this device for when you’re back.</p>
          <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => dialog.current?.close()} className={`${smallBtn} flex-1 py-3.5`}>
              Stay signed in
            </button>
            <Button onClick={onSignOut} className="flex-1">
              Sign out
            </Button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={deleteDialog}
        className="pf-dialog"
        aria-labelledby="pf-delete-title"
        onClick={(e) => !deleting && e.target === deleteDialog.current && deleteDialog.current?.close()}
      >
        <form onSubmit={confirmDelete} noValidate className="flex flex-col items-center gap-4 p-8 text-center">
          <Seal size={58} variant="solid" />
          <h2 id="pf-delete-title" className="font-serif text-3xl font-semibold">
            Delete your account?
          </h2>
          <p className="text-sm text-soft">
            This removes your CSR sign-in and the delivery details saved on this device. It can’t be undone. Orders you’ve already placed stay in CSR’s records so they
            can still be delivered.
          </p>
          {hasPassword ? (
            <div className="w-full text-left">
              <Field label="Your password" error={delError}>
                {(id, db) => (
                  <input
                    id={id}
                    type="password"
                    autoComplete="current-password"
                    aria-describedby={db}
                    aria-invalid={!!delError}
                    className={input(delError)}
                    value={delPassword}
                    onChange={(e) => setDelPassword(e.target.value)}
                  />
                )}
              </Field>
            </div>
          ) : (
            <>
              <p className="text-xs text-mute">Google will ask you to confirm it’s you.</p>
              {delError && (
                <p role="alert" className="text-sm text-error">
                  {delError}
                </p>
              )}
            </>
          )}
          <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
            <button type="button" disabled={deleting} onClick={() => deleteDialog.current?.close()} className={`${smallBtn} flex-1 py-3.5`}>
              Keep my account
            </button>
            <Button type="submit" disabled={deleting} className="flex-1">
              {deleting ? 'Deleting…' : 'Delete account'}
            </Button>
          </div>
        </form>
      </dialog>

      <Toast text={toast} />
    </>
  )
}
