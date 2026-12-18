export const SEEN_KEY = 'csr-intro-seen'

/** True if the intro should play: first visit of this browser session, motion allowed. */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return sessionStorage.getItem(SEEN_KEY) !== '1'
}
