import type { ReactNode } from 'react'

type FilterChipProps = {
  selected: boolean
  onClick: () => void
  children: ReactNode
}

/** A pill-shaped toggle used for filters. */
export function FilterChip({ selected, onClick, children }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold whitespace-nowrap transition-colors duration-300 ${
        selected ? 'border-crimson-hi bg-crimson-hi text-white' : 'border-line text-soft hover:border-[#555] hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}
