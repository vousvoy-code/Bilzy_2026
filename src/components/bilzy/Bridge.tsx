import { useEffect, useRef, type CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'

// Bilzy bridge between the planning sections and the screen showcase: a frosted dark-glass circle
// overlapping Bilzy's green one, with "Bringing ideation to life / through seamless / core
// experience" glowing across both. Laid out on the reference's 1078 × 648 canvas, so the whole
// composition scales with its own width (text in cqw, shapes in %).
//
// Motion: the circles and then the three lines rise in on scroll. While the stage is on screen,
// scrolling and the pointer drive a gentle parallax: the circles drift apart in opposite
// directions and the text floats between them. Values are written straight to CSS variables
// (`--sx` scroll, `--px`/`--py` pointer, each -1…1), so nothing re-renders per frame.

const W = 1078
const H = 648
const R = 195

const pos = (cx: number, cy: number): CSSProperties => ({
  left: `${((cx - R) / W) * 100}%`,
  top: `${((cy - R) / H) * 100}%`,
  width: `${((R * 2) / W) * 100}%`,
})

const LINES = [
  { text: 'Bringing ideation to life', x: 127, y: 222, depth: 0.6 },
  { text: 'through seamless', x: 497, y: 314, depth: 1 },
  { text: 'core experience', x: 178, y: 406, depth: 0.8 },
]

/** Parallax offset for a layer: pointer shift plus scroll drift, in px. Opposite signs separate layers. */
const drift = (k: number, scroll: number): CSSProperties => ({
  translate: `calc(var(--px, 0) * ${k}px) calc(var(--py, 0) * ${k}px + var(--sx, 0) * ${scroll}px)`,
  transitionProperty: 'translate',
  transitionDuration: '0.9s',
  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
})

export default function Bridge() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [inRef, inView] = useInView<HTMLDivElement>()

  useEffect(() => {
    const el = stageRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const vh = window.innerHeight
        if (r.bottom < 0 || r.top > vh) return
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh))
        el.style.setProperty('--sx', p.toFixed(3))
      })
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
      el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
    }
    const onLeave = () => {
      el.style.setProperty('--px', '0')
      el.style.setProperty('--py', '0')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <section
      aria-label="Bringing ideation to life through seamless core experience"
      className="relative isolate overflow-hidden bg-black px-4 py-16 text-white sm:px-12 sm:py-24 lg:py-32"
    >
      <div ref={inRef} className="mx-auto max-w-[1180px]">
        <div ref={stageRef} className="group @container relative" style={{ aspectRatio: `${W} / ${H}` }}>
          {/* Green circle (behind), offset to the bottom-right */}
          <div className="absolute aspect-square" style={{ ...pos(636, 371), ...drift(18, 36) }}>
            <div
              aria-hidden="true"
              className="size-full rounded-full bg-[linear-gradient(150deg,#69F175_0%,#7DF68A_55%,#92F9A0_100%)] shadow-[0_0_120px_-30px_rgba(106,219,116,0.55)]"
              style={reveal(inView, 150, { distance: 70 })}
            />
          </div>

          {/* Frosted dark glass (in front): blurs the green where they overlap */}
          <div className="absolute aspect-square" style={{ ...pos(456, 298), ...drift(-14, -28) }}>
            <div
              aria-hidden="true"
              className="size-full rounded-full border border-white/25 bg-[linear-gradient(90deg,rgba(92,92,92,0.78)_0%,rgba(52,52,52,0.6)_42%,rgba(28,28,28,0.18)_100%)] backdrop-blur-[28px] transition-[border-color] duration-500 group-hover:border-white/40"
              style={reveal(inView, 0, { distance: 50 })}
            />
          </div>

          {/* Display lines, glowing across both circles */}
          <h2 className="font-montserrat absolute inset-0 text-[4.8cqw] leading-none font-normal tracking-[-0.005em] whitespace-nowrap [text-shadow:0_0_14px_rgba(255,255,255,0.55),0_0_2px_rgba(255,255,255,0.6)]">
            {LINES.map((l, i) => (
              <span
                key={l.text}
                className="absolute block"
                style={{ left: `${(l.x / W) * 100}%`, top: `${(l.y / H) * 100}%`, ...drift(6 * l.depth, -12 * l.depth) }}
              >
                <span className="block" style={reveal(inView, 450 + i * 160, { distance: 24 })}>
                  {l.text}
                </span>
              </span>
            ))}
          </h2>
        </div>
      </div>
    </section>
  )
}
