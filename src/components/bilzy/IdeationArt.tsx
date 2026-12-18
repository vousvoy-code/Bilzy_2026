import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'

// The three Opportunity Ideation graphics, redrawn as SVG from the reference artwork (960 × 514) so
// each shape can move on its own. Every shape sits in three nested groups that never share a
// property:
//   Layer  — pointer parallax: `transform` from the card's --mx / --my (-1…1), scaled by depth
//   loop   — ambient motion: `translate` / `rotate` / `scale` keyframes, each at its own tempo
//   shape  — hover response: `translate` / `scale` driven by the card's `group-hover`
// The SVG overflows into its card, which clips it, so nothing ever spills outside the card.
//
// Small dots travel along the outline circles and ovals (`Orbiter`). Their position comes from the
// path's own equation each frame, so they never leave the line, and each sits in the same groups as
// its line, so drift, tilt and hover scaling carry both together. One clock per card drives them;
// its speed eases up while the card is hovered and back down after.

const MINT = '#C3E3CA'
const W = 960
const H = 514
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const HOVER = 'transition-[translate,scale,rotate,stroke,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Tick = (seconds: number) => void

/** Per-card clock: orbiters subscribe and get the card's (speed-warped) elapsed time each frame. */
const Clock = createContext<{ add: (tick: Tick) => () => void }>({ add: () => () => {} })

/** Pointer-parallax layer; positive depth follows the pointer, negative moves against it. */
function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g
      style={{
        transform: `translate(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth}px))`,
        transition: `transform 0.9s ${EASE}`,
      }}
    >
      {children}
    </g>
  )
}

/** Ambient loop: one of the shared keyframes at its own duration and phase. */
function Loop({
  anim,
  dur,
  delay = 0,
  origin,
  children,
}: {
  anim: 'float' | 'drift' | 'tilt' | 'breathe'
  dur: number
  delay?: number
  /** Rotation / scale origin in the graphic's coordinates; defaults to the group's own centre. */
  origin?: [number, number]
  children: ReactNode
}) {
  const style: CSSProperties = {
    animationDuration: `${dur}s`,
    animationDelay: `${-delay}s`,
    ...(origin
      ? { transformBox: 'view-box', transformOrigin: `${origin[0]}px ${origin[1]}px` }
      : { transformBox: 'fill-box', transformOrigin: 'center' }),
  }
  const cls = {
    float: 'motion-safe:animate-float',
    drift: 'motion-safe:animate-drift',
    tilt: 'motion-safe:animate-tilt',
    breathe: 'motion-safe:animate-breathe',
  }[anim]
  return (
    <g className={cls} style={style}>
      {children}
    </g>
  )
}

/**
 * The card's SVG and its orbit clock. Time advances at `speed`, which eases toward `boost` while
 * the pointer is over the card and back to 1 when it leaves, so the dots speed up and settle
 * smoothly rather than jumping. The loop only runs while the graphic is on screen.
 */
function Frame({ label, boost = 2.6, children }: { label: string; boost?: number; children: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null)
  const subs = useRef(new Set<Tick>())
  const clock = useMemo(
    () => ({
      add: (tick: Tick) => {
        subs.current.add(tick)
        return () => {
          subs.current.delete(tick)
        }
      },
    }),
    [],
  )

  useEffect(() => {
    const svg = ref.current
    const card = svg?.parentElement
    if (!svg || !card || REDUCED) return
    let target = 1
    let speed = 1
    let time = 0
    let last = 0
    let frame = 0
    let running = false
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      speed += (target - speed) * Math.min(1, dt * 2.5)
      time += dt * speed
      subs.current.forEach((tick) => tick(time))
      frame = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true
        last = 0
        frame = requestAnimationFrame(loop)
      } else if (!entry.isIntersecting && running) {
        running = false
        cancelAnimationFrame(frame)
      }
    })
    const enter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') target = boost
    }
    const leave = () => {
      target = 1
    }
    io.observe(svg)
    card.addEventListener('pointerenter', enter)
    card.addEventListener('pointerleave', leave)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      card.removeEventListener('pointerenter', enter)
      card.removeEventListener('pointerleave', leave)
    }
  }, [boost])

  return (
    <Clock.Provider value={clock}>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        className="absolute inset-x-0 bottom-0 block h-auto w-full overflow-visible"
      >
        {children}
      </svg>
    </Clock.Provider>
  )
}

/**
 * Dot travelling along a circle (rx = ry) or an axis-aligned oval centred on (cx, cy). `start` is
 * the starting angle in degrees (0 = right, 90 = down), `period` the seconds per lap at idle speed,
 * `dir` 1 clockwise / -1 counter-clockwise. On hover it swells slightly and picks up a soft glow.
 */
