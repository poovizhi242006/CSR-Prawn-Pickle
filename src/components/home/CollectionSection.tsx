import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { FLAVOURS, type FlavourId } from '../../data/flavours'
import { HEAT_LEVELS } from '../../data/heat'
import { CATEGORIES, CATEGORY_LABEL, collectionNumber, PRODUCTS, type Category } from '../../data/products'
import { searchProducts } from '../../data/search'
import { FilterIcon } from '../layout/FilterPopup'
import { openFilters } from '../layout/filters'
import { ProductCard } from '../product/ProductCard'
import { Container } from '../ui/Container'
import { FilterChip } from '../ui/FilterChip'
import { SectionHead } from './SectionHead'

const isFlavour = (v: string | null): v is FlavourId => FLAVOURS.some((f) => f.id === v)
const isCategory = (v: string | null): v is Category => CATEGORIES.includes(v as Category)

/** The address of the collection on the homepage, with optional filters (?type=prawn&heat=3&flavour=garlic&q=…). */
export const collectionHref = (params?: URLSearchParams | string) => {
  const qs = params?.toString() ?? ''
  return `/${qs ? `?${qs}` : ''}#collection`
}

/**
 * The whole collection on the homepage: search, Filter (Type / Hot / Flavour) and every jar.
 * Filters live in the address so a filtered view can be shared. The address always keeps #collection,
 * so changing a filter never sends the page back to the top or replays the hero.
 */
