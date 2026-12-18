import { Link } from 'react-router-dom'
import { MEALS, PAIRINGS_ARE_SUGGESTIONS } from '../../data/pairings'
import { getProductBySlug } from '../../data/products'
import { ProductImage } from '../product/ProductImage'
import { Container } from '../ui/Container'
import { SectionHead } from './SectionHead'

/** Perfect Food Pairings: tall meal cards; hover (or focus) reveals the pickles that suit each meal. */
export function PairingsSection() {
  return (
    <section className="h-sec" id="pairings">
      <Container>
        <SectionHead
          eyebrow="Perfect food pairings"
          title={
            <>
              Made for the meals <em>you love</em>
            </>
          }
          aside={
            PAIRINGS_ARE_SUGGESTIONS && (
              <span className="inline-flex rounded-full border border-dashed border-[#444] px-3.5 py-2 text-xs text-soft">Suggested pairings, to be confirmed by CSR</span>
            )
          }
        />
        <div className="h-pairs">
          {MEALS.map((m, i) => {
            const names = m.pickles
              .slice(0, 3)
              .map((s) => getProductBySlug(s)?.name)
              .filter(Boolean)
              .join(', ')
            return (
              <Link key={m.id} to={`/pairings?meal=${m.id}`} className={`h-pair h-rv h-d${Math.min(i, 4)}`}>
                <ProductImage src={m.image} alt={m.name} label={`${m.name} photo`} className="ph absolute inset-0" />
                <span className="cap">
                  <b className="font-serif text-[28px] leading-none font-semibold">{m.name}</b>
                  <span className="with">
                    <span>
                      Pairs with: {names} <span aria-hidden="true">→</span>
                    </span>
                  </span>
                </span>
              </Link>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
