import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[80svh] items-center pt-28 pb-20">
      <Container className="flex flex-col items-start gap-6">
        <Eyebrow>Page not found</Eyebrow>
        <h1 className="font-serif text-6xl leading-none font-semibold sm:text-7xl">
          This jar seems to be <em className="font-medium">empty.</em>
        </h1>
        <p className="max-w-lg text-[17px] leading-relaxed text-soft">
          The page you're looking for doesn't exist or has moved.
        </p>
        <ButtonLink to="/" arrow>
          Back to home
        </ButtonLink>
      </Container>
    </section>
  )
}
