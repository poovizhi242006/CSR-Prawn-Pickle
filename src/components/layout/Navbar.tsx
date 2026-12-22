import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useCart } from '../../cart/useCart'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { ACCOUNTS, BRAND, DIRECT_ORDERS, NAV_LINKS } from '../../data/site'
import { Container } from '../ui/Container'
import { Seal } from '../ui/Seal'
import { MobileMenu } from './MobileMenu'
import { FilterIcon } from './FilterPopup'
import { openFilters } from './filters'
import { SearchIcon, SearchOverlay } from './SearchOverlay'
import { SiteMenu } from './SiteMenu'

// Only signed-in customers see these, and they need the order database, so they download after sign-in.
const AccountMenu = lazy(() => import('./AccountMenu').then((m) => ({ default: m.AccountMenu })))
const NotificationBell = lazy(() => import('./NotificationBell').then((m) => ({ default: m.NotificationBell })))
/** Same size as the account button, so nothing shifts while it loads. */
const AvatarSpace = () => <span aria-hidden="true" className="h-11 w-11 rounded-full bg-crimson" />

const CartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M6 7h12l-1 13H7L6 7z" />
    <path d="M9 7V5a3 3 0 0 1 6 0v2" />
  </svg>
)

const iconBtn =
  'fx fx-icon relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line sm:h-11 sm:w-11'

export function Navbar() {
  const { count: cartCount } = useCart()
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const closeSearch = useCallback(() => setSearching(false), [])
  const { user, loading } = useAuth()

  // Transparent over the hero, frosted black once the page scrolls.
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        solid || open ? 'border-line bg-ink/85 backdrop-blur-xl' : 'border-transparent'
      }`}
    >
      <Container className="flex h-20 items-center justify-between gap-5">
        <Link to="/" onClick={close} className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-label={`${BRAND.name} home`}>
          <Seal />
          <span className="nav-name font-serif font-semibold">Non Veg Pickle</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium xl:flex">
          {NAV_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) =>
                `relative py-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-crimson-hi after:transition-transform after:duration-300 after:ease-brand ${
                  isActive ? 'after:scale-x-100' : 'after:scale-x-0 after:origin-right hover:after:origin-left hover:after:scale-x-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search and Filter as one pill: two halves with a thin line between them. */}
          <div className="nav-pill">
            <button
              type="button"
              aria-label="Search pickles"
              aria-haspopup="dialog"
              onClick={() => {
                close()
                setSearching(true)
              }}
            >
              <SearchIcon />
            </button>
            <span className="nav-pill-line" aria-hidden="true" />
            <button
              type="button"
              aria-label="Filter pickles"
              aria-haspopup="dialog"
              onClick={(e) => {
                close()
                openFilters(e)
              }}
            >
              <FilterIcon />
            </button>
          </div>
          <Link to="/cart" onClick={close} className={iconBtn} aria-label={`Cart, ${cartCount} items`}>
            <CartIcon />
            {cartCount > 0 && (
              <span key={cartCount} className="cart-pop absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold">
                {cartCount}
              </span>
            )}
          </Link>
          {user && DIRECT_ORDERS && (
            <Suspense fallback={<span aria-hidden="true" className="hidden h-11 w-11 sm:block" />}>
              <NotificationBell uid={user.uid} onNavigate={close} />
            </Suspense>
          )}
          {!ACCOUNTS ? (
            // No accounts: My orders and the theme. Below xl the side drawer holds both.
            <div className="hidden xl:block">
              <SiteMenu buttonClass={iconBtn} onNavigate={close} />
            </div>
          ) : user ? (
            <Suspense fallback={<AvatarSpace />}>
              <AccountMenu user={user} onNavigate={close} />
            </Suspense>
          ) : (
            <Link
              to="/sign-in"
              className={`fx fx-line hidden rounded-full border border-crimson-hi px-5 py-2.5 text-sm font-semibold sm:inline-flex ${loading ? 'opacity-0' : ''}`}
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            className={`${iconBtn} xl:hidden`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </Container>

      {/* Phone / tablet menu: a side drawer */}
      <MobileMenu open={open} onClose={close} signedIn={!!user} />
      <SearchOverlay open={searching} onClose={closeSearch} />
    </header>
  )
}
