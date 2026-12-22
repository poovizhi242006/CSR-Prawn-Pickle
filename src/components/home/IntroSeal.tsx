import { useEffect, useState } from 'react'
import { SEEN_KEY } from './introState'

type Phase = 'seal' | 'seam' | 'open' | 'done'

/**
 * Signature intro, "the Seal opens the tide": the CSR seal stamps down, a crimson tide line
 * glows across the middle of the screen, and the page parts along it. Plays once per session.
 */
export function IntroSeal({ onReveal }: { onReveal: () => void }) {
  const [phase, setPhase] = useState<Phase>('seal')

  useEffect(() => {
    sessionStorage.setItem(SEEN_KEY, '1')
    document.body.style.overflow = 'hidden'
    const timers = [
      window.setTimeout(() => setPhase('seam'), 1150),
      window.setTimeout(() => {
        setPhase('open')
        document.body.style.overflow = ''
        onReveal()
      }, 1700),
      window.setTimeout(() => setPhase('done'), 2900),
    ]
    return () => {
      timers.forEach(window.clearTimeout)
      document.body.style.overflow = ''
    }
  }, [onReveal])

  if (phase === 'done') return null
  return (
    <div className={`h-intro ${phase !== 'seal' ? 'is-seam' : ''} ${phase === 'open' ? 'is-open' : ''}`} aria-hidden="true">
      <div className="half top" />
      <div className="half bot" />
      <div className="seam" />
      <div className="mark">
        <div className="seal">
          <span>CSR</span>
        </div>
        <div className="word">Non Veg Pickle</div>
      </div>
    </div>
  )
}
