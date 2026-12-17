import type { ReactNode } from 'react'

/** Small uppercase label with a crimson rule, used above headings. */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-3.5 text-xs font-semibold uppercase tracking-[3px] text-soft ${className}`}>
      <span aria-hidden="true" className="h-0.5 w-10 bg-crimson-hi" />
      {children}
    </div>
  )
}
