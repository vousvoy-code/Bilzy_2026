import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import IPhone from './IPhone.tsx'
import HotspotButton from './HotspotButton.tsx'
import { reveal } from './motion.ts'
import { box, EASE, GREEN, SCREEN_BG, useDemoScroll, type Hotspot as ProtoHotspot } from './prototype.ts'

// Bilzy section 08 — Settlement Flow (OCR result → multi-round receipts ⇄ save → headcount → room).
//
// A clickable prototype: visitors tap the highlighted buttons on the phone, and screens push and pop
// like iOS navigation. A few spots are live rather than static screenshots:
//   - the OCR result is taller than the display, so it scrolls under a pinned header (and drifts
//     down on arrival to show that it does),
//   - multi-round scanning: "추가 스캔하기" goes back to the camera with the round badge bumped
//     (1차 → 2차 → 3차), a capture runs recognition and returns to the OCR result for that round.
//     Only once all three rounds are in does "완료하기" open the combined receipt list, where the
//     1차/2차/3차 receipts stack in one by one,
//   - "영수증 저장하기" plays the save confirmation, then pops back to the receipt list (rows already
//     in place) with "정산 인원 설정하기" as the next highlighted step,
//   - the headcount −/+ buttons change the number, and the summary card beside the phone
//     recalculates the per-person amount,
//   - the share buttons on the invite screen answer with a toast while a scanner line passes the QR.

type ScreenId = 'ocr' | 'rescan' | 'reading' | 'multi' | 'save' | 'headcount' | 'room'
type Action = 'addScan' | 'complete' | 'capture' | 'saved' | 'minus' | 'plus' | 'kakao' | 'qr' | 'enter'

type Hotspot = ProtoHotspot<ScreenId, Action>

const BACK = (to: ScreenId): Hotspot => ({ label: '뒤로 가기', x: 10, y: 100, w: 150, h: 36, radius: '9999px', to })