function Orbiter({
  cx,
  cy,
  rx,
  ry = rx,
  start,
  period,
  dir = 1,
  r = 5,
  fill = 'rgba(255,255,255,0.9)',
}: {
  cx: number
  cy: number
  rx: number
  ry?: number
  start: number
  period: number
  dir?: 1 | -1
  r?: number
  fill?: string
}) {
  const ref = useRef<SVGCircleElement>(null)
  const { add } = useContext(Clock)
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as const
  }
  const [x0, y0] = at(start)

  useEffect(
    () =>
      add((t) => {
        const el = ref.current
        if (!el) return
        const [x, y] = at(start + (dir * 360 * t) / period)
        el.setAttribute('cx', x.toFixed(2))
        el.setAttribute('cy', y.toFixed(2))
      }),
    // `at` only closes over the geometry props listed here
    [add, cx, cy, rx, ry, start, period, dir],
  )

  return (
    <circle
      ref={ref}
      cx={x0}
      cy={y0}
      r={r}
      fill={fill}
      className="origin-center transition-[scale,filter] duration-500 [transform-box:fill-box] group-hover:scale-[1.35] group-hover:drop-shadow-[0_0_5px_rgba(255,255,255,0.85)]"
    />
  )
}

const dot = (cx: number, cy: number, r = 5, fill = 'rgba(255,255,255,0.85)') => (
  <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
)

/** Card 1 — receipts: outline circles on the left, a striped mint sun on the right. */
export function ReceiptArt() {
  const clip = useId()
  // Mint bands of the striped circle, top to bottom; the purple gaps between them narrow downward
  const bands: [number, number][] = [
    [70, 87],
    [113, 127],
    [148, 167],
    [183, 209],
    [222, 253],
    [262, 299],
    [305, 350],
    [356, 405],
    [410, 640],
  ]
  const ring = 'rgba(255,255,255,0.5)'

  return (
    <Frame label="겹쳐진 원들 옆으로 줄무늬가 들어간 민트색 원">
      <defs>
        <clipPath id={clip}>
          <circle cx={690} cy={348} r={270} />
        </clipPath>
      </defs>

      {/* Large faint halo around the sun, with one slow traveller on its rim */}
      <Layer depth={-6}>
        <Loop anim="breathe" dur={10}>
          <circle cx={695} cy={350} r={330} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
          <Orbiter cx={695} cy={350} rx={330} start={181} period={70} dir={-1} />
        </Loop>
      </Layer>

      {/* Striped sun: the bands fan apart a little on hover */}
      <Layer depth={14}>
        <Loop anim="float" dur={8.5}>
          <g clipPath={`url(#${clip})`}>
            {bands.map(([y1, y2], i) => (
              <rect
                key={y1}
                x={400}
                y={y1}
                width={600}
                height={y2 - y1}
                fill={MINT}
                className={`${HOVER} group-hover:translate-y-(--fan)`}
                style={{ '--fan': `${(i - 4) * 2.5}px` } as CSSProperties}
              />
            ))}
          </g>
        </Loop>
      </Layer>

      {/* Outline cluster on the left, each ring on its own tempo with dots riding its line */}
      <Layer depth={-10}>
        <Loop anim="drift" dur={13}>
          <circle cx={185} cy={307} r={163} fill="none" stroke={ring} strokeWidth={2} />
          <Orbiter cx={185} cy={307} rx={163} start={215} period={26} />
          <Orbiter cx={185} cy={307} rx={163} start={70} period={26} />
        </Loop>
      </Layer>
      <Layer depth={-16}>
        <Loop anim="float" dur={6.5} delay={2}>
          <g className={`${HOVER} group-hover:-translate-x-2 group-hover:-translate-y-1.5`}>
            <circle cx={313} cy={232} r={104} fill="none" stroke={ring} strokeWidth={2} />
            {dot(313, 232)}
            <Orbiter cx={313} cy={232} rx={104} start={-40} period={17} dir={-1} />
          </g>
        </Loop>
      </Layer>
      <Layer depth={-20}>
        <Loop anim="float" dur={5.5} delay={4}>
          {/* Ring and its dot scale together, so the dot stays on the line */}
          <g className={`${HOVER} origin-center [transform-box:fill-box] group-hover:scale-[1.08]`}>
            <circle cx={276} cy={403} r={68} fill="none" stroke={ring} strokeWidth={2} />
            <Orbiter cx={276} cy={403} rx={68} start={150} period={11} />
          </g>
        </Loop>
      </Layer>
    </Frame>
  )
}

