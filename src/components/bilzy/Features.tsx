import type { CSSProperties, ReactNode } from 'react'

// Bilzy section 05 — Key Features & Differentiators.
//
// On xl+ the section is a 16:9 slide in the design reference's coordinates (1920 × 1080 units,
// 1 unit = 1/19.2 cqw) with the four glass cards staggered vertically. Each card is its own size
// container drawn in a 380 × 558 viewBox, so the 3D artwork keeps its proportions when the cards
// fall back to a plain grid below xl.

// `**text**` marks the bold run from the reference.
const INTRO = [
  '영수증 OCR 인식을 통한 간편한 정산부터',
  '모임별 맞춤형 정산 설정, 실시간 정산 현황 공유와 리포트 제공까지',
  '복잡한 비용 정산 과정을 하나의 플랫폼에서 효율적으로 관리하고,',
  '참여자 모두가 이해할 수 있는 **투명하고 공정한 정산 경험을 제공하는 것을 목표**로 핵심 기능을 설계하였습니다.',
]

/** Reference units → container width. */
const u = (n: number) => `${n / 19.2}cqw`

function rich(line: string): ReactNode[] {
  return line.split('**').map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-bold text-white">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

/* ---------- Card artwork (380 × 558 viewBox, coordinates from the reference) ---------- */

/** Soft purple bloom behind each illustration, plus the drop shadow the objects sit on. */
function Atmosphere({ id, cx, cy, rx, ry }: { id: string; cx: number; cy: number; rx: number; ry: number }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#7C6BFF" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#7C6BFF" stopOpacity="0.08" />
          <stop offset="1" stopColor="#7C6BFF" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-shadow`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#5B45E8" floodOpacity="0.45" />
        </filter>
        <radialGradient id={`${id}-sphere`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F4F1FF" />
          <stop offset="0.5" stopColor="#B6A5FF" />
          <stop offset="1" stopColor="#6E55EE" />
        </radialGradient>
      </defs>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={`url(#${id}-glow)`}
        className="opacity-75"
      />
    </>
  )
}

function ServerArt() {
  const id = 'kf-srv'
  const rows = [211, 274, 336]
  const slots = [100, 112, 124]
  return (
    <>
      <Atmosphere id={id} cx={179} cy={330} rx={170} ry={150} />
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8E2FF" />
          <stop offset="0.55" stopColor="#B9A9FF" />
          <stop offset="1" stopColor="#9681FF" />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}-shadow)`}>
        {/* Rails between the units, stem and base bar */}
        {[118, 230].map((x) => (
          <rect key={x} x={x} y={240} width={10} height={130} fill="#8770F6" />
        ))}
        <rect x={175} y={380} width={8} height={36} fill="#8770F6" />
        <rect x={78} y={417} width={202} height={6} rx={3} fill={`url(#${id}-face)`} />

        {rows.map((y) => (
          <g key={y}>
            <rect x={80} y={y + 6} width={197} height={48} rx={24} fill="#6A52E8" />
            <rect x={80} y={y} width={197} height={48} rx={24} fill={`url(#${id}-face)`} />
            <rect x={96} y={y + 4} width={165} height={9} rx={4.5} fill="#fff" opacity={0.35} />
            {slots.map((x) => (
              <rect key={x} x={x} y={y + 15} width={7} height={18} rx={2.5} fill="#F7F5FF" />
            ))}
            {[227, 254].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy={y + 24} r={8.5} fill="#F7F5FF" />
                <circle cx={cx} cy={y + 24} r={4} fill="#8E78FF" />
              </g>
            ))}
          </g>
        ))}

        <circle cx={179} cy={420} r={21} fill={`url(#${id}-sphere)`} />
      </g>
    </>
  )
}

