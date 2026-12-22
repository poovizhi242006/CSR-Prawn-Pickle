import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Container } from '../components/ui/Container'
import { FilterChip } from '../components/ui/FilterChip'
import { PageHeader } from '../components/ui/PageHeader'
import { FLAVOURS, type FlavourId } from '../data/flavours'
import { HEAT_LEVELS } from '../data/heat'
import { CATEGORIES, CATEGORY_LABEL, COLLECTION_ORDER, collectionNumber, PRODUCTS, type Category, type Product } from '../data/products'

const isFlavour = (v: string | null): v is FlavourId => FLAVOURS.some((f) => f.id === v)
const isCategory = (v: string | null): v is Category => CATEGORIES.includes(v as Category)

/** Everything a customer might type to find a jar: name, type, flavours, description, ingredients. */
const searchText = (p: Product) =>
  [
    p.name,
    p.englishName,
    CATEGORY_LABEL[p.category],
    ...p.flavours.map((id) => FLAVOURS.find((f) => f.id === id)?.label ?? ''),
    p.description,
    ...p.ingredients,
  ]
    .join(' ')
    .toLowerCase()

/** Every word typed must appear somewhere in the text. */
const matchesSearchIn = (text: string, query: string) => {
  const hay = text.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word))
}
const matchesSearch = (p: Product, query: string) => matchesSearchIn(searchText(p), query)

export default function CollectionPage() {
  // Filters live in the address (?type=prawn&heat=3&flavour=garlic) so a filtered view can be shared.
  const [params, setParams] = useSearchParams()
  const typeParam = params.get('type')
  const type = isCategory(typeParam) ? typeParam : null
  const heatParam = Number(params.get('heat'))
  const heat = heatParam >= 1 && heatParam <= 5 ? heatParam : null
  const flavourParam = params.get('flavour')
  const flavour = isFlavour(flavourParam) ? flavourParam : null

  // The box keeps its own text so fast typing never drops letters; the address follows it.
  const [query, setQuery] = useState(() => params.get('q') ?? '')

  const setFilter = (key: 'type' | 'heat' | 'flavour' | 'q', value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const setSearch = (value: string) => {
    setQuery(value)
    setFilter('q', value.trim() || null)
  }

  // Jars named after the search come first ("gongura" → Gongura Tiger Prawn… before jars that only use gongura).
  const nameHit = (p: Product) => (matchesSearchIn(p.name, query) ? 0 : 1)
  const searched = query.trim()
    ? COLLECTION_ORDER.filter((p) => matchesSearch(p, query)).sort((a, b) => nameHit(a) - nameHit(b))
    : COLLECTION_ORDER
  const results = searched.filter(
    (p) => (type === null || p.category === type) && (heat === null || p.heat === heat) && (flavour === null || p.flavours.includes(flavour)),
  )
  const filtered = type !== null || heat !== null || flavour !== null || query !== ''

  // No exact match (e.g. Gentle + Extra spicy): show the nearest jars instead of an empty page.
  // Type stays as chosen; flavour counts most, then how close the heat is.
  const closest =
    results.length > 0
      ? []
      : searched.filter((p) => type === null || p.category === type)
          .map((p) => ({
            p,
            score: (flavour !== null && p.flavours.includes(flavour) ? 4 : 0) - (heat !== null ? Math.abs(p.heat - heat) : 0),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map((x) => x.p)
  const chosen = [
    type !== null ? CATEGORY_LABEL[type] : null,
    heat !== null ? HEAT_LEVELS.find((h) => h.level === heat)?.name : null,
    flavour !== null ? FLAVOURS.find((f) => f.id === flavour)?.label : null,
  ]
    .filter(Boolean)
    .join(' + ')

  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title={
          <>
            The pickle <em className="font-medium">collection</em>
          </>
        }
        intro="Every jar carries the five-bar CSR Heat Scale. Choose prawn or chicken, then filter by heat or flavour to find yours."
      />

      <section className="pt-8 pb-14 sm:pb-20">
        <Container>
          <div className="flex flex-col gap-6 border-b border-line pb-10">
            <div className="flex flex-col gap-3">
              <label htmlFor="pickle-search" className="text-xs font-semibold tracking-[3px] text-soft uppercase">
                Search
              </label>
              <div className="pk-search">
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
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {query && (
                  <button type="button" className="pk-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                    ×
                  </button>
                )}
              </div>
            </div>
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Type</legend>
              <div className="chip-row">
                <FilterChip selected={type === null} onClick={() => setFilter('type', null)}>
                  All
                </FilterChip>
                {CATEGORIES.map((c) => (
                  <FilterChip key={c} selected={type === c} onClick={() => setFilter('type', c)}>
                    {CATEGORY_LABEL[c]}
                  </FilterChip>
                ))}
              </div>
            </fieldset>
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Hot</legend>
              <div className="chip-row">
                <FilterChip selected={heat === null} onClick={() => setFilter('heat', null)}>
                  All
                </FilterChip>
                {HEAT_LEVELS.map((h) => (
                  <FilterChip key={h.level} selected={heat === h.level} onClick={() => setFilter('heat', String(h.level))}>
                    {h.level} · {h.name}
                  </FilterChip>
                ))}
              </div>
            </fieldset>
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Flavour</legend>
              <div className="chip-row">
                <FilterChip selected={flavour === null} onClick={() => setFilter('flavour', null)}>
                  All
                </FilterChip>
                {FLAVOURS.map((f) => (
                  <FilterChip key={f.id} selected={flavour === f.id} onClick={() => setFilter('flavour', f.id)}>
                    {f.label}
                  </FilterChip>
                ))}
              </div>
            </fieldset>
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
                  setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
                }}
                className="border-b border-crimson-hi pb-1 text-sm font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-7 lg:grid-cols-3">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} index={collectionNumber(p)} compact />
              ))}
            </div>
          ) : searched.length === 0 ? (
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
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-7 lg:grid-cols-3">
              {closest.map((p) => (
                <ProductCard key={p.id} product={p} index={collectionNumber(p)} compact />
              ))}
            </div>
          )}

          <p className="mt-12 text-xs text-mute">
            Photos are illustrative images, not the actual CSR products. Names, prices, heat levels and flavour tags are
            placeholders until CSR supplies the real catalogue.
          </p>
        </Container>
      </section>
    </>
  )
}
