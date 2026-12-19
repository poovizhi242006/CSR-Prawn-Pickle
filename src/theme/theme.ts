import { useSyncExternalStore } from 'react'
import heroSpoon from '../assets/hero-spoon.webp'
import heroCream from '../assets/hero-spoon-cream.webp'

/** "light" is the cream theme (the default); "dark" is the original crimson-and-black theme. */
export type Theme = 'light' | 'dark'

const KEY = 'csr-theme'
const listeners = new Set<() => void>()

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0D0D0D' : '#FEEEE1')
  listeners.forEach((l) => l())
}

/** Switch theme, remember it, and cross-fade where the browser supports it. */
export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (doc.startViewTransition && !reduce) doc.startViewTransition(() => apply(theme))
  else apply(theme)
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'light' as Theme)

/** The cream-background version of a product or meal photo, when the cream theme is on. */
export function themedSrc(src: string | undefined, theme: Theme) {
  if (!src || theme === 'dark') return src
  if (src === heroSpoon) return heroCream
  if (src === '/story/coast.webp') return '/story/coast-cream.webp'
  return src.replace(/^\/products\//, '/products-cream/').replace(/^\/meals\//, '/meals-cream/')
}
