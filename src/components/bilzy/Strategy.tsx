import type { ReactNode } from 'react'

// Bilzy section 04 — Strategic Approach.
//
// On xl+ the section is a 16:9 slide in the design reference's coordinates (2000 × 1125 units,
// 1 unit = 0.05cqw), like Challenge. Each card is its own size container drawn in a 520 × 395
// viewBox, so the artwork and titles keep their proportions in the stacked layout below xl too.

const PURPLE = '#8780FF'
const MINT = '#BEE0C2'
const GREEN = '#74DD7F'

// `**text**` marks the bold runs from the reference.
const PARAGRAPHS = [
  [
    '단순히 1/N 계산을 자동화하는 것을 넘어,',
    '1·2·3차로 이어지는 실제 모임 상황을 정산 과정에 자연스럽게 반영하고자 했습니다.',
    '기존 정산 서비스에서 **여러 차수의 영수증을 따로 관리**해야 하거나, **주류·개별 메뉴와 같은 예외 항목을 직접 처리**해야 하는 불편함에 주목했습니다.',
  ],
  [
    '이를 바탕으로 실제 모임에서 총무와 참여자가 자주 겪는 문제를 분석하고, 사용자 경험을 빠르게 개선할 수 있는 핵심 기능을 우선적으로 정리했습니다.',
    '당장의 정산 편의성을 높이는 동시에, 누구나 내역을 쉽게 확인하고 **신뢰할 수 있는 정산 경험**으로 확장하는 것을 목표로 했습니다.',
  ],
]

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

/* ---------- Card artwork (520 × 395 viewBox, coordinates from the reference) ---------- */

const LINE = { fill: 'none', strokeWidth: 1.2, vectorEffect: 'non-scaling-stroke' } as const

function Dots({ points, fill }: { points: [number, number][]; fill: string }) {
  return points.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={3.2} fill={fill} />)
}

/** Outline rings behind each card's artwork. */
function Rings({ children }: { children: ReactNode }) {
  return <g>{children}</g>
}

function ReceiptArt() {
  const cols = [425, 519]
  const rows = [166, 260, 354]
  return (
    <>
      <Rings>
        <circle cx={188} cy={255} r={120} stroke="rgba(255,255,255,0.4)" {...LINE} />
        <circle cx={273} cy={255} r={85} stroke="rgba(255,255,255,0.4)" {...LINE} />
        <circle cx={329} cy={255} r={46} stroke="#fff" {...LINE} />
      </Rings>
      {/* Round receipts stacking up — the top-left one is still an outline */}
      {cols.flatMap((x) =>
        rows.map((y) =>
          x === cols[0] && y === rows[0] ? (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={46} stroke="rgba(255,255,255,0.7)" {...LINE} />
          ) : (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={47} fill={MINT} />
          ),
        ),
      )}
      <Dots points={[[87, 182], [241, 256], [329, 209]]} fill="#fff" />
    </>
  )
}

function SettlementArt() {
  return (
    <>
      <Rings>
        {[125, 286, 366].map((cx) => (
          <circle key={cx} cx={cx} cy={260} r={120} stroke="rgba(255,255,255,0.3)" {...LINE} />
        ))}
      </Rings>
      <circle cx={458} cy={283} r={135} fill={MINT} />
      {/* Profile silhouette facing left, cut out of the mint disc */}
      <path
        fill="#000"
        d="M530 187 L486 187 C468 188 458 200 456 218 C455 232 455 244 452 252 L442 268 C443 273 447 275 450 277 L447 283 C450 286 450 290 447 293 C450 296 450 300 448 304 C450 313 454 319 460 321 C469 322 477 325 483 333 L483 400 L530 400 Z"
      />
      <Dots points={[[207, 283], [238, 283]]} fill="rgba(255,255,255,0.7)" />
    </>
  )
}

