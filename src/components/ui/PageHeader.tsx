import type { ReactNode } from 'react'
import { Container } from './Container'
import { Eyebrow } from './Eyebrow'

type PageHeaderProps = {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  /** Shorter header for the ordering steps, so the steps and form stay near the top. */
  compact?: boolean
}

/** Standard top section for inner pages. */
export function PageHeader({ eyebrow, title, intro, compact }: PageHeaderProps) {
  return (
    <header className={`relative overflow-hidden border-b border-line ${compact ? 'pt-28 pb-8 sm:pt-32 sm:pb-10' : 'pt-36 pb-16 sm:pt-44 sm:pb-20'}`}>
      <div
        aria-hidden="true"
        className="theme-glow pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(139,0,0,0.25),transparent_65%)]"
      />
      <Container className={`relative flex flex-col ${compact ? 'gap-3' : 'gap-5'}`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className={`max-w-3xl font-serif leading-none font-semibold ${compact ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl lg:text-7xl'}`}>{title}</h1>
        {intro && <p className={`leading-relaxed text-soft ${compact ? 'max-w-3xl text-[15px] sm:min-h-[3.25em]' : 'max-w-xl text-[17px]'}`}>{intro}</p>}
      </Container>
    </header>
  )
}
