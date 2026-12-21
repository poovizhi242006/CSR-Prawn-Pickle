import { useSyncExternalStore } from 'react'
import heroSpoon from '../assets/hero-spoon.webp'
import heroCream from '../assets/hero-spoon-cream.webp'

/** "light" is the cream theme (the default); "dark" is the original crimson-and-black theme. */
export type Theme = 'light' | 'dark'
/** What the visitor chose: a theme, or "device" to follow the device's clock (cream by day, dark by night). */
export type ThemeChoice = Theme | 'device'

const KEY = 'csr-theme'
const listeners = new Set<() => void>()

/** "Device" uses the device's clock: dark from 7 pm, cream again from 6 am. Keep in step with index.html. */
export const NIGHT_FROM = 19
export const DAY_FROM = 6
const isNight = (d = new Date()) => d.getHours() >= NIGHT_FROM || d.getHours() < DAY_FROM

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function getThemeChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'dark' || v === 'device' ? v : 'light'
  } catch {
    return 'light'
  }
}

const resolve = (choice: ThemeChoice): Theme => (choice === 'device' ? (isNight() ? 'dark' : 'light') : choice)
const notify = () => listeners.forEach((l) => l())

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0D0D0D' : '#FEEEE1')
}

/** Switch to a theme (or follow the device), remember it, and cross-fade where the browser supports it. */
// The theme last asked for. A fade may still be on its way, so the page itself can lag behind.
let wanted: Theme | null = null

function switchTo(theme: Theme) {
  if (theme === (wanted ?? getTheme())) return
  wanted = theme
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
  if (doc.startViewTransition && !reduce) {
    // A quick second switch skips the first fade: that's expected, not an error.
    doc.startViewTransition(() => apply(theme)).ready.catch(() => {})
  } else apply(theme)
}

export function setTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  switchTo(resolve(choice))
  notify()
}

// "Device": switch on its own at 7 pm and 6 am while the page is open. Also re-check when the
// visitor comes back to the tab, because timers pause while a phone or laptop sleeps.
function followClock() {
  if (getThemeChoice() !== 'device') return
  switchTo(resolve('device'))
  notify()
}
function nextChangeIn() {
  const now = new Date()
  const next = new Date(now)
  next.setHours(isNight(now) ? DAY_FROM : NIGHT_FROM, 0, 0, 0)
  if (next <= now) next.setDate(next.getDate() + 1)
  return next.getTime() - now.getTime()
}
function scheduleClock() {
  setTimeout(
    () => {
      followClock()
      scheduleClock()
    },
    Math.min(nextChangeIn() + 1000, 60 * 60 * 1000),
  )
}
scheduleClock()
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && followClock())

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/** The theme on screen now. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => 'light' as Theme)
/** The visitor's choice (light, dark or device), for the settings switch. */
export const useThemeChoice = () => useSyncExternalStore(subscribe, getThemeChoice, () => 'light' as ThemeChoice)

/** The cream-background version of a product or meal photo, when the cream theme is on. */
export function themedSrc(src: string | undefined, theme: Theme) {
  if (!src || theme === 'dark') return src
  if (src === heroSpoon) return heroCream
  if (src === '/story/coast.webp') return '/story/coast-cream.webp'
  return src.replace(/^\/products\//, '/products-cream/').replace(/^\/meals\//, '/meals-cream/')
}
