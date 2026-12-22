import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { CATEGORY_LABEL, formatPrice } from '../../data/products'
import { searchProducts } from '../../data/search'
import { ProductImage } from '../product/ProductImage'
import { FilterIcon } from './FilterPopup'
import { openFilters } from './filters'

const POPULAR = ['Prawn', 'Chicken', 'Gongura', 'Tiger', 'Natu kodi', 'Garlic']
const SHOWN = 6

export const SearchIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
)

/**
 * Search from any page: a panel that drops from the top bar over a softly blurred page.
 * Results appear as you type; Enter (or "See all") opens the collection with the search applied.
 */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const box = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const all = query.trim() ? searchProducts(query) : []
  const shown = all.slice(0, SHOWN)

  // Lock the page behind, focus the box, close on Escape.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const id = requestAnimationFrame(() => box.current?.focus())
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const close = () => {
    setQuery('')
    setActive(-1)
    onClose()
  }
  const seeAll = (q = query) => {
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}#collection` : '/#collection')
    close()
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && shown.length) {
      e.preventDefault()
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % shown.length : (i <= 0 ? shown.length : i) - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (active >= 0 && shown[active]) {
        navigate(`/collection/${shown[active].slug}`)
        close()
      } else seeAll()
    }
  }

  return createPortal(
    <div className="so-root" role="dialog" aria-modal="true" aria-label="Search pickles">
      <button type="button" className="so-backdrop" aria-label="Close search" tabIndex={-1} onClick={close} />
      <div className="so-panel">
        <div className="mx-auto w-full max-w-[760px] px-5 sm:px-8">
          <div className="flex items-center gap-3 border-b border-line-2 pb-4">
            <span className="text-crimson-hi">
              <SearchIcon size={22} />
            </span>
            <input
              ref={box}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(-1)
              }}
              onKeyDown={onKey}
              placeholder="Search pickles, e.g. gongura, tiger"
              aria-label="Search pickles"
              aria-controls="so-results"
              aria-activedescendant={active >= 0 ? `so-r-${active}` : undefined}
              className="min-w-0 flex-1 bg-transparent font-serif text-[clamp(24px,3vw,32px)] text-white outline-none placeholder:text-mute [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="button"
              onClick={(e) => {
                close()
                openFilters(e)
              }}
              className="fx fx-line inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line-2 px-4 text-sm font-semibold"
            >
              <FilterIcon size={16} />
              Filter
            </button>
            <button type="button" onClick={close} className="fx fx-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-soft hover:text-white" aria-label="Close search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {!query.trim() ? (
            <div className="py-6">
              <p className="text-[11px] font-semibold tracking-[3px] text-soft uppercase">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR.map((w) => (
                  <button key={w} type="button" onClick={() => setQuery(w)} className="fx fx-line rounded-full border border-line-2 px-4 py-2 text-sm">
                    {w}
                  </button>
                ))}
              </div>
            </div>
          ) : shown.length === 0 ? (
            <p className="py-8 text-center text-soft">
              No pickles match “{query.trim()}”. Try <button type="button" className="text-blush underline underline-offset-4" onClick={() => setQuery('prawn')}>prawn</button>,{' '}
              <button type="button" className="text-blush underline underline-offset-4" onClick={() => setQuery('chicken')}>chicken</button> or{' '}
              <button type="button" className="text-blush underline underline-offset-4" onClick={() => setQuery('gongura')}>gongura</button>.
            </p>
          ) : (
            <>
              <ul id="so-results" role="listbox" className="grid gap-1 py-3 sm:grid-cols-2 sm:gap-x-4">
                {shown.map((p, i) => (
                  <li key={p.slug} id={`so-r-${i}`} role="option" aria-selected={i === active} className="so-item" style={{ animationDelay: `${i * 35}ms` }}>
                    <Link to={`/collection/${p.slug}`} onClick={close} onMouseEnter={() => setActive(i)} className={`flex items-center gap-4 rounded-2xl p-2.5 transition-colors ${i === active ? 'bg-deep' : 'hover:bg-deep'}`}>
                      <ProductImage src={p.images[0]} alt="" className="h-16 w-14 shrink-0 rounded-xl" />
                      <span className="min-w-0">
                        <span className={`block truncate font-serif text-lg font-semibold ${i === active ? 'text-blush' : ''}`}>{p.name}</span>
                        <span className="block text-xs text-soft">
                          {CATEGORY_LABEL[p.category]} · {p.price !== null ? formatPrice(p.price) : 'Price on WhatsApp'}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end border-t border-line pt-3 pb-5">
                <button type="button" onClick={() => seeAll()} className="text-sm font-semibold text-blush hover:underline hover:underline-offset-4">
                  See all {all.length} {all.length === 1 ? 'result' : 'results'} in the collection →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
