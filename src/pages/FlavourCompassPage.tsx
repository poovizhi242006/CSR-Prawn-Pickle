import { useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cartStore } from '../cart/cartStore'
import { CompassDial } from '../components/compass/CompassDial'
import { ProductImage } from '../components/product/ProductImage'
import { Container } from '../components/ui/Container'
import { Eyebrow } from '../components/ui/Eyebrow'
import { HeatScale } from '../components/ui/HeatScale'
import {
  answersFromParams,
  answersToParams,
  flavourAngle,
  isComplete,
  MEALS,
  rankProducts,
  type Answers,
  type Meal,
  type TypeAnswer,
} from '../compass/scoring'
import { FLAVOURS, type FlavourId } from '../data/flavours'
import { HEAT_LEVELS, type HeatLevel } from '../data/heat'
import { CATEGORIES, DEFAULT_JAR, formatPrice, PRODUCTS, type Category } from '../data/products'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { themedSrc, useTheme } from '../theme/theme'

const QUESTIONS = ['How much heat can you handle?', 'Prawn or chicken?', 'Which flavour calls you?', 'What will you eat it with?']
const RESULT = 4
const ADVANCE_MS = 420

const photoOf = (slug: string) => PRODUCTS.find((p) => p.slug === slug)?.images[0]

const ALL_TYPES: { id: TypeAnswer; label: string; note: string; img?: string; angle: number }[] = [
  { id: 'prawn', label: 'Prawn', note: 'Tiger, vannamei, sea, chitti', img: photoOf('tiger-prawn-pickle'), angle: -60 },
  { id: 'seafood', label: 'Fish & seafood', note: 'Fish, crab, squid', angle: 60 },
  { id: 'chicken', label: 'Chicken', note: 'Boneless and village chicken', img: photoOf('chicken-pickle'), angle: 120 },
  { id: 'any', label: 'Surprise me', note: 'Let the compass decide', angle: 180 },
]
// Only the types CSR makes are offered.
const TYPES = ALL_TYPES.filter((t) => t.id === 'any' || CATEGORIES.includes(t.id as Category))

const MEAL_NOTES: Record<Meal, string> = {
  'Steamed rice': 'The classic',
  'Curd rice': 'Cool and comforting',
  Dosa: 'Crisp and golden',
  Idli: 'Soft and light',
  Chapati: 'Warm and hearty',
}

// Below this score the result is shown as the closest match rather than a percentage.
const STRONG = 60
const matchLabel = (score: number) => (score >= STRONG ? `${score}% match` : 'Closest match')

const shareText = (name: string, score: number, url: string) =>
  `My CSR Flavour Compass points to ${name}${score >= STRONG ? ` (${score}% match)` : ''}. Find yours: ${url}`

