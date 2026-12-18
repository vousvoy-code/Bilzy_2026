import { useState, type CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'
import SectionIntro, { Accent } from './SectionIntro.tsx'
import { GREEN } from './theme.ts'

// Bilzy section 04 — Problem. Three photo cards climb diagonally (Result → Root → Situation)
// and a bracket line from the "Root" card leads to the root cause: one person carrying it all.
//
// On lg+ the cards sit in the reference's own coordinates (a 1440 × 900 field); below lg they
// stack in story order. The card photos carry their own titles and captions.
//
// Motion: the cards climb in from the bottom-left one after another, then the bracket draws itself
// out to the root cause, whose dot keeps a soft pulse.
//
// Interaction: a hovered card lifts, its photo eases forward under a passing sheen and its edge
// turns green, while the other cards dim a little. Hovering the Root card also lights the bracket
// and the root cause it points to.

const CARDS = [
  {
    key: 'scattered',
    alt: 'Scattered and Complicated — Situation: 차수마다 따로 쌓이는 영수증과 바뀌는 참여 인원으로 복잡해지는 1/N',
    x: 871,
    y: 7,
  },
  {
    key: 'manual',
    alt: 'Manual and Repetitive — Root: 영수증을 일일이 입력하고 차수별로 다시 계산, 예외 항목까지 모두 총무의 수작업으로',
    x: 546,
    y: 262,
  },
  {
    key: 'hidden',
    alt: 'Hidden and Distrustful — Result: 보이지 않는 계산 과정이 만드는 참여자 간 불신, 즐거웠던 모임의 마무리까지 흐려집니다.',
    x: 222,
    y: 443,
  },
]

const FIELD = { w: 1440, h: 900 }
const CARD_W = 310

const pct = (n: number, of: number) => `${(n / of) * 100}%`

const CARD_HOVER = 'hover:-translate-y-2 hover:shadow-[0_30px_60px_-24px_rgba(106,219,116,0.4)]'
const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

type CardKey = (typeof CARDS)[number]['key']

/** Photo card with its hover layers: photo zoom, a single sheen pass, a green hairline, and a veil
 *  that dims it while another card is hovered. */
function PhotoCard({
  card,
  dimmed,
  onHover,
  className,
  style,
}: {
  card: (typeof CARDS)[number]
  dimmed: boolean
  onHover: (on: boolean) => void
  className: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`group/card overflow-hidden ${CARD_HOVER} ${className}`}
      style={style}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(false)}
    >
      <img
        src={`/bilzy-problem-${card.key}.webp`}
        alt={card.alt}
        className={`block w-full origin-[50%_30%] transition-[scale] duration-[900ms] ${EASE} group-hover/card:scale-[1.035]`}
        draggable={false}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.09)_50%,transparent_65%)] transition-[translate] duration-[1100ms] ${EASE} group-hover/card:translate-x-full`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] transition-shadow duration-500 group-hover/card:shadow-[inset_0_0_0_1px_rgba(106,219,116,0.6)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-500"
        style={{ opacity: dimmed ? 0.35 : 0 }}
      />
    </div>
  )
}

/** Entrance order runs bottom-left → top-right, the reverse of the array (Result first). */
const cardDelay = (i: number) => (CARDS.length - 1 - i) * 180

function RootCause({ lit = false, className, style }: { lit?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`border-l pl-5 transition-[border-color] duration-500 lg:pl-[1.4cqw] ${lit ? 'border-[#6ADB74]' : 'border-white/30'} ${className ?? ''}`}
      style={style}
    >
      <p
        className={`text-2xl leading-[1.3] font-medium tracking-[-0.01em] transition-[translate] duration-500 ${EASE} lg:text-[1.53cqw] ${lit ? 'translate-x-1' : ''}`}
      >
        One Person
        <br />
        and All the Burden
      </p>
      <p className="mt-5 text-xs lg:mt-[2.6cqw] lg:text-[max(11px,0.85cqw)]" style={{ color: GREEN }}>
        Root Cause
      </p>
      <p className="font-kr mt-2 text-[13px] leading-[1.6] text-white/85 lg:mt-[0.5cqw] lg:text-[max(12px,0.87cqw)]">
        총무 한 사람에게 쏠리는 입력과 계산의 부담이
        <br />
        모든 문제의 출발점입니다.
      </p>
    </div>
  )
}

export default function Problem() {
  const [fieldRef, fieldIn] = useInView<HTMLDivElement>()
  const [listRef, listIn] = useInView<HTMLDivElement>()
  const [hot, setHot] = useState<CardKey | null>(null)
  const hover = (k: CardKey) => (on: boolean) => setHot((cur) => (on ? k : cur === k ? null : cur))
  const rootLit = hot === 'manual'

  return (
    <section
      aria-labelledby="problem-title"
      className="@container relative isolate overflow-hidden bg-black px-6 py-20 break-keep text-white sm:px-12 sm:py-28 lg:px-0 lg:pt-[9cqw] lg:pb-[4cqw]"
    >
      {/* Faint glass-like ring behind the heading */}
      <svg aria-hidden="true" className="absolute top-0 left-0 hidden w-full lg:block" viewBox="0 0 1440 560">
        <defs>
          <linearGradient id="problem-ring" x1="1" y1="0.2" x2="0.4" y2="0.7">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="680" cy="20" r="490" fill="none" stroke="url(#problem-ring)" strokeWidth="2" />
      </svg>

      <div className="relative lg:px-[8.5cqw]">
        <SectionIntro
          id="problem-title"
          title="Problem"
          lead={
            <>
              모임이 끝나면 시작되는
              <br />
              <Accent>정산의 악순환</Accent>
            </>
          }
          body={[
            '차수마다 쌓이는 영수증, 일일이 입력하는 계산, 예외 항목 처리는 결국 총무 한 사람에게 모입니다.',
            '그 과정이 보이지 않을수록 참여자 사이의 불신도 커지고,',
            '이 순환은 모임마다 반복되었습니다.',
          ]}
        />
      </div>

      {/* lg+: staggered cards and the bracket to the root cause */}
      <div
        ref={fieldRef}
        className="relative mt-[5cqw] hidden lg:block"
        style={{ aspectRatio: `${FIELD.w} / ${FIELD.h}` }}
      >
        <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox={`0 0 ${FIELD.w} ${FIELD.h}`}>
          {/* Draws itself from the dot to the root cause once the cards are in */}
          <polyline
            points="701,698 701,773 975,773"
            fill="none"
            pathLength={1}
            strokeDasharray="1"
            className="motion-reduce:transition-none"
            style={{
              stroke: rootLit ? GREEN : 'rgba(255,255,255,0.3)',
              strokeWidth: rootLit ? 1.5 : 1,
              strokeDashoffset: fieldIn ? 0 : 1,
              // Draw-in waits for the cards; the hover colour change doesn't
              transition: `stroke-dashoffset 1400ms cubic-bezier(0.22,1,0.36,1) ${fieldIn && !hot ? 700 : 0}ms, stroke 0.45s ease, stroke-width 0.45s ease`,
            }}
          />
          <circle
            cx="701"
            cy="698"
            r="3.5"
            fill="#fff"
            className="origin-center [transform-box:fill-box] motion-safe:animate-beacon"
            style={{ animationDelay: '2s' }}
          />
          <circle cx="701" cy="698" r="3.5" style={{ fill: rootLit ? GREEN : '#fff', transition: 'fill 0.45s ease' }} />
        </svg>
        {CARDS.map((c, i) => (
          <PhotoCard
            key={c.key}
            card={c}
            dimmed={hot !== null && hot !== c.key}
            onHover={hover(c.key)}
            className="absolute rounded-[0.5cqw]"
            style={{
              left: pct(c.x, FIELD.w),
              top: pct(c.y, FIELD.h),
              width: pct(CARD_W, FIELD.w),
              ...reveal(fieldIn, cardDelay(i), { distance: 48, hover: true }),
            }}
          />
        ))}
        <RootCause
          lit={rootLit}
          className="absolute"
          style={{ left: pct(975, FIELD.w), top: pct(702, FIELD.h), ...reveal(fieldIn, 1300, { distance: 16 }) }}
        />
      </div>

      {/* Below lg: cards in story order, then the root cause */}
      <div ref={listRef} className="mt-14 lg:hidden">
        <ol className="grid gap-4 sm:grid-cols-3">
          {CARDS.map((c, i) => (
            <li key={c.key} style={reveal(listIn, i * 150)}>
              <PhotoCard
                card={c}
                dimmed={false}
                onHover={() => {}}
                className="relative mx-auto max-w-sm rounded-lg transition-[translate,box-shadow] duration-500"
              />
            </li>
          ))}
        </ol>
        <RootCause className="mt-12" style={reveal(listIn, 500, { distance: 16 })} />
      </div>
    </section>
  )
}
