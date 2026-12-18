import { useId, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type AuthFieldProps = {
  label: string
  type: 'email' | 'password' | 'text'
  value: string
  onChange: (value: string) => void
  autoComplete: string
  /** Shows the small burgundy tick. */
  valid?: boolean
  /** Message shown under the field when it is invalid after a submit attempt. */
  error?: string
}

/** Underline field with a floating label, validity tick and (for passwords) an animated show/hide eye. */
export function AuthField({ label, type, value, onChange, autoComplete, valid = false, error }: AuthFieldProps) {
  const id = useId()
  const reduce = useReducedMotion()
  const input = useRef<HTMLInputElement>(null)
  const [shown, setShown] = useState(false)
  const isPassword = type === 'password'

  const toggle = () => {
    const el = input.current
    if (el && !reduce) {
      el.classList.remove('auth-swap')
      void el.offsetWidth // restart the blur-swap animation
      el.classList.add('auth-swap')
    }
    setShown((s) => !s)
  }

  return (
    <div className={`auth-field ${valid ? 'is-valid' : ''} ${error ? 'is-bad' : ''}`}>
      <div className="auth-box">
        <input
          ref={input}
          id={id}
          type={isPassword && shown ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder=" "
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-hint`}
        />
        <label htmlFor={id}>{label}</label>
        <svg className="auth-ok" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="11" />
          <path d="M6.5 11.3l3 3 6-6.3" />
        </svg>
        {isPassword && (
          <button
            type="button"
            className={`auth-eye ${shown ? 'is-shown' : ''}`}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            onClick={toggle}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle className="pupil" cx="12" cy="12" r="3" />
              <path className="slash" d="M3 3l18 18" />
            </svg>
          </button>
        )}
      </div>
      <div className="auth-hint" id={`${id}-hint`} aria-live="polite">
        {error}
      </div>
    </div>
  )
}
