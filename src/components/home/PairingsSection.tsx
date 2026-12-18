import { useState } from 'react'
import { ProductImage } from '../product/ProductImage'
import { Container } from '../ui/Container'
import { SectionHead } from './SectionHead'

// Examples from the brief; CSR to confirm the real pairings.
const PAIRS = ['Steamed rice', 'Curd rice', 'Dosa', 'Idli', 'Chapati']

/** Perfect Food Pairings: tall photo cards; hover or tap reveals the matching jars. */
export function PairingsSection() {
  const [open, setOpen] = useState<string | null>(null)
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
          aside={<span className="inline-flex rounded-full border border-dashed border-[#444] px-3.5 py-2 text-xs text-soft">Pairings shown are examples, to be confirmed</span>}
        />
        <div className="h-pairs">
          {PAIRS.map((name, i) => (
            <button
              key={name}
              type="button"
              className={`h-pair h-rv h-d${Math.min(i, 4)} ${open === name ? 'is-open' : ''}`}
              aria-expanded={open === name}
              onClick={() => setOpen((o) => (o === name ? null : name))}
            >
              <ProductImage alt={name} label={`${name} photo`} className="ph absolute inset-0" />
              <span className="cap">
                <b className="font-serif text-[28px] leading-none font-semibold">{name}</b>
                <span className="with">
                  <span>Pairs with: [JAR NAMES, to be confirmed]</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </Container>
    </section>
  )
}
