import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { StagePanel } from '../components/ui/StagePanel'
import { BRAND } from '../data/site'

/** Stage 1 foundation hero. The full approved homepage (Crimson Spoonful hero,
 *  collection, compass, heat, story, pairings, ordering) is built in Stage 6. */
export default function HomePage() {
  return (
    <>
      <section className="relative flex min-h-svh items-center overflow-hidden pt-28 pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[-200px] h-[900px] w-[900px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(139,0,0,0.28),rgba(92,0,30,0.12)_40%,transparent_68%)]"
        />
        <Container className="relative">
          <Eyebrow>Premium prawn pickles</Eyebrow>
          <h1 className="mt-6 mb-7 max-w-4xl font-serif text-[clamp(52px,7.4vw,112px)] leading-[0.95] font-semibold">
            From coastal flavours to your <em className="font-medium">dining table.</em>
          </h1>
          <p className="max-w-xl text-[17px] leading-relaxed text-soft">
            [BRAND INTRO — one or two sentences about {BRAND.name}, supplied by the business]
          </p>
          <div className="mt-9 flex flex-wrap gap-3.5">
            <ButtonLink to="/collection" arrow>
              Explore the collection
            </ButtonLink>
            <ButtonLink to="/flavour-compass" variant="ghost">
              Find your flavour
            </ButtonLink>
          </div>
        </Container>
      </section>
      <StagePanel stage="Stage 6">
        The full approved homepage: the Crimson Spoonful hero with its cinematic reveal, the collection rail, Flavour
        Compass, Heat Experience, Our Story chapters, food pairings and How Ordering Works.
      </StagePanel>
    </>
  )
}
