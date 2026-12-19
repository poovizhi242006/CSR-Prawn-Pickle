import type { ReactNode } from 'react'
import { Container } from './Container'
import { Eyebrow } from './Eyebrow'

type PageHeaderProps = {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
}

/** Standard top section for inner pages. */
export function PageHeader({ eyebrow, title, intro }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-line pt-36 pb-16 sm:pt-44 sm:pb-20">
      <div
        aria-hidden="true"
        className="theme-glow pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(139,0,0,0.25),transparent_65%)]"
      />
      <Container className="relative flex flex-col gap-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-3xl font-serif text-5xl leading-none font-semibold sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="max-w-xl text-[17px] leading-relaxed text-soft">{intro}</p>}
      </Container>
    </header>
  )
}