function ChatArt() {
  const id = 'kf-chat'
  return (
    <>
      <Atmosphere id={id} cx={180} cy={350} rx={175} ry={150} />
      <defs>
        <linearGradient id={`${id}-front`} x1="60" y1="240" x2="240" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#EFEAFF" />
          <stop offset="0.5" stopColor="#B7A6FF" />
          <stop offset="1" stopColor="#8B74FF" />
        </linearGradient>
        <linearGradient id={`${id}-back`} x1="160" y1="320" x2="290" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#A592FF" />
          <stop offset="1" stopColor="#6A50EE" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g filter={`url(#${id}-shadow)`}>
        {/* Back bubble, tail to the bottom right */}
        <ellipse cx={225} cy={381} rx={70} ry={60} fill={`url(#${id}-back)`} />
        <path d="M252 426 C262 436 270 443 283 448 C266 450 248 445 234 436 Z" fill={`url(#${id}-back)`} />

        {/* Front bubble: darker copy underneath for thickness, tail to the bottom left */}
        <g transform="translate(0 6)" fill="#7B63F0">
          <ellipse cx={152} cy={318} rx={92} ry={76} />
          <path d="M96 362 C93 378 86 390 73 398 C96 399 116 393 130 384 Z" />
        </g>
        <ellipse cx={152} cy={318} rx={92} ry={76} fill={`url(#${id}-front)`} />
        <path d="M96 362 C93 378 86 390 73 398 C96 399 116 393 130 384 Z" fill={`url(#${id}-front)`} />
        <ellipse cx={128} cy={270} rx={48} ry={18} fill="#fff" opacity={0.35} filter={`url(#${id}-soft)`} />

        {[111, 152, 193].map((cx) => (
          <circle key={cx} cx={cx} cy={318} r={11} fill="#fff" />
        ))}
      </g>
    </>
  )
}

function NetworkArt() {
  const id = 'kf-net'
  const nodes: [number, number, number][] = [
    [64, 325, 20],
    [149, 358, 30],
    [227, 316, 16],
    [269, 294, 17],
    [310, 349, 20],
    [90, 414, 22],
    [233, 404, 40],
  ]
  const edges: [number, number][] = [
    [0, 1],
    [0, 5],
    [5, 1],
    [1, 2],
    [2, 3],
    [1, 6],
    [3, 6],
    [6, 4],
  ]
  return (
    <>
      <Atmosphere id={id} cx={190} cy={380} rx={180} ry={130} />
      <defs>
        <linearGradient id={`${id}-inner`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FAF8FF" />
          <stop offset="1" stopColor="#D3C8FF" />
        </linearGradient>
        <linearGradient id={`${id}-person`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A592FF" />
          <stop offset="1" stopColor="#6E55EE" />
        </linearGradient>
      </defs>
      {edges.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="#A898FF"
          strokeOpacity={0.75}
          strokeWidth={2}
        />
      ))}
      <g filter={`url(#${id}-shadow)`}>
        {nodes.map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-sphere)`} />
            <circle cx={cx} cy={cy + r * 0.04} r={r * 0.72} fill={`url(#${id}-inner)`} />
            <circle cx={cx} cy={cy - r * 0.18} r={r * 0.2} fill={`url(#${id}-person)`} />
            <path
              d={`M${cx - r * 0.36} ${cy + r * 0.44} a${r * 0.36} ${r * 0.32} 0 0 1 ${r * 0.72} 0 Z`}
              fill={`url(#${id}-person)`}
            />
          </g>
        ))}
      </g>
    </>
  )
}

function Sparkle({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <path
      d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`}
      fill="#C9BEFF"
    />
  )
}

function ReportArt() {
  const id = 'kf-rep'
  const bars = [
    [108, 22],
    [138, 42],
    [170, 63],
    [202, 82],
  ]
  const doc = 'M91 261 H235 L280 306 V452 Q280 466 266 466 H91 Q77 466 77 452 V275 Q77 261 91 261 Z'
  return (
    <>
      <Atmosphere id={id} cx={190} cy={380} rx={175} ry={140} />
      <defs>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#F7F5FF" />
          <stop offset="1" stopColor="#D2C7FF" />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A08CFF" />
          <stop offset="1" stopColor="#7259EE" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B4A3FF" />
          <stop offset="1" stopColor="#6248E6" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6E54EE" />
          <stop offset="1" stopColor="#9E8BFF" />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}-shadow)`}>
        {/* Pie chart peeking out from behind the page */}
        <circle cx={75} cy={416} r={33} fill="#B9A9FF" />
        <path d="M75 416 L75 383 A33 33 0 0 0 43 408 Z" fill="#E4DDFF" />

        <path d={doc} transform="translate(6 6)" fill="#7E68F2" />
        <path d={doc} fill={`url(#${id}-paper)`} />
        <path d="M235 261 V296 Q235 306 245 306 H280 Z" fill="#BCAEFF" />

        {bars.map(([x, h]) => (
          <rect key={x} x={x} y={371 - h} width={20} height={h} rx={3} fill={`url(#${id}-bar)`} />
        ))}
        <rect x={102} y={370} width={125} height={3} rx={1.5} fill="#8F7BFF" />
        {[
          [390, 102],
          [406, 102],
          [424, 82],
        ].map(([y, w]) => (
          <rect key={y} x={105} y={y} width={w} height={5} rx={2.5} fill="#B6A7FF" />
        ))}

        {/* Coin: darker copy underneath for thickness */}
        <circle cx={282} cy={415} r={58} fill="#4F36CC" />
        <circle cx={278} cy={409} r={58} fill={`url(#${id}-rim)`} />
        <circle cx={278} cy={409} r={46} fill={`url(#${id}-face)`} stroke="#fff" strokeOpacity={0.25} strokeWidth={1.5} />
        <text
          x={278}
          y={431}
          textAnchor="middle"
          fontSize={62}
          fontWeight={800}
          fontFamily="Inter, sans-serif"
          fill="#fff"
        >
          $
        </text>
      </g>
      <Sparkle x={305} y={328} s={12} />
      <Sparkle x={326} y={350} s={8} />
    </>
  )
}

