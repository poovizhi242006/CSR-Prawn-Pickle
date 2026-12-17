import type { ReactNode } from 'react'

/** Centred page-width wrapper (max 1280px) with responsive side padding. */
export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-5 sm:px-8 ${className}`}>{children}</div>
}
