import type { ReactNode } from 'react'
import { Segmented, type SegmentOption } from '../components/ui/Segmented'
import { setTheme, useThemeChoice, type ThemeChoice } from './theme'

const glyph = (d: ReactNode, round = true) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin={round ? 'round' : undefined} aria-hidden="true">
    {d}
  </svg>
)
const Sun = glyph(
  <>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </>,
)
const Moon = glyph(<path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />)
const Device = glyph(
  <>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M9 20h6M12 16.5V20" />
  </>,
)

const OPTIONS: SegmentOption<ThemeChoice>[] = [
  { value: 'light', label: 'Light', glyph: Sun },
  { value: 'dark', label: 'Dark', glyph: Moon },
  { value: 'device', label: 'Device', glyph: Device },
]

const ABOUT: Record<ThemeChoice, string> = {
  light: 'Light: warm cream pages, always. Easy to read in daylight.',
  dark: 'Dark: the original crimson and black look, always. Comfortable at night.',
  device: 'Device: changes with your device’s clock. Cream from 6 am, dark from 7 pm, switching on its own.',
}

/** Light / Dark / Device switch for profile settings, with a line explaining the one chosen. */
export function ThemeSwitch({ className = '' }: { className?: string }) {
  const choice = useThemeChoice()
  return (
    <>
      <Segmented label="Theme" options={OPTIONS} value={choice} onChange={setTheme} className={className} />
      <p className="mt-3 text-[13px] leading-relaxed text-soft" aria-live="polite">
        {ABOUT[choice]}
      </p>
    </>
  )
}
