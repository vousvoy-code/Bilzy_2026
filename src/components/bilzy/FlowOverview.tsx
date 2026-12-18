import type { ReactNode } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'
import { Accent } from './SectionIntro.tsx'
import { GREEN } from './theme.ts'

// Bilzy section 07 — "How we split bills" (settlement flow overview): the host's three steps and the participant's four,
// as two numbered lists side by side under a dark navy dome. (The screen-by-screen settlement
// walkthrough further down the page is SettlementFlow.tsx.)
//
// Motion: the dome rises, the copy follows, then each card and its steps stagger in.
//
// Interaction: cards lift with a brighter edge on hover. A hovered step gets a faint highlight
// band, a green accent bar grows at the card's edge, its number brightens and steps forward, the
// text nudges right and the icon turns green.

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const icon = (d: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    className="relative size-6 shrink-0 text-white/40 transition-[color,scale] duration-300 group-hover/row:scale-110 group-hover/row:text-[#6ADB74] lg:size-[1.7cqw]"
    aria-hidden="true"
    {...stroke}
  >
    {d}
  </svg>
)

const ICONS = {
  scan: icon(<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16" />),
  layers: icon(<path d="m12 4 8 4.5-8 4.5-8-4.5zM4 12.5l8 4.5 8-4.5M4 16.5l8 4.5 8-4.5" />),
  people: icon(
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19c.4-3 2.7-5 5.5-5s5.1 2 5.5 5M15.5 5.8a3 3 0 0 1 0 5.4M17.5 14.3c1.7.7 2.8 2.4 3 4.7" />
    </>,
  ),
  check: icon(
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="m8.5 12.2 2.4 2.4 4.6-5" />
    </>,
  ),
  minus: icon(
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12h7" />
    </>,
  ),
  clock: icon(
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.8V12l2.8 1.8" />
    </>,
  ),
  doc: icon(
    <>
      <path d="M7 3.5h6.5L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5" />
      <path d="M9.5 13h5M9.5 16.5h5" />
    </>,
  ),
}

type Step = { text: string; icon: ReactNode }

const LANES: { role: string; ko: string; path: string; steps: Step[] }[] = [
  {
    role: 'Host',
    ko: '결제자',
    path: '영수증 스캔 → 정산방 생성',
    steps: [
      { text: '영수증 스캔으로 품목과 금액 자동 인식', icon: ICONS.scan },
      { text: '추가 스캔으로 1·2·3차 영수증 통합', icon: ICONS.layers },
      { text: '정산 인원을 정하고 정산방 만들기', icon: ICONS.people },
    ],
  },
  {
    role: 'Participant',
    ko: '참여자',
    path: 'QR · 카카오톡 초대로 합류',
    steps: [
      { text: '정산방에 입장해 참여한 차수만 선택', icon: ICONS.check },
      { text: '금액 조정 화면에서 안 먹은 메뉴를 체크해 내 몫 조정', icon: ICONS.minus },
      { text: '대기 화면에서 누가 입력을 마쳤는지 현황 확인', icon: ICONS.clock },
      { text: '자동 정산 후 전체 결과 공유, 내 금액·송금 계좌 확인', icon: ICONS.doc },
    ],
  },
]

// The dome: a circle whose top edge arcs across the section, and a flat fill below its centre.
const DOME_W = 'max(139cqw, 760px)'
const DOME_TOP = 'max(5.2cqw, 40px)'

export default function FlowOverview() {
  const [domeRef, domeIn] = useInView<HTMLElement>()
  const [headRef, headIn] = useInView<HTMLElement>()
  const [cardsRef, cardsIn] = useInView<HTMLDivElement>()

  return (
    <section
      ref={domeRef}
      aria-labelledby="flow-overview-title"
      className="@container relative isolate overflow-hidden bg-black px-6 pt-36 pb-20 break-keep text-white sm:px-12 sm:pt-44 sm:pb-28 lg:px-[7.7cqw] lg:pt-[12cqw] lg:pb-[6.5cqw]"
    >
      {/* The dome and its fill rise together, so no seam opens between them */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 -z-10 aspect-square -translate-x-1/2 rounded-full bg-[linear-gradient(to_bottom,#30354A,#1B1D25_50%)]"
        style={{ top: DOME_TOP, width: DOME_W, ...reveal(domeIn, 0, { distance: 60, blur: false }) }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 bg-[#1B1D25]"
        style={{ top: `calc(${DOME_TOP} + ${DOME_W} / 2)`, ...reveal(domeIn, 0, { distance: 60, blur: false }) }}
      />

      <header ref={headRef} className="text-center">
        <h2
          id="flow-overview-title"
          className="font-montserrat text-[clamp(1.75rem,8.5cqw,3.5rem)] leading-[0.95] font-normal tracking-[-0.01em] whitespace-nowrap lg:text-[4.6cqw] lg:leading-[0.97]"
          style={reveal(headIn, 200)}
        >
          How we split bills
        </h2>
        <p
          className="font-kr mt-10 text-lg leading-[1.55] font-bold sm:text-xl lg:mt-[3.8cqw] lg:text-[max(15px,1.3cqw)]"
          style={reveal(headIn, 350)}
        >
          결제자와 참여자가
          <br />
          <Accent>각자의 자리에서</Accent> 끝내는 정산
        </p>
        <p
          className="font-kr mt-4 text-sm leading-[1.7] text-white/60 lg:mt-[1.4cqw] lg:text-[max(12px,1cqw)]"
          style={reveal(headIn, 500)}
        >
          결제자는 영수증을 스캔해 정산방을 한 번만 만들고,
          <br className="hidden sm:inline" /> 참여자는 QR코드나 카카오톡 링크로 들어와 자신의 몫만 선택합니다.
        </p>
      </header>

      <div ref={cardsRef} className="mt-14 grid gap-5 lg:mt-[5cqw] lg:grid-cols-2 lg:gap-[2.9cqw]">
        {LANES.map((lane, li) => (
          <div
            key={lane.role}
            className="rounded-2xl border border-white/[0.09] bg-[#2A2E3B]/70 px-5 pt-6 pb-4 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_30px_70px_-35px_rgba(0,0,0,0.9)] sm:px-8 lg:rounded-[1.1cqw] lg:px-[2.4cqw] lg:pt-[2.4cqw] lg:pb-[1.4cqw]"
            style={reveal(cardsIn, li * 180, { distance: 36, hover: true })}
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/[0.09] pb-5 lg:pb-[1.8cqw]">
              <h3 className="font-montserrat text-lg font-semibold lg:text-[max(15px,1.35cqw)]">{lane.role}</h3>
              <span className="font-kr text-sm text-white/45 lg:text-[max(12px,1cqw)]">{lane.ko}</span>
              <span className="font-kr ml-auto text-sm text-white/45 lg:text-[max(12px,1cqw)]">{lane.path}</span>
            </div>
            <ol>
              {lane.steps.map((step, si) => {
                // Numbering runs on from the host's steps into the participant's
                const n = (li === 0 ? 0 : LANES[0].steps.length) + si + 1
                return (
                  <li
                    key={step.text}
                    className="group/row relative flex items-center gap-4 border-b border-white/[0.06] py-5 last:border-b-0 lg:gap-[1.6cqw] lg:py-[2.2cqw]"
                    style={reveal(cardsIn, li * 180 + 250 + si * 90, { distance: 14, blur: false })}
                  >
                    {/* Highlight band and accent bar (hover layers; the li's inline style owns its transition) */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-1 -right-2 -left-2 rounded-lg bg-white/0 transition-colors duration-300 group-hover/row:bg-white/[0.035] lg:-left-[0.8cqw]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 -left-5 h-0 w-[2px] -translate-y-1/2 rounded-full bg-[#6ADB74] transition-[height] duration-300 ease-out group-hover/row:h-[42%] sm:-left-8 lg:-left-[2.4cqw]"
                    />
                    <span
                      className="font-montserrat relative w-7 shrink-0 text-base font-light tabular-nums transition-[translate,font-weight] duration-300 group-hover/row:translate-x-0.5 group-hover/row:font-normal lg:w-[2cqw] lg:text-[max(14px,1.3cqw)]"
                      style={{ color: GREEN }}
                    >
                      {String(n).padStart(2, '0')}
                    </span>
                    <span className="font-kr relative flex-1 text-[15px] leading-snug font-medium text-white/90 transition-[translate,color] duration-300 ease-out group-hover/row:translate-x-1 group-hover/row:text-white sm:text-base lg:text-[max(14px,1.3cqw)]">
                      {step.text}
                    </span>
                    {step.icon}
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}
