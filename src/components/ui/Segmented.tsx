import type { CSSProperties, ReactNode } from 'react'

export type SegmentOption<T extends string> = { value: T; label: string; glyph?: ReactNode }

/** A pill switch with a sliding crimson thumb (Light / Dark / Device, Cash / Online…). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
}: {
  label: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div
      className={`theme-seg ${className}`}
      role="radiogroup"
      aria-label={label}
      style={{ '--n': options.length, '--i': index } as CSSProperties}
    >
      <span className="thumb" aria-hidden="true" />
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => value !== o.value && onChange(o.value)}>
          {o.glyph}
          {o.label}
        </button>
      ))}
    </div>
  )
}
