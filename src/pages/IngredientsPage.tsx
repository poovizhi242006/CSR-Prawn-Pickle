import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AddToCart } from '../cart/AddToCart'
import '../components/flavour/flavour.css'
import { ProductImage } from '../components/product/ProductImage'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { HeatScale } from '../components/ui/HeatScale'
import { flavourLabel } from '../data/flavours'
import { heatName } from '../data/heat'
import { CATEGORY_LABEL, getProductBySlug, PRODUCTS, type Product } from '../data/products'

/** How many dashed slots to show around a jar whose ingredients CSR hasn't confirmed yet. */
const PLACEHOLDER_SLOTS = 6

/** Every confirmed ingredient across the collection, with the pickles that use it. */
const INGREDIENT_INDEX = (() => {
  const map = new Map<string, Product[]>()
  for (const p of PRODUCTS) for (const i of p.ingredients) map.set(i, [...(map.get(i) ?? []), p])
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
})()

/** Position of item i of n on the ring, as percentages of the stage (starts at the top, goes clockwise). */
const onRing = (i: number, n: number) => {
  const a = (-90 + (360 / n) * i) * (Math.PI / 180)
  return { left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }
}

function Orbit({ product, highlight }: { product: Product; highlight: string | null }) {
  const real = product.ingredients
  const items = real.length > 0 ? real : Array.from({ length: PLACEHOLDER_SLOTS }, () => '')
  return (
    <div className="bf-stage" key={product.slug}>
      <div className="bf-ring" aria-hidden="true" />
      <div className="bf-ring is-inner" aria-hidden="true" />
      <div className="bf-core">
        <ProductImage src={product.images[0]} alt={product.name} className="h-full w-full" />
      </div>
      <ul className="bf-orbit" aria-label={real.length > 0 ? `Ingredients of ${product.name}` : 'Ingredients coming soon'}>
        {items.map((name, i) => (
          <li
            key={`${product.slug}-${i}`}
            className={`bf-token ${name ? '' : 'is-pending'} ${highlight && name === highlight ? 'is-hit' : ''}`}
            style={{ ...onRing(i, items.length), animationDelay: `${150 + i * 70}ms` }}
          >
            {name || <span aria-hidden="true">Ingredient</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function IngredientsPage() {
  const [params, setParams] = useSearchParams()
  const product = getProductBySlug(params.get('pickle') ?? '') ?? PRODUCTS[0]
  const highlight = params.get('ingredient')
  const confirmed = product.ingredients.length > 0
  const rail = useRef<HTMLDivElement>(null)

  // Keep the chosen pickle visible in the picker rail (sideways only, so the page doesn't jump).
  useEffect(() => {
    const el = rail.current
    const on = el?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!el || !on) return
    const left = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2
    el.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [product.slug])

  const pick = (slug: string) => setParams({ pickle: slug }, { replace: true, preventScrollReset: true })
  const pickIngredient = (name: string) => {
    const next = new URLSearchParams(params)
    if (highlight === name) next.delete('ingredient')
    else next.set('ingredient', name)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="bf-page">
      <div className="bf-glow" aria-hidden="true" />
      <Container className="relative pt-32 pb-24 sm:pt-40">
        <div className="mb-12 flex flex-col gap-5">
          <Eyebrow className="rise-in">Behind the flavour</Eyebrow>
          <h1 className="rise-in font-serif text-[clamp(50px,7vw,100px)] leading-[0.95] font-semibold" style={{ animationDelay: '80ms' }}>
            What goes into <em className="font-medium text-blush">every jar</em>
          </h1>
          <p className="rise-in max-w-xl text-[17px] leading-relaxed text-soft" style={{ animationDelay: '160ms' }}>
            Choose a pickle and see what’s inside it.
          </p>
        </div>

        {/* Pickle picker */}
        <div ref={rail} className="bf-picker rise-in" role="tablist" aria-label="Choose a pickle" style={{ animationDelay: '220ms' }}>
          {PRODUCTS.map((p) => {
            const on = p.slug === product.slug
            const hasHit = !!highlight && p.ingredients.includes(highlight)
            return (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => pick(p.slug)}
                className={`bf-pick ${on ? 'is-on' : ''} ${hasHit ? 'is-hit' : ''}`}
              >
                <ProductImage src={p.images[0]} alt="" className="bf-pick-img" />
                <span className="text-left text-[13px] leading-tight font-semibold">{p.name}</span>
              </button>
            )
          })}
        </div>

        {/* Explorer */}
        <div className="bf-explorer">
          <Orbit product={product} highlight={highlight} />

          <section className="bf-info rise-in" key={product.slug} aria-live="polite">
            <span className="text-xs font-semibold tracking-[3px] text-crimson-hi uppercase">{CATEGORY_LABEL[product.category]}</span>
            <h2 className="font-serif text-[clamp(38px,4vw,56px)] leading-none font-semibold">{product.name}</h2>

            <dl className="mt-2 grid grid-cols-2 gap-4">
              <div className="bf-stat">
                <dt>Heat</dt>
                <dd className="flex flex-col gap-2">
                  <HeatScale level={product.heat} />
                  <span className="text-sm">{heatName(product.heat)}</span>
                </dd>
              </div>
              <div className="bf-stat">
                <dt>Flavour</dt>
                <dd className="text-sm">{product.flavours.map(flavourLabel).join(' · ')}</dd>
              </div>
            </dl>

            <div className="mt-2">
              <h3 className="mb-3 text-xs font-semibold tracking-[3px] text-soft uppercase">Ingredients</h3>
              {confirmed ? (
                <ul className="flex flex-wrap gap-2">
                  {product.ingredients.map((i) => (
                    <li key={i}>
                      <button type="button" onClick={() => pickIngredient(i)} aria-pressed={highlight === i} className={`bf-chip ${highlight === i ? 'is-on' : ''}`}>
                        {i}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-[#3a2a2c] bg-black/20 p-4 text-[15px] leading-relaxed text-soft italic">
                  [Ingredients of {product.name}, supplied by CSR.] They’ll appear around the jar once confirmed.
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-4">
              <AddToCart product={product} />
              <Link to={`/collection/${product.slug}`} className="text-sm font-semibold text-soft underline-offset-4 hover:text-white hover:underline">
                See the full pickle page →
              </Link>
            </div>
          </section>
        </div>

        {/* Ingredient index */}
        <section className="mt-24" aria-labelledby="bf-index">
          <div className="mb-8 flex flex-col gap-4">
            <Eyebrow>Ingredient index</Eyebrow>
            <h2 id="bf-index" className="font-serif text-[clamp(36px,4.4vw,58px)] leading-none font-semibold">
              Find a pickle by <em className="font-medium text-blush">what’s in it</em>
            </h2>
          </div>
          {INGREDIENT_INDEX.length > 0 ? (
            <ul className="flex flex-wrap gap-2.5">
              {INGREDIENT_INDEX.map(([name, ps]) => (
                <li key={name}>
                  <button type="button" onClick={() => pickIngredient(name)} aria-pressed={highlight === name} className={`bf-chip is-big ${highlight === name ? 'is-on' : ''}`}>
                    {name} <span className="text-mute">{ps.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="bf-empty">
              <p className="font-serif text-2xl">The ingredient index fills itself in.</p>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-soft">
                As soon as CSR confirms each pickle’s ingredients, every one of them appears here. Tap an ingredient to light up the pickles that use it.
              </p>
            </div>
          )}
        </section>

        <p className="mt-14 text-xs tracking-[1px] text-mute">
          We only list ingredients CSR has confirmed. Heat and flavour are shown as in the collection. Photos are illustrative.
        </p>
      </Container>
    </div>
  )
}
