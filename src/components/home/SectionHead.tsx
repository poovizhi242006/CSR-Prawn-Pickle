import type { ReactNode } from 'react'
import { Eyebrow } from '../ui/Eyebrow'

/** Eyebrow + large heading (revealed with a mask wipe), with optional content on the right. */
export function SectionHead({ eyebrow, title, aside }: { eyebrow: string; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="h-head">
      <div className="flex flex-col gap-[18px]">
        <Eyebrow className="h-rv">{eyebrow}</Eyebrow>
        <h2 className="h-h2 h-mask">{title}</h2>
      </div>
      {aside && <div className="h-rv h-d2">{aside}</div>}
    </div>
  )
}
