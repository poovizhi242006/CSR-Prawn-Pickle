import type { CSSProperties } from 'react'
import { FLAVOURS, type FlavourId } from '../../data/flavours'
import { Seal } from '../ui/Seal'
import '../home/home.css'
import './compass.css'

const STEP = 360 / FLAVOURS.length
const RADIUS = 39 // % of the dial

// 60 tick marks; every twelfth is a crimson cardinal mark.
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180
  const major = i % 12 === 0
  const r2 = major ? 222 : 230
  return { x1: 280 + 238 * Math.sin(a), y1: 280 - 238 * Math.cos(a), x2: 280 + r2 * Math.sin(a), y2: 280 - r2 * Math.cos(a), major }
})

type Props = {
  rotation: number
  revealing: boolean
  /** 0–1: how strongly the heat glow burns. */
  glow: number
  active: FlavourId | null
  /** Set on the flavour step: the points around the dial become answers. */
  onPick?: (id: FlavourId) => void
  locked: boolean
  /** Changes on every reveal, so the seal and ring animations replay. */
  revealKey: number
}

/** The large Flavour Compass dial: needle, heat glow, flavour points, and the seal that stamps on lock. */
export function CompassDial({ rotation, revealing, glow, active, onPick, locked, revealKey }: Props) {
  return (
    <div className="fc-dial-wrap" style={{ '--glow': glow } as CSSProperties}>
      <div className="fc-glow" aria-hidden="true" />
      <div className="h-dial fc-dial">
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
        <div className={`h-needle ${revealing ? 'is-revealing' : ''}`} style={{ transform: `rotate(${rotation}deg)` }} aria-hidden="true">
          <svg viewBox="0 0 22 348" preserveAspectRatio="none">
            <path d="M11 0 L19 174 L11 162 L3 174 Z" fill="#B5121B" />
            <path d="M11 348 L17 174 L11 186 L5 174 Z" fill="var(--color-line-2)" />
          </svg>
        </div>
        <div className="h-hub" aria-hidden="true" />
        <span key={`ring-${revealKey}`} className={`fc-ring ${locked ? 'is-on' : ''}`} aria-hidden="true" />
        <span key={`seal-${revealKey}`} className={`fc-seal ${locked ? 'is-on' : ''}`} aria-hidden="true">
          <Seal size={62} variant="solid" />
        </span>
        {FLAVOURS.map((f, i) => {
          const a = (i * STEP * Math.PI) / 180
          return (
            <button
              key={f.id}
              type="button"
              className="h-pt"
              aria-pressed={active === f.id}
              disabled={!onPick}
              tabIndex={onPick ? 0 : -1}
              onClick={() => onPick?.(f.id)}
              style={{ left: `${50 + RADIUS * Math.sin(a)}%`, top: `${50 - RADIUS * Math.cos(a)}%` }}
            >
              {f.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
