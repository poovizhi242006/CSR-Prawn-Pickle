import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authErrorMessage } from '../auth/errors'
import { useAuth } from '../auth/useAuth'
import { isEmail } from '../auth/validation'
import type { ButtonState } from '../components/auth/AuthButtons'
import { SubmitButton } from '../components/auth/AuthButtons'
import { AuthCard } from '../components/auth/AuthCard'
import { AuthField } from '../components/auth/AuthField'
import { shake } from '../components/auth/useSealUnlock'

export default function ForgotPasswordPage() {
  const { sendReset } = useAuth()
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [error, setError] = useState('')
  const [button, setButton] = useState<ButtonState>('idle')
  const [sentTo, setSentTo] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const emailOk = isEmail(email)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError('')
    if (!emailOk) return
    setButton('loading')
    try {
      await sendReset(email)
      setButton('success')
      setSentTo(email.trim())
    } catch (err) {
      setButton('idle')
      setError(authErrorMessage(err))
      shake(form.current)
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we’ll send you a link to choose a new one."
      onSubmit={onSubmit}
      formRef={form}
    >
      {sentTo && (
        <p className="auth-notice" role="status">
          If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. Check your inbox and spam folder.
        </p>
      )}
      <AuthField
        label="Email address"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(v) => {
          setEmail(v)
          if (button === 'success') setButton('idle')
        }}
        valid={emailOk}
        error={tried && !emailOk ? 'Enter a valid email address' : ''}
      />
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <SubmitButton state={button}>Send reset link</SubmitButton>
      <p className="auth-foot">
        Remembered it? <Link to="/sign-in">Back to sign in</Link>
      </p>
    </AuthCard>
  )
}
