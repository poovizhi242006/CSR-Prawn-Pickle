import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/product/ProductCard'
import { Container } from '../components/ui/Container'
import { FilterChip } from '../components/ui/FilterChip'
import { PageHeader } from '../components/ui/PageHeader'
import { FLAVOURS, type FlavourId } from '../data/flavours'
import { HEAT_LEVELS } from '../data/heat'
import { CATEGORY_LABEL, PRODUCTS, type Category } from '../data/products'

const isFlavour = (v: string | null): v is FlavourId => FLAVOURS.some((f) => f.id === v)
const CATEGORIES = Object.keys(CATEGORY_LABEL) as Category[]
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

  return (
    <>
      <PageHeader
        eyebrow="The collection"
        title={
          <>
            Prawn & fish <em className="font-medium">collection</em>
          </>
        }
        intro="Every dish carries the five-bar CSR Heat Scale. Choose prawn or fish, then filter by heat or flavour to find yours."
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="flex flex-col gap-6 border-b border-line pb-10">
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Type</legend>
              <div className="flex flex-wrap gap-2.5">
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
              <div className="flex flex-wrap gap-2.5">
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
              <div className="flex flex-wrap gap-2.5">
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
              Showing {results.length} of {PRODUCTS.length} dishes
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
            <div className="rounded-3xl border border-line bg-charcoal p-12 text-center">
              <p className="font-serif text-3xl font-semibold">No dish matches that combination yet.</p>
              <p className="mt-3 text-soft">Try a different type, heat level or flavour.</p>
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
