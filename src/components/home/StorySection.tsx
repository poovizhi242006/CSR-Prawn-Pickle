import { useEffect, useRef, useState } from 'react'
import { STORY_CHAPTERS } from '../../data/story'
import { themedSrc, useTheme } from '../../theme/theme'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { SectionHead } from './SectionHead'

// Chapter text is a placeholder until CSR supplies its real story.
// Photos come from the Our Story page: the coast, the kitchen, and the jar.
const photo = (i: number) => STORY_CHAPTERS[i]?.image
const CHAPTERS = [
  { n: '01', kicker: 'Chapter one', title: 'Where it began', text: '[Origin of CSR Prawn Pickle, in two or three sentences, supplied by the business.]', image: photo(0) },
  { n: '02', kicker: 'Chapter two', title: 'How every jar is made', text: '[Your real preparation approach, in a few sentences, supplied by the business.]', image: photo(1) },
  { n: '03', kicker: 'Chapter three', title: 'What makes it ours', text: '[What sets CSR apart, in your own words.]', image: photo(2) },
]

/** Our Story: the photo stays put while short chapters scroll past and light up. */
export function StorySection() {
  const theme = useTheme()
  const [current, setCurrent] = useState(0)
  const [shown, setShown] = useState(0)
  const [out, setOut] = useState(false)
  const refs = useRef<(HTMLElement | null)[]>([])
  const active = useRef(0)

  useEffect(() => {
    let timer = 0
    // The big chapter number slides out, swaps, and slides back in when the chapter changes.
    const go = (i: number) => {
      if (i < 0 || i === active.current) return
      active.current = i
      setCurrent(i)
      setOut(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        setShown(active.current)
        setOut(false)
      }, 250)
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) go(refs.current.indexOf(e.target as HTMLElement))
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <section className="h-sec" id="story" style={{ paddingBottom: 60 }}>
      <Container>
        <SectionHead
          eyebrow="Our story"
          title={
            <>
              The story behind <em>every jar</em>
            </>
          }
        />
        <div className="h-story-grid">
          <div className="h-story-sticky">
            {/* One photo per chapter, cross-fading as the chapters change. */}
            <div className="h-story-photos">
              {CHAPTERS.map((c, i) =>
                c.image ? (
                  <img key={c.n} src={themedSrc(c.image, theme)} alt="" loading="lazy" className={i === current ? 'is-on' : ''} />
                ) : null,
              )}
              <span className="h-story-tag">Illustrative image</span>
            </div>
            <div className="h-chap-num" aria-hidden="true">
              <span className={out ? 'is-out' : ''}>{CHAPTERS[shown].n}</span>
            </div>
          </div>
          <div className="flex flex-col">
            {CHAPTERS.map((c, i) => (
              <article
                key={c.n}
                ref={(el) => {
                  refs.current[i] = el
                }}
                className={`h-chapter ${i === current ? 'is-current' : ''}`}
              >
                <span className="text-xs tracking-[3px] text-soft uppercase">{c.kicker}</span>
                <h3 className="font-serif text-[44px] leading-[1.05] font-semibold">{c.title}</h3>
                <p className="max-w-[440px] text-base leading-relaxed text-soft">{c.text}</p>
                {i === CHAPTERS.length - 1 && (
                  <ButtonLink to="/our-story" variant="ghost" arrow className="mt-2 self-start">
                    Read the full story
                  </ButtonLink>
                )}
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
