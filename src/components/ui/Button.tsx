import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'ghost' | 'dark' | 'ruby' | 'rubyDark'

const base =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full px-8 py-4 text-[15px] font-semibold fx disabled:cursor-default disabled:opacity-60'

const variants: Record<Variant, string> = {
  // Crimson with a soft light sweep on hover.
  primary:
    'fx-solid bg-crimson-hi text-white hover:bg-[#c0141e] before:absolute before:inset-y-0 before:-left-[60%] before:w-[45%] before:-skew-x-[18deg] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:transition-[left] before:duration-700 before:ease-brand hover:before:left-[120%]',
  ghost: 'fx-line border border-white/60 text-white',
  dark: 'fx-dark bg-ink text-white hover:bg-black',
  // Ruby glass (see index.css .rg / .rg-dark)
  ruby: 'rg',
  rubyDark: 'rg-dark',
}

const Arrow = () => (
  <span aria-hidden="true" className="fx-arrow">
    →
  </span>
)

type Common = { variant?: Variant; arrow?: boolean; className?: string; children: ReactNode }

/** A button that navigates to a route. */
export function ButtonLink({ to, variant = 'primary', arrow, className = '', children }: Common & { to: string }) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${className}`}>
      <span className="relative">{children}</span>
      {arrow && <Arrow />}
    </Link>
  )
}

/** A regular action button. */
export function Button({
  variant = 'primary',
  arrow,
  className = '',
  children,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      <span className="relative">{children}</span>
      {arrow && <Arrow />}
    </button>
  )
}
