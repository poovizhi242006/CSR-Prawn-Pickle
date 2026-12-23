import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useLocation } from 'react-router-dom'
import heroVideoMp4 from '../../assets/hero-rise.mp4'
import heroCreamMp4 from '../../assets/hero-rise-cream.mp4'
import heroPhoneMp4 from '../../assets/hero-rise-phone.mp4'
import heroCreamPhoneMp4 from '../../assets/hero-rise-cream-phone.mp4'
import heroImage from '../../assets/hero-spoon.webp'
import heroCream from '../../assets/hero-spoon-cream.webp'
import { useTheme } from '../../theme/theme'
import { BRAND } from '../../data/site'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Eyebrow } from '../ui/Eyebrow'

// Floating spice flecks: a fixed, hand-tuned set (few, slow, muted).
const FLECKS = [
  { left: 12, size: 3, t: 13, d: -2, sx: 18, o: 0.55, chilli: true },
  { left: 22, size: 4.5, t: 16, d: -9, sx: -24, o: 0.45, chilli: true },
  { left: 31, size: 2.5, t: 11, d: -5, sx: 12, o: 0.6, chilli: false },
  { left: 44, size: 3.5, t: 15, d: -12, sx: -16, o: 0.5, chilli: true },
  { left: 53, size: 2, t: 12, d: -1, sx: 26, o: 0.4, chilli: false },
  { left: 61, size: 5, t: 17, d: -7, sx: -20, o: 0.42, chilli: true },
  { left: 70, size: 3, t: 14, d: -14, sx: 14, o: 0.55, chilli: true },
  { left: 78, size: 2.5, t: 10.5, d: -4, sx: -10, o: 0.5, chilli: false },
  { left: 86, size: 4, t: 15.5, d: -10, sx: 22, o: 0.45, chilli: true },
  { left: 92, size: 2, t: 12.5, d: -6, sx: -14, o: 0.5, chilli: false },
]

