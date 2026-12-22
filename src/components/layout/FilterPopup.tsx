import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { FLAVOURS, type FlavourId } from '../../data/flavours'
import { HEAT_LEVELS } from '../../data/heat'
import { CATEGORIES, CATEGORY_LABEL, type Category } from '../../data/products'
import { searchProducts } from '../../data/search'
import { FILTERS_EVENT } from './filters'

export const FilterIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
)

const isCategory = (v: string | null): v is Category => CATEGORIES.includes(v as Category)
const isFlavour = (v: string | null): v is FlavourId => FLAVOURS.some((f) => f.id === v)

/**
 * Type / Hot / Flavour, in a pop-up that ripples open from the Filter button. Shows live how many jars match;
 * "Show pickles" opens the collection with those filters (and keeps any search already on the collection).
 * Mounted once in the layout.
 */
export function FilterPopup() {
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null)
  const [closing, setClosing] = useState(false)
  const [type, setType] = useState<Category | null>(null)
  const [heat, setHeat] = useState<number | null>(null)
  const [flavour, setFlavour] = useState<FlavourId | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const panel = useRef<HTMLDivElement>(null)
  const open = origin !== null
  const onCollection = location.pathname === '/collection'
  const q = onCollection ? (new URLSearchParams(location.search).get('q') ?? '') : ''

  // Open: start from the filters already on the collection page.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const p = new URLSearchParams(window.location.pathname === '/collection' ? window.location.search : '')
      const t = p.get('type')
      const h = Number(p.get('heat'))
      const f = p.get('flavour')
      setType(isCategory(t) ? t : null)
      setHeat(h >= 1 && h <= 5 ? h : null)
      setFlavour(isFlavour(f) ? f : null)
      setClosing(false)
      setOrigin((e as CustomEvent<{ x: number; y: number }>).detail)
    }
    window.addEventListener(FILTERS_EVENT, onOpen)
    return () => window.removeEventListener(FILTERS_EVENT, onOpen)
  }, [])

  const close = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(() => {
      setOrigin(null)
      setClosing(false)
    }, 380)
  }
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const id = requestAnimationFrame(() => panel.current?.focus())
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null

  const count = searchProducts(q).filter(
    (p) => (type === null || p.category === type) && (heat === null || p.heat === heat) && (flavour === null || p.flavours.includes(flavour)),
  ).length
  const any = type !== null || heat !== null || flavour !== null

  const apply = () => {
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (type) p.set('type', type)
    if (heat) p.set('heat', String(heat))
    if (flavour) p.set('flavour', flavour)
    const qs = p.toString()
    navigate(`/collection${qs ? `?${qs}` : ''}`, { replace: onCollection })
    close()
  }

  const chip = (selected: boolean, onClick: () => void, label: string, i: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`fp-chip inline-flex h-11 items-center rounded-full border px-5 text-sm font-semibold whitespace-nowrap transition-colors duration-300 ${
        selected ? 'border-crimson-hi bg-crimson-hi text-white' : 'border-line text-soft hover:border-ghost hover:text-white'
      }`}
      style={{ '--d': `${160 + i * 28}ms` } as CSSProperties}
    >
      {label}
    </button>
  )
  const group = (title: string, first: number, chips: ReactNode[]) => (
    <fieldset className="min-w-0">
      <legend className="fp-chip mb-3 text-[11px] font-semibold tracking-[3px] text-soft uppercase" style={{ '--d': `${140 + first * 28}ms` } as CSSProperties}>
        {title}
      </legend>
      <div className="flex flex-wrap gap-2">{chips}</div>
    </fieldset>
  )

  return createPortal(
    <div className={`fp-root ${closing ? 'is-closing' : ''}`} style={{ '--ox': `${origin.x}px`, '--oy': `${origin.y}px` } as CSSProperties}>
      <span className="fp-ring" aria-hidden="true" />
      <div className="fp-layer">
        <button type="button" className="fp-backdrop" aria-label="Close filters" tabIndex={-1} onClick={close} />
        <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="fp-title" className="fp-panel outline-none">
          <div className="flex items-start justify-between gap-4">
            <div className="fp-chip" style={{ '--d': '90ms' } as CSSProperties}>
              <p className="text-[11px] font-semibold tracking-[3px] text-blush uppercase">Filter</p>
              <h2 id="fp-title" className="mt-1 font-serif text-[clamp(30px,4vw,40px)] leading-none font-semibold">
                Find your <em className="font-medium text-blush">pickle</em>
              </h2>
            </div>
            <button type="button" onClick={close} className="fx fx-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-soft hover:text-white" aria-label="Close filters">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="mt-7 flex flex-col gap-6">
            {group('Type', 0, [
              chip(type === null, () => setType(null), 'All', 0),
              ...CATEGORIES.map((c, i) => chip(type === c, () => setType(c), CATEGORY_LABEL[c], 1 + i)),
            ])}
            {group('Hot', 4, [
              chip(heat === null, () => setHeat(null), 'All', 4),
              ...HEAT_LEVELS.map((h, i) => chip(heat === h.level, () => setHeat(h.level), `${h.level} · ${h.name}`, 5 + i)),
            ])}
            {group('Flavour', 10, [
              chip(flavour === null, () => setFlavour(null), 'All', 10),
              ...FLAVOURS.map((f, i) => chip(flavour === f.id, () => setFlavour(f.id), f.label, 11 + i)),
            ])}
          </div>

          <div className="fp-chip mt-8 flex items-center justify-between gap-4 border-t border-line pt-5" style={{ '--d': `${200 + 17 * 28}ms` } as CSSProperties}>
            <button
              type="button"
              disabled={!any}
              onClick={() => {
                setType(null)
                setHeat(null)
                setFlavour(null)
              }}
              className="border-b border-transparent pb-0.5 text-sm font-semibold text-soft transition-colors enabled:hover:border-crimson-hi enabled:hover:text-white disabled:opacity-40"
            >
              Clear all
            </button>
            <button type="button" onClick={apply} className="fx fx-solid fx-sweep inline-flex items-center gap-2 rounded-full bg-crimson-hi px-7 py-3.5 font-semibold text-[#feeee1]">
              {count > 0 ? `Show ${count} ${count === 1 ? 'pickle' : 'pickles'}` : 'Show closest pickles'}
              <span aria-hidden="true">→</span>
            </button>
          </div>
          {q && <p className="mt-3 text-right text-xs text-mute">Keeps your search “{q}”.</p>}
        </div>
      </div>
    </div>,
    document.body,
  )
}
