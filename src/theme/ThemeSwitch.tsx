import type { ReactNode } from 'react'
import { setTheme, useTheme, type Theme } from './theme'

const Sun = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
)
const Moon = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />
  </svg>
)

const OPTIONS: { value: Theme; label: string; glyph: ReactNode }[] = [
  { value: 'light', label: 'Light', glyph: Sun },
  { value: 'dark', label: 'Dark', glyph: Moon },
]

/** Light / dark switch with a sliding crimson indicator. Used in profile settings and the footer. */
export function ThemeSwitch({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const theme = useTheme()
  return (
    <div className={`theme-seg ${size === 'sm' ? 'is-sm' : ''} ${className}`} role="radiogroup" aria-label="Theme" data-value={theme}>
      <span className="thumb" aria-hidden="true" />
      {OPTIONS.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={theme === o.value} onClick={() => theme !== o.value && setTheme(o.value)}>
          {o.glyph}
          {o.label}
        </button>
      ))}
    </div>
  )
}
