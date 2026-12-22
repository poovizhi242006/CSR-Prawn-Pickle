import { useEffect, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink } from 'react-router-dom'
import { ACCOUNTS, BRAND, NAV_LINKS } from '../../data/site'
import { Seal } from '../ui/Seal'

type Props = {
  open: boolean
  onClose: () => void
  signedIn: boolean
}

/**
 * Phone and tablet menu: a drawer that slides in from the right over a softly blurred page.
 * Links glide in one after another. Tap outside, press Escape or the close button to shut it.
 * Rendered into <body> so the frosted navbar can't trap it inside its own box.
 */
export function MobileMenu({ open, onClose, signedIn }: Props) {
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    // Focus the drawer itself (no ring on the close button), so keyboard and screen-reader users start inside it.
    if (open) panel.current?.focus({ preventScroll: true })
  }, [open])

  return createPortal(
    <div className={`mm ${open ? 'is-open' : ''}`} inert={!open} aria-hidden={!open}>
      <button type="button" className="mm-backdrop" aria-label="Close menu" tabIndex={-1} onClick={onClose} />
      <aside ref={panel} tabIndex={-1} id="mobile-menu" className="mm-panel outline-none" role="dialog" aria-modal="true" aria-label="Menu">
        <span className="mm-edge" aria-hidden="true" />
        <div className="mm-head">
          <Link to="/" onClick={onClose} className="flex items-center gap-3" aria-label={`${BRAND.name} home`}>
            <Seal size={40} />
            <span className="mm-eyebrow">Menu</span>
          </Link>
          <button type="button" onClick={onClose} className="mm-close" aria-label="Close menu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label="Main" className="mm-links">
          {NAV_LINKS.map((l, i) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              onClick={onClose}
              style={{ '--i': i } as CSSProperties}
              className={({ isActive }) => `mm-link ${isActive ? 'is-active' : ''}`}
            >
              <span className="mm-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="mm-label">{l.label}</span>
              <span className="mm-arrow" aria-hidden="true">
                →
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="mm-actions" style={{ '--i': NAV_LINKS.length } as CSSProperties}>
          {(signedIn || !ACCOUNTS) && (
            <Link to="/orders" onClick={onClose} className="fx fx-line inline-flex justify-center rounded-full border border-line-2 px-8 py-3.5 font-semibold">
              My orders
            </Link>
          )}
          {ACCOUNTS ? (
            <Link to={signedIn ? '/profile' : '/sign-in'} onClick={onClose} className="fx fx-solid fx-sweep inline-flex justify-center rounded-full bg-crimson-hi px-8 py-3.5 font-semibold">
              {signedIn ? 'My account' : 'Sign in'}
            </Link>
          ) : (
            <Link to="/settings" onClick={onClose} className="fx fx-solid fx-sweep inline-flex justify-center rounded-full bg-crimson-hi px-8 py-3.5 font-semibold">
              Delivery address & settings
            </Link>
          )}
        </div>

        <p className="mm-tag" style={{ '--i': NAV_LINKS.length + 1 } as CSSProperties}>
          {BRAND.tagline}
        </p>
      </aside>
    </div>,
    document.body,
  )
}
