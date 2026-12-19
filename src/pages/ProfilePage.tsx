import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isName } from '../auth/validation'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'

const PROVIDER_LABEL: Record<string, string> = { password: 'Email and password', 'google.com': 'Google' }

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

export default function ProfilePage() {
  const { user, updateName, sendReset, signOut } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.displayName ?? '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [resetSent, setResetSent] = useState(false)

  if (!user) return null // ProtectedRoute guarantees a user; this keeps TypeScript happy.

  const hasPassword = user.providers.includes('password')
  const initial = (user.displayName || user.email || '?').trim().charAt(0).toUpperCase()
  const changed = name.trim() !== (user.displayName ?? '')

  const saveName = async (e: FormEvent) => {
    e.preventDefault()
    if (!isName(name) || !changed) return
    setSaving(true)
    setMessage('')
    try {
      await updateName(name)
      setMessage('Name saved.')
    } catch (err) {
      setMessage(authErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const resetPassword = async () => {
    if (!user.email) return
    try {
      await sendReset(user.email)
      setResetSent(true)
    } catch (err) {
      setMessage(authErrorMessage(err))
    }
  }

  const onSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  const row = 'flex flex-col gap-1 border-b border-line py-5 sm:flex-row sm:items-center sm:justify-between'

  return (
    <>
      <PageHeader eyebrow="My account" title={<>Hello, <em className="font-medium">{user.displayName?.split(' ')[0] || 'there'}</em></>} />
      <section className="py-16 sm:py-20">
        <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[320px_1fr]">
          <aside className="flex flex-col items-center gap-4 self-start rounded-3xl border border-line bg-charcoal p-8 text-center">
            {user.photoURL ? (
              <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-24 w-24 rounded-full border border-burgundy object-cover" />
            ) : (
              <span aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full bg-crimson font-serif text-4xl font-semibold shadow-[0_0_0_6px_var(--color-charcoal),0_0_0_7px_#5c001e]">
                {initial}
              </span>
            )}
            <div>
              <p className="font-serif text-2xl font-semibold">{user.displayName || 'Your name'}</p>
              <p className="mt-1 text-sm break-all text-soft">{user.email}</p>
            </div>
            <Button variant="ghost" onClick={onSignOut} className="mt-2 w-full">
              Sign out
            </Button>
          </aside>

          <div className="flex flex-col gap-10">
            <form onSubmit={saveName} className="rounded-3xl border border-line bg-charcoal p-8">
              <h2 className="font-serif text-3xl font-semibold">Your details</h2>
              <label htmlFor="profile-name" className="mt-6 block text-xs font-semibold tracking-[2px] text-soft uppercase">
                Full name
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  className="h-13 flex-1 rounded-xl border border-line bg-ink px-4 text-base outline-none focus:border-crimson-hi"
                />
                <Button type="submit" disabled={saving || !changed || !isName(name)} className="py-3.5">
                  {saving ? 'Saving…' : 'Save'}
                </Button>
              </div>
              <p className="mt-3 min-h-5 text-sm text-soft" aria-live="polite">
                {message}
              </p>
            </form>

            <div className="rounded-3xl border border-line bg-charcoal p-8">
              <h2 className="font-serif text-3xl font-semibold">Account</h2>
              <div className="mt-3">
                <div className={row}>
                  <span className="text-sm text-soft">Email</span>
                  <span className="break-all">{user.email}</span>
                </div>
                <div className={row}>
                  <span className="text-sm text-soft">Signed in with</span>
                  <span>{user.providers.map((p) => PROVIDER_LABEL[p] ?? p).join(', ')}</span>
                </div>
                <div className={row}>
                  <span className="text-sm text-soft">Member since</span>
                  <span>{formatDate(user.createdAt)}</span>
                </div>
                {hasPassword && (
                  <div className={`${row} border-b-0`}>
                    <span className="text-sm text-soft">Password</span>
                    {resetSent ? (
                      <span className="text-sm">Reset link sent to your email ✓</span>
                    ) : (
                      <button type="button" onClick={resetPassword} className="self-start border-b border-crimson-hi pb-0.5 text-sm font-semibold sm:self-auto">
                        Send a password reset link
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <p className="text-sm text-mute">Your saved orders and delivery addresses will appear here in a later stage.</p>
          </div>
        </Container>
      </section>
    </>
  )
}
