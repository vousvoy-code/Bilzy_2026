import { useState, type CSSProperties, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'

// Bilzy section 03 — Challenge & Opportunity.
//
// On lg+ the section is laid out in the design reference's own coordinates
// (1250 × 1060 units, 1 unit = 0.08cqw): heading top-left, a two-column copy row, and a
// triangle of nodes (Pain Point · Automation · Transparency) joined by dashed lines, with a
// green → lavender glowing arc rising behind the bottom node. Below lg the same diagram is
// drawn with a tighter geometry so the circles stay readable.
//
// Motion: the copy and the nodes rise in on scroll (Pain Point → Automation → Transparency), the
// dashed triangle fades in and slowly marches, the nodes drift on offset cycles, and the arc's
// glow breathes.
//
// Interaction: hovering, focusing or tapping a node brings it forward (scale, edge, glow), dims the
// other two, lights the two sides that touch it and brightens the arc — most for Transparency,
// the node the arc frames.

const GREEN = '#63D471'

const DESCRIPTION = [
  '모임 문화와 간편송금이 일상이 되면서 정산은 더 자주, 더 복잡하게 일어나고 있습니다.',
  '그러나 대부분의 정산은 여전히 결제한 한 사람이 계산하고, 총액을 인원수로 나누는 방식에 머물러 있습니다.',
  'Bilzy는 이 문제의 근본 원인을 진단하고, 세 가지 핵심적인 해결 포인트를 도출했습니다.',
]

type Point = { x: number; y: number }

/** Diagram geometry in its own unit space; everything is positioned as a % of the box. */
type Geometry = {
  w: number
  h: number
  d: number
  pain: Point
  automation: Point
  transparency: Point
  arc: Point & { r: number }
}

// Desktop: the diagram box is the whole section, so these are the reference coordinates.
const DESKTOP: Geometry = {
  w: 1250,
  h: 1060,
  d: 244,
  pain: { x: 340, y: 457 },
  automation: { x: 908, y: 457 },
  transparency: { x: 624, y: 829 },
  arc: { x: 624, y: 991, r: 396 },
}

// Mobile: the same triangle, squeezed so the nodes take most of the width.
const MOBILE: Geometry = {
  w: 600,
  h: 600,
  d: 270,
  pain: { x: 135, y: 135 },
  automation: { x: 465, y: 135 },
  transparency: { x: 300, y: 430 },
  arc: { x: 300, y: 609, r: 438 },
}

type NodeKey = 'pain' | 'automation' | 'transparency'

// The triangle's sides, by the nodes they join
const EDGES: [NodeKey, NodeKey][] = [
  ['pain', 'automation'],
  ['pain', 'transparency'],
  ['automation', 'transparency'],
]

const GLOW =
  'conic-gradient(from 0deg, rgba(150,226,160,0.8) 0deg, rgba(190,210,200,0.6) 18deg, rgba(196,170,214,0.75) 36deg, rgba(167,139,186,0.35) 58deg, transparent 80deg 245deg, rgba(21,128,61,0.5) 262deg, #22C55E 290deg, #4ADE80 318deg, rgba(120,220,135,0.9) 345deg, rgba(150,226,160,0.8) 360deg)'

/**
 * Black disc with a soft green → lavender glow spilling off its upper edge.
 * The glow is the same disc nudged up and blurred, so it is brightest at the upper left
 * and tapers off past the top-right — the crescent in the reference. `lit` (0…1) fades in a
 * second, tighter glow on top when a node is active.
 */
function Arc({ blur, lit, style }: { blur: string; lit: number; style: CSSProperties }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute aspect-square" style={style}>
      <div
        className="absolute inset-0 rounded-full motion-safe:animate-haze"
        style={{ transform: 'translateY(-2.2%)', opacity: 0.9, filter: `blur(${blur})`, background: GLOW }}
      />
      {/* Accent glow, answering the active node */}
      <div
        className="absolute inset-0 rounded-full transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: 'translateY(-1.4%)',
          opacity: lit,
          filter: `blur(calc(${blur} * 0.6)) saturate(1.25) brightness(1.15)`,
          background: GLOW,
        }}
      />
      <div className="absolute inset-0 rounded-full bg-black" />
      {/* Hairline edge */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, rgba(225,245,228,0.85) 0deg, rgba(215,200,235,0.7) 30deg, rgba(196,170,214,0.3) 60deg, transparent 80deg 250deg, rgba(74,222,128,0.5) 275deg, rgba(110,231,140,0.9) 315deg, rgba(225,245,228,0.85) 360deg)',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px))',
        }}
      />
    </div>
  )
}

