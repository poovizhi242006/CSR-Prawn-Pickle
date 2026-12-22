import { Link, useParams } from 'react-router-dom'
import { AddToCart } from '../cart/AddToCart'
import { AvailabilityBadge } from '../components/product/AvailabilityBadge'
import { ProductCard } from '../components/product/ProductCard'
import { ProductImage } from '../components/product/ProductImage'
import { ShareJar } from '../components/product/ShareJar'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { HeatScale } from '../components/ui/HeatScale'
import { flavourLabel } from '../data/flavours'
import { HEAT_LEVELS } from '../data/heat'
import { MEALS, PAIRINGS_ARE_SUGGESTIONS } from '../data/pairings'
import { formatPrice, getProductBySlug, jarOptions, collectionNumber, PRODUCTS } from '../data/products'
import NotFoundPage from './NotFoundPage'

export default function ProductDetailsPage() {
  const { slug = '' } = useParams()
  const product = getProductBySlug(slug)
  if (!product) return <NotFoundPage />

  const heat = HEAT_LEVELS.find((h) => h.level === product.heat)
  const index = collectionNumber(product)
  const related = PRODUCTS.filter((p) => p.id !== product.id && p.flavours.some((f) => product.flavours.includes(f))).slice(0, 3)
  const story = [
    { title: 'The inspiration', text: product.story.inspiration },
    { title: 'Flavour identity', text: product.story.flavourIdentity },
    { title: 'How it’s prepared', text: product.story.preparation },
    { title: 'What makes it special', text: product.story.whatMakesItSpecial },
  ]

  return (
    <>
      {/* Product overview */}
      <section className="pt-28 pb-20 sm:pt-32">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-soft">
            <Link to="/collection" className="hover:text-white">
              Collection
            </Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-white">
              {product.name}
            </span>
          </nav>

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col gap-4 lg:sticky lg:top-28">
              <div className="relative">
                <ProductImage
                  src={product.images[0]}
                  alt={product.name}
                  label={`Product photo ${index + 1}`}
                  className="aspect-[4/5] rounded-[28px] border border-line"
                />
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.slice(1, 5).map((src) => (
                    <ProductImage key={src} src={src} alt="" className="aspect-square rounded-xl border border-line" />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-7">
              <div className="flex flex-wrap items-center gap-3">
                <AvailabilityBadge value={product.availability} />
                {product.flavours.map((f) => (
                  <Link
                    key={f}
                    to={`/collection?flavour=${f}`}
                    className="fx fx-line rounded-full border border-line px-3 py-1.5 text-[11px] tracking-wider text-soft uppercase"
                  >
                    {flavourLabel(f)}
                  </Link>
                ))}
              </div>

              <div>
                <h1 className="font-serif text-5xl leading-none font-semibold sm:text-6xl">{product.name}</h1>
                <p lang="te" className="te-name mt-3 text-2xl text-blush">{product.teluguName}</p>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-3xl font-bold">
                  <small className="mr-1.5 text-base font-medium text-soft">from</small>
                  {formatPrice(product.price)}
                </span>
                <span className="text-soft">{jarOptions(product)[0].label}</span>
                <span className="text-sm text-mute">Estimated price, confirmed on WhatsApp</span>
              </div>

              <p className="max-w-xl text-[17px] leading-relaxed text-soft">{product.description}</p>

              {/* Heat */}
              <div className="flex items-center gap-5 rounded-2xl border border-line bg-charcoal p-5">
                <span className="font-serif text-5xl leading-none font-semibold">
                  {product.heat}
                  <small className="text-xl text-soft">/5</small>
                </span>
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-3">
                    <HeatScale level={product.heat} />
                    <span className="font-semibold">{heat?.name}</span>
                  </span>
                  <span className="text-sm text-soft">{heat?.description}</span>
                </div>
              </div>

              {/* Ordering */}
              <AddToCart product={product} />

              <ShareJar product={product} />

              {/* Ingredients */}
              <div className="border-t border-line pt-7">
                <h2 className="mb-4 text-xs font-semibold tracking-[3px] text-soft uppercase">Ingredients</h2>
                {product.ingredients.length > 0 ? (
                  <ul className="flex flex-wrap gap-2.5">
                    {product.ingredients.map((i) => (
                      <li key={i} className="rounded-full border border-line px-4 py-2 text-sm">
                        {i}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-soft">[Ingredients list, supplied by CSR.]</p>
                )}
                {product.ingredients.length > 0 && (
                  <p className="mt-3 text-xs text-mute">Have a food allergy? Message us on WhatsApp before you order.</p>
                )}
              </div>

              {/* Pairings */}
              <div className="border-t border-line pt-7">
                <h2 className="mb-4 text-xs font-semibold tracking-[3px] text-soft uppercase">Pairs well with</h2>
                <ul className="flex flex-wrap gap-2.5">
                  {product.pairings.map((p) => (
                    <li key={p}>
                      <Link
                        to={`/pairings?meal=${MEALS.find((m) => m.name === p)?.id ?? ''}`}
                        className="fx fx-line inline-flex rounded-full border border-transparent bg-charcoal px-4 py-2 text-sm"
                      >
                        {p}
                      </Link>
                    </li>
                  ))}
                </ul>
                {PAIRINGS_ARE_SUGGESTIONS && <p className="mt-3 text-xs text-mute">Suggested pairings, to be confirmed by CSR.</p>}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* The Story Behind the Jar */}
      <section className="border-y border-line bg-deep py-24">
        <Container>
          <Eyebrow>The story behind the jar</Eyebrow>
          <h2 className="mt-5 mb-12 font-serif text-5xl leading-none font-semibold">
            What’s inside <em className="font-medium">this jar</em>
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {story.map((s, i) => (
              <article key={s.title} className="flex flex-col gap-3 border-t-2 border-crimson-hi pt-5">
                <span className="font-serif text-4xl font-semibold">0{i + 1}</span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-soft">{s.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-24">
          <Container>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <h2 className="font-serif text-5xl leading-none font-semibold">
                You may also <em className="font-medium">like</em>
              </h2>
              <Link to="/collection" className="border-b border-crimson-hi pb-1 text-[15px] font-semibold">
                View all jars
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} index={collectionNumber(p)} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  )
}
