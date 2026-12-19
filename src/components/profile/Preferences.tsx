import { useState, type ReactNode } from 'react'
import { ThemeSwitch } from '../../theme/ThemeSwitch'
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
const Chevron = (
  <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

function Card({ ico, title, text, children }: { ico: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <div className="pf-pref">
      <div className="flex items-center gap-4">
        <span className="pf-icon">{ico}</span>
        <h3 className="font-serif text-[26px] leading-tight font-semibold">{title}</h3>
      </div>
      <p className="text-[15px] leading-relaxed text-soft md:min-h-[49px]">{text}</p>
      <div className="mt-1">{children}</div>
    </div>
  )
}

/** Appearance and notifications. Only what the site really supports. */
export function Preferences() {
  const [notesOpen, setNotesOpen] = useState(false)

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card ico={Palette} title="Appearance" text="Choose how CSR Prawn Pickle looks on your device.">
        <ThemeSwitch />
        <p className="mt-3 text-xs text-mute">Saved on this device and used on every page.</p>
      </Card>

      <Card ico={Bell} title="Notifications" text="Manage your notifications and stay updated.">
        <button
          type="button"
          onClick={() => setNotesOpen((o) => !o)}
          aria-expanded={notesOpen}
          aria-controls="pf-notes"
          className={`${smallBtn} pf-manage inline-flex w-full items-center justify-center gap-2 py-3`}
        >
          Manage notifications
          {Chevron}
        </button>
        <div id="pf-notes" className="pf-expand" data-open={notesOpen} aria-hidden={!notesOpen}>
          <div>
            <p className="mt-3 rounded-2xl border border-line p-4 text-[13px] leading-relaxed text-soft">
              The website doesn’t send email or push notifications, so there is nothing to switch on or off. CSR confirms each order and shares delivery
              updates with you on WhatsApp.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
