type SealProps = {
  /** Diameter in pixels. */
  size?: number
  /** "outline" is the thin-ring mark used in the nav; "solid" is the crimson stamp. */
  variant?: 'outline' | 'solid'
  className?: string
}

/** The circular CSR mark. */
export function Seal({ size = 42, variant = 'outline', className = '' }: SealProps) {
  const fontSize = Math.round(size * 0.38)
  if (variant === 'solid') {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-crimson shadow-[0_0_0_1px_var(--color-burgundy)] ${className}`}
        style={{ width: size, height: size }}
      >
        <span
          className="flex items-center justify-center rounded-full border border-dashed border-white/45 font-serif font-bold"
          style={{ width: size * 0.8, height: size * 0.8, fontSize }}
        >
          CSR
        </span>
      </span>
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-crimson-hi font-serif font-bold ${className}`}
      style={{ width: size, height: size, fontSize }}
    >
      CSR
    </span>
  )
}