type Card = {
  title: [string, string]
  sub: string
  art: () => ReactNode
  /** Top-left corner in reference units (xl slide). */
  x: number
  y: number
}

const CARDS: Card[] = [
  { title: ['OCR Receipt', 'Scanning'], sub: 'OCR 영수증 스캐닝', art: ServerArt, x: 170, y: 404 },
  { title: ['Customizable Settlement', 'Scenarios'], sub: '맞춤형 정산 시나리오 설정', art: ChatArt, x: 570, y: 344 },
  { title: ['Real-Time', 'Settlement Sharing'], sub: '실시간 정산 현황 공유', art: NetworkArt, x: 970, y: 464 },
  { title: ['Settlement', 'Reports'], sub: '정산 리포트 제공', art: ReportArt, x: 1370, y: 284 },
]

function FeatureCard({ card }: { card: Card }) {
  const Art = card.art
  return (
    <article
      className="@container relative aspect-[380/558] overflow-hidden rounded-[3px] border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl xl:absolute xl:top-(--y) xl:left-(--x) xl:w-[19.79cqw]"
      style={
        {
          '--x': u(card.x),
          '--y': u(card.y),
          background:
            'linear-gradient(165deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.025) 45%, rgba(255,255,255,0.012) 100%)',
        } as CSSProperties
      }
    >
      <svg
        viewBox="0 0 380 558"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <Art />
      </svg>
      <div className="relative px-[7.4cqw] pt-[8.7cqw]">
        <h3 className="text-[max(15px,5.26cqw)] leading-[1.3] font-semibold tracking-[-0.01em]">
          {card.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h3>
        <p className="font-kr mt-[3.2cqw] text-[max(14px,5cqw)] text-white/90">{card.sub}</p>
      </div>
    </article>
  )
}

export default function Features() {
  return (
    <section
      aria-labelledby="features-title"
      className="@container relative isolate overflow-hidden bg-black px-6 py-20 break-keep text-white sm:px-12 sm:py-28 xl:aspect-video xl:p-0"
    >
      {/* Faint violet haze so the glass cards have something to refract */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 55% 68%, rgba(108,92,255,0.12), transparent 70%)',
        }}
      />

      <div
        className="flex flex-col gap-8 xl:absolute xl:top-[5.47cqw] xl:left-[11.04cqw] xl:flex-row xl:items-center xl:gap-[1.8cqw]"
      >
        <h2
          id="features-title"
          className="font-montserrat shrink-0 text-5xl leading-[1.12] font-normal tracking-[-0.01em] sm:text-6xl xl:text-[4.58cqw] xl:leading-[1.1]"
        >
          Key Features &amp;
          <br />
          Differentiators
        </h2>
        <p
          className="font-kr max-w-3xl text-[15px] leading-[1.8] font-light text-white/90 sm:text-base xl:max-w-none xl:text-[max(13px,0.86cqw)] xl:leading-[1.82]"
        >
          {INTRO.map((line) => (
            <span key={line} className="xl:block xl:whitespace-nowrap">
              {rich(line)}{' '}
            </span>
          ))}
        </p>
      </div>

      <div
        className="mx-auto mt-14 grid max-w-sm gap-4 sm:mt-16 sm:max-w-3xl sm:grid-cols-2 sm:gap-5 xl:absolute xl:inset-0 xl:mt-0 xl:block xl:max-w-none"
      >
        {CARDS.map((card) => (
          <FeatureCard key={card.sub} card={card} />
        ))}
      </div>
    </section>
  )
}