// Visitors on data-saver connections get the still photo only.
const saveData = () => typeof navigator !== 'undefined' && (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

type VideoPhase = 'waiting' | 'playing' | 'done'

/**
 * The whole clip is downloaded once and played from memory. Phones (iPhone especially) only buffer a <video>
 * once it is asked to play, and a slow connection can stall it mid-rise; a clip held in memory starts at once
 * and never stops halfway. Kept for the visit, so coming back to the homepage replays it instantly.
 */
const clips = new Map<string, Promise<string>>()
function loadClip(url: string) {
  let clip = clips.get(url)
  if (!clip) {
    clip = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Hero video: ${r.status}`)
        return r.blob()
      })
      .then((b) => URL.createObjectURL(b))
    clip.catch(() => clips.delete(url))
    clips.set(url, clip)
  }
  return clip
}

/** `ready` is set when the page reveal starts: the spoon then rises out of the jar, once. */
export function HeroSection({ ready = false }: { ready?: boolean }) {
  const reduce = useReducedMotion()
  // Decided once when the page opens, so the video never swaps mid-play.
  const [phoneVideo] = useState(() => window.matchMedia('(max-width: 600px)').matches)
  const video = useRef<HTMLVideoElement>(null)
  const [phase, setPhase] = useState<VideoPhase>('waiting')
  // Counts each start of the rise: the seal pops in once per start, never on its own loop.
  const [pops, setPops] = useState(0)
  const [skipVideo] = useState(saveData)
  // Each theme has its own rising-spoon video, ending on that theme's still photo.
  const cream = useTheme() === 'light'
  const showVideo = !reduce && !skipVideo && phase !== 'done'
  // MP4 (H.264) plays smoothly on every phone and laptop, with hardware decoding.
  const clipUrl = phoneVideo ? (cream ? heroCreamPhoneMp4 : heroPhoneMp4) : cream ? heroCreamMp4 : heroVideoMp4
  // Which file is in memory, so a theme switch never plays the other theme's clip.
  const [loaded, setLoaded] = useState<{ from: string; url: string } | null>(null)
  const clip = loaded?.from === clipUrl ? loaded.url : null
  useEffect(() => {
    if (reduce || skipVideo) return
    let live = true
    loadClip(clipUrl).then(
      (url) => live && setLoaded({ from: clipUrl, url }),
      () => live && setPhase('done'),
    )
    return () => {
      live = false
    }
  }, [clipUrl, reduce, skipVideo])
  const visual = useRef<HTMLDivElement>(null)
  const arch = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)

  // Start the rise just after the arch begins to open, once the clip is in memory. If it hasn't arrived
  // 8 seconds after the reveal (a very slow connection), keep the still photo. If the browser blocks
  // playback (e.g. an iPhone in Low Power Mode), keep the photo too.
  useEffect(() => {
    const v = video.current
    if (!ready || !v || phase !== 'waiting') return
    let started = false
    let opened = false
    const go = () => {
      if (started || !opened || !clip || v.readyState < 3) return
      started = true
      v.play().then(
        () => {
          setPhase('playing')
          setPops((n) => n + 1)
        },
        () => {
          setPhase('done')
          setPops((n) => n + 1)
        },
      )
    }
    const open = window.setTimeout(() => {
      opened = true
      go()
    }, 450)
    const giveUp = window.setTimeout(() => {
      if (started) return
      started = true
      setPhase('done')
      setPops((n) => n + 1)
    }, 8000)
    v.addEventListener('canplay', go)
    v.addEventListener('loadeddata', go)
    go()
    return () => {
      window.clearTimeout(open)
      window.clearTimeout(giveUp)
      v.removeEventListener('canplay', go)
      v.removeEventListener('loadeddata', go)
    }
  }, [ready, phase, cream, clip])

  // Play the rise again from the start, fading in over the still photo.
  const replay = useCallback(() => {
    const v = video.current
    if (!v || !clip || v.readyState < 3) return
    v.pause()
    v.currentTime = 0
    v.play().then(
      () => {
        setPhase('playing')
        setPops((n) => n + 1)
      },
      () => setPhase('done'),
    )
  }, [clip])

  // Coming to the homepage from another page remounts the hero, so it plays again by itself.
  // Clicking the logo while already here: back to the top, and play again.
  const { key: navKey, hash } = useLocation()
  const firstKey = useRef(navKey)
  useEffect(() => {
    if (!ready || navKey === firstKey.current || hash) return
    firstKey.current = navKey
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    replay()
  }, [navKey, hash, ready, replay])

  // Scrolling back up to the hero after it has left the screen: play again.
  useEffect(() => {
    const el = arch.current
    if (!el || !ready || reduce || skipVideo) return
    let away = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) {
          away = true
          return
        }
        if (away && e.intersectionRatio >= 0.15) {
          away = false
          replay()
        }
      },
      { threshold: [0, 0.15] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ready, reduce, skipVideo, replay])

  // Scroll: the visual drifts up, settles smaller and dims; the headline lifts away.
  useEffect(() => {
    if (reduce) return
    let frame = 0
    // Only where the photo sits beside the title. On phones the photo is below the title, so
    // the scroll that brings it into view must not fade it.
    const wide = window.matchMedia('(min-width: 901px)')
    const update = () => {
      frame = 0
      if (!wide.matches) {
        for (const el of [visual.current, text.current]) {
          if (el) {
            el.style.transform = ''
            el.style.opacity = ''
          }
        }
        return
      }
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)))
      if (visual.current) {
        visual.current.style.transform = `translate3d(0, ${-p * 70}px, 0) scale(${1 - p * 0.1})`
        visual.current.style.opacity = String(1 - p * 0.55)
      }
      if (text.current) {
        text.current.style.transform = `translate3d(0, ${-p * 40}px, 0)`
        text.current.style.opacity = String(1 - p * 0.7)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    wide.addEventListener('change', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      wide.removeEventListener('change', onScroll)
    }
  }, [reduce])

  // Mouse: layers move at different depths, the arch tilts slightly, and a torch light follows the pointer.
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !arch.current) return
    const mx = e.clientX / window.innerWidth - 0.5
    const my = e.clientY / window.innerHeight - 0.5
    const a = arch.current
    a.style.transform = `rotateY(${mx * 4}deg) rotateX(${-my * 3}deg)`
    a.querySelectorAll<HTMLElement>('[data-depth]').forEach((l) => {
      const d = Number(l.dataset.depth)
      const scale = l.classList.contains('h-main') && document.querySelector('.h-ready') ? ' scale(1.06)' : ''
      l.style.transform = `translate3d(${-mx * d}px, ${-my * d}px, 0)${scale}`
    })
    const r = a.getBoundingClientRect()
    a.style.setProperty('--tx', `${((e.clientX - r.left) / r.width) * 100}%`)
    a.style.setProperty('--ty', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  const onLeave = () => {
    if (!arch.current) return
    arch.current.style.transform = ''
    arch.current.querySelectorAll<HTMLElement>('[data-depth]').forEach((l) => (l.style.transform = ''))
  }

  return (
    <section className="h-hero" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="glow" aria-hidden="true" />
      <svg className="water" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="w1" d="M0 70 C 120 40, 240 100, 360 70 S 600 40, 720 70 S 960 100, 1080 70 S 1320 40, 1440 70" />
        <path className="w2" d="M0 86 C 140 60, 260 112, 400 86 S 640 58, 780 86 S 1020 112, 1160 86 S 1360 66, 1440 84" />
      </svg>

      <Container className="h-hero-grid">
        <div ref={text}>
          <Eyebrow className="h-fade h-f1">Premium non veg pickles</Eyebrow>
          <h1 className="h-title">
            <span className="ln">
              <span>From coastal</span>
            </span>
            <span className="ln">
              <span>flavours to your</span>
            </span>
            <span className="ln">
              <span>
                <em>
                  dining table.
                  <svg className="stroke" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M4 14 C 60 4, 110 22, 170 12 S 280 4, 330 13 S 380 18, 396 9" />
                  </svg>
                </em>
              </span>
            </span>
          </h1>
          <p className="h-fade h-f2 max-w-[520px] text-[17px] leading-relaxed text-soft">
            {BRAND.intro}
          </p>
          <div className="h-fade h-f3 mt-9 flex flex-wrap gap-3.5">
            <ButtonLink to="/#collection" arrow>
              Explore the collection
            </ButtonLink>
            <ButtonLink to="/flavour-compass" variant="ghost">
              Find your flavour
            </ButtonLink>
          </div>
          <ul className="h-offer h-fade h-f4">
            <li>Premium prawn &amp; chicken pickles</li>
            <li>Order on WhatsApp</li>
            <li>Five-level Heat Scale</li>
          </ul>
        </div>

        <div className="h-visual" ref={visual}>
          <div className="h-arch" ref={arch}>
            <div className={`h-layer h-main ${showVideo ? 'is-playing' : ''} ${showVideo && phase === 'waiting' ? 'is-waiting' : ''}`} data-depth="9">
              <img src={cream ? heroCream : heroImage} alt="A brass spoon lifting glossy prawn pickle from an open glass jar, with a drip of chilli oil" fetchPriority="high" />
              {/* Signature: the spoon rises out of the jar as the light comes up, then dissolves into the still photo above. */}
              {!reduce && !skipVideo && (
                <video
                  key={cream ? 'cream' : 'dark'}
                  ref={video}
                  className={`h-video ${phase === 'done' ? 'is-done' : ''}`}
                  muted
                  playsInline
                  src={clip ?? undefined}
                  preload="auto"
                  aria-hidden="true"
                  tabIndex={-1}
                  onEnded={() => setPhase('done')}
                  onError={() => setPhase('done')}
                >
                  {/* Phones get a 720 px copy (about a quarter of the size); it looks the same on a phone screen. */}
                </video>
              )}
              <span className="h-glint" aria-hidden="true" />
              <div className="grade" aria-hidden="true" />
            </div>
            <div className="h-layer h-spice" data-depth="26" aria-hidden="true">
              {FLECKS.map((f, i) => (
                <i
                  key={i}
                  className="h-fleck"
                  style={
                    {
                      left: `${f.left}%`,
                      width: f.size,
                      height: f.size * (f.chilli ? 1.6 : 1),
                      background: f.chilli ? '#b3231a' : '#8a6a3a',
                      '--t': `${f.t}s`,
                      '--d': `${f.d}s`,
                      '--sx': `${f.sx}px`,
                      '--o': f.o,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <div className="h-beam" aria-hidden="true" />
            <div className="h-rim" aria-hidden="true" />
            <div className="h-torch" aria-hidden="true" />
            <div className="h-vignette" aria-hidden="true" />
          </div>
          <div
              key={pops}
              className={`h-badge ${pops > 0 || (ready && (reduce || skipVideo)) ? 'is-pop' : ''}`}
              aria-hidden="true"
            >
            <svg viewBox="0 0 128 128">
              <defs>
                <path id="h-circ" d="M64 64 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0" />
              </defs>
              <text fill="var(--color-soft)" fontFamily="Manrope" fontSize="9.5" fontWeight="600" letterSpacing="3.2">
                <textPath href="#h-circ" textLength="322" lengthAdjust="spacing">
                  CSR NON VEG PICKLE · PRAWN &amp; CHICKEN ·
                </textPath>
              </text>
            </svg>
            <div className="core">CSR</div>
          </div>
        </div>
      </Container>

      <div className="h-cue h-fade h-f4" aria-hidden="true">
        Scroll
        <i />
      </div>
    </section>
  )
}
