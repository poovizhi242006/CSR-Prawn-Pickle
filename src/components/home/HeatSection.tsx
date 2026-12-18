import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { HEAT_LEVELS } from '../../data/heat'
import { PRODUCTS } from '../../data/products'
import { Container } from '../ui/Container'
import { SectionHead } from './SectionHead'

/** Heat Experience: five crimson bars; the higher the level, the warmer the glow behind them. */
export function HeatSection() {
  const [level, setLevel] = useState(3)
  const info = HEAT_LEVELS[level - 1]
  const jars = PRODUCTS.filter((p) => p.heat === level)
  const ember = { '--ember': 0.15 + level * 0.17, '--ember-s': 0.7 + level * 0.08 } as CSSProperties

  return (
    <section className="h-sec h-heat" id="heat" style={ember}>
      <div className="ember" aria-hidden="true" />
      <Container>
        <SectionHead
          eyebrow="Heat experience"
          title={
            <>
              How much <em>heat</em> can you handle?
            </>
          }
          aside={<p className="max-w-[380px] text-[17px] leading-relaxed text-soft">Every jar carries the same five-bar Heat Scale. Choose a level to see what it means.</p>}
        />
        <div className="h-heat-grid">
          <div className="h-bars h-rv" role="radiogroup" aria-label="Heat level">
            {HEAT_LEVELS.map((h, i) => (
              <button
                key={h.level}
                type="button"
                role="radio"
                aria-checked={h.level === level}
                aria-label={`Heat ${h.level}: ${h.name}`}
                className={`h-bar ${h.level <= level ? 'is-on' : ''}`}
                onClick={() => setLevel(h.level)}
                onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setLevel(h.level)}
              >
                <span className="col" style={{ height: `${28 + i * 18}%`, '--d': `${i * 60}ms` } as CSSProperties} />
                <span className="n">{h.level}</span>
              </button>
            ))}
          </div>
          <div className="h-rv h-d2 flex flex-col gap-5" aria-live="polite">
            <div className="h-big">
              {level}
              <small>/5</small>
            </div>
            <h3 className="font-serif text-[42px] font-semibold">{info.name}</h3>
            <p className="max-w-[460px] text-[17px] leading-relaxed text-soft">{info.description}</p>
            <p className="text-sm text-soft">
              {jars.length > 0 ? (
                <>
                  At this level:{' '}
                  {jars.map((j, i) => (
                    <span key={j.id}>
                      {i > 0 && ', '}
                      <Link to={`/collection/${j.slug}`} className="text-white underline decoration-crimson-hi underline-offset-4">
                        {j.name}
                      </Link>
                    </span>
                  ))}
                </>
              ) : (
                'No jar at this level yet.'
              )}
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}
