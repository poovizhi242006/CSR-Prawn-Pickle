// Keeps the order progress tracker (Cart → Delivery details → Review → WhatsApp) at the same place
// on screen when the customer moves from one step to the next, so the page never seems to jump.

/** Lowest the tracker may sit: just under the fixed 80px navbar, with a little air. */
const MIN_TOP = 104

let saved: number | null = null

const tracker = () => document.querySelector<HTMLElement>('nav[aria-label="Order progress"]')

/** Notes where the tracker is on screen now (nothing if this page has none). */
export function rememberSteps() {
  const el = tracker()
  saved = el ? el.getBoundingClientRect().top : null
}

/**
 * Scrolls so the tracker on the new page or step is where it was before.
 * Returns false when there is nothing to restore, so the caller can go to the top instead.
 */
export function restoreSteps() {
  const el = tracker()
  const top = saved
  saved = null
  if (!el || top === null) return false
  const docTop = el.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: Math.max(0, docTop - Math.max(MIN_TOP, top)), left: 0, behavior: 'instant' })
  return true
}
