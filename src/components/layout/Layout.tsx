import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { rememberSteps, restoreSteps } from '../../orders/stepsInPlace'
import { Footer } from './Footer'
import { useAuth } from '../../auth/useAuth'
import { FilterPopup } from './FilterPopup'
import { Navbar } from './Navbar'
import { DIRECT_ORDERS } from '../../data/site'

/** Live order pop-ups are for signed-in customers only, so their code downloads after sign-in. */
const LiveOrderAlert = lazy(() => import('./LiveOrderAlert').then((m) => ({ default: m.LiveOrderAlert })))

/**
 * Scroll to the top on page change, or to the #section when the link has one.
 * Between order steps (cart → checkout → sent) the progress tracker stays where it was on screen.
 */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  // Note the tracker's place on every click, before any page change the click causes.
  useEffect(() => {
    document.addEventListener('click', rememberSteps, true)
    return () => document.removeEventListener('click', rememberSteps, true)
  }, [])
  // Before paint, so the new page never shows at the old scroll position first.
  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    if (restoreSteps()) return
    // Jump straight to the top: the page-wide smooth scrolling would otherwise animate it.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
}

export function Layout() {
  useScrollOnNavigate()
  const { user } = useAuth()
  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-crimson-hi px-4 py-2 text-sm font-semibold focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <FilterPopup />
      {user && DIRECT_ORDERS && (
        <Suspense fallback={null}>
          <LiveOrderAlert />
        </Suspense>
      )}
    </>
  )
}
