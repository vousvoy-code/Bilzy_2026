import type { ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 06 Settlement Flow: the six steps from the host's first scan to every
// participant's final share, as two side-by-side cards of hairline-ruled rows, Host and
// Participant. The participant card notes the hand-off (the QR invite).

type Step = { title: ReactNode; en: string; icon: ReactNode }

const ICON = 'size-5'
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const HOST: Step[] = [
  {
    title: (
      <>
        영수증 스캔으로 품목과 금액 자동 인식
      </>
    ),
    en: 'Scan the receipt; OCR parses menus and prices',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" />
      </svg>
    ),
  },
  {
    title: (
      <>
        추가 스캔으로 1·2·3차 영수증 통합
      </>
    ),
    en: 'Add the next rounds into one settlement',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />
      </svg>
    ),
  },
  {
    title: (
      <>
        정산 인원을 정하고 정산방 만들기
      </>
    ),
    en: 'Set the headcount and open the room',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M18 13.8c2 .8 3 2.6 3 5.2" />
      </svg>
    ),
  },
]

const PARTICIPANT: Step[] = [
  {
    title: (
      <>
        정산방에 입장해 참여한 차수만 선택
      </>
    ),
    en: 'Enter the room and pick the rounds you attended',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 12.5l2.5 2.5L16 9.5" />
      </svg>
    ),
  },
  {
    title: (
      <>
        금액 조정 화면에서 안 먹은 메뉴를 체크해 내 몫 조정
      </>
    ),
    en: 'Check off the dishes you skipped to fine-tune your share',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M8 12h8" />
      </svg>
    ),
  },
  {
    title: (
      <>
        대기 화면에서 누가 입력을 마쳤는지 현황 확인
      </>
    ),
    en: 'Wait while live status shows who is done and who is not',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    ),
  },
  {
    title: (
      <>
        자동 정산 후 전체 결과 공유, 내 금액·송금 계좌 확인
      </>
    ),
    en: 'Once everyone is in, the split runs: the full result, then your share and account',
    icon: (
      <svg viewBox="0 0 24 24" className={ICON} {...stroke}>
        <path d="M6 3h9l3 3v15H6z" />
        <path d="M9 11h6M9 15h4" />
      </svg>
    ),
  },
]

function Group({
  label,
  kr,
  note,
  start,
  steps,
}: {
  label: string
  kr: string
  note: string
  start: number
  steps: Step[]
}) {
  return (
    <div className={`${CARD} px-7 pt-7 pb-2 sm:px-8 sm:pt-8`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-white/10 pb-6">
        <h3 className="font-montserrat text-lg font-semibold">
          {label} <span className="font-kr ml-1 text-sm font-normal text-white/40">{kr}</span>
        </h3>
        <p className="font-kr text-xs text-white/40">{note}</p>
      </div>
      <ol className="divide-y divide-white/[0.06]">
        {steps.map((s, i) => (
          <li key={s.en} className="flex items-center gap-5 py-6">
            <span className="font-montserrat w-6 shrink-0 text-sm tabular-nums" style={{ color: GREEN }}>
              {String(start + i).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-kr text-[15px] leading-snug font-bold sm:text-base">{s.title}</p>
              <p className="font-montserrat mt-1 text-xs text-white/35">{s.en}</p>
            </div>
            <span aria-hidden="true" className="shrink-0 text-white/35">
              {s.icon}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function DetailFlow() {
  return (
    <section aria-labelledby="bilzy-flow-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-flow-title"
          index="06"
          eyebrow="정산 흐름"
          title={
            <>
              Settlement
              <br />
              Flow
            </>
          }
          lead={
            <>
              결제자와 참여자가
              <br />
              <span style={{ color: GREEN }}>각자의 자리에서</span> 끝내는 정산
            </>
          }
          body="결제자는 영수증을 스캔해 정산방을 한 번만 만들고, 참여자는 QR코드나 카카오톡 초대로 들어와 자신의 몫만 확인해요."
          en="The host sets the bill up once; each participant settles their own share."
        />

        <div className="mt-16 grid gap-4 sm:mt-20 lg:grid-cols-2">
          <Group label="Host" kr="결제자" note="영수증 스캔 → 정산방 생성" start={1} steps={HOST} />
          <Group label="Participant" kr="참여자" note="QR · 카카오톡 초대로 합류" start={4} steps={PARTICIPANT} />
        </div>
      </div>
    </section>
  )
}
