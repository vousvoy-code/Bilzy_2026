import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import IPhone from './IPhone.tsx'
import HotspotButton from './HotspotButton.tsx'
import { reveal } from './motion.ts'
import { box, crop, EASE, GREEN, SCREEN_BG, useDemoScroll, type Hotspot as ProtoHotspot } from './prototype.ts'

// Bilzy section 09 — Participant Flow (name → rounds → member pooling → entering the room →
// my amount → waiting for everyone → settlement result → my settlement complete).
//
// The same clickable prototype as the host flow, seen from an invited participant. Live spots:
//   - round cards toggle on tap; cards 1차/2차 swap in their selected look from the "after"
//     screenshot, 3차 gets a matching ring, and "선택 완료" lights up once something is picked,
//   - the member wait fills by itself: avatars, the "N / 6명" count and the bar fill in one by one,
//     and once all six are in it moves on to the "entering the room" loading screen,
//   - the loading screen's bar runs to full while its three dots bounce, then opens my amount,
//   - on the amount screen the menu chips toggle, and the 1/N amount and its "−N원" badge update,
//   - the last two members finish their input on the wait screen, then the result opens by itself;
//     it scrolls through everyone's 1·2·3차 breakdown with my card picked out,
//   - "정산 완료하기" opens my settlement complete ticket, where the account row copies on tap.

type ScreenId = 'name' | 'rounds' | 'waiting' | 'entering' | 'adjust' | 'calc' | 'result' | 'complete'
type Action = 'confirm' | 'next' | 'copy' | 'finish'

type Hotspot = ProtoHotspot<ScreenId, Action>

const BACK = (to: ScreenId): Hotspot => ({ label: '뒤로 가기', x: 10, y: 100, w: 150, h: 36, radius: '9999px', to })

const SCREENS: {
  id: ScreenId
  src: string
  /** Screenshot height in px (390 wide). */
  h: number
  alt: string
  title: string
  copy: string
  hint: string
  hotspots: Hotspot[]
}[] = [
  {
    id: 'name',
    src: '/participant-input.png',
    h: 844,
    alt: '참여자 입력 화면: 이름을 입력해주세요, 정민지',
    title: 'Enter Name',
    copy: '초대 링크로 들어온 참여자는 이름만 입력하면 바로 합류해요',
    hint: '‘입력 완료’를 눌러 정산방에 합류해 보세요',
    hotspots: [{ label: '입력 완료', x: 26, y: 752, w: 338, h: 55, radius: '4cqw', to: 'rounds', primary: true }],
  },
  {
    id: 'rounds',
    src: '/room-list-before.png',
    h: 837,
    alt: '나의 정산 목록: 참여한 차수만 정산할 수 있어요 — 1차 정담 한식당 310,000원, 2차 노원 포차 143,000원, 3차 노원 노래방 89,500원',
    title: 'Select Rounds',
    copy: '내가 참여한 차수만 골라, 그 금액만 정산에 담아요',
    hint: '', // depends on the selection, see hintFor()
    hotspots: [{ label: '선택 완료', x: 26, y: 752, w: 338, h: 55, radius: '4cqw', act: 'confirm' }, BACK('name')],
  },
  {
    id: 'waiting',
    src: '/waiting-members.png',
    h: 844,
    alt: '멤버 합류를 기다리고 있어요 — 모두가 모이면 자동으로 정산이 시작됩니다',
    title: 'Wait for Members',
    copy: '멤버가 하나둘 합류하고, 모두 모이면 자동으로 정산이 시작돼요',
    hint: '', // depends on the headcount, see hintFor()
    hotspots: [],
  },
  {
    id: 'entering',
    src: '/entering-room.png',
    h: 844,
    alt: '정산방에 들어가는 중이에요 — 초대받은 정산방을 확인하고 있어요',
    title: 'Enter the Room',
    copy: '전원이 모이면 정산방으로 들어가는 로딩 화면이 이어져요',
    hint: '모두 모였어요! 정산방에 들어가는 중이에요…',
    hotspots: [],
  },
  {
    id: 'adjust',
    src: '/amount-adjust.png',
    h: 1224,
    alt: '금액 조정하기: 1차 영수증 내역, 기본 1/N 금액, AI가 영수증에서 찾은 항목',
    title: 'Adjust My Amount',
    copy: '안 먹은 메뉴를 고르면 그만큼 내 금액에서 빠져요',
    hint: '안 먹은 메뉴를 고른 뒤 ‘2차로 넘어가기’를 눌러 보세요',
    hotspots: [{ label: '2차로 넘어가기', x: 26, y: 1132, w: 338, h: 55, radius: '4cqw', act: 'next', primary: true }],
  },
  {
    id: 'calc',
    src: '/calculating-wait.png',
    h: 844,
    alt: '대기 중이에요 — 나머지 인원의 입력을 기다리고 있어요, 정산 완료 현황 4 / 6명',
    title: 'Wait for Everyone',
    copy: '모든 참여자가 입력을 마치면 최종 정산이 자동으로 시작돼요',
    hint: '', // depends on who has finished, see hintFor()
    hotspots: [],
  },
  {
    id: 'result',
    src: '/settlement-result.png',
    h: 2705,
    alt: '정산 결과: 5월 정기 회식 542,500원 — 1차 6명 310,000원, 2차 5명 143,000원, 3차 4명 89,500원, 참여자 6명의 차수별 정산 내역',
    title: 'Settlement Result',
    copy: '모든 참여자의 1·2·3차 정산 내역을 한 화면에서 확인해요',
    hint: '전체 내역을 살펴본 뒤 ‘정산 완료하기’를 눌러 보세요',
    hotspots: [{ label: '정산 완료하기', x: 26, y: 2613, w: 338, h: 55, radius: '4cqw', to: 'complete', primary: true }],
  },
  {
    id: 'complete',
    src: '/settlement-complete.png',
    h: 844,
    alt: '정산 완료! 524,500원, 5월 정기 회식 6명 — 내가 낼 금액 총 93,925원, 송금 계좌 신한 1101256784100 정민지',
    title: 'Settlement Complete',
    copy: '내가 낼 금액과 차수별 내역, 송금 계좌를 한눈에 확인해요',
    hint: '송금 계좌를 눌러 복사하거나 ‘정산 종료하기’를 눌러 보세요',
    hotspots: [
      { label: '송금 계좌 복사하기', x: 41, y: 671, w: 309, h: 48, radius: '3.5cqw', act: 'copy' },
      { label: '정산 종료하기', x: 23, y: 752, w: 344, h: 56, radius: '4cqw', act: 'finish', primary: true },
      BACK('result'),
    ],
  },
]

