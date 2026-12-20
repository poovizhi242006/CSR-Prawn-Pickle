import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cartStore } from '../cart/cartStore'
import { ProductImage } from '../components/product/ProductImage'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { HeatScale } from '../components/ui/HeatScale'
import { getMeal, MEALS, PAIRINGS_ARE_SUGGESTIONS, type MealPairing } from '../data/pairings'
import { DEFAULT_JAR, formatPrice, getProductBySlug, type Product } from '../data/products'

/** A pickle in the pairing results: photo, price, heat, and a one-tap Add to cart. */
function PairingPickle({ product, rank, delay }: { product: Product; rank: number; delay: number }) {
  const [added, setAdded] = useState(false)
  const soldOut = product.availability === 'out-of-stock'
  return (
    <div className="rise-in group flex flex-col overflow-hidden rounded-[22px] border border-line bg-charcoal transition-colors duration-300 hover:border-burgundy" style={{ animationDelay: `${delay}ms` }}>
      <Link to={`/collection/${product.slug}`} className="relative block">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="aspect-[4/3]"
          imgClassName="transition-transform duration-[1100ms] ease-brand group-hover:scale-[1.06]"
        />
        {rank === 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-crimson-hi px-3 py-1 text-[11px] font-bold tracking-[1px] uppercase">Best match</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Link to={`/collection/${product.slug}`} className="font-serif text-2xl leading-tight font-semibold hover:text-blush">
          {product.name}
        </Link>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">{formatPrice(product.price)}</span>
          <HeatScale level={product.heat} />
        </div>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            cartStore.add(product.slug, DEFAULT_JAR, 1)
            setAdded(true)
            window.setTimeout(() => setAdded(false), 2200)
          }}
          className={`fx fx-solid fx-sweep mt-auto inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold disabled:cursor-default disabled:border disabled:border-line disabled:bg-transparent disabled:text-mute ${added ? 'bg-burgundy' : 'bg-crimson-hi hover:bg-[#c0141e]'}`}
        >
          {soldOut ? 'Out of stock' : added ? '✓ Added to cart' : 'Add to cart'}
        </button>
      </div>
    </div>
  )
}

function MealCard({ meal, selected, onSelect }: { meal: MealPairing; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group relative aspect-[3/4] overflow-hidden rounded-[20px] border text-left transition-[transform,border-color,box-shadow] duration-500 ease-brand ${
        selected
          ? '-translate-y-2 border-crimson-hi shadow-[0_0_0_1px_#B5121B,0_30px_70px_-25px_rgba(181,18,27,0.7)]'
          : 'border-line hover:-translate-y-1 hover:border-burgundy'
      }`}
    >
      <ProductImage
        src={meal.image}
        alt={meal.name}
        label={`${meal.name} photo`}
        className="absolute inset-0"
        imgClassName="transition-transform duration-[1100ms] ease-brand group-hover:scale-[1.07]"
      />
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-ink from-45% to-transparent px-4 pt-10 pb-4">
        <span className="font-serif text-2xl leading-none font-semibold sm:text-[26px]">{meal.name}</span>
        <span className="text-xs text-soft">{meal.note}</span>
      </span>
      {selected && <span className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-crimson-hi shadow-[0_0_12px_#B5121B]" aria-hidden="true" />}
    </button>
  )
}

export default function PairingsPage() {
  // The chosen meal lives in the address (?meal=dosa), so it can be linked to and shared.
  const [params, setParams] = useSearchParams()
  const meal = getMeal(params.get('meal')) ?? MEALS[0]
  const pickles = meal.pickles.map(getProductBySlug).filter((p): p is Product => p !== undefined)

  const choose = (id: string) => setParams({ meal: id }, { replace: true, preventScrollReset: true })

  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40">
      <div aria-hidden="true" className="theme-glow pointer-events-none absolute -top-40 left-[-10%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(92,0,30,0.45),transparent_65%)]" />
      <Container className="relative">
        <div className="mb-12 flex flex-col gap-4">
          <Eyebrow>Perfect food pairings</Eyebrow>
          <h1 className="max-w-3xl font-serif text-5xl leading-none font-semibold sm:text-6xl lg:text-7xl">
            What are you <em className="font-medium">eating today?</em>
          </h1>
          <p className="max-w-xl text-[17px] leading-relaxed text-soft">Choose your meal and we’ll show you the CSR pickles that suit it best.</p>
        </div>

        {/* Meals */}
        <div role="group" aria-label="Choose a meal" className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 lg:grid-cols-5">
          {MEALS.map((m) => (
            <MealCard key={m.id} meal={m} selected={m.id === meal.id} onSelect={() => choose(m.id)} />
          ))}
        </div>

        {/* Pairing for the chosen meal */}
        <div key={meal.id} className="mt-16 grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-14" aria-live="polite">
          <div className="rise-in flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Pickles for</Eyebrow>
            <h2 className="font-serif text-5xl leading-none font-semibold">{meal.name}</h2>
            <div className="rounded-[22px] border border-crimson/50 bg-charcoal p-6">
              <span className="text-xs font-semibold tracking-[3px] text-blush uppercase">How to serve</span>
              <p className="mt-3 text-[15px] leading-relaxed">{meal.tip}</p>
            </div>
            {PAIRINGS_ARE_SUGGESTIONS && <p className="text-xs text-mute">Suggested pairings, to be confirmed by CSR.</p>}
            <Link to="/flavour-compass" className="self-start border-b border-crimson-hi pb-1 text-sm font-semibold">
              Not sure? Try the Flavour Compass
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pickles.map((p, i) => (
              <PairingPickle key={p.id} product={p} rank={i} delay={120 + i * 90} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
