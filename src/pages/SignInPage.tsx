import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isEmail, isPassword, returnPath } from '../auth/validation'
import { GoogleButton, OrDivider, SubmitButton } from '../components/auth/AuthButtons'
import { AuthCard } from '../components/auth/AuthCard'
import { AuthField } from '../components/auth/AuthField'
import { shake, useSealUnlock } from '../components/auth/useSealUnlock'

export default function SignInPage() {
  const { user, loading, signInWithEmail, signInWithGoogle } = useAuth()
  const location = useLocation()
  const next = returnPath(location.state)
  const notice = (location.state as { notice?: string } | null)?.notice

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [tried, setTried] = useState(false)
  const [error, setError] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const { button, setButton, unlocking, unlock, busy, setBusy } = useSealUnlock()

  // Already signed in (and not in the middle of signing in here): skip this page.
  if (!loading && user && !busy) return <Navigate to={next} replace />

  const emailOk = isEmail(email)
  const passwordOk = isPassword(password)

  const fail = (err: unknown) => {
    setBusy(false)
    setButton('idle')
    setGoogleLoading(false)
    const message = authErrorMessage(err)
    setError(message)
    if (message) shake(form.current)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError('')
    if (!emailOk || !passwordOk) return
    setBusy(true)
    setButton('loading')
    try {
      await signInWithEmail(email, password, remember)
      await unlock(next)
    } catch (err) {
      fail(err)
    }
  }

  const onGoogle = async () => {
    setError('')
    setBusy(true)
    setGoogleLoading(true)
    try {
      await signInWithGoogle(remember)
      setGoogleLoading(false)
      await unlock(next)
    } catch (err) {
      fail(err)
    }
  }

  const working = button !== 'idle' || googleLoading

  return (
    <AuthCard
      title="Welcome back"
      subtitle={next.startsWith('/checkout') ? 'Sign in to continue with your order' : 'Sign in to place your order'}
      onSubmit={onSubmit}
      unlocking={unlocking}
      formRef={form}
    >
      {notice && <p className="auth-notice">{notice}</p>}
      <AuthField
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
        valid={emailOk}
        error={tried && !emailOk ? 'Enter a valid email address' : ''}
      />
      <AuthField
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        valid={passwordOk}
        error={tried && !passwordOk ? 'At least 6 characters' : ''}
      />
      <div className="auth-row">
        <label>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember me
        </label>
        <Link to="/forgot-password" className="auth-link">
          Forgot password?
        </Link>
      </div>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton state={button} disabled={googleLoading}>
        Sign in
      </SubmitButton>
      <OrDivider />
      <GoogleButton loading={googleLoading} disabled={working} onClick={onGoogle} />
      <p className="auth-foot">
        New to CSR?{' '}
        <Link to="/register" state={location.state}>
          Create an account
        </Link>
      </p>
    </AuthCard>
  )
}