const SCREENS: {
  id: ScreenId
  /** Part of step 01 (the add-scan loop) rather than a step of its own. */
  sub?: boolean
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
    id: 'ocr',
    src: '/ocr-result.png',
    h: 1028,
    alt: 'OCR 결과 화면: 모임 이름, 가게 이름과 인식된 영수증 품목 8개, 합계 310,000원',
    title: 'OCR Result & Add Scan',
    copy: '인식 결과를 확인하고, 추가 스캔으로 2차·3차 영수증을 이어서 담아요',
    hint: '', // depends on the round, see hintFor()
    hotspots: [
      { label: '추가 스캔하기', x: 26, y: 936, w: 165, h: 56, radius: '4cqw', act: 'addScan' },
      { label: '완료하기', x: 199, y: 936, w: 165, h: 56, radius: '4cqw', act: 'complete' },
    ],
  },
  {
    id: 'rescan',
    sub: true,
    src: '/scan.png',
    h: 844,
    alt: '다음 차수 영수증 스캔 화면',
    title: 'Scan Next Round',
    copy: '',
    hint: '',
    hotspots: [
      { label: '영수증 촬영', x: 159, y: 673, w: 72, h: 72, radius: '9999px', act: 'capture', primary: true },
      { label: '뒤로 가기', x: 10, y: 66, w: 90, h: 40, radius: '9999px', to: 'ocr' },
    ],
  },
  {
    id: 'reading',
    sub: true,
    src: '/recognizing.png',
    h: 844,
    alt: '영수증을 인식하는 중이에요',
    title: 'Recognizing',
    copy: '',
    hint: '',
    hotspots: [],
  },
  {
    id: 'multi',
    src: '/multi-receipts.png',
    h: 837,
    alt: '영수증 목록 화면: 1차 정담 한식당 310,000원, 2차 노원 포차 143,000원, 3차 노원 노래방 89,500원, 총 518,000원',
    title: 'Multi-Round Receipts',
    copy: '완료하면 스캔한 1·2·3차 영수증이 하나의 목록으로 합쳐져요',
    hint: '‘영수증 저장하기’를 눌러 보세요',
    hotspots: [
      { label: '영수증 저장하기', x: 26, y: 745, w: 165, h: 55, radius: '4cqw', to: 'save', primary: true },
      { label: '정산 인원 설정하기', x: 199, y: 745, w: 165, h: 55, radius: '4cqw', to: 'headcount' },
      BACK('ocr'),
    ], // primary moves to headcount once saved, see the hotspot render
  },
  {
    id: 'save',
    src: '/save-complete.png',
    h: 837,
    alt: '영수증이 저장되었어요 — 정산내역에서 언제든 확인할 수 있어요',
    title: 'Save Receipts',
    copy: '저장한 영수증은 정산내역에서 언제든 다시 확인할 수 있어요',
    hint: '저장 완료! 잠시 후 영수증 목록으로 돌아가요',
    hotspots: [{ label: '영수증 목록으로 돌아가기', x: 0, y: 150, w: 390, h: 687, radius: '0', act: 'saved' }],
  },
  {
    id: 'headcount',
    src: '/set-headcount.png',
    h: 837,
    alt: '정산 인원 설정 화면: 총 몇 명과 나눌까요?',
    title: 'Set Headcount',
    copy: '함께 나눌 인원만 정하면 1인당 금액이 바로 계산돼요',
    hint: '− / + 로 인원을 조정하고 ‘정산방 만들기’를 눌러 보세요',
    hotspots: [
      { label: '인원 줄이기', x: 63, y: 479, w: 72, h: 72, radius: '4.5cqw', act: 'minus' },
      { label: '인원 늘리기', x: 258, y: 479, w: 72, h: 72, radius: '4.5cqw', act: 'plus' },
      { label: '정산방 만들기', x: 26, y: 745, w: 338, h: 55, radius: '4cqw', to: 'room', primary: true },
      BACK('multi'),
    ],
  },
  {
    id: 'room',
    src: '/room-invite.png',
    h: 844,
    alt: '정산방 초대 화면: QR코드를 스캔하여 정산방에 들어가세요, 강남역 저녁 정산',
    title: 'Create Room & Invite',
    copy: 'QR코드와 카카오톡 공유로 참여자를 바로 정산방에 초대해요',
    hint: '공유 버튼이나 ‘정산방 입장하기’를 눌러 보세요',
    hotspots: [
      { label: '카카오톡 공유하기', x: 37, y: 625, w: 154, h: 48, radius: '3.5cqw', act: 'kakao' },
      { label: 'QR코드 공유하기', x: 199, y: 625, w: 154, h: 48, radius: '3.5cqw', act: 'qr' },
      { label: '정산방 입장하기', x: 26, y: 752, w: 338, h: 55, radius: '4cqw', act: 'enter', primary: true },
      BACK('headcount'),
    ],
  },
]

const ROUNDS = [
  { label: '1차', place: '정담 한식당', amount: 310000 },
  { label: '2차', place: '노원 포차', amount: 143000 },
  { label: '3차', place: '노원 노래방', amount: 89500 },
]
const TOTAL = ROUNDS.reduce((sum, r) => sum + r.amount, 0)
const MAX_ROUNDS = ROUNDS.length
/** Steps listed beside the phone; the add-scan screens belong to step 01. */
const STEPS = SCREENS.filter((s) => !s.sub)

// Recognition screens shown in turn after a capture, then back to the OCR result.
const READING_PHASES = ['/recognizing.png', '/extract.png', '/complete.png']
const PHASE_MS = 850

// Save confirmation: the receipt spins edge-on and flips into a check coin with a ring pulse and
// star sparkles (a 3 s render on the screens' own #020A2F), then the caption fades in.
const SAVE_VIDEO = '/bilzy_receipt_confirm_3s_bg020A2F.mp4'
const SAVE_CAPTION_DELAY = 1300 // ms, once the check coin has landed
const SAVE_HOLD = 3300 // ms on the screen (the 3 s clip plus a beat) before popping back to the list
const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const MIN_PEOPLE = 2
const MAX_PEOPLE = 20

