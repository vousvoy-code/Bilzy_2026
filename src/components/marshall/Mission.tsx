// Section 03 — Brand Mission & Essence.
//
// The Venn diagram is a single SVG so shapes and text scale together. On xl+ it uses the
// design reference's own coordinates (2000-wide slide; the two ellipses were fitted to the
// reference artwork). Below xl a re-composed, taller version keeps the labels readable.

const CORAL = '#E06542'
const PALE_BLUE = '#B9CEE5'

const INTRO = [
  'Marshall은 오랜 시간 음악과 함께 자신만의 강렬한 아이덴티티를 구축해온 브랜드입니다.',
  '제품 중심의 탐색을 넘어 Marshall의 브랜드 정체성과 음악 문화를 직접 경험할 수 있도록 브랜드 콘텐츠와 인터랙션을 유기적으로 연결하는 데 집중했습니다.',
]

const PILLARS = ['Music', 'Culture', 'Interaction']
const MOTTO = 'Hope you remember the moment ·'

type Layout = {
  viewBox: string
  stroke: number
  ellipses: { cx: number; cy: number; rx: number; ry: number; rot: number }[]
  numbers: { label: string; x: number; y: number; size: number }[]
  identity: { x: number; y: number; size: number }
  experience: { x: number; y: number; size: number }
  core: { x: number; y: number; tagSize: number; nameSize: number; pillarSize: number; pillarXs: number[] }
  motto: { cx: number; cy: number; r: number; size: number }
}

const DESKTOP: Layout = {
  viewBox: '0 300 2000 780',
  stroke: 2.4,
  ellipses: [
    { cx: 795, cy: 703, rx: 666, ry: 265, rot: 22.05 },
    { cx: 1205, cy: 726, rx: 665, ry: 154, rot: -14.01 },
  ],
  // Small labels run ~20% larger than the slide so they stay legible on laptop screens.
  numbers: [
    { label: '1', x: 325, y: 491, size: 22 },
    { label: '2', x: 1733, y: 583, size: 22 },
    { label: '3', x: 1012, y: 697, size: 22 },
  ],
  identity: { x: 393, y: 559, size: 33 },
  experience: { x: 1459, y: 634, size: 33 },
  core: { x: 1013, y: 797, tagSize: 20, nameSize: 40, pillarSize: 19, pillarXs: [884, 1012, 1160] },
  motto: { cx: 1190, cy: 567, r: 58, size: 16 },
}

// Two wide ellipses stacked vertically; their lens-shaped overlap (≈ y 217–322) holds the core.
const MOBILE: Layout = {
  viewBox: '0 64 360 372',
  stroke: 1.3,
  ellipses: [
    { cx: 180, cy: 200, rx: 168, ry: 118, rot: 16 },
    { cx: 180, cy: 318, rx: 168, ry: 100, rot: -12 },
  ],
  numbers: [
    { label: '1', x: 74, y: 128, size: 10.5 },
    { label: '2', x: 300, y: 336, size: 10.5 },
    { label: '3', x: 180, y: 236, size: 10.5 },
  ],
  identity: { x: 62, y: 166, size: 24 },
  experience: { x: 178, y: 386, size: 24 },
  core: { x: 180, y: 283, tagSize: 10.5, nameSize: 28, pillarSize: 10, pillarXs: [134, 180, 230] },
  motto: { cx: 318, cy: 252, r: 28, size: 8.5 },
}

function Venn({ layout, id, className }: { layout: Layout; id: string; className: string }) {
  const { ellipses, numbers, identity, experience, core, motto } = layout
  const m = motto
  // Circle for the motto, starting at ~10 o'clock and running clockwise.
  const start = { x: m.cx + m.r * Math.cos((-120 * Math.PI) / 180), y: m.cy + m.r * Math.sin((-120 * Math.PI) / 180) }
  const opposite = { x: 2 * m.cx - start.x, y: 2 * m.cy - start.y }
  const circle = `M${start.x} ${start.y} A${m.r} ${m.r} 0 1 1 ${opposite.x} ${opposite.y} A${m.r} ${m.r} 0 1 1 ${start.x} ${start.y}`

  return (
    <svg
      viewBox={layout.viewBox}
      role="img"
      aria-labelledby={`${id}-title`}
      className={className}
      fill="none"
    >
      <title id={`${id}-title`}>
        Brand Identity (1) and Experience (2) overlap at Marshall (3): Heritage Meets Experience — Music, Culture,
        Interaction. Hope you remember the moment.
      </title>

      {ellipses.map((e, i) => (
        <ellipse
          key={i}
          cx={e.cx}
          cy={e.cy}
          rx={e.rx}
          ry={e.ry}
          transform={`rotate(${e.rot} ${e.cx} ${e.cy})`}
          stroke={CORAL}
          strokeWidth={layout.stroke}
        />
      ))}

      <g className="font-jost" fill="#E6E6E6">
        {numbers.map((n) => (
          <text key={n.label} x={n.x} y={n.y} fontSize={n.size} textAnchor="middle">
            {n.label}
          </text>
        ))}
      </g>

      <text
        x={identity.x}
        y={identity.y}
        fontSize={identity.size}
        fill="#FFFFFF"
        className="font-fahkwang"
      >
        Brand Identity
      </text>
      <text
        x={experience.x}
        y={experience.y}
        fontSize={experience.size}
        fill={PALE_BLUE}
        className="font-fahkwang"
      >
        Experience
      </text>

      <g className="font-jost" fill={CORAL} textAnchor="middle">
        <text x={core.x} y={core.y - core.nameSize * 1.25} fontSize={core.tagSize}>
          Heritage Meets Experience
        </text>
        <text x={core.x} y={core.y} fontSize={core.nameSize} fontWeight={600} letterSpacing={core.nameSize * 0.02}>
          MARSHALL
        </text>
        {PILLARS.map((p, i) => (
          <text key={p} x={core.pillarXs[i]} y={core.y + core.nameSize * 1.04} fontSize={core.pillarSize} letterSpacing={0.4}>
            {p}
          </text>
        ))}
      </g>

      <path id={`${id}-motto`} d={circle} />
      <text className="font-fahkwang" fontSize={m.size} fill={CORAL} letterSpacing={m.size * 0.18}>
        <textPath href={`#${id}-motto`}>{MOTTO}</textPath>
      </text>
    </svg>
  )
}

export default function Mission() {
  return (
    <section
      aria-labelledby="mission-title"
      className="@container bg-black font-fahkwang break-keep px-6 py-20 text-white sm:px-12 sm:py-28 xl:px-0 xl:pt-[4.6cqw] xl:pb-[2.4cqw]"
    >
      <div className="xl:px-[4.4cqw]">
        <h2 id="mission-title" className="text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl xl:text-[2.3cqw]">
          Brand
          <br />
          Mission &amp; Essence
        </h2>
        <p className="mt-6 max-w-3xl text-[15px] leading-[1.8] text-white/90 sm:text-base xl:mt-[1cqw] xl:max-w-none xl:text-[max(14px,0.97cqw)] xl:leading-[1.72]">
          {INTRO.map((line) => (
            <span key={line} className="xl:block xl:whitespace-nowrap">
              {line}{' '}
            </span>
          ))}
        </p>
      </div>

      <div className="mt-12 sm:mt-16 xl:mt-[1.6cqw]">
        <Venn layout={DESKTOP} id="mission-desktop" className="hidden w-full xl:block" />
        <Venn layout={MOBILE} id="mission-mobile" className="mx-auto block w-full max-w-md sm:max-w-xl xl:hidden" />
      </div>
    </section>
  )
}
