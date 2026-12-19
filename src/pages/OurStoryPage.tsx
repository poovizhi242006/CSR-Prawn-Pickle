import { useEffect, useRef, type RefObject } from 'react'
import heroSpoon from '../assets/hero-spoon.webp'
import heroCream from '../assets/hero-spoon-cream.webp'
import { useTheme } from '../theme/theme'
import { ProductImage } from '../components/product/ProductImage'
import '../components/story/story.css'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Seal } from '../components/ui/Seal'
import { FOUNDER_NOTE, STORY_CHAPTERS, STORY_INTRO, STORY_VALUES } from '../data/story'

/** Adds `is-in` to every `.st-rv` element inside the page as it scrolls into view. */
function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const items = el.querySelectorAll<HTMLElement>('.st-rv')
    if (!('IntersectionObserver' in window)) {
      items.forEach((i) => i.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [root])
}

/** Fills the crimson thread as the reader scrolls through the journey. */
function useThread(journey: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = journey.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const mid = window.innerHeight * 0.55
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height))
      el.style.setProperty('--thread', p.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [journey])
}

function IllustrativeTag() {
  return (
    <span className="dark-island absolute top-3 left-3 z-[2] rounded-full bg-black/60 px-3 py-1 text-[10px] font-semibold tracking-[1.5px] text-soft uppercase backdrop-blur">
      Illustrative image
    </span>
  )
}

export default function OurStoryPage() {
  const theme = useTheme()
  const page = useRef<HTMLDivElement>(null)
  const journey = useRef<HTMLOListElement>(null)
  useReveal(page)
  useThread(journey)

  return (
    <div ref={page} className="st-page">
      {/* Prologue */}
      <header className="st-hero">
        <div className="st-hero-glow" aria-hidden="true" />
        <Container className="st-hero-grid">
          <div className="flex flex-col gap-6">
            <Eyebrow className="st-in">Our story</Eyebrow>
            <h1 className="font-serif text-[clamp(52px,7vw,104px)] leading-[0.95] font-semibold">
              <span className="st-line"><span>The story</span></span>
              <span className="st-line"><span>behind <em className="font-medium text-blush">every jar</em></span></span>
            </h1>
            <p className="st-in st-d3 max-w-md text-[17px] leading-relaxed text-soft">{STORY_INTRO}</p>
            <a href="#journey" className="st-in st-d4 st-cue">
              <span>Follow the journey</span>
              <i aria-hidden="true" />
            </a>
          </div>
          <figure className="st-hero-photo">
            <img src={theme === 'light' ? heroCream : heroSpoon} alt="A spoonful of crimson prawn pickle lifted from the jar" />
            <IllustrativeTag />
          </figure>
        </Container>
      </header>

      {/* The journey: coast → kitchen → jar → table */}
      <section id="journey" className="st-sec">
        <Container>
          <div className="st-rv mb-20 flex flex-col items-center gap-4 text-center">
            <Eyebrow>Four chapters</Eyebrow>
            <h2 className="font-serif text-[clamp(40px,5vw,68px)] leading-none font-semibold">
              From the coast <em className="font-medium text-blush">to your table</em>
            </h2>
          </div>

          <ol ref={journey} className="st-journey">
            <span className="st-thread" aria-hidden="true">
              <i />
            </span>
            {STORY_CHAPTERS.map((c, i) => (
              <li key={c.n} className={`st-chapter st-rv ${i % 2 ? 'is-flip' : ''}`}>
                <span className="st-node" aria-hidden="true">
                  {c.n}
                </span>
                <div className="st-photo">
                  <ProductImage src={c.image} alt={c.imageLabel} label={c.imageLabel} className="h-full w-full" />
                  {c.image && c.illustrative && <IllustrativeTag />}
                </div>
                <div className="st-copy">
                  <span className="st-num" aria-hidden="true">
                    {c.n}
                  </span>
                  <span className="text-xs font-semibold tracking-[3px] text-crimson-hi uppercase">{c.kicker}</span>
                  <h3 className="font-serif text-[clamp(34px,3.6vw,50px)] leading-[1.02] font-semibold">{c.title}</h3>
                  <p className="max-w-[430px] text-base leading-relaxed text-soft">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Founder's note */}
      <section className="st-sec pt-0">
        <Container>
          <figure className="st-note st-rv">
            <span className="st-quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote className="relative font-serif text-[clamp(28px,3.4vw,46px)] leading-[1.15] font-medium">
              {FOUNDER_NOTE.quote}
            </blockquote>
            <figcaption className="relative mt-10 flex items-center gap-4">
              <Seal size={54} variant="solid" />
              <span className="flex flex-col">
                <span className="font-semibold">{FOUNDER_NOTE.name}</span>
                <span className="text-sm text-blush/80">{FOUNDER_NOTE.role}</span>
              </span>
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* What we stand for */}
      <section className="st-sec pt-0">
        <Container>
          <div className="st-rv mb-12 flex flex-col gap-4">
            <Eyebrow>What we stand for</Eyebrow>
            <h2 className="font-serif text-[clamp(38px,4.4vw,60px)] leading-none font-semibold">
              Made the <em className="font-medium text-blush">CSR</em> way
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {STORY_VALUES.map((v, i) => (
              <article key={v.title} className="st-value st-rv" style={{ transitionDelay: `${i * 120}ms` }}>
                <span className="font-serif text-5xl font-semibold text-crimson-hi">0{i + 1}</span>
                <h3 className="font-serif text-3xl font-semibold">{v.title}</h3>
                <p className="text-[15px] leading-relaxed text-soft">{v.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-10 text-xs tracking-[1px] text-mute">
            Text in [brackets] and photos marked “Illustrative image” are placeholders until CSR supplies its own.
          </p>
        </Container>
      </section>

      {/* Closing */}
      <section className="st-close">
        <Container className="relative flex flex-col items-center gap-7 text-center">
          <Seal size={72} variant="solid" className="st-rv st-stamp" />
          <h2 className="st-rv font-serif text-[clamp(44px,6vw,84px)] leading-none font-semibold">
            Now, taste <em className="font-medium">the story</em>
          </h2>
          <div className="st-rv flex flex-wrap justify-center gap-4">
            <ButtonLink to="/collection" variant="dark" arrow>
              Explore the collection
            </ButtonLink>
            <ButtonLink to="/flavour-compass" variant="ghost">
              Find your flavour
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  )
}