function Node({
  at,
  g,
  title,
  sub,
  accent,
  inView,
  order,
  state,
  onActive,
}: {
  at: Point
  g: Geometry
  title: string
  sub: string
  accent?: boolean
  inView: boolean
  /** Position in the entrance sequence; also offsets the drift so the nodes never move in step. */
  order: number
  /** 'on' when this node is active, 'off' when another one is, 'idle' when none is. */
  state: 'on' | 'off' | 'idle'
  onActive: (on: boolean) => void
}) {
  const on = state === 'on'
  const ring = on
    ? accent
      ? 'scale-[1.045] border-[#63D471]/70 shadow-[0_0_0_6px_rgba(99,212,113,0.06),0_0_70px_-10px_rgba(99,212,113,0.5)]'
      : 'scale-[1.045] border-white/45 shadow-[0_0_0_6px_rgba(255,255,255,0.035),0_0_60px_-14px_rgba(255,255,255,0.3)]'
    : state === 'off'
      ? 'border-white/[0.07]'
      : 'border-white/[0.13]'

  return (
    <div
      role="group"
      aria-label={`${title}: ${sub}`}
      tabIndex={0}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onActive(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onActive(false)}
      onClick={() => onActive(!on)}
      onFocus={() => onActive(true)}
      onBlur={() => onActive(false)}
      className={`absolute flex aspect-square cursor-default flex-col items-center justify-center rounded-full border border-solid bg-[#0E0E10] px-[6%] text-center outline-none motion-safe:animate-float ${ring}`}
      style={{
        left: `${((at.x - g.d / 2) / g.w) * 100}%`,
        top: `${((at.y - g.d / 2) / g.h) * 100}%`,
        width: `${(g.d / g.w) * 100}%`,
        animationDelay: `${-order * 2.3}s`,
        ...reveal(inView, 350 + order * 180, { distance: 36, hover: true }),
      }}
    >
      {/* Content dims while another node has the stage */}
      <div
        className="flex flex-col items-center transition-opacity duration-500 ease-out"
        style={{ opacity: state === 'off' ? 0.42 : 1 }}
      >
        <span
          className={`text-base font-semibold tracking-[-0.01em] transition-[letter-spacing] duration-500 sm:text-lg lg:text-[max(15px,1.45cqw)] ${on ? 'tracking-[0.005em]' : ''}`}
          style={accent ? { color: GREEN } : undefined}
        >
          {title}
        </span>
        <span
          className={`font-kr mt-1 text-xs transition-colors duration-500 sm:text-[13px] lg:mt-[0.5cqw] lg:text-[max(11px,1cqw)] ${on ? 'text-white' : 'text-white/85'}`}
        >
          {sub}
        </span>
      </div>
    </div>
  )
}