export default function FlavourCompassPage() {
  const theme = useTheme()
  const reduce = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const [initial] = useState(() => answersFromParams(params))
  const [answers, setAnswers] = useState<Partial<Answers>>(() => ({ heat: 3, ...initial }))
  const [step, setStep] = useState(() => (isComplete(initial) ? RESULT : 0))
  const [rotation, setRotation] = useState(0)
  const [revealing, setRevealing] = useState(false)
  const [revealKey, setRevealKey] = useState(0)
  const [added, setAdded] = useState(false)
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  const panel = useRef<HTMLDivElement>(null)

  const matches = useMemo(() => (isComplete(answers) ? rankProducts(answers) : []), [answers])
  const top = matches[0]

  // Turn the needle the shortest way to an angle, plus any extra full spins.
  const swing = (target: number, spins = 0) =>
    setRotation((r) => {
      let next = target
      while (next - r > 180) next -= 360
      while (next - r < -180) next += 360
      return next + spins * 360
    })

  const reveal = (a: Answers) => {
    const best = rankProducts(a)[0]
    setRevealing(true)
    swing(best ? flavourAngle(best.product.flavours[0]) : 0, reduce ? 0 : 2)
    setRevealKey((k) => k + 1)
    setAdded(false)
    setParams(answersToParams(a), { replace: true, preventScrollReset: true })
  }

  // A shared link opens straight on the result, with the needle spinning in.
  const revealInitial = useEffectEvent(() => {
    if (isComplete(initial)) reveal(initial)
  })
  useEffect(() => {
    const t = window.setTimeout(revealInitial, 300)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const goTo = (s: number) => {
    setStep(s)
    setRevealing(false)
    if (window.innerWidth < 1024) panel.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  // Record an answer, move the needle, and step on after a short pause.
  const answer = (patch: Partial<Answers>, angle: number) => {
    const next = { ...answers, ...patch }
    setAnswers(next)
    setRevealing(false)
    swing(angle)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (step === 3 && isComplete(next)) {
        setStep(RESULT)
        reveal(next)
      } else goTo(step + 1)
    }, ADVANCE_MS)
  }

  const setHeat = (h: HeatLevel) => {
    setAnswers((a) => ({ ...a, heat: h }))
    swing(-60 + (h - 1) * 30)
  }

  const restart = () => {
    setAnswers({ heat: 3 })
    setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
    swing(0)
    goTo(0)
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the WhatsApp button still works.
    }
  }

  const glow = 0.12 + ((answers.heat ?? 3) - 1) * 0.22

  return (
    <section className="fc-page min-h-screen pt-32 pb-24 sm:pt-40">
      <Container>
        <div className="mb-12 flex flex-col gap-4 sm:mb-16">
          <Eyebrow>Flavour Compass</Eyebrow>
          <h1 className="max-w-3xl font-serif text-5xl leading-none font-semibold sm:text-6xl lg:text-7xl">
            Which way does your <em className="font-medium">taste</em> point?
          </h1>
          <p className="max-w-xl text-[17px] leading-relaxed text-soft">Four quick questions. The compass turns with every answer, then points you to your pickle.</p>
        </div>

        <div className="fc-grid">
          <CompassDial
            rotation={rotation}
            revealing={revealing}
            glow={glow}
            active={answers.flavour ?? null}
            onPick={step === 2 ? (id) => answer({ flavour: id }, flavourAngle(id)) : undefined}
            locked={step === RESULT && revealing}
            revealKey={revealKey}
          />

          <div ref={panel} className="scroll-mt-28">
            {step < RESULT ? (
              <div key={step} className="fc-step flex flex-col gap-8">
                {/* Progress */}
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-semibold tracking-[3px] text-soft uppercase">
                    Question {step + 1} of {QUESTIONS.length}
                  </span>
                  <div className="flex gap-2" aria-hidden="true">
                    {QUESTIONS.map((_, i) => (
                      <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-crimson-hi' : 'bg-line'}`} />
                    ))}
                  </div>
                  <h2 className="mt-2 font-serif text-4xl leading-tight font-semibold sm:text-5xl">{QUESTIONS[step]}</h2>
                </div>

                {step === 0 && (
                  <div className="flex flex-col gap-6">
                    <div className="fc-heat" role="radiogroup" aria-label="Heat level">
                      {HEAT_LEVELS.map((h) => (
                        <button
                          key={h.level}
                          type="button"
                          role="radio"
                          aria-checked={answers.heat === h.level}
                          aria-label={`${h.level}, ${h.name}`}
                          onClick={() => setHeat(h.level)}
                        >
                          <span className={`col ${h.level <= (answers.heat ?? 0) ? 'is-on' : ''}`} style={{ '--h': `${24 + h.level * 15}%`, '--lvl': h.level } as CSSProperties} />
                          <span className={`text-xs font-semibold ${answers.heat === h.level ? 'text-white' : 'text-mute'}`}>{h.level}</span>
                        </button>
                      ))}
                    </div>
                    {(() => {
                      const h = HEAT_LEVELS.find((x) => x.level === answers.heat)
                      return (
                        <div key={answers.heat} className="fc-step flex flex-col gap-1.5" aria-live="polite">
                          <span className="font-serif text-4xl font-semibold text-blush">{h?.name}</span>
                          <span className="text-soft">{h?.description}</span>
                        </div>
                      )
                    })()}
                    <button
                      type="button"
                      onClick={() => goTo(1)}
                      className="fx fx-solid fx-sweep inline-flex h-14 items-center justify-center gap-3 self-start rounded-full bg-crimson-hi px-9 font-semibold hover:bg-[#c0141e]"
                    >
                      Next <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}

                {step === 1 && (
                  <div className="fc-stagger grid grid-cols-2 gap-4">
                    {TYPES.map((t, i) => {
                      // An odd last card (Surprise me) spans the row as a wide, shorter card.
                      const wide = TYPES.length % 2 === 1 && i === TYPES.length - 1
                      return (
                      <button
                        key={t.id}
                        type="button"
                        className={`fc-option flex flex-col ${wide ? 'col-span-2' : ''}`}
                        aria-pressed={answers.type === t.id}
                        onClick={() => answer({ type: t.id }, t.angle)}
                      >
                        <span className={`relative block overflow-hidden bg-photo ${wide ? 'aspect-[8/2]' : 'aspect-[4/3]'}`}>
                          {t.img ? (
                            <img src={themedSrc(t.img, theme)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          ) : (
                            <span className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle,rgba(139,0,0,0.35),transparent_65%)] font-serif text-6xl text-blush">?</span>
                          )}
                        </span>
                        <span className="flex flex-col gap-1 p-5">
                          <span className="font-serif text-2xl font-semibold sm:text-3xl">{t.label}</span>
                          <span className="text-sm text-soft">{t.note}</span>
                        </span>
                      </button>
                      )
                    })}
                  </div>
                )}

                {step === 2 && (
                  <div className="flex flex-col gap-4">
                    <p className="text-sm text-soft">Tap a direction on the compass, or choose below.</p>
                    <div className="fc-stagger flex flex-col gap-3">
                      {FLAVOURS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className="fc-option flex items-center justify-between gap-4 px-6 py-5"
                          aria-pressed={answers.flavour === f.id}
                          onClick={() => answer({ flavour: f.id as FlavourId }, flavourAngle(f.id))}
                        >
                          <span className="flex flex-col gap-1">
                            <span className="font-serif text-2xl font-semibold">{f.label}</span>
                            <span className="text-sm text-soft">{f.description}</span>
                          </span>
                          <span aria-hidden="true" className="text-xl text-soft">→</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="fc-stagger grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {MEALS.map((m, i) => (
                      <button
                        key={m}
                        type="button"
                        className="fc-option flex flex-col gap-1 px-5 py-6"
                        aria-pressed={answers.meal === m}
                        onClick={() => answer({ meal: m }, (answers.flavour ? flavourAngle(answers.flavour) : 0) + (i - 2) * 8)}
                      >
                        <span className="font-serif text-2xl font-semibold">{m}</span>
                        <span className="text-sm text-soft">{MEAL_NOTES[m]}</span>
                      </button>
                    ))}
                  </div>
                )}

                {step > 0 && (
                  <button type="button" onClick={() => goTo(step - 1)} className="self-start text-sm text-soft hover:text-white">
                    ← Back
                  </button>
                )}
              </div>
            ) : (
              top && (
                <div key={revealKey} className="relative" aria-live="polite">
                  <p className="fc-searching absolute top-0 left-0 font-serif text-3xl text-soft">Reading your compass…</p>
                  <div className="fc-result flex flex-col gap-6">
                    {/* Top match */}
                    <div className="grid gap-6 overflow-hidden rounded-[28px] border border-crimson/70 bg-charcoal p-5 shadow-[0_40px_90px_-35px_rgba(181,18,27,0.6)] sm:grid-cols-[220px_1fr] sm:p-6">
                      <Link to={`/collection/${top.product.slug}`} className="block">
                        <ProductImage src={top.product.images[0]} alt={top.product.name} className="aspect-[4/5] rounded-2xl" />
                      </Link>
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3">
                          <Eyebrow>Your compass points to</Eyebrow>
                          <span className="rounded-full bg-crimson-hi px-3 py-1.5 text-xs font-bold whitespace-nowrap">{matchLabel(top.score)}</span>
                        </div>
                        <h2 className="font-serif text-5xl leading-none font-semibold">{top.product.name}</h2>
                        <div className="flex flex-wrap gap-2">
                          {top.reasons.map((r) => (
                            <span key={r} className="rounded-full border border-line px-3 py-1.5 text-xs text-soft">
                              ✓ {r}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-2xl font-bold">{formatPrice(top.product.price)}</span>
                          <HeatScale level={top.product.heat} />
                        </div>
                        <div className="mt-auto flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              cartStore.add(top.product.slug, DEFAULT_JAR, 1)
                              setAdded(true)
                            }}
                            className={`fx fx-solid fx-sweep inline-flex h-12 items-center justify-center rounded-full px-7 text-sm font-semibold ${added ? 'bg-burgundy' : 'bg-crimson-hi hover:bg-[#c0141e]'}`}
                          >
                            {added ? '✓ Added to cart' : 'Add to cart'}
                          </button>
                          <Link to={`/collection/${top.product.slug}`} className="fx fx-line inline-flex h-12 items-center rounded-full border border-white/50 px-6 text-sm font-semibold">
                            View pickle
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Runners-up */}
                    {matches.length > 1 && (
                      <div className="flex flex-col gap-3">
                        <span className="text-xs font-semibold tracking-[3px] text-soft uppercase">Also in your direction</span>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {matches.slice(1, 3).map((m) => (
                            <Link key={m.product.id} to={`/collection/${m.product.slug}`} className="group flex items-center gap-4 rounded-2xl border border-line bg-ink/60 p-3 hover:border-burgundy">
                              <ProductImage src={m.product.images[0]} alt={m.product.name} className="h-20 w-16 shrink-0 rounded-xl" />
                              <span className="flex min-w-0 flex-col gap-1">
                                <span className="font-serif text-xl font-semibold group-hover:underline">{m.product.name}</span>
                                <span className="text-xs text-soft">
                                  {matchLabel(m.score)} · {formatPrice(m.product.price)}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Share */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(shareText(top.product.name, top.score, shareUrl))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fx fx-line inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-semibold"
                      >
                        Share my flavour on WhatsApp
                      </a>
                      <button type="button" onClick={copyLink} className="fx fx-line inline-flex h-11 items-center rounded-full border border-line px-5 text-sm font-semibold">
                        {copied ? '✓ Link copied' : 'Copy link'}
                      </button>
                    </div>

                    <button type="button" onClick={restart} className="self-start text-sm text-soft hover:text-white">
                      ↺ Start again
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}
