import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isEmail, isName, isPassword, returnPath } from '../auth/validation'
import { GoogleButton, OrDivider, SubmitButton } from '../components/auth/AuthButtons'
import { AuthCard } from '../components/auth/AuthCard'
import { AuthField } from '../components/auth/AuthField'
import { shake, useSealUnlock } from '../components/auth/useSealUnlock'

export default function RegisterPage() {
  const { user, loading, register, signInWithGoogle } = useAuth()
  const location = useLocation()
  const next = returnPath(location.state)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tried, setTried] = useState(false)
  const [error, setError] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const { button, setButton, unlocking, unlock, busy, setBusy } = useSealUnlock()

  if (!loading && user && !busy) return <Navigate to={next} replace />

  const nameOk = isName(name)
  const emailOk = isEmail(email)
  const passwordOk = isPassword(password)
  const confirmOk = confirm.length > 0 && confirm === password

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
    if (!nameOk || !emailOk || !passwordOk || !confirmOk) return
    setBusy(true)
    setButton('loading')
    try {
      await register(name, email, password)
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
      await signInWithGoogle(true)
      setGoogleLoading(false)
      await unlock(next)
    } catch (err) {
      fail(err)
    }
  }

  return (
    <AuthCard title="Create your account" subtitle="Join CSR to place your orders" onSubmit={onSubmit} unlocking={unlocking} formRef={form}>
      <AuthField
        label="Full name"
        type="text"
        autoComplete="name"
        value={name}
        onChange={setName}
        valid={nameOk}
        error={tried && !nameOk ? 'Please enter your name' : ''}
      />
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
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        valid={passwordOk}
        error={tried && !passwordOk ? 'At least 6 characters' : ''}
      />
      <AuthField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        valid={confirmOk}
        error={tried && !confirmOk ? 'Passwords do not match' : ''}
      />
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton state={button} disabled={googleLoading}>
        Create account
      </SubmitButton>
      <OrDivider />
      <GoogleButton loading={googleLoading} disabled={button !== 'idle'} onClick={onGoogle}>
        Sign up with Google
      </GoogleButton>
      <p className="auth-foot">
        Already have an account?{' '}
        <Link to="/sign-in" state={location.state}>
          Sign in
        </Link>
      </p>
    </AuthCard>
  )
}
