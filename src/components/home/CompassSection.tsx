import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FLAVOURS } from '../../data/flavours'
import { formatPrice, PRODUCTS } from '../../data/products'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ProductImage } from '../product/ProductImage'
import { Container } from '../ui/Container'
import { Eyebrow } from '../ui/Eyebrow'
import { HeatScale } from '../ui/HeatScale'
import { SectionHead } from './SectionHead'

const STEP = 360 / FLAVOURS.length
const RADIUS = 39 // % of the dial

// 60 tick marks; every twelfth is a crimson cardinal mark.
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180
  const major = i % 12 === 0
  const r1 = 238
  const r2 = major ? 222 : 230
  return { x1: 280 + r1 * Math.sin(a), y1: 280 - r1 * Math.cos(a), x2: 280 + r2 * Math.sin(a), y2: 280 - r2 * Math.cos(a), major }
})

/** Flavour Compass (signature): choose a direction, the needle swings to it, matching jars appear. */
export function CompassSection() {
  const reduce = useReducedMotion()
  const dial = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [rotation, setRotation] = useState(0)
  const [calibrating, setCalibrating] = useState(false)
  const [swapKey, setSwapKey] = useState(0)
  const flavour = FLAVOURS[index]
  const matches = PRODUCTS.filter((p) => p.flavours.includes(flavour.id))

  // Signature: when the dial first comes into view, the needle spins once and settles, like a compass calibrating.
  useEffect(() => {
    const el = dial.current
    if (!el || reduce) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        setCalibrating(true)
        setRotation(360)
        window.setTimeout(() => setCalibrating(false), 1900)
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduce])

  const pick = (i: number) => {
    // Swing the shortest way round.
    const target = i * STEP
    let next = target
    while (next - rotation > 180) next -= 360
    while (next - rotation < -180) next += 360
    setRotation(next)
    setIndex(i)
    setSwapKey((k) => k + 1)
  }

  return (
    <section className="h-sec h-compass" id="compass">
      <Container>
        <SectionHead
          eyebrow="Flavour Compass"
          title={
            <>
              Which way does your <em>taste</em> point?
            </>
          }
          aside={<p className="max-w-[380px] text-[17px] leading-relaxed text-soft">Choose a direction on the dial and the compass points you to the jars that match.</p>}
        />
        <div className="h-compass-grid">
          <div className="h-dial h-rv" ref={dial}>
            <svg className="face" viewBox="0 0 560 560" aria-hidden="true">
              <circle cx="280" cy="280" r="250" fill="var(--color-deep)" stroke="var(--color-line)" />
              <circle cx="280" cy="280" r="200" fill="none" stroke="#5C001E" strokeDasharray="2 9" />
              <circle cx="280" cy="280" r="120" fill="none" stroke="var(--color-line)" />
              <g className="ticks" style={{ transform: `rotate(${-rotation / 6}deg)` }}>
                {TICKS.map((t, i) => (
                  <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.major ? '#B5121B' : 'var(--color-line-2)'} strokeWidth={t.major ? 2 : 1} />
                ))}
              </g>
            </svg>
            <div className={`h-needle ${calibrating ? 'is-calibrating' : ''}`} style={{ transform: `rotate(${rotation}deg)` }} aria-hidden="true">
              <svg viewBox="0 0 22 348" preserveAspectRatio="none">
                <path d="M11 0 L19 174 L11 162 L3 174 Z" fill="#B5121B" />
                <path d="M11 348 L17 174 L11 186 L5 174 Z" fill="var(--color-line-2)" />
              </svg>
            </div>
            <div className="h-hub" aria-hidden="true" />
            {FLAVOURS.map((f, i) => {
              const a = (i * STEP * Math.PI) / 180
              return (
                <button
                  key={f.id}
                  type="button"
                  className="h-pt"
                  aria-pressed={i === index}
                  onClick={() => pick(i)}
                  style={{ left: `${50 + RADIUS * Math.sin(a)}%`, top: `${50 - RADIUS * Math.cos(a)}%` }}
                >
                  {f.label}
                </button>
              )
            })}
          </div>

          <div className="h-rv h-d2 flex flex-col gap-5">
            <div key={swapKey} className="h-swap flex flex-col gap-[18px] rounded-[22px] border border-line bg-ink/80 p-7 sm:p-8" aria-live="polite">
              <Eyebrow>Your direction</Eyebrow>
              <h3 className="font-serif text-[46px] leading-none font-semibold">{flavour.label}</h3>
              <p className="text-[15px] leading-relaxed text-soft">{flavour.description}</p>
              {matches.map((p) => (
                <Link key={p.id} to={`/collection/${p.slug}`} className="group flex items-center gap-4 border-t border-line pt-[18px]">
                  <ProductImage src={p.images[0]} alt={p.name} label="Jar" className="h-[84px] w-[84px] shrink-0 rounded-[14px]" imgClassName="text-[9px]" />
                  <span className="flex flex-1 flex-col gap-2">
                    <span className="font-serif text-2xl font-semibold group-hover:underline">{p.name}</span>
                    <span className="flex items-center gap-3.5 text-sm text-soft">
                      {formatPrice(p.price)} <HeatScale level={p.heat} />
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              ))}
              {matches.length === 0 && <p className="border-t border-line pt-4 text-soft">No jar in this direction yet.</p>}
            </div>
            <Link to="/flavour-compass" className="self-start border-b border-crimson-hi pb-1 text-[15px] font-semibold">
              Take the full Flavour Compass
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}
