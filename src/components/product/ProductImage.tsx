type ProductImageProps = {
  src?: string
  alt: string
  /** Shown inside the placeholder when there is no photo yet. */
  label?: string
  className?: string
  imgClassName?: string
}

/** A product photo, or a clearly marked placeholder until CSR supplies one. */
export function ProductImage({ src, alt, label = 'Product photo', className = '', imgClassName = '' }: ProductImageProps) {
  // A caller may position the frame itself (e.g. "absolute inset-0" to fill a card); only default to
  // `relative` otherwise, because two position utilities on one element clash and can collapse it.
  const position = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative'
  return (
    <div className={`${position} overflow-hidden bg-[#151111] ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`} />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (photo coming soon)`}
          className={`absolute inset-0 flex items-center justify-center p-4 text-center text-[11px] tracking-[1.5px] text-[#9a8789] uppercase bg-[radial-gradient(ellipse_at_50%_45%,rgba(139,0,0,0.16),transparent_65%),repeating-linear-gradient(135deg,transparent_0_14px,rgba(255,255,255,0.02)_14px_15px)] ${imgClassName}`}
        >
          {label}
        </div>
      )}
    </div>
  )
}
