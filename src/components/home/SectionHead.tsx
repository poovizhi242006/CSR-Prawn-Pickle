import type { ReactNode } from 'react'
import { Eyebrow } from '../ui/Eyebrow'

/** Eyebrow + large heading (revealed with a mask wipe), an optional line under it, and optional content on the right. */
export function SectionHead({ eyebrow, title, intro, aside, className = '' }: { eyebrow: string; title: ReactNode; intro?: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={`h-head ${className}`}>
      <div className="flex flex-col gap-[18px]">
        <Eyebrow className="h-rv">{eyebrow}</Eyebrow>
        <h2 className="h-h2 h-mask">{title}</h2>
        {intro && <p className="h-rv h-d1 max-w-[560px] text-[17px] leading-relaxed text-soft">{intro}</p>}
      </div>
      {aside && <div className="h-rv h-d2">{aside}</div>}
    </div>
  )
}
