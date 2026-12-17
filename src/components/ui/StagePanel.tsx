import type { ReactNode } from 'react'
import { Container } from './Container'

/** Temporary panel on pages whose content is built in a later stage. */
export function StagePanel({ stage, children }: { stage: string; children: ReactNode }) {
  return (
    <section className="py-20">
      <Container>
        <div className="rounded-3xl border border-dashed border-[#3a2a2c] bg-charcoal/60 p-8 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-mute">Built in {stage}</p>
          <div className="mt-4 max-w-2xl text-[15px] leading-relaxed text-soft">{children}</div>
        </div>
      </Container>
    </section>
  )
}