// Card rows in the receipt-list screenshot (y, height), revealed in order.
const RECEIPT_ROWS = [
  [204, 90],
  [300, 90],
  [396, 90],
  [514, 114],
]

const TOASTS: Record<'kakao' | 'qr' | 'enter', string> = {
  kakao: '카카오톡으로 초대 링크를 보냈어요',
  qr: 'QR코드 이미지를 공유했어요',
  enter: '정산방에 입장했어요 🎉',
}

const INTRO = [
  '여러 차수의 영수증을 하나의 정산으로 묶는 것이 Bilzy의 핵심 경험입니다.',
  'OCR로 인식한 품목을 확인하고, 추가 스캔으로 원하는 차수까지의 영수증을 스캔한 뒤,',
  '인원만 정하면 QR로 초대할 수 있는 정산방이 바로 만들어집니다.',
]

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

function hintFor(id: ScreenId, round: number, saved: boolean) {
  const next = round + 1
  if (id === 'ocr')
    return round < MAX_ROUNDS
      ? `${round}차 영수증 인식 완료! ‘추가 스캔하기’로 ${next}차 영수증을 더해 보세요`
      : `${MAX_ROUNDS}차까지 모두 담았어요. ‘완료하기’를 눌러 영수증 목록을 확인해 보세요`
  if (id === 'rescan') return `촬영 버튼을 눌러 ${next}차 영수증을 스캔해 보세요`
  if (id === 'reading') return `${next}차 영수증을 인식하고 있어요…`
  if (id === 'multi' && saved) return '저장 완료! 이제 ‘정산 인원 설정하기’를 눌러 보세요'
  return SCREENS.find((s) => s.id === id)!.hint
}

/**
 * Live "N차" badge drawn over the one baked into the screenshot (a 62 × 27 pill at x 307), so the
 * round can change. Text and dot positions are measured from the screenshot.
 */
function RoundBadge({ round, y, H }: { round: number; y: number; H: number }) {
  return (
    <>
      <div aria-hidden="true" className="absolute" style={{ ...box(305, y - 2, 66, 31, H), backgroundColor: SCREEN_BG }} />
      <div
        aria-hidden="true"
        className="absolute overflow-hidden rounded-full border-[1.5px] border-[#6ADB74] bg-[#173A3D]"
        style={box(307, y, 62, 27, H)}
      >
        <span className="absolute top-1/2 left-[21.8%] size-[1.8cqw] -translate-1/2 rounded-full bg-[#6ADB74]" />
        <span
          key={round}
          className="font-kr absolute top-1/2 left-[45%] text-[4.1cqw] leading-none font-semibold text-[#6ADB74]"
          style={{ translate: '0 -50%', animation: `fade-up 0.45s ${EASE} both` }}
        >
          {round}차
        </span>
      </div>
    </>
  )
}

/**
 * Plays the save animation over the screenshot's static receipt each time the screen opens.
 * The video's encoded background is a shade off #020A2F, so its edges are feathered into the
 * screen colour with a radial mask. With reduced motion it shows the final frame instead.
 */
function SaveConfirm({ active, H }: { active: boolean; H: number }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!active) {
      video.pause()
      video.currentTime = 0
      return
    }
    if (REDUCED) {
      const toEnd = () => {
        video.currentTime = Math.max(0, video.duration - 0.05)
      }
      if (video.readyState >= 1) toEnd()
      else video.addEventListener('loadedmetadata', toEnd, { once: true })
      return () => video.removeEventListener('loadedmetadata', toEnd)
    }
    video.currentTime = 0
    video.play().catch(() => {})
  }, [active])

  const mask = 'radial-gradient(closest-side, #000 74%, transparent)'
  return (
    <>
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ ...box(0, 150, 390, 350, H), backgroundColor: SCREEN_BG }}>
        <video
          ref={ref}
          src={SAVE_VIDEO}
          muted
          playsInline
          preload="auto"
          className="absolute top-1/2 left-1/2 aspect-square w-[110%] max-w-none -translate-1/2"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      </div>
      {/* Caption ("영수증이 저장되었어요") stays hidden until the check lands */}
      <div
        aria-hidden="true"
        className="absolute"
        style={{
          ...box(0, 500, 390, 80, H),
          backgroundColor: SCREEN_BG,
          opacity: active ? 0 : 1,
          transition: active && !REDUCED ? `opacity 0.7s ${EASE} ${SAVE_CAPTION_DELAY}ms` : 'none',
        }}
      />
    </>
  )
}

