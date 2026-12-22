import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { QtyStepper } from '../cart/QtyStepper'
import { useCart } from '../cart/useCart'
import { AvailabilityBadge } from '../components/product/AvailabilityBadge'
import { ProductImage } from '../components/product/ProductImage'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PageHeader } from '../components/ui/PageHeader'
import { Seal } from '../components/ui/Seal'
import { formatPrice } from '../data/products'
import { CheckoutSteps } from '../orders/CheckoutSteps'
import { OrderSummary } from '../orders/OrderSummary'

export default function CartPage() {
  const cart = useCart()
  const { user } = useAuth()
  const blocked = cart.unavailable.length > 0

  return (
    <>
      <PageHeader
        compact
        eyebrow="Your cart"
        title={
          <>
            Order <em className="font-medium">summary</em>
          </>
        }
        intro="Check your jars and quantities. No account is needed to shop."
      />

      <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
        <Container>
          {cart.lines.length === 0 ? (
            <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-10 text-center">
              <Seal size={88} className="opacity-80" />
              <h2 className="font-serif text-4xl font-semibold">Your cart is empty</h2>
              <p className="text-soft">Find a jar you love in the collection, or let the Flavour Compass point you to one.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <ButtonLink to="/collection" arrow>
                  Explore the collection
                </ButtonLink>
                <ButtonLink to="/flavour-compass" variant="ghost">
                  Find your flavour
                </ButtonLink>
              </div>
            </div>
          ) : (
            <>
            <CheckoutSteps current={0} />
            <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
              {/* Lines */}
              <ul className="flex flex-col divide-y divide-line border-y border-line">
                {cart.lines.map(({ key, product, jar, qty, lineTotal }) => (
                  <li key={key} className="grid grid-cols-[88px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr]">
                    <Link to={`/collection/${product.slug}`} className="block">
                      <ProductImage src={product.images[0]} alt={product.name} label="Photo" className="aspect-[4/5] rounded-2xl border border-line" />
                    </Link>
                    <div className="flex min-w-0 flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                        <div className="min-w-0">
                          <Link to={`/collection/${product.slug}`} className="font-serif text-2xl font-semibold hover:text-blush">
                            {product.name}
                          </Link>
                          <p lang="te" className="te-name text-[15px] text-soft">{product.teluguName}</p>
                          <div className="mt-1 text-sm text-soft">
                            {jar.label} jar · {formatPrice(jar.price)} each
                          </div>
                        </div>
                        <div className="text-right font-semibold tabular-nums">{formatPrice(lineTotal)}</div>
                      </div>
                      {product.availability !== 'in-stock' && <AvailabilityBadge value={product.availability} className="self-start" />}
                      {product.availability === 'out-of-stock' && (
                        <p className="text-sm text-blush">This jar is out of stock. Please remove it to continue.</p>
                      )}
                      <div className="mt-auto flex flex-wrap items-center gap-4">
                        <QtyStepper size="sm" value={qty} onChange={(n) => cart.setQty(product.slug, jar.id, n)} label={`Quantity of ${product.name}, ${jar.label}`} />
                        <button
                          type="button"
                          onClick={() => cart.remove(product.slug, jar.id)}
                          className="text-sm text-soft underline decoration-line underline-offset-4 transition-colors hover:text-white hover:decoration-crimson-hi"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Summary */}
              <aside className="lg:sticky lg:top-28">
                <OrderSummary lines={cart.lines} count={cart.count} subtotal={cart.subtotal}>
                  {blocked ? (
                    <button type="button" disabled className="h-14 w-full rounded-full border border-line font-semibold text-mute">
                      Remove out-of-stock jars to continue
                    </button>
                  ) : (
                    <ButtonLink to="/checkout" arrow className="w-full">
                      Proceed to checkout
                    </ButtonLink>
                  )}
                  <p className="text-center text-xs leading-relaxed text-soft">
                    {user ? 'Next: your delivery details, then WhatsApp.' : 'You’ll be asked to sign in, then add your delivery details.'}
                  </p>
                  <Link to="/collection" className="text-center text-sm text-soft hover:text-white">
                    ← Continue shopping
                  </Link>
                </OrderSummary>
              </aside>
            </div>
            </>
          )}
        </Container>
      </section>
    </>
  )
}
