import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isPassword } from '../auth/validation'
import type { ButtonState } from '../components/auth/AuthButtons'
import { SubmitButton } from '../components/auth/AuthButtons'
import { AuthCard } from '../components/auth/AuthCard'
import { AuthField } from '../components/auth/AuthField'
import { shake } from '../components/auth/useSealUnlock'

/** Opened from the reset email: /reset-password?mode=resetPassword&oobCode=… */
export default function ResetPasswordPage() {
  const { checkResetCode, confirmReset } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = params.get('oobCode') ?? ''

  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid'>(code ? 'checking' : 'invalid')
  const [account, setAccount] = useState('')
  const [linkError, setLinkError] = useState(code ? '' : 'This page needs the link from your reset email.')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tried, setTried] = useState(false)
  const [error, setError] = useState('')
  const [button, setButton] = useState<ButtonState>('idle')
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!code) return
    let live = true
    checkResetCode(code)
      .then((email) => {
        if (!live) return
        setAccount(email)
        setStatus('ready')
      })
      .catch((err: unknown) => {
        if (!live) return
        setLinkError(authErrorMessage(err))
        setStatus('invalid')
      })
    return () => {
      live = false
    }
  }, [code, checkResetCode])

  const passwordOk = isPassword(password)
  const confirmOk = confirm.length > 0 && confirm === password

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status !== 'ready') return
    setTried(true)
    setError('')
    if (!passwordOk || !confirmOk) return
    setButton('loading')
    try {
      await confirmReset(code, password)
      setButton('success')
      window.setTimeout(
        () => navigate('/sign-in', { replace: true, state: { notice: 'Your password has been changed. Please sign in.' } }),
        900,
      )
    } catch (err) {
      setButton('idle')
      setError(authErrorMessage(err))
      shake(form.current)
    }
  }

  if (status !== 'ready') {
    return (
      <AuthCard title="Reset your password" onSubmit={(e) => e.preventDefault()} formRef={form}>
        {status === 'checking' ? (
          <p className="auth-notice" role="status">
            Checking your reset link…
          </p>
        ) : (
          <p className="auth-error" role="alert">
            {linkError}
          </p>
        )}
        <p className="auth-foot">
          <Link to="/forgot-password">Request a new reset link</Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password" subtitle={`For ${account}`} onSubmit={onSubmit} formRef={form}>
      <AuthField
        label="New password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        valid={passwordOk}
        error={tried && !passwordOk ? 'At least 6 characters' : ''}
      />
      <AuthField
        label="Confirm new password"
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
      <SubmitButton state={button}>Save new password</SubmitButton>
    </AuthCard>
  )
}