export default function SettlementFlow() {
  const [headRef, headIn] = useInView<HTMLDivElement>()
  const [stageRef, stageIn] = useInView<HTMLDivElement>()
  const [screen, setScreen] = useState<ScreenId>('ocr')
  const [people, setPeople] = useState(MIN_PEOPLE)
  /** Receipts scanned so far (1차 … 3차). */
  const [round, setRound] = useState(1)
  /** Which recognition screen is showing after a capture. */
  const [phase, setPhase] = useState(0)
  /** Receipts saved; the list then shows its rows straight away and points on to headcount. */
  const [saved, setSaved] = useState(false)
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null)
  const ocrRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef(0)

  const current = SCREENS.findIndex((s) => s.id === screen)
  const stepIndex = STEPS.findIndex((s) => s.id === (SCREENS[current].sub ? 'ocr' : screen))
  useDemoScroll(ocrRef, stageIn && screen === 'ocr')

  const showToast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ text, key: Date.now() })
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  // A capture plays the three recognition states, then returns to the OCR result one round up.
  useEffect(() => {
    if (screen !== 'reading') return
    const next = round + 1
    const timers = [
      window.setTimeout(() => setPhase(1), PHASE_MS),
      window.setTimeout(() => setPhase(2), PHASE_MS * 2),
      window.setTimeout(() => {
        setRound(next)
        setScreen('ocr')
        showToast(`${next}차 영수증이 추가됐어요`)
      }, PHASE_MS * 3 + 200),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [screen, round, showToast])

  const go = useCallback((to: ScreenId) => {
    setToast(null)
    setScreen(to)
  }, [])

  const finishSave = useCallback(() => {
    setSaved(true)
    go('multi')
    showToast('영수증 3장이 저장됐어요')
  }, [go, showToast])

  // "Saved" pops back to the receipt list by itself once the confirmation has played.
  useEffect(() => {
    if (screen !== 'save') return
    const t = window.setTimeout(finishSave, SAVE_HOLD)
    return () => window.clearTimeout(t)
  }, [screen, finishSave])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  /** Jumping from the step list past step 01 assumes all rounds were scanned. */
  const jump = (to: ScreenId) => {
    if (to !== 'ocr') setRound(MAX_ROUNDS)
    go(to)
  }

  const tap = (spot: Hotspot) => {
    if (spot.to) go(spot.to)
    else if (spot.act === 'addScan') {
      if (round < MAX_ROUNDS) go('rescan')
      else showToast(`이번 모임은 ${MAX_ROUNDS}차까지예요. ‘완료하기’를 눌러 주세요`)
    } else if (spot.act === 'complete') {
      if (round >= MAX_ROUNDS) go('multi')
      else showToast(`${round + 1}차 영수증도 ‘추가 스캔하기’로 담아 보세요`)
    } else if (spot.act === 'capture') {
      setPhase(0)
      go('reading')
    } else if (spot.act === 'saved') finishSave()
    else if (spot.act === 'minus') setPeople((n) => Math.max(MIN_PEOPLE, n - 1))
    else if (spot.act === 'plus') setPeople((n) => Math.min(MAX_PEOPLE, n + 1))
    else if (spot.act) showToast(TOASTS[spot.act])
  }

  const restart = () => {
    setPeople(MIN_PEOPLE)
    setRound(1)
    setSaved(false)
    go('ocr')
  }

  // Summary beside the phone follows the journey.
  const rounds = round
  const total = ROUNDS.slice(0, rounds).reduce((sum, r) => sum + r.amount, 0)
  const perPerson = Math.ceil(TOTAL / people / 10) * 10
  const headcountKnown = stepIndex >= 3

  return (
    <section
      aria-labelledby="settlement-title"
      className="relative isolate overflow-hidden bg-black px-6 py-24 break-keep text-white sm:px-12 sm:py-32 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1fr_auto] lg:gap-24">
        {/* Copy, steps and live summary */}
        <div ref={headRef} className="order-1">
          <h2
            id="settlement-title"
            className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl"
            style={reveal(headIn, 0)}
          >
            From Receipt
            <br />
            to Room
          </h2>
          {/* One sentence (or clause) per line; balanced so any that must wrap split evenly. Wider
              than the other intros so the ~600px middle line fits whole on xl. */}
          <p
            className="font-kr mt-8 max-w-2xl text-[15px] leading-[1.8] font-light text-white/80 sm:text-base"
            style={reveal(headIn, 150)}
          >
            {INTRO.map((line) => (
              <span key={line} className="block text-balance">
                {line}
              </span>
            ))}
          </p>

          <ol className="mt-12 hidden max-w-md border-t border-white/10 lg:block" style={reveal(headIn, 300)}>
            {STEPS.map((s, i) => {
              const active = i === stepIndex
              const done = i < stepIndex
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

          {/* Live settlement summary */}
          <div
            className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
            style={reveal(headIn, 400)}
            aria-live="polite"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.18em] text-white/40 uppercase">Settlement summary</span>
              <div className="flex gap-1.5">
                {ROUNDS.map((r, i) => (
                  <span
                    key={r.label}
                    className="font-kr rounded-full border px-2 py-0.5 text-[11px] transition-[color,border-color,background-color,opacity] duration-500"
                    style={
                      i < rounds
                        ? { color: GREEN, borderColor: 'rgba(106,219,116,0.5)', backgroundColor: 'rgba(106,219,116,0.08)' }
                        : { color: 'rgba(255,255,255,0.3)', borderColor: 'rgba(255,255,255,0.12)', opacity: 0.7 }
                    }
                  >
                    {r.label}
                  </span>
                ))}
              </div>
            </div>
            <dl className="font-kr mt-5 grid grid-cols-3 gap-4">
              <div>
                <dt className="text-xs text-white/45">총 금액</dt>
                <dd className="mt-1 text-lg font-medium tabular-nums">{won(total)}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/45">정산 인원</dt>
                <dd className="mt-1 text-lg font-medium tabular-nums">{headcountKnown ? `${people}명` : '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/45">1인당</dt>
                <dd
                  className="mt-1 text-lg font-semibold tabular-nums transition-colors duration-500"
                  style={{ color: headcountKnown ? GREEN : 'rgba(255,255,255,0.35)' }}
                >
                  {headcountKnown ? won(perPerson) : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Phone prototype */}
        <div ref={stageRef} className="order-2 flex flex-col items-center">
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
                <div role="group" aria-roledescription="prototype" aria-label="Bilzy settlement flow prototype" className="@container absolute inset-0">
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
                          ref={s.id === 'ocr' ? ocrRef : undefined}
                          className={`absolute inset-0 ${scrolls ? 'overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'overflow-hidden'}`}
                        >
                          <div className="relative">
                            <img src={s.src} alt={s.alt} draggable={false} loading="lazy" className="block w-full select-none" />

                            {s.id === 'save' && <SaveConfirm active={active} H={s.h} />}

                            {s.id === 'reading' && (
                              <>
                                {READING_PHASES.slice(1).map((src, p) => (
                                  <img
                                    key={src}
                                    src={src}
                                    alt=""
                                    draggable={false}
                                    loading="lazy"
                                    className="absolute inset-0 block w-full select-none"
                                    style={{ opacity: phase > p ? 1 : 0, transition: active ? `opacity 0.4s ${EASE}` : 'none' }}
                                  />
                                ))}
                                {active && (
                                  <div aria-hidden="true" className="pointer-events-none absolute" style={box(30, 150, 330, 495, s.h)}>
                                    <span
                                      className="motion-safe:animate-scan-sweep absolute inset-x-0 h-[2px] rounded-full"
                                      style={{
                                        background: `linear-gradient(90deg, transparent, ${GREEN}, transparent)`,
                                        boxShadow: '0 0 18px 3px rgba(106,219,116,0.45)',
                                      }}
                                    />
                                  </div>
                                )}
                              </>
                            )}

                            {(s.id === 'rescan' || s.id === 'reading') && <RoundBadge round={round + 1} y={72} H={s.h} />}

                            {s.id === 'multi' &&
                              RECEIPT_ROWS.map(([y, h], row) => (
                                <div
                                  key={y}
                                  aria-hidden="true"
                                  className="absolute"
                                  style={{
                                    ...box(18, y, 354, h, s.h),
                                    backgroundColor: SCREEN_BG,
                                    opacity: active || saved ? 0 : 1,
                                    transition: active && !saved ? `opacity 0.6s ${EASE} ${350 + row * 380}ms` : 'none',
                                  }}
                                />
                              ))}

                            {s.id === 'headcount' && (
                              <div
                                aria-hidden="true"
                                className="absolute grid place-items-center overflow-hidden"
                                style={{ ...box(150, 484, 90, 64, s.h), backgroundColor: SCREEN_BG }}
                              >
                                <span
                                  key={people}
                                  className="text-[12.3cqw] leading-none font-light tabular-nums"
                                  style={{ animation: `fade-up 0.4s ${EASE} both` }}
                                >
                                  {people}
                                </span>
                              </div>
                            )}

                            {s.id === 'room' && active && (
                              <div aria-hidden="true" className="pointer-events-none absolute" style={box(98, 320, 194, 194, s.h)}>
                                <span
                                  className="motion-safe:animate-scan-sweep absolute inset-x-0 h-[2px] rounded-full"
                                  style={{
                                    background: `linear-gradient(90deg, transparent, ${GREEN}, transparent)`,
                                    boxShadow: '0 0 16px 3px rgba(106,219,116,0.4)',
                                  }}
                                />
                              </div>
                            )}

                            {active &&
                              s.hotspots.map((spot) => (
                                <HotspotButton
                                  key={spot.label}
                                  spot={
                                    s.id === 'ocr'
                                      ? { ...spot, primary: spot.act === (round < MAX_ROUNDS ? 'addScan' : 'complete') }
                                      : s.id === 'multi' && saved && spot.to
                                        ? { ...spot, primary: spot.to === 'headcount' }
                                        : spot
                                  }
                                  H={s.h}
                                  onTap={tap}
                                />
                              ))}
                          </div>
                        </div>

                        {/* Pinned app header over the scrolling OCR list */}
                        {scrolls && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0"
                            style={{
                              height: `${(150 / 844) * 100}%`,
                              backgroundImage: `url(${s.src})`,
                              backgroundSize: '100% auto',
                              backgroundPosition: 'top',
                            }}
                          >
                            {/* Badge in the pinned header, in the header's own 390 × 150 space */}
                            <RoundBadge round={round} y={103} H={150} />
                          </div>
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
            {hintFor(screen, round, saved)}
          </p>
          <div className="mt-6 flex items-center gap-4" style={reveal(stageIn, 350)}>
            <span className="font-montserrat text-sm tabular-nums" style={{ color: GREEN }}>
              0{stepIndex + 1} / 0{STEPS.length}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-white/15" />
            <span className="text-sm font-medium tracking-[-0.01em] lg:hidden">{STEPS[stepIndex].title}</span>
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
