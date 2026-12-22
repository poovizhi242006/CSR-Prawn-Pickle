import { BRAND } from '../../data/site'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'

export function ClosingCta() {
  return (
    <section className="h-cta">
      <Container className="relative flex flex-col items-center gap-[26px]">
        <div className="h-rv text-xs font-semibold tracking-[3px] text-blush uppercase">{BRAND.name}</div>
        <h2 className="h-mask max-w-[900px] font-serif text-[clamp(44px,6vw,88px)] leading-none font-semibold">{BRAND.tagline}</h2>
        <ButtonLink to="/#collection" variant="dark" arrow className="h-rv h-d2">
          Explore the collection
        </ButtonLink>
      </Container>
    </section>
  )
}