/** Card 2 — rounds and headcounts: rings sharing one tangent point, satellites, a large mint disc. */
export function RoundsArt() {
  const P: [number, number] = [106, 291] // the shared tangent point
  const rings = [
    { cx: 196, r: 90, start: -60, period: 9, dir: 1 as const },
    { cx: 260, r: 154, start: 40, period: 14, dir: -1 as const },
    { cx: 329, r: 223, start: -120, period: 20, dir: 1 as const },
    { cx: 374, r: 268, start: 110, period: 27, dir: -1 as const },
  ]

  return (
    <Frame label="한 점에서 겹쳐 커지는 동심원과 큰 민트색 원" boost={3}>
      {/* Rings rock gently around the tangent point and spread apart on hover; each ring carries
          a dot, scaled with it so the dot stays on its line */}
      <Layer depth={-8}>
        <Loop anim="tilt" dur={16} origin={P}>
          {rings.map((ring, i) => (
            <g
              key={ring.r}
              className={`${HOVER} group-hover:scale-(--spread)`}
              style={{ '--spread': 1 + (i + 1) * 0.012, transformBox: 'view-box', transformOrigin: `${P[0]}px ${P[1]}px` } as CSSProperties}
            >
              <circle
                cx={ring.cx}
                cy={291}
                r={ring.r}
                fill="none"
                stroke="rgba(255,255,255,0.42)"
                strokeWidth={2}
                className={`${HOVER} group-hover:stroke-white/60`}
              />
              <Orbiter cx={ring.cx} cy={291} rx={ring.r} start={ring.start} period={ring.period} dir={ring.dir} r={4.5} />
            </g>
          ))}
          {/* Centre markers slide along the shared axis */}
          {[196, 308, 446].map((x, i) => (
            <g key={x} className={`${HOVER} group-hover:translate-x-(--slide)`} style={{ '--slide': `${(i + 1) * 4}px` } as CSSProperties}>
              {dot(x, 291, 5, '#BDBDBD')}
            </g>
          ))}
          {dot(P[0], P[1], 6.5, '#fff')}
        </Loop>
      </Layer>

      {/* Large mint disc, over the outer rings as in the reference; slides in a little on hover */}
      <Layer depth={16}>
        <Loop anim="float" dur={9}>
          <circle cx={880} cy={405} r={342} fill={MINT} className={`${HOVER} group-hover:-translate-x-3 group-hover:translate-y-1`} />
        </Loop>
      </Layer>

      {/* Satellites orbit slowly around the rings' centre */}
      <Layer depth={-18}>
        <Loop anim="tilt" dur={11} delay={3} origin={[374, 291]}>
          <circle cx={521} cy={105} r={19} fill={MINT} />
        </Loop>
      </Layer>
      <Layer depth={-24}>
        <Loop anim="tilt" dur={8} delay={6} origin={[374, 291]}>
          <circle cx={601} cy={63} r={11} fill={MINT} className={`${HOVER} group-hover:translate-x-2 group-hover:-translate-y-1`} />
        </Loop>
      </Layer>
    </Frame>
  )
}

/** Card 3 — my own share: loops on the left, a mint coin dipping into a dark slot, a large mint disc. */
export function ShareArt() {
  const line = 'rgba(255,255,255,0.4)'

  return (
    <Frame label="겹친 원 사이에서 떨어져 나온 작은 민트색 원">
      {/* Large mint disc */}
      <Layer depth={12}>
        <Loop anim="float" dur={9.5}>
          <circle cx={697} cy={318} r={245} fill={MINT} className={`${HOVER} group-hover:translate-x-1.5 group-hover:translate-y-1.5`} />
        </Loop>
      </Layer>

      {/* Outline loops: the sphere drifts, the narrow loop tilts like a turning coin; dots ride both */}
      <Layer depth={-10}>
        <Loop anim="drift" dur={14}>
          <ellipse cx={253} cy={292} rx={193} ry={217} fill="none" stroke={line} strokeWidth={2} />
          <Orbiter cx={253} cy={292} rx={193} ry={217} start={205} period={24} />
        </Loop>
      </Layer>
      <Layer depth={-14}>
        <Loop anim="tilt" dur={10} delay={2}>
          {/* Oval and its dots widen together on hover */}
          <g className={`${HOVER} origin-center [transform-box:fill-box] group-hover:scale-x-[1.18]`}>
            <ellipse cx={373} cy={280} rx={73} ry={216} fill="none" stroke={line} strokeWidth={2} />
            <Orbiter cx={373} cy={280} rx={73} ry={216} start={-75} period={10} dir={-1} />
            <Orbiter cx={373} cy={280} rx={73} ry={216} start={105} period={10} dir={-1} />
          </g>
        </Loop>
      </Layer>

      {/* Dark slot and the mint coin above it; on hover the coin settles further into the slot */}
      <Layer depth={-18}>
        <Loop anim="float" dur={7} delay={1}>
          <circle cx={547} cy={185} r={115} fill="#000" stroke="rgba(255,255,255,0.5)" strokeWidth={2.5} />
          <Orbiter cx={547} cy={185} rx={115} start={60} period={13} />
        </Loop>
      </Layer>
      <Layer depth={-26}>
        <Loop anim="float" dur={5.8} delay={3.5}>
          <circle cx={489} cy={127} r={80} fill={MINT} className={`${HOVER} group-hover:translate-x-4 group-hover:translate-y-4`} />
        </Loop>
      </Layer>
    </Frame>
  )
}
