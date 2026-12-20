import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Container } from '../components/ui/Container'
import { FilterChip } from '../components/ui/FilterChip'
import { PageHeader } from '../components/ui/PageHeader'
import { FLAVOURS, type FlavourId } from '../data/flavours'
import { HEAT_LEVELS } from '../data/heat'
import { CATEGORIES, CATEGORY_LABEL, PRODUCTS, type Category } from '../data/products'

const isFlavour = (v: string | null): v is FlavourId => FLAVOURS.some((f) => f.id === v)
const isCategory = (v: string | null): v is Category => CATEGORIES.includes(v as Category)

export default function CollectionPage() {
  // Filters live in the address (?type=prawn&heat=3&flavour=garlic) so a filtered view can be shared.
  const [params, setParams] = useSearchParams()
  const typeParam = params.get('type')
  const type = isCategory(typeParam) ? typeParam : null
  const heatParam = Number(params.get('heat'))
  const heat = heatParam >= 1 && heatParam <= 5 ? heatParam : null
  const flavourParam = params.get('flavour')
  const flavour = isFlavour(flavourParam) ? flavourParam : null

  const setFilter = (key: 'type' | 'heat' | 'flavour', value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const results = PRODUCTS.filter(
    (p) => (type === null || p.category === type) && (heat === null || p.heat === heat) && (flavour === null || p.flavours.includes(flavour)),
  )
  const filtered = type !== null || heat !== null || flavour !== null

  // No exact match (e.g. Gentle + Extra spicy): show the nearest jars instead of an empty page.
  // Type stays as chosen; flavour counts most, then how close the heat is.
  const closest =
    results.length > 0
      ? []
      : PRODUCTS.filter((p) => type === null || p.category === type)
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
        intro="Every jar carries the five-bar CSR Heat Scale. Choose prawn, seafood or chicken, then filter by heat or flavour to find yours."
      />

      <section className="pt-10 pb-14 sm:pb-20">
        <Container>
          <div className="flex flex-col gap-6 border-b border-line pb-10">
            <fieldset className="flex flex-col gap-3">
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
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Heat</legend>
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
            <fieldset className="flex flex-col gap-3">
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
              {results.length > 0
                ? `Showing ${results.length} of ${PRODUCTS.length} pickles`
                : `No jar is exactly ${chosen}. Here are the closest matches.`}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}
                className="border-b border-crimson-hi pb-1 text-sm font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} index={PRODUCTS.indexOf(p)} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {closest.map((p) => (
                <ProductCard key={p.id} product={p} index={PRODUCTS.indexOf(p)} />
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