function Diagram({ g, blur, className }: { g: Geometry; blur: string; className: string }) {
  const [ref, inView] = useInView<HTMLDivElement>()
  const [active, setActive] = useState<NodeKey | null>(null)
  const state = (k: NodeKey): 'on' | 'off' | 'idle' => (active === null ? 'idle' : active === k ? 'on' : 'off')
  const bind = (k: NodeKey) => ({
    state: state(k),
    onActive: (on: boolean) => setActive((cur) => (on ? k : cur === k ? null : cur)),
  })
  // The arc answers every node, and most strongly the one it frames
  const lit = active === 'transparency' ? 1 : active ? 0.45 : 0

  return (
    <div ref={ref} className={className}>
      <Arc
        blur={blur}
        lit={lit}
        style={{
          left: `${((g.arc.x - g.arc.r) / g.w) * 100}%`,
          top: `${((g.arc.y - g.arc.r) / g.h) * 100}%`,
          width: `${((g.arc.r * 2) / g.w) * 100}%`,
          ...reveal(inView, 0, { distance: 80, blur: false }),
        }}
      />

      {/* Dashed triangle; drawn centre to centre, the circles cover the inner ends. Sides touching
          the active node light up (green for Transparency); the others recede. */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: inView ? 1 : 0, transitionDelay: '700ms' }}
        viewBox={`0 0 ${g.w} ${g.h}`}
        preserveAspectRatio="none"
      >
        {EDGES.map(([a, b]) => {
          const touches = active === a || active === b
          const stroke =
            active === null
              ? 'rgba(255,255,255,0.3)'
              : touches
                ? active === 'transparency'
                  ? 'rgba(99,212,113,0.95)'
                  : 'rgba(255,255,255,0.85)'
                : 'rgba(255,255,255,0.1)'
          return (
            <line
              key={`${a}-${b}`}
              x1={g[a].x}
              y1={g[a].y}
              x2={g[b].x}
              y2={g[b].y}
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
              className="motion-safe:animate-[dash-flow_2.4s_linear_infinite]"
              style={{
                stroke,
                strokeWidth: touches ? 1.6 : 1,
                transition: 'stroke 0.45s ease, stroke-width 0.45s ease',
              }}
            />
          )
        })}
      </svg>

      <Node at={g.pain} g={g} title="Pain Point" sub="총무에게 쏠린 입력과 계산" inView={inView} order={0} {...bind('pain')} />
      <Node at={g.automation} g={g} title="Automation" sub="입력은 AI, 계산은 Bilzy" inView={inView} order={1} {...bind('automation')} />
      <Node
        at={g.transparency}
        g={g}
        title="Transparency"
        sub="모두가 납득하는 정산 결과"
        accent
        inView={inView}
        order={2}
        {...bind('transparency')}
      />
    </div>
  )
}

function G({ children }: { children: ReactNode }) {
  return <span style={{ color: GREEN }}>{children}</span>
}

export default function Challenge() {
  const [headRef, headIn] = useInView<HTMLDivElement>()

  return (
    <section
      aria-labelledby="challenge-title"
      className="@container relative isolate overflow-hidden bg-black px-6 py-20 break-keep text-white sm:px-12 sm:py-28 lg:aspect-[1250/1060] lg:p-0"
    >
      <Diagram g={DESKTOP} blur="1.4cqw" className="absolute inset-0 hidden lg:block" />

      <div ref={headRef} className="relative lg:absolute lg:top-[3.6cqw] lg:left-[8cqw]">
        <h2
          id="challenge-title"
          className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl lg:text-[5.3cqw] lg:leading-[0.97]"
          style={reveal(headIn, 0)}
        >
          Challenge &amp;
          <br />
          Opportunity
        </h2>

        <div className="mt-8 flex flex-col gap-6 lg:mt-[3cqw] lg:flex-row lg:gap-0">
          <p
            className="font-kr text-lg leading-[1.65] text-white sm:text-xl lg:w-[35.6cqw] lg:shrink-0 lg:text-[max(15px,1.24cqw)]"
            style={reveal(headIn, 150)}
          >
            모임은 <G>2차, 3차</G>로 이어지는데
            <br />
            정산은 여전히 <G>N분의 1</G>
          </p>
          <p
            className="font-kr max-w-3xl text-sm leading-[1.7] font-light text-white/60 sm:text-[15px] lg:max-w-none lg:text-[max(12px,1cqw)] lg:leading-[1.6]"
            style={reveal(headIn, 300)}
          >
            {DESCRIPTION.map((line) => (
              <span key={line} className="lg:block lg:whitespace-nowrap">
                {line}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>

      <Diagram g={MOBILE} blur="14px" className="relative mx-auto mt-14 aspect-square w-full max-w-[420px] lg:hidden" />
    </section>
  )
}