const ROUNDS = [
  { label: '1차', place: '정담 한식당', amount: 310000 },
  { label: '2차', place: '노원 포차', amount: 143000 },
  { label: '3차', place: '노원 노래방', amount: 89500 },
]
const PEOPLE = 6
const BASE = 56650 // my 1차 1/N, as the amount screen shows it

// My final share, as the result and complete screens show it.
const FINAL = [
  { label: '1차', amount: 48150, note: '냉면 −7,500 · 공기밥 −1,000' },
  { label: '2차', amount: 23400, note: '1/N 정산' },
  { label: '3차', amount: 22375, note: '1/N 정산' },
]
const FINAL_TOTAL = FINAL.reduce((sum, r) => sum + r.amount, 0)
const TO_RECEIVE = 448570 // I paid every round, so the others send me their shares

// Round cards in the round-selection screenshots: [y, height] of each card's selected look,
// glow included. 1차/2차 are cropped from room-list-after; 3차 has no selected shot, so it is drawn.
const ROUND_CARDS = [
  [406, 100],
  [506, 98],
  [604, 92],
]
const ROUNDS_AFTER = '/room-list-after.png'

// Menu chips on the amount screen, from the 1차 receipt. A chip takes my 1/N of that item off my
// amount (냉면 45,000 / 6 = 7,500), matching the deductions on the result screen.
const MENU = [
  { name: '삼겹살', qty: 8, amount: 160000, x: 23, y: 919, w: 77 },
  { name: '냉면', qty: 5, amount: 45000, x: 116, y: 919, w: 65 },
  { name: '공기밥', qty: 6, amount: 6000, x: 197, y: 919, w: 77 },
  { name: '계란찜', qty: 2, amount: 12000, x: 290, y: 919, w: 77 },
  { name: '된장찌개', qty: 2, amount: 12000, x: 23, y: 976, w: 89 },
  { name: '사이다', qty: 3, amount: 9000, x: 128, y: 976, w: 77 },
  { name: '소주', qty: 5, amount: 30000, x: 221, y: 976, w: 65 },
  { name: '맥주', qty: 6, amount: 36000, x: 302, y: 976, w: 65 },
].map((m) => ({ ...m, off: Math.round(m.amount / PEOPLE / 10) * 10 }))

// Member wait: everyone after me drops in one at a time, then the room opens.
const WAITING_ALL = '/waiting-all.png'
const JOIN_START = 900
const JOIN_MS = 650
const JOIN_HOLD = 1100
// Entering the room: the loading bar runs from where the screenshot has it to full.
const ENTER_FROM = (126 - 38) / 315
const ENTER_MS = 2400

// Character on the member-wait screen. A retouched copy of the screenshot with the eyes and the
// three "…" drops painted out sits under them, so each can move on its own: the eyes blink by
// squashing a crop of themselves, and the drops (cut out with alpha) pop in turn. Boxes are
// [x, y, w, h].
const WAITING_CLEAN = '/waiting-members-clean.png'
const WAITING_DROPS = '/waiting-members-drops.png'
const CHARACTER_PATCH = [166, 150, 112, 100] as const
const EYES = [
  [173, 214, 18, 31],
  [205, 214, 19, 30],
]
const DROPS = [
  [244, 155, 14, 17],
  [258, 165, 16, 13],
  [262, 181, 13, 11],
]

// Clock card on the input-wait screen, done the same way: a retouched copy has the clock hands and
// the coins painted out; the hands are redrawn turning about the clock's centre, and the coins (cut
// out with alpha) bob and tilt, each on its own period so they never move in step.
const CALC_CLEAN = '/calculating-wait-clean.png'
const CALC_COINS = '/calculating-wait-coins.png'
const CALC_PATCH = [50, 130, 290, 260] as const
const CLOCK = { cx: 173.5, cy: 236 }
/** [length from the pivot, start angle from 12 o'clock, seconds per turn] */
const HANDS = [
  [20, 0, 8],
  [16.5, 111, 96],
]
/** [x, y, w, h, period s, delay s, tilt deg] */
const COINS = [
  [55, 135, 45, 48, 5.6, 0, 9],
  [274, 171, 39, 37, 4.8, -1.6, -11],
  [298, 357, 36, 30, 6.4, -3.1, 7],
]