function QrArt() {
  return (
    <>
      <Rings>
        <circle cx={110} cy={250} r={115} stroke="rgba(255,255,255,0.3)" {...LINE} />
        <ellipse cx={158} cy={258} rx={58} ry={125} stroke="rgba(255,255,255,0.3)" {...LINE} />
        <ellipse cx={185} cy={258} rx={28} ry={118} stroke="rgba(255,255,255,0.3)" {...LINE} />
        <ellipse cx={185} cy={258} rx={22} ry={124} transform="rotate(-8 185 258)" stroke="rgba(255,255,255,0.25)" {...LINE} />
        <ellipse cx={225} cy={258} rx={75} ry={130} stroke="rgba(255,255,255,0.3)" {...LINE} />
      </Rings>
      <circle cx={344} cy={272} r={125} fill={MINT} />
      <Dots points={[[52, 176], [146, 232], [146, 258], [255, 154]]} fill="rgba(255,255,255,0.7)" />
    </>
  )
}

type Card = { title: [string, string?]; art: () => ReactNode; tone: 'purple' | 'dark' }

const CARDS: Card[] = [
  { title: ['Seamless Multi-Round', 'Receipt Integration'], art: ReceiptArt, tone: 'purple' },
  { title: ['Fair and Customizable', 'Settlement Logic'], art: SettlementArt, tone: 'dark' },
  { title: ['Participant-Centric QR Settlement UX'], art: QrArt, tone: 'dark' },
]

function StrategyCard({ card, index }: { card: Card; index: number }) {
  const Art = card.art
  const purple = card.tone === 'purple'
  return (
    <article
      className={`@container relative aspect-[520/395] overflow-hidden ${
        purple ? 'rounded-[3px] shadow-[0_0_max(48px,6cqw)_max(10px,1.4cqw)_rgba(108,98,255,0.32)]' : 'border border-white/20'
      } ${index === 2 ? 'md:border-l-0' : ''}`}
      style={{ background: purple ? PURPLE : '#000' }}
    >
      <svg
        viewBox="0 0 520 395"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <Art />
      </svg>
      <h3
        className="relative pt-[7.5cqw] pl-[7.3cqw] text-[5cqw] leading-[1.23] font-normal tracking-[-0.005em]"
        style={{ color: purple ? '#fff' : GREEN }}
      >
        {card.title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h3>
    </article>
  )
}

export default function Strategy() {
  return (
    <section
      aria-labelledby="strategy-title"
      className="@container relative bg-black px-6 py-20 break-keep text-white sm:px-12 sm:py-28 xl:aspect-video xl:p-0"
    >
      <div
        className="flex flex-col gap-8 xl:absolute xl:inset-x-0 xl:top-0 xl:block xl:gap-0"
      >
        <h2
          id="strategy-title"
          className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl xl:absolute xl:top-[5.95cqw] xl:left-[11cqw] xl:text-[4.2cqw] xl:leading-[0.93]"
        >
          Strategic
          <br />
          Approach
        </h2>
        <div
          className="font-kr max-w-3xl space-y-4 text-[15px] leading-[1.8] font-light text-white/90 sm:text-base xl:absolute xl:top-[5.7cqw] xl:left-[32.9cqw] xl:max-w-none xl:space-y-[1cqw] xl:text-[max(13px,0.98cqw)] xl:leading-[1.58]"
        >
          {PARAGRAPHS.map((lines) => (
            <p key={lines[0]}>
              {lines.map((line) => (
                <span key={line} className="xl:block xl:whitespace-nowrap">
                  {rich(line)}{' '}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* Service identity */}
      <div className="mt-16 sm:mt-20 xl:absolute xl:top-[22.3cqw] xl:left-[10.95cqw] xl:mt-0">
        <p className="text-lg font-semibold tracking-[-0.01em] xl:text-[1cqw] xl:leading-[1.4]">
          Service Identity Redefinition
        </p>
        <div aria-hidden="true" className="mt-4 h-6 w-px bg-white/50 xl:mt-[0.65cqw] xl:h-[1.3cqw]" />
        <p className="font-kr mt-4 text-xl font-medium xl:mt-[0.65cqw] xl:text-[1.08cqw]">
          끝까지 즐거운 모음을 위한 정산 플랫폼
        </p>
      </div>

      <div
        className="mx-auto mt-12 grid max-w-xl gap-4 sm:mt-14 md:max-w-none md:grid-cols-3 md:gap-0 xl:absolute xl:top-[31.25cqw] xl:left-[10.95cqw] xl:mt-0 xl:w-[78.05cqw]"
      >
        {CARDS.map((card, i) => (
          <StrategyCard key={card.title[0]} card={card} index={i} />
        ))}
      </div>
    </section>
  )
}
