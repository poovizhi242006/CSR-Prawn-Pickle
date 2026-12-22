import type { CSSProperties } from 'react'
import { themedSrc, useTheme } from '../../theme/theme'

type ProductImageProps = {
  src?: string
  alt: string
  /** Shown inside the placeholder when there is no photo yet. */
  label?: string
  className?: string
  imgClassName?: string
  /** Extra inline style for the photo, e.g. moving it within the frame. */
  imgStyle?: CSSProperties
}

/** A product photo, or a clearly marked placeholder until CSR supplies one. */
export function ProductImage({ src, alt, label = 'Product photo', className = '', imgClassName = '', imgStyle }: ProductImageProps) {
  // A caller may position the frame itself (e.g. "absolute inset-0" to fill a card); only default to
  // `relative` otherwise, because two position utilities on one element clash and can collapse it.
  const theme = useTheme()
  const photo = themedSrc(src, theme)
  const position = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative'
  // Dish photos also come in a sharper double-size copy (slug@2x.webp) for phones and sharp screens.
  const srcSet = photo && /^\/products(-cream)?\/[^/]+\.webp$/.test(photo) ? `${photo} 1x, ${photo.replace(/\.webp$/, '@2x.webp')} 2x` : undefined
  return (
    <div className={`${position} overflow-hidden bg-photo ${className}`}>
      {photo ? (
        <img src={photo} srcSet={srcSet} alt={alt} loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`} style={imgStyle} />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (photo coming soon)`}
          className={`absolute inset-0 flex items-center justify-center p-4 text-center text-[11px] tracking-[1.5px] text-mute uppercase bg-[radial-gradient(ellipse_at_50%_45%,rgba(139,0,0,0.16),transparent_65%),repeating-linear-gradient(135deg,transparent_0_14px,color-mix(in_srgb,var(--color-white)_3%,transparent)_14px_15px)] ${imgClassName}`}
        >
          {label}
        </div>
      )}
    </div>
  )
}