// Settlement complete, done the same way: under a copy with the icons painted out, the check card
// (with its disc and glow) and the two coins are cut out with alpha and pop into place each time
// the screen opens, landing exactly on the screenshot.
const COMPLETE_CLEAN = '/settlement-complete-clean.png'
const COMPLETE_CHECK = '/settlement-complete-check.png'
const COMPLETE_COINS = '/settlement-complete-coins.png'
const COMPLETE_PATCH = [60, 108, 270, 200] as const
const CHECK_BOX = [84, 118, 227, 183] as const
/** Turning point of the check card, as a share of its box: the middle of card and disc. */
const CHECK_ORIGIN = `${((200 - 84) / 227) * 100}% ${((205 - 118) / 183) * 100}%`
/** [x, y, w, h, delay s, start offset (towards the card), spin deg] */
const POP_COINS = [
  [89, 130, 43, 44, 0.65, '44px 30px', -200],
  [271, 235, 41, 35, 0.8, '-40px -26px', 220],
] as const

// Bouncing dots above the character on the loading screen: [centre x, diameter].
const DOTS = [
  [176.5, 16],
  [197.5, 14],
  [216.5, 12],
]

// Input wait: 최지수 and 강승호 finish one after the other, then the result opens.
const DONE_FROM = 4
const DONE_START = 1400
const DONE_MS = 1000
const DONE_HOLD = 1100
// Bar on the input-wait screen: the screenshot's fill (4 of 6) ends at 78% of the track.
const DONE_FILL = [0, 0, 0, 0, 0.78, 0.89, 1]

const INTRO = [
  '초대받은 참여자는 이름만 입력하고 내가 참여한 차수를 고르면 됩니다.',
  '멤버가 모두 모이면 정산방으로 들어가, AI가 영수증에서 찾은 메뉴 중 안 먹은 것만 골라 내 금액을 맞춥니다.',
  '모두 입력을 마치면 전체 정산 결과와 내가 낼 금액, 송금 계좌까지',
]
// Closing phrase, kept on one line so "한" never strands at the end of the line before it.
const INTRO_END = '한 번에 확인할 수 있습니다.'

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

function hintFor(id: ScreenId, picked: boolean[], joined: number, done: number) {
  if (id === 'calc')
    return done < PEOPLE ? `입력 완료! 나머지 인원을 기다리고 있어요… ${done} / ${PEOPLE}명` : '모두 입력을 마쳤어요! 정산 결과를 불러올게요'
  if (id === 'rounds')
    return picked.some(Boolean) ? '선택을 마쳤다면 ‘선택 완료’를 눌러 보세요' : '내가 참여한 차수(예: 1차·2차)를 눌러 선택해 보세요'
  if (id === 'waiting') return joined < PEOPLE ? `멤버가 합류하고 있어요… ${joined} / ${PEOPLE}명` : '모두 모였어요! 곧 정산방으로 들어가요'
  return SCREENS.find((s) => s.id === id)!.hint
}

