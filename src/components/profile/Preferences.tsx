import { useState, type ReactNode } from 'react'
import { setTheme, useTheme, type Theme } from '../../theme/theme'
import { smallBtn } from './helpers'
import './profile.css'

const icon = (d: ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const Palette = icon(
  <>
    <path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.3 1.3-2.4-.8-1.2 0-2.6 1.4-2.6H17a4 4 0 0 0 4-4c0-5-4-9-9-9z" />
    <circle cx="7.5" cy="11" r="1.2" />
    <circle cx="10.5" cy="7" r="1.2" />
    <circle cx="15" cy="7.5" r="1.2" />
  </>,
)
const Bell = icon(
  <>
    <path d="M6 9a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </>,
)
const Globe = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </>,
)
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

const THEMES: { value: Theme; label: string; glyph: ReactNode }[] = [
  { value: 'light', label: 'Light', glyph: Sun },
  { value: 'dark', label: 'Dark', glyph: Moon },
]

function Column({ ico, title, text, children }: { ico: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <div className="pf-pref">
      <span className="pf-icon">{ico}</span>
      <div>
        <h3 className="font-serif text-[22px] leading-tight font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-soft">{text}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  )
}

/** Appearance, notifications and language. Only what the site really supports. */
export function Preferences() {
  const theme = useTheme()
  const [notesOpen, setNotesOpen] = useState(false)

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Column ico={Palette} title="Appearance" text="Choose how CSR Prawn Pickle looks on your device.">
        <div className="pf-seg" role="radiogroup" aria-label="Theme" data-value={theme}>
          <span className="thumb" aria-hidden="true" />
          {THEMES.map((t) => (
            <button key={t.value} type="button" role="radio" aria-checked={theme === t.value} onClick={() => theme !== t.value && setTheme(t.value)}>
              {t.glyph}
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-mute">Saved on this device for every page.</p>
      </Column>

      <Column ico={Bell} title="Notifications" text="Manage your notifications and stay updated.">
        <button type="button" onClick={() => setNotesOpen((o) => !o)} aria-expanded={notesOpen} aria-controls="pf-notes" className={`${smallBtn} w-full`}>
          {notesOpen ? 'Close' : 'Manage'}
        </button>
        <div id="pf-notes" hidden={!notesOpen} className="mt-3 rounded-2xl border border-line p-4 text-xs leading-relaxed text-soft">
          The website doesn’t send email or push notifications, so there is nothing to switch off. CSR confirms each order and shares delivery updates with you
          on WhatsApp.
        </div>
      </Column>

      <Column ico={Globe} title="Language" text="Select your preferred language.">
        <label htmlFor="pf-lang" className="sr-only">
          Language
        </label>
        <select id="pf-lang" className="pf-select" defaultValue="en">
          <option value="en">English</option>
        </select>
        <p className="mt-2.5 text-xs text-mute">English is the only language available right now.</p>
      </Column>
    </div>
  )
}
