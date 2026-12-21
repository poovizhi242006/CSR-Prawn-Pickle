import { useRef, type MouseEvent, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { RAIL_ORDER } from '../../data/products'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ProductCard } from '../product/ProductCard'
import { Container } from '../ui/Container'
import { SectionHead } from './SectionHead'

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
  </svg>
)

/** Discover Our Collection: a draggable rail of the approved product cards. */
export function CollectionRail() {
  const rail = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })
  const reduce = useReducedMotion()

  const step = (dir: 1 | -1) => {
    const r = rail.current
    const card = r?.firstElementChild as HTMLElement | null
    if (r && card) r.scrollBy({ left: dir * (card.offsetWidth + 28), behavior: reduce ? 'auto' : 'smooth' })
  }

  // Drag to scroll with a mouse (touch scrolls natively).
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !rail.current) return
    drag.current = { down: true, x: e.clientX, left: rail.current.scrollLeft, moved: false }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d.down || !rail.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5) {
      d.moved = true
      rail.current.classList.add('is-drag')
    }
    rail.current.scrollLeft = d.left - dx
  }
  const onUp = () => {
    drag.current.down = false
    rail.current?.classList.remove('is-drag')
  }
  // A drag should not open the card under the pointer.
  const onClickCapture = (e: MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  return (
    <section className="h-sec" id="collection">
      <Container>
        <SectionHead
          eyebrow="The collection"
          title={
            <>
              Discover our <em>collection</em>
            </>
          }
          aside={
            <div className="flex items-center gap-3">
              <Link to="/collection" className="mr-3 border-b border-crimson-hi pb-1 text-[15px] font-semibold">
                View all
              </Link>
              <button type="button" className="h-rail-btn fx fx-icon" aria-label="Previous jars" onClick={() => step(-1)}>
                <Arrow dir="left" />
              </button>
              <button type="button" className="h-rail-btn fx fx-icon" aria-label="Next jars" onClick={() => step(1)}>
                <Arrow dir="right" />
              </button>
            </div>
          }
        />
        <div
          ref={rail}
          className="h-rail"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          onClickCapture={onClickCapture}
        >
          {RAIL_ORDER.map((p, i) => (
            <div key={p.id} className={`h-rv h-d${Math.min(i, 4)}`}>
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