export default function ParticipantFlow() {
  const [headRef, headIn] = useInView<HTMLDivElement>()
  const [stageRef, stageIn] = useInView<HTMLDivElement>()
  const [screen, setScreen] = useState<ScreenId>('name')
  /** Rounds I took part in (1차 … 3차). */
  const [picked, setPicked] = useState([false, false, false])
  /** Members in the room so far, me included. */
  const [joined, setJoined] = useState(1)
  /** Loading bar on the "entering the room" screen has started its run. */
  const [filling, setFilling] = useState(false)
  /** Menu items I didn't have. */
  const [skipped, setSkipped] = useState<boolean[]>(() => MENU.map(() => false))
  /** Members who have finished their input. */
  const [done, setDone] = useState(DONE_FROM)
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null)
  const adjustRef = useRef<HTMLDivElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef(0)

  const current = SCREENS.findIndex((s) => s.id === screen)
  const settled = current >= SCREENS.findIndex((s) => s.id === 'result')
  useDemoScroll(adjustRef, stageIn && screen === 'adjust')
  useDemoScroll(resultRef, stageIn && screen === 'result', 5200)

  const showToast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ text, key: Date.now() })
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  const go = useCallback((to: ScreenId) => {
    setToast(null)
    // The timed screens start over each time they open.
    if (to === 'waiting') setJoined(1)
    if (to === 'entering') setFilling(false)
    if (to === 'calc') setDone(DONE_FROM)
    setScreen(to)
  }, [])

  // The last two members finish their input, then the result opens by itself.
  useEffect(() => {
    if (screen !== 'calc') return
    const left = PEOPLE - DONE_FROM
    const timers = Array.from({ length: left }, (_, i) =>
      window.setTimeout(() => setDone(DONE_FROM + i + 1), DONE_START + i * DONE_MS),
    )
    timers.push(
      window.setTimeout(() => {
        go('result')
        showToast('모든 인원이 입력을 마쳤어요')
      }, DONE_START + (left - 1) * DONE_MS + DONE_HOLD),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [screen, go, showToast])

  // Members join one by one; with all six in, the room opens by itself.
  useEffect(() => {
    if (screen !== 'waiting') return
    const timers = Array.from({ length: PEOPLE - 1 }, (_, i) =>
      window.setTimeout(() => setJoined(i + 2), JOIN_START + i * JOIN_MS),
    )
    timers.push(window.setTimeout(() => go('entering'), JOIN_START + (PEOPLE - 2) * JOIN_MS + JOIN_HOLD))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [screen, go])

  // The loading bar runs to full, then my amount screen opens.
  useEffect(() => {
    if (screen !== 'entering') return
    const timers = [
      window.setTimeout(() => setFilling(true), 80),
      window.setTimeout(() => {
        go('adjust')
        showToast('정산방에 입장했어요')
      }, ENTER_MS + 500),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [screen, go, showToast])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  /** Jumping from the step list past round selection assumes 1차·2차 were picked. */
  const jump = (to: ScreenId) => {
    if (to !== 'name' && to !== 'rounds' && !picked[0]) setPicked([true, true, false])
    go(to)
  }

  const tap = (spot: Hotspot) => {
    if (spot.to) go(spot.to)
    else if (spot.act === 'confirm') {
      if (!picked.some(Boolean)) showToast('참여한 차수를 하나 이상 골라 주세요')
      else if (!picked[0]) showToast('1차에는 모두 함께했어요. 1차도 선택해 주세요')
      else go('waiting')
    } else if (spot.act === 'next') {
      go('calc')
      showToast('내 금액 입력을 마쳤어요')
    } else if (spot.act === 'copy') showToast('계좌번호를 복사했어요')
    else if (spot.act === 'finish') showToast('정산을 마쳤어요. 수고했어요 🎉')
  }

  const restart = () => {
    setPicked([false, false, false])
    setSkipped(MENU.map(() => false))
    go('name')
  }

  const toggle = (set: (fn: (prev: boolean[]) => boolean[]) => void, i: number) =>
    set((prev) => prev.map((v, j) => (j === i ? !v : v)))

  const deduction = MENU.reduce((sum, m, i) => (skipped[i] ? sum + m.off : sum), 0)
  const mine = Math.max(0, BASE - deduction)
  const pickedLabels = ROUNDS.filter((_, i) => picked[i]).map((r) => r.label)

  return (
    <section
      aria-labelledby="participant-title"
      className="relative isolate overflow-hidden bg-black px-6 py-24 break-keep text-white sm:px-12 sm:py-32 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[auto_1fr] lg:gap-24">
        {/* Copy, steps and live summary */}
        <div ref={headRef} className="order-1 lg:order-2">
          <h2
            id="participant-title"
            className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl"
            style={reveal(headIn, 0)}
          >
            From Invite
            <br />
            to My Share
          </h2>
          <p
            className="font-kr mt-8 max-w-xl text-[15px] leading-[1.8] font-light text-white/80 sm:text-base"
            style={reveal(headIn, 150)}
          >
            {/* Opening sentence on a line of its own, the rest flowing after it */}
            <span className="block">{INTRO[0]}</span>
            {INTRO.slice(1).join(' ')} <span className="whitespace-nowrap">{INTRO_END}</span>
          </p>

          <ol className="mt-12 hidden max-w-md border-t border-white/10 lg:block" style={reveal(headIn, 300)}>
            {SCREENS.map((s, i) => {
              const active = i === current
              const done = i < current
              return (
                <li key={s.id} className="border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => jump(s.id)}
                    aria-current={active ? 'step' : undefined}
                    className="group relative flex w-full items-start gap-5 py-4 text-left focus-visible:outline-none"
                  >
                    <span
                      className="font-montserrat pt-0.5 text-sm tabular-nums transition-colors duration-500"
                      style={{ color: active || done ? GREEN : 'rgba(255,255,255,0.35)', opacity: done ? 0.55 : 1 }}
                    >
                      0{i + 1}
                    </span>
                    <span className="flex-1">
                      <span
                        className={`block text-lg font-medium tracking-[-0.01em] transition-colors duration-500 ${
                          active ? 'text-white' : 'text-white/45 group-hover:text-white/75 group-focus-visible:text-white/75'
                        }`}
                      >
                        {s.title}
                      </span>
                      <span
                        className="font-kr grid text-sm text-white/60 transition-[grid-template-rows,opacity,margin] duration-500"
                        style={{ gridTemplateRows: active ? '1fr' : '0fr', opacity: active ? 1 : 0, marginTop: active ? 6 : 0 }}
                      >
                        <span className="overflow-hidden">{s.copy}</span>
                      </span>
                    </span>
                    {/* Progress rail along the bottom edge */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-px origin-left transition-[scale] duration-700"
                      style={{ background: GREEN, scale: active ? '1 1' : '0 1', transitionTimingFunction: EASE }}
                    />
                  </button>
                </li>
              )
            })}
          </ol>

          {/* Live share summary */}
          <div
            className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
            style={reveal(headIn, 400)}
            aria-live="polite"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.18em] text-white/40 uppercase">{settled ? 'Final share' : 'My share · 1차'}</span>
              <div className="flex gap-1.5">
                {ROUNDS.map((r, i) => (
                  <span
                    key={r.label}
                    className="font-kr rounded-full border px-2 py-0.5 text-[11px] transition-[color,border-color,background-color,opacity] duration-500"
                    style={
                      settled || picked[i]
                        ? { color: GREEN, borderColor: 'rgba(106,219,116,0.5)', backgroundColor: 'rgba(106,219,116,0.08)' }
                        : { color: 'rgba(255,255,255,0.3)', borderColor: 'rgba(255,255,255,0.12)', opacity: 0.7 }
                    }
                  >
                    {r.label}
                  </span>
                ))}
              </div>
            </div>
            {settled ? (
              <>
                <dl className="font-kr mt-5 grid grid-cols-3 gap-4">
                  {FINAL.map((r) => (
                    <div key={r.label}>
                      <dt className="text-xs text-white/45">{r.label}</dt>
                      <dd className="mt-1 text-lg font-medium tabular-nums">{won(r.amount)}</dd>
                      <dd className="mt-0.5 text-[11px] text-white/40">{r.note}</dd>
                    </div>
                  ))}
                </dl>
                <div className="font-kr mt-5 flex items-baseline justify-between border-t border-white/10 pt-4">
                  <span className="text-xs text-white/45">내가 낼 금액</span>
                  <span className="text-xl font-semibold tabular-nums" style={{ color: GREEN }}>
                    {won(FINAL_TOTAL)}
                  </span>
                </div>
                <p className="font-kr mt-2 text-xs text-white/40">전액 결제 · 받을 금액 {won(TO_RECEIVE)} · 신한 1101256784100</p>
              </>
            ) : (
              <>
                <dl className="font-kr mt-5 grid grid-cols-3 gap-4">
                  <div>
                    <dt className="text-xs text-white/45">기본 1/N</dt>
                    <dd className="mt-1 text-lg font-medium tabular-nums">{won(BASE)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/45">안 먹은 메뉴</dt>
                    <dd className="mt-1 text-lg font-medium tabular-nums">{deduction ? `−${won(deduction)}` : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-white/45">내 금액</dt>
                    <dd className="mt-1 text-lg font-semibold tabular-nums" style={{ color: GREEN }}>
                      {won(mine)}
                    </dd>
                  </div>
                </dl>
                <p className="font-kr mt-4 text-xs text-white/40">
                  {pickedLabels.length ? `${pickedLabels.join('·')} 참여 · ${PEOPLE}명 정산방` : '참여한 차수를 아직 고르지 않았어요'}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Phone prototype */}
        <div ref={stageRef} className="order-2 flex flex-col items-center lg:order-1">
          <div className="relative w-[min(72vw,300px)] sm:w-[320px] xl:w-[340px]" style={reveal(stageIn, 100, { distance: 56 })}>
            <div
              aria-hidden="true"
              className="motion-safe:animate-haze pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[190%] -translate-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(106,219,116,0.28) 0%, rgba(74,222,128,0.1) 32%, rgba(99,90,255,0.06) 48%, transparent 66%)',
              }}
            />
            <div className="motion-safe:animate-float">
              <IPhone>
                <div role="group" aria-roledescription="prototype" aria-label="Bilzy participant flow prototype" className="@container absolute inset-0">
                  {SCREENS.map((s, i) => {
                    const active = i === current
                    const scrolls = s.h > 844
                    return (
                      <div
                        key={s.id}
                        inert={!active}
                        aria-hidden={!active}
                        className="absolute inset-0"
                        style={{
                          zIndex: i,
                          backgroundColor: SCREEN_BG,
                          // iOS-style push: earlier screens slide slightly left, later ones wait off to the right.
                          translate: i < current ? '-28% 0' : i > current ? '100% 0' : '0 0',
                          opacity: i < current ? 0 : 1,
                          transition: `translate 0.65s ${EASE}, opacity 0.65s ${EASE}`,
                        }}
                      >
                        <div
                          ref={s.id === 'adjust' ? adjustRef : s.id === 'result' ? resultRef : undefined}
                          className={`absolute inset-0 ${scrolls ? 'overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'overflow-hidden'}`}
                        >
                          <div className="relative">
                            <img src={s.src} alt={s.alt} draggable={false} loading="lazy" className="block w-full select-none" />

                            {s.id === 'name' && active && (
                              <span
                                aria-hidden="true"
                                className="motion-safe:animate-caret absolute rounded-full bg-white"
                                style={box(99, 431, 2, 21, s.h)}
                              />
                            )}

                            {s.id === 'rounds' && (
                              <>
                                {ROUND_CARDS.map(([y, h], r) => (
                                  <div
                                    key={y}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute"
                                    style={{
                                      ...box(14, y, 362, h, s.h),
                                      ...(r < 2 ? crop(ROUNDS_AFTER, 14, y, 362, h, s.h) : {}),
                                      opacity: picked[r] ? 1 : 0,
                                      transition: `opacity 0.35s ${EASE}`,
                                    }}
                                  >
                                    {r === 2 && (
                                      <span
                                        className="absolute inset-x-[2.5%] top-[4%] bottom-[4%] rounded-[4.6cqw] border-[1.5px] border-[#776AEC]"
                                        style={{ boxShadow: '0 0 12px rgba(119,106,236,0.55), inset 0 0 10px rgba(119,106,236,0.25)' }}
                                      />
                                    )}
                                  </div>
                                ))}
                                {/* "선택 완료" turns on once a round is picked */}
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute"
                                  style={{
                                    ...box(20, 745, 350, 70, s.h),
                                    ...crop(ROUNDS_AFTER, 20, 745, 350, 70, s.h),
                                    opacity: picked.some(Boolean) ? 1 : 0,
                                    transition: `opacity 0.35s ${EASE}`,
                                  }}
                                />
                                {active &&
                                  ROUNDS.map((r, idx) => (
                                    <button
                                      key={r.label}
                                      type="button"
                                      aria-pressed={picked[idx]}
                                      aria-label={`${r.label} ${r.place} ${won(r.amount)}`}
                                      onClick={() => toggle(setPicked, idx)}
                                      className="absolute z-20 rounded-[4.6cqw] transition-[background-color] duration-300 hover:bg-white/[0.05] focus-visible:bg-white/[0.06] focus-visible:outline-none active:bg-white/[0.1]"
                                      style={box(23, 416 + idx * 96, 345, 85, s.h)}
                                    />
                                  ))}
                              </>
                            )}

                            {s.id === 'waiting' && (
                              <>
                                {/* Character: eyes and drops painted out, then layered back on to move */}
                                <div
                                  aria-hidden="true"
                                  className="absolute"
                                  style={{ ...box(...CHARACTER_PATCH, s.h), ...crop(WAITING_CLEAN, ...CHARACTER_PATCH, s.h) }}
                                />
                                {EYES.map(([x, y, w, h]) => (
                                  <span
                                    key={x}
                                    aria-hidden="true"
                                    className="motion-safe:animate-blink absolute origin-[50%_58%]"
                                    style={{ ...box(x, y, w, h, s.h), ...crop(s.src, x, y, w, h, s.h) }}
                                  />
                                ))}
                                {DROPS.map(([x, y, w, h], n) => (
                                  <span
                                    key={x}
                                    aria-hidden="true"
                                    className="motion-safe:animate-drop-pop absolute"
                                    style={{ ...box(x, y, w, h, s.h), ...crop(WAITING_DROPS, x, y, w, h, s.h), animationDelay: `${n * 0.22}s` }}
                                  />
                                ))}
                                {/* Live count, over a patch of the empty glow just above it */}
                                <div
                                  aria-hidden="true"
                                  className="absolute flex items-center justify-end"
                                  style={{ ...box(250, 480, 98, 24, s.h), ...crop(s.src, 250, 452, 98, 24, s.h) }}
                                >
                                  <span key={joined} className="font-kr text-[3.9cqw] font-medium tabular-nums" style={{ animation: `fade-up 0.4s ${EASE} both` }}>
                                    {joined} / {PEOPLE}명
                                  </span>
                                </div>
                                {/* Full bar from the all-joined shot, revealed in sixths */}
                                <div
                                  aria-hidden="true"
                                  className="absolute"
                                  style={{
                                    ...box(36, 512, 320, 16, s.h),
                                    ...crop(WAITING_ALL, 36, 512, 320, 16, s.h),
                                    clipPath: `inset(0 ${(1 - joined / PEOPLE) * 100}% 0 0 round 9999px)`,
                                    transition: `clip-path 0.6s ${EASE}`,
                                  }}
                                />
                                {Array.from({ length: PEOPLE - 1 }, (_, m) => {
                                  const x = 74 + m * 60
                                  const inRoom = joined >= m + 2
                                  return (
                                    <div
                                      key={x}
                                      aria-hidden="true"
                                      className="absolute"
                                      style={{
                                        ...box(x, 550, 60, 78, s.h),
                                        ...crop(WAITING_ALL, x, 550, 60, 78, s.h),
                                        opacity: inRoom ? 1 : 0,
                                        scale: inRoom ? '1' : '0.8',
                                        transition: `opacity 0.45s ${EASE}, scale 0.45s ${EASE}`,
                                      }}
                                    />
                                  )
                                })}
                              </>
                            )}

                            {s.id === 'entering' && (
                              <>
                                {/* Dots: hide the baked-in ones under the glow above them, then bounce our own */}
                                <div aria-hidden="true" className="absolute" style={{ ...box(162, 198, 68, 28, s.h), ...crop(s.src, 162, 166, 68, 28, s.h) }} />
                                {DOTS.map(([cx, d], n) => (
                                  <span
                                    key={cx}
                                    aria-hidden="true"
                                    className="motion-safe:animate-typing absolute rounded-full"
                                    style={{
                                      ...box(cx - d / 2, 211 - d / 2, d, d, s.h),
                                      background: 'radial-gradient(circle at 35% 30%, #d4f9d6, #84df8a 55%, #4cb85a)',
                                      boxShadow: '0 0 8px rgba(106,219,116,0.45)',
                                      animationDelay: `${n * 0.18}s`,
                                    }}
                                  />
                                ))}
                                {/* Loading bar */}
                                <div aria-hidden="true" className="absolute" style={{ ...box(30, 556, 330, 24, s.h), backgroundColor: SCREEN_BG }}>
                                  <div className="absolute inset-x-[2.4%] top-1/4 bottom-1/4 overflow-hidden rounded-full bg-[#EFEAFF]">
                                    <div
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${(active && filling ? 1 : ENTER_FROM) * 100}%`,
                                        background: 'linear-gradient(90deg, #8260FA, #6EA7FE)',
                                        transition: active && filling ? `width ${ENTER_MS}ms cubic-bezier(0.45, 0, 0.25, 1)` : 'none',
                                      }}
                                    />
                                  </div>
                                </div>
                              </>
                            )}

                            {s.id === 'adjust' && (
                              <>
                                {/* Live 1/N amount and its deduction badge */}
                                <div
                                  aria-hidden="true"
                                  className="absolute flex items-center justify-between"
                                  style={{ ...box(44, 768, 301, 38, s.h), backgroundColor: '#28236C' }}
                                >
                                  <span key={mine} className="flex items-baseline gap-[1.6cqw] pl-[0.8cqw]" style={{ animation: `fade-up 0.4s ${EASE} both` }}>
                                    <span className="text-[7.6cqw] leading-none font-semibold tabular-nums">{mine.toLocaleString('ko-KR')}</span>
                                    <span className="font-kr text-[4.4cqw] leading-none font-medium text-[#B7B0F4]">원</span>
                                  </span>
                                  <span
                                    key={deduction}
                                    className="font-kr rounded-full border-[1.5px] border-[#6ADB74] bg-[#354E6D] px-[2.6cqw] py-[0.9cqw] text-[3.6cqw] leading-none font-medium text-[#6ADB74] tabular-nums"
                                    style={{ animation: `fade-up 0.4s ${EASE} both` }}
                                  >
                                    -{won(deduction)}
                                  </span>
                                </div>
                                {MENU.map((m, idx) => (
                                  <button
                                    key={m.name}
                                    type="button"
                                    aria-pressed={skipped[idx]}
                                    aria-label={`${m.name} 안 먹었어요 (−${won(m.off)})`}
                                    onClick={() => toggle(setSkipped, idx)}
                                    className={`absolute z-20 rounded-full transition-[background-color,box-shadow,border-color] duration-300 focus-visible:outline-none ${
                                      skipped[idx]
                                        ? 'border-[1.5px] border-[#6ADB74] bg-[#6ADB74]/15 shadow-[0_0_14px_rgba(106,219,116,0.45)]'
                                        : 'border-[1.5px] border-transparent hover:bg-white/[0.06] focus-visible:bg-white/[0.08]'
                                    }`}
                                    style={box(m.x, m.y, m.w, 40, s.h)}
                                  />
                                ))}
                              </>
                            )}

                            {s.id === 'calc' && (
                              <>
                                {/* Clock card: hands and coins painted out, then layered back on to move */}
                                <div
                                  aria-hidden="true"
                                  className="absolute"
                                  style={{ ...box(...CALC_PATCH, s.h), ...crop(CALC_CLEAN, ...CALC_PATCH, s.h) }}
                                />
                                {HANDS.map(([len, angle, turn]) => (
                                  <div
                                    key={turn}
                                    aria-hidden="true"
                                    className="absolute"
                                    style={{ ...box(CLOCK.cx - 20, CLOCK.cy - 20, 40, 40, s.h), rotate: `${angle}deg` }}
                                  >
                                    <div className="motion-safe:animate-clock-hand absolute inset-0" style={{ animationDuration: `${turn}s` }}>
                                      <span
                                        className="absolute left-1/2 w-[17.5%] -translate-x-1/2 rounded-full"
                                        style={{
                                          bottom: `${50 - (3.2 / 40) * 100}%`,
                                          height: `${((len + 3.2) / 40) * 100}%`,
                                          background: 'linear-gradient(90deg, #F6F1FF, #DCD4FE)',
                                          boxShadow: '0 1px 2px rgba(20,16,80,0.35)',
                                        }}
                                      />
                                    </div>
                                  </div>
                                ))}
                                {COINS.map(([x, y, w, h, period, delay, tilt]) => (
                                  <span
                                    key={x}
                                    aria-hidden="true"
                                    className="motion-safe:animate-coin-float absolute"
                                    style={{
                                      ...box(x, y, w, h, s.h),
                                      ...crop(CALC_COINS, x, y, w, h, s.h),
                                      animationDuration: `${period}s`,
                                      animationDelay: `${delay}s`,
                                      ['--tilt' as string]: `${tilt}deg`,
                                    }}
                                  />
                                ))}
                                {/* Live count, over a patch of the empty glow just above it */}
                                <div
                                  aria-hidden="true"
                                  className="absolute flex items-center justify-end"
                                  style={{ ...box(250, 500, 92, 24, s.h), ...crop(s.src, 250, 472, 92, 24, s.h) }}
                                >
                                  <span key={done} className="font-kr text-[3.9cqw] font-medium tabular-nums" style={{ animation: `fade-up 0.4s ${EASE} both` }}>
                                    {done} / {PEOPLE}명
                                  </span>
                                </div>
                                {/* Bar fill grows past the screenshot's own */}
                                <div
                                  aria-hidden="true"
                                  className="absolute rounded-full"
                                  style={{
                                    ...box(43, 534, 303, 12, s.h),
                                    background: 'linear-gradient(90deg, #815EFA, #6EA4FE 78%, #69C0FF)',
                                    clipPath: `inset(0 ${(1 - DONE_FILL[done]) * 100}% 0 0 round 9999px)`,
                                    transition: `clip-path 0.6s ${EASE}`,
                                  }}
                                />
                                {/* 최지수, 강승호 light up as they finish (avatars from the all-joined shot sit 14px higher) */}
                                {[254, 314].map((x, m) => {
                                  const finished = done >= DONE_FROM + m + 1
                                  return (
                                    <div
                                      key={x}
                                      aria-hidden="true"
                                      className="absolute"
                                      style={{
                                        ...box(x, 564, 60, 76, s.h),
                                        ...crop(WAITING_ALL, x, 550, 60, 76, 844),
                                        opacity: finished ? 1 : 0,
                                        scale: finished ? '1' : '0.8',
                                        transition: `opacity 0.45s ${EASE}, scale 0.45s ${EASE}`,
                                      }}
                                    />
                                  )
                                })}
                              </>
                            )}

                            {/* My card in everyone's breakdown */}
                            {s.id === 'result' && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute rounded-[4.6cqw] border-[1.5px] border-[#6ADB74]/80"
                                style={{
                                  ...box(23, 510, 345, 325, s.h),
                                  boxShadow: '0 0 22px -2px rgba(106,219,116,0.45), inset 0 0 18px -6px rgba(106,219,116,0.35)',
                                  opacity: active ? 1 : 0,
                                  transition: active ? `opacity 0.8s ${EASE} 600ms` : 'none',
                                }}
                              />
                            )}

                            {/* Entrance: check card and coins pop into place (keyed so they replay on every visit) */}
                            {s.id === 'complete' && (
                              <div key={String(active)} aria-hidden="true" className="pointer-events-none">
                                <div className="absolute" style={{ ...box(...COMPLETE_PATCH, s.h), ...crop(COMPLETE_CLEAN, ...COMPLETE_PATCH, s.h) }} />
                                <span
                                  className={`absolute ${active ? 'motion-safe:animate-check-pop' : ''}`}
                                  style={{ ...box(...CHECK_BOX, s.h), ...crop(COMPLETE_CHECK, ...CHECK_BOX, s.h), transformOrigin: CHECK_ORIGIN }}
                                />
                                {POP_COINS.map(([x, y, w, h, delay, from, spin]) => (
                                  <span
                                    key={x}
                                    className={`absolute ${active ? 'motion-safe:animate-coin-pop' : ''}`}
                                    style={{
                                      ...box(x, y, w, h, s.h),
                                      ...crop(COMPLETE_COINS, x, y, w, h, s.h),
                                      animationDelay: `${delay}s`,
                                      ['--from' as string]: from,
                                      ['--spin' as string]: `${spin}deg`,
                                    }}
                                  />
                                ))}
                              </div>
                            )}

                            {active &&
                              s.hotspots.map((spot) => (
                                <HotspotButton
                                  key={spot.label}
                                  spot={s.id === 'rounds' && spot.act ? { ...spot, primary: picked.some(Boolean) } : spot}
                                  H={s.h}
                                  onTap={tap}
                                />
                              ))}
                          </div>
                        </div>

                        {/* Pinned app header over the scrolling screens */}
                        {scrolls && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 z-30"
                            style={{
                              height: `${(150 / 844) * 100}%`,
                              backgroundImage: `url(${s.src})`,
                              backgroundSize: '100% auto',
                              backgroundPosition: 'top',
                            }}
                          />
                        )}
                      </div>
                    )
                  })}

                  {/* Toast */}
                  <div
                    role="status"
                    className="pointer-events-none absolute inset-x-0 top-[19%] z-30 flex justify-center px-[6cqw]"
                  >
                    {toast && (
                      <span
                        key={toast.key}
                        className="font-kr rounded-full border border-[#6ADB74]/50 bg-[#0b1a2a]/90 px-[4.5cqw] py-[2.2cqw] text-[3.6cqw] text-[#6ADB74] shadow-[0_8px_30px_-6px_rgba(106,219,116,0.45)] backdrop-blur"
                        style={{ animation: `fade-up 0.45s ${EASE} both` }}
                      >
                        {toast.text}
                      </span>
                    )}
                  </div>
                </div>
              </IPhone>
            </div>
          </div>

          {/* Hint and controls */}
          <p aria-live="polite" className="font-kr mt-10 min-h-6 text-center text-sm text-white/70" style={reveal(stageIn, 250)}>
            {hintFor(screen, picked, joined, done)}
          </p>
          <div className="mt-6 flex items-center gap-4" style={reveal(stageIn, 350)}>
            <span className="font-montserrat text-sm tabular-nums" style={{ color: GREEN }}>
              0{current + 1} / 0{SCREENS.length}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-white/15" />
            <span className="text-sm font-medium tracking-[-0.01em] lg:hidden">{SCREENS[current].title}</span>
            <button
              type="button"
              onClick={restart}
              className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/70 transition-colors duration-300 hover:border-[#6ADB74]/60 hover:text-[#6ADB74] focus-visible:border-[#6ADB74] focus-visible:outline-none"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Restart
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
