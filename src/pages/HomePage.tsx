import { useCallback, useEffect, useRef, useState } from 'react'
import { ClosingCta } from '../components/home/ClosingCta'
import { CollectionRail } from '../components/home/CollectionRail'
import { CompassSection } from '../components/home/CompassSection'
import { HeatSection } from '../components/home/HeatSection'
import { HeroSection } from '../components/home/HeroSection'
import '../components/home/home.css'
import { IntroSeal } from '../components/home/IntroSeal'
import { shouldPlayIntro } from '../components/home/introState'
import { OrderingSection } from '../components/home/OrderingSection'
import { PairingsSection } from '../components/home/PairingsSection'
import { StorySection } from '../components/home/StorySection'
import { TideDivider } from '../components/home/TideDivider'

/** The approved homepage: The Crimson Spoonful hero and the signature sections. */
export default function HomePage() {
  const root = useRef<HTMLDivElement>(null)
  const [playIntro] = useState(shouldPlayIntro)
  const [ready, setReady] = useState(false)
  const [revealed, setRevealed] = useState(false)

  // Start the hero sequence: after the intro opens, or straight away if it isn't playing.
  const reveal = useCallback(() => window.setTimeout(() => setReady(true), 250), [])
  useEffect(() => {
    if (playIntro) return
    const t = window.setTimeout(() => setReady(true), 60)
    return () => window.clearTimeout(t)
  }, [playIntro])
  // Once the reveal has finished, the hero switches to its quick, interactive timings.
  useEffect(() => {
    if (!ready) return
    const t = window.setTimeout(() => setRevealed(true), 3400)
    return () => window.clearTimeout(t)
  }, [ready])

  // Scroll reveals for every section.
  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>('.h-rv, .h-mask, [data-reveal]')
    if (!els) return
    // A .h-mask heading starts fully clipped, and browsers never report a fully clipped element as
    // visible, so it would stay hidden for good. Watch its parent instead and reveal the heading from there.
    const watched = new Map<Element, HTMLElement[]>()
    els.forEach((el) => {
      const target = el.classList.contains('h-mask') && el.parentElement ? el.parentElement : el
      watched.set(target, [...(watched.get(target) ?? []), el])
    })
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            watched.get(e.target)?.forEach((el) => el.classList.add('is-in'))
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.18 },
    )
    watched.forEach((_, target) => io.observe(target))
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} className={`${ready ? 'h-ready' : ''} ${revealed ? 'h-revealed' : ''}`}>
      {playIntro && <IntroSeal onReveal={reveal} />}
      <HeroSection ready={ready} />
      <TideDivider />
      <CollectionRail />
      <CompassSection />
      <HeatSection />
      <TideDivider />
      <StorySection />
      <TideDivider />
      <PairingsSection />
      <OrderingSection />
      <ClosingCta />
    </div>
  )
}