export function CollectionSection() {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const section = useRef<HTMLElement>(null)

  const typeParam = params.get('type')
  const type = isCategory(typeParam) ? typeParam : null
  const heatParam = Number(params.get('heat'))
  const heat = heatParam >= 1 && heatParam <= 5 ? heatParam : null
  const flavourParam = params.get('flavour')
  const flavour = isFlavour(flavourParam) ? flavourParam : null

  // The box keeps its own text so fast typing never drops letters; the address follows it.
  const [query, setQuery] = useState(() => params.get('q') ?? '')
  // A new ?q= from outside (the search in the top bar) replaces the box's text.
  const qParam = params.get('q') ?? ''
  const [seenQ, setSeenQ] = useState(qParam)
  if (qParam !== seenQ) {
    setSeenQ(qParam)
    if (qParam !== query.trim()) setQuery(qParam)
  }

  // A link to #collection (menu, top-bar search, Filter) while already on this page: bring the collection
  // into view. Changes made inside the section itself (marked `stay`) leave the page where it is.
  const firstKey = useRef(location.key)
  const stay = (location.state as { stay?: boolean } | null)?.stay === true
  useEffect(() => {
    if (location.key === firstKey.current || stay || location.hash !== '#collection') return
    section.current?.scrollIntoView({ behavior: 'smooth' })
  }, [location.key, location.hash, stay])

  const go = (next: URLSearchParams) => navigate(collectionHref(next), { replace: true, preventScrollReset: true, state: { stay: true } })
  const setFilter = (key: 'type' | 'heat' | 'flavour' | 'q', value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null || value === '') next.delete(key)
    else next.set(key, value)
    go(next)
  }
  const setSearch = (value: string) => {
    setQuery(value)
    setFilter('q', value.trim() || null)
  }

  const searched = searchProducts(query)
  const results = searched.filter(
    (p) => (type === null || p.category === type) && (heat === null || p.heat === heat) && (flavour === null || p.flavours.includes(flavour)),
  )
  const filtered = type !== null || heat !== null || flavour !== null || query !== ''

  // No exact match (e.g. Gentle + Extra spicy): show the nearest jars instead of an empty list.
  // Type stays as chosen; flavour counts most, then how close the heat is.
  const closest =
    results.length > 0
      ? []
      : searched
          .filter((p) => type === null || p.category === type)
          .map((p) => ({
            p,
            score: (flavour !== null && p.flavours.includes(flavour) ? 4 : 0) - (heat !== null ? Math.abs(p.heat - heat) : 0),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((x) => x.p)
  const active = [
    type !== null ? { key: 'type' as const, label: CATEGORY_LABEL[type] } : null,
    heat !== null ? { key: 'heat' as const, label: `Hot ${heat} · ${HEAT_LEVELS.find((h) => h.level === heat)?.name}` } : null,
    flavour !== null ? { key: 'flavour' as const, label: FLAVOURS.find((f) => f.id === flavour)?.label ?? '' } : null,
  ].filter((f) => f !== null)
  const chosen = [
    type !== null ? CATEGORY_LABEL[type] : null,
    heat !== null ? HEAT_LEVELS.find((h) => h.level === heat)?.name : null,
    flavour !== null ? FLAVOURS.find((f) => f.id === flavour)?.label : null,
  ]
    .filter(Boolean)
    .join(' + ')

  return (
    <section ref={section} className="h-sec" id="collection">
      <Container>
        <SectionHead
          eyebrow="The collection"
          title={
            <>
              Discover our <em>collection</em>
            </>
          }
        />

        <div className="flex flex-col gap-4 border-b border-line pb-8">
          <div className="flex items-center gap-3">
            <div className="pk-search min-w-0 flex-1">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="pk-search-icon">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="pickle-search"
                type="search"
                value={query}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pickles, e.g. gongura, tiger"
                aria-label="Search pickles"
                autoComplete="off"
                enterKeyHint="search"
              />
              {query && (
                <button type="button" className="pk-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => openFilters(e)}
              aria-haspopup="dialog"
              className="fx fx-line relative inline-flex h-[52px] shrink-0 items-center gap-2 rounded-full border border-line-2 px-5 text-sm font-semibold"
            >
              <FilterIcon size={17} />
              <span className="max-[380px]:sr-only">Filter</span>
              {active.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-hi px-1.5 text-[11px] font-bold text-[#feeee1]">
                  {active.length}
                </span>
              )}
            </button>
          </div>
          {active.length > 0 && (
            <div className="flex flex-wrap items-center gap-2" aria-label="Filters on">
              {active.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key, null)}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-crimson-hi bg-crimson-hi/10 px-4 text-sm font-semibold"
                  aria-label={`Remove ${f.label}`}
                >
                  {f.label}
                  <span aria-hidden="true" className="text-base leading-none text-crimson-hi">
                    ×
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-8">
          <p className="text-sm text-soft" aria-live="polite">
            {searched.length === 0
              ? `No pickle found for “${query.trim()}”.`
              : results.length > 0
                ? `Showing ${results.length} of ${PRODUCTS.length} pickles${query.trim() ? ` for “${query.trim()}”` : ''}`
                : `No jar is exactly ${chosen}${query.trim() ? ` for “${query.trim()}”` : ''}. Here are the closest matches.`}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                go(new URLSearchParams())
              }}
              className="border-b border-crimson-hi pb-1 text-sm font-semibold"
            >
              Clear filters
            </button>
          )}
        </div>

        {results.length > 0 || closest.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-7 lg:grid-cols-3">
            {(results.length > 0 ? results : closest).map((p) => (
              <ProductCard key={p.id} product={p} index={collectionNumber(p)} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-charcoal p-12 text-center">
            <p className="font-serif text-3xl font-semibold">Nothing by that name yet.</p>
            <p className="mt-3 text-soft">Try another word, like prawn, gongura, chicken, tiger or village.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {['Prawn', 'Gongura', 'Chicken', 'Tiger', 'Village'].map((w) => (
                <FilterChip key={w} selected={false} onClick={() => setSearch(w.toLowerCase())}>
                  {w}
                </FilterChip>
              ))}
            </div>
          </div>
        )}

        <p className="mt-12 text-xs text-mute">
          Photos are illustrative images, not the actual CSR products. Names, prices, heat levels and flavour tags are
          placeholders until CSR supplies the real catalogue.
        </p>
      </Container>
    </section>
  )
}
