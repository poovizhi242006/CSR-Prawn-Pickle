import type { FormEvent, ReactNode, RefObject } from 'react'
import './auth.css'

type AuthCardProps = {
  title: string
  subtitle?: ReactNode
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  /** Plays the Seal Unlock: glow, expanding ring, card fades away. */
  unlocking?: boolean
  formRef?: RefObject<HTMLFormElement | null>
  children: ReactNode
}

/** The approved Seal card: crimson stamp seal, drawn ring, staggered entrance. */
export function AuthCard({ title, subtitle, onSubmit, unlocking = false, formRef, children }: AuthCardProps) {
  return (
    <div className={`auth-stage ${unlocking ? 'is-unlocking' : ''}`}>
      <div className="auth-wrap">
        <div className="auth-seal" aria-hidden="true">
          <span className="auth-seal-disc">
            <span>CSR</span>
          </span>
          <svg className="auth-seal-ring" viewBox="0 0 116 116">
            <circle cx="58" cy="58" r="57.5" />
          </svg>
        </div>
        <div className="auth-burst" aria-hidden="true" />

        <form ref={formRef} className="auth-card" noValidate onSubmit={onSubmit}>
          <div className="auth-head">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
        </form>
      </div>
    </div>
  )
}
