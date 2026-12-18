import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Signature divider: a thin tide line that draws itself as the visitor scrolls past it. */
export function TideDivider() {
  const ref = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduce) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      // 0 when the line enters at the bottom of the screen, 1 when it reaches 40% from the top
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight * 0.6)))
      el.style.setProperty('--off', String(1600 * (1 - p)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduce])

  return (
    <svg ref={ref} className="h-tide" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 30 C 120 10, 240 50, 360 30 S 600 10, 720 30 S 960 50, 1080 30 S 1320 10, 1440 30" />
      <path d="M0 40 C 140 22, 260 58, 400 40 S 640 22, 780 40 S 1020 58, 1160 40 S 1360 26, 1440 38" />
    </svg>
  )
}
