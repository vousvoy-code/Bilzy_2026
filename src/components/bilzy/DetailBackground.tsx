import type { ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 01 Background: why the project started. The section opener, then three
// context cards side by side, each with a small static visual. The 1·2·3차 figures come from the
// app's demo settlement.

const INTRO_KR =
  '친구, 동료와의 모임은 1차에서 끝나지 않고 2차, 3차로 이어지는 경우가 많습니다. 하지만 기존 정산 방식은 이런 N차 모임의 흐름을 반영하지 못해, 영수증 관리부터 계산과 송금 요청까지 모든 부담이 총무 한 사람에게 돌아갔습니다.'
const INTRO_EN =
  'Get-togethers rarely end at the first stop. Yet existing ways to settle up ignore the multi-round night, leaving one person to keep every receipt, do the math and chase the transfers.'

const ROUNDS = [
  { label: '1차', place: '정담 한식당', people: 6 },
  { label: '2차', place: '노원 포차', people: 5 },
  { label: '3차', place: '노원 노래방', people: 4 },
]

const GAPS = [
  { label: '총액 1/N 계산', ok: true },
  { label: '여러 차수의 영수증 통합', ok: false },
  { label: '차수별 참여 인원 구분', ok: false },
  { label: '주류·개별 메뉴 예외 처리', ok: false },
]

const DUTIES = ['영수증 보관', '차수별 계산', '예외 항목 처리', '송금 요청']

function ContextCard({
  n,
  title,
  en,
  copy,
  children,
}: {
  n: number
  title: string
  en: string
  copy: string
  children: ReactNode
}) {
  return (
    <article className={`${CARD} flex flex-col p-7 sm:p-8`}>
      <p className="font-montserrat text-xs text-white/35 tabular-nums">Context {String(n).padStart(2, '0')}</p>
      <h3 className="font-kr mt-5 text-lg leading-snug font-bold tracking-[-0.01em] sm:text-xl">{title}</h3>
      <p className="font-montserrat mt-1.5 text-xs leading-snug text-white/35">{en}</p>
      <div className="mt-8 flex flex-1 flex-col justify-center rounded-xl border border-white/[0.05] bg-black/50 p-5">
        {children}
      </div>
      <p className="font-kr mt-6 text-sm leading-[1.85] text-white/55">{copy}</p>
    </article>
  )
}

/** The night as a route: three stops, with the group thinning out along the way. */
function RoundsVisual() {
  return (
    <ol className="font-kr relative space-y-3">
      <span aria-hidden="true" className="absolute top-3 bottom-3 left-[0.95rem] w-px bg-white/15" />
      {ROUNDS.map((r) => (
        <li key={r.label} className="relative flex items-center gap-3 text-[13px]">
          <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#6ADB74]/50 bg-[#111213] text-[11px] font-bold text-[#8FEA97]">
            {r.label}
          </span>
          <span className="flex-1 text-white/80">{r.place}</span>
          <span aria-label={`${r.people}명`} className="flex items-center gap-1">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className={`size-1.5 rounded-full ${i < r.people ? 'bg-[#6ADB74]' : 'bg-white/10'}`} />
            ))}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** What a plain split tool covers, and what it leaves to the host. */
function GapsVisual() {
  return (
    <ul className="font-kr space-y-2.5 text-[13px]">
      {GAPS.map((g) => (
        <li key={g.label} className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
              g.ok ? 'bg-[#6ADB74] text-[#04160A]' : 'border border-white/20 text-white/40'
            }`}
          >
            <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {g.ok ? <path d="M3.5 8.5l3 3 6-7" strokeLinejoin="round" /> : <path d="M5 5l6 6M11 5l-6 6" />}
            </svg>
          </span>
          <span className={g.ok ? 'text-white/85' : 'text-white/45'}>{g.label}</span>
          <span className="sr-only">{g.ok ? '지원' : '미지원'}</span>
        </li>
      ))}
    </ul>
  )
}

/** Everything converging on the host. */
function HostVisual() {
  return (
    <div className="flex items-center gap-3">
      <ul className="font-kr flex flex-1 flex-col gap-2">
        {DUTIES.map((d) => (
          <li key={d} className="flex items-center gap-2 text-[12px] text-white/70">
            <span className="flex-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">{d}</span>
            <span aria-hidden="true" className="h-px w-4 bg-[#6ADB74]/50" />
          </li>
        ))}
      </ul>
      <div className="font-kr flex size-[4.5rem] shrink-0 flex-col items-center justify-center rounded-full border border-[#6ADB74]/50 bg-[#6ADB74]/10 text-center">
        <span className="text-[10px] text-white/50">혼자 맡는</span>
        <span className="text-sm font-bold" style={{ color: GREEN }}>
          총무
        </span>
      </div>
    </div>
  )
}

export default function DetailBackground() {
  return (
    <section aria-labelledby="bilzy-background-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-background-title"
          index="01"
          eyebrow="배경"
          title="Background"
          lead={
            <>
              1차에서 끝나지 않는 모임,
              <br />
              <span style={{ color: GREEN }}>정산은 늘 총무의 몫</span>이었어요
            </>
          }
          body={INTRO_KR}
          en={INTRO_EN}
        />

        <div className="mt-16 grid gap-4 sm:mt-20 lg:grid-cols-3">
          <ContextCard
            n={1}
            title="N차로 이어지는 모임 문화"
            en="One night, several stops, a changing group"
            copy="장소를 옮길 때마다 영수증이 새로 생기고, 차수마다 함께한 사람도 달라져요."
          >
            <RoundsVisual />
          </ContextCard>
          <ContextCard
            n={2}
            title="1/N에 머무는 기존 정산 방식"
            en="Existing tools stop at an even split"
            copy="기존 방식은 총액을 인원수로 나누는 데 그쳐, 차수와 예외 항목은 결국 사람이 직접 따로 계산해야 했어요."
          >
            <GapsVisual />
          </ContextCard>
          <ContextCard
            n={3}
            title="한 사람에게 집중되는 정산 책임"
            en="All of it falls on the host"
            copy="영수증을 챙기고, 계산하고, 송금을 요청하는 일까지 모두 총무 한 사람의 일이 됐어요."
          >
            <HostVisual />
          </ContextCard>
        </div>
      </div>
    </section>
  )
}
