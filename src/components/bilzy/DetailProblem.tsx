import type { ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 03 Problem: the pain points of settling a multi-round get-together as a grid
// of flat cards. Steps 02 and 03, the root cause, carry a green edge, and a hairline-ruled row
// below names that root cause before the Insight section.

type Pain = { title: string; en: string; root?: boolean; icon: ReactNode }

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const ICON = 'size-5'

const PAINS: Pain[] = [
  {
    title: '1·2·3차로 이어지는 모임, 차수마다 따로 쌓이는 영수증',
    en: 'Receipts pile up separately for every round of the night',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z" />
        <path d="M10 8h4M10 12h4" />
      </svg>
    ),
  },
  {
    title: '영수증을 일일이 입력하고 차수별로 다시 계산',
    en: 'Typing every receipt in and recalculating each round',
    root: true,
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <rect x="5" y="3" width="14" height="18" rx="2.5" />
        <path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01" />
      </svg>
    ),
  },
  {
    title: '주류·개별 메뉴 같은 예외 항목의 수작업 처리',
    en: 'Handling drinks and individual orders by hand',
    root: true,
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8.5 21h7" />
      </svg>
    ),
  },
  {
    title: '차수마다 다른 참여 인원으로 복잡해지는 1/N',
    en: 'A different headcount each round makes splitting messy',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <circle cx="8" cy="8" r="2.6" />
        <circle cx="16" cy="8" r="2.6" />
        <path d="M3.5 18c0-2.6 2-4.4 4.5-4.4s4.5 1.8 4.5 4.4M13 14c.9-.3 1.9-.4 3-.4 2.5 0 4.5 1.8 4.5 4.4" />
      </svg>
    ),
  },
  {
    title: '보이지 않는 계산 과정이 만드는 참여자 간 불신',
    en: 'Opaque math breeds doubt between members',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.3M12 16.6h.01" />
      </svg>
    ),
  },
  {
    title: '정산 갈등으로 즐거웠던 모임의 마무리까지 흐려짐',
    en: 'Friction over money sours the end of a good night',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />
        <path d="M12.5 8l-2 4 3 1.5-2 4" />
      </svg>
    ),
  },
]

export default function DetailProblem() {
  return (
    <section aria-labelledby="bilzy-problem-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-problem-title"
          index="03"
          eyebrow="문제 정의"
          title="Problem"
          lead={
            <>
              모임이 끝나면 시작되는
              <br />
              <span style={{ color: GREEN }}>정산의 악순환</span>
            </>
          }
          body="차수마다 쌓이는 영수증, 일일이 입력하는 계산, 예외 항목 처리는 결국 총무 한 사람에게 모여요. 그 과정이 보이지 않을수록 참여자 사이의 불신도 커지고, 이 순환은 모임마다 반복됐어요."
          en="Multi-round gatherings leave one person with every receipt, every exception and every question."
        />

        <ol className="mt-16 grid gap-4 sm:mt-20 sm:grid-cols-2 lg:grid-cols-3">
          {PAINS.map((p, i) => (
            <li
              key={p.en}
              className={`${CARD} flex flex-col p-7 sm:min-h-[15rem] ${p.root ? 'border-[#6ADB74]/40' : ''}`}
            >
              <div className="flex items-center justify-between">
                <p className={`font-montserrat text-xs tabular-nums ${p.root ? '' : 'text-white/35'}`} style={p.root ? { color: GREEN } : undefined}>
                  Pain point {String(i + 1).padStart(2, '0')}
                  {p.root && ' · Root'}
                </p>
                <span aria-hidden="true" className={p.root ? 'text-[#8FEA97]' : 'text-white/35'}>
                  {p.icon}
                </span>
              </div>
              <p className="font-kr mt-auto pt-10 text-[17px] leading-[1.55] font-bold sm:text-lg">{p.title}</p>
              <p className="font-montserrat mt-2 text-xs leading-snug text-white/35">{p.en}</p>
            </li>
          ))}
        </ol>

        {/* Root cause, handing over to Insight */}
        <div className="mt-20 grid gap-6 border-t border-white/10 pt-8 sm:mt-24 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-4">
            <p className="font-montserrat text-base font-semibold">Root Cause</p>
            <p className="font-kr mt-2 text-[13px] text-white/40">근본 원인</p>
          </div>
          <div className="md:col-span-8">
            <p className="font-kr text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.6] font-bold tracking-[-0.01em]">
              02, 03번 과정에서 총무 한 사람에게 쏠리는{' '}
              <span style={{ color: GREEN }}>입력과 계산의 부담</span>이 모든 문제의 출발점이었어요
            </p>
            <p className="font-montserrat mt-3 text-xs text-white/35">
              The manual entry and math landing on one person in steps 02 and 03 is where it all starts.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
