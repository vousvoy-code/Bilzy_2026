import { useEffect, useState, type CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import IPhone from './IPhone.tsx'
import { reveal } from './motion.ts'

// Bilzy section 07 — Receipt Scan Flow.
//
// A clickable prototype of the OCR journey. Visitors tap the highlighted hotspots on the phone
// (home → scan → shutter), then the processing screens advance on their own with a scanner line
// sweeping the frame. The "Scan result" switch decides whether recognition succeeds (extract →
// confirm) or fails (error & retry). The step timeline beside the phone mirrors where they are and
// can jump straight to any screen.

const GREEN = '#6ADB74'
const CORAL = '#FF7A6B' // the error tone used in the fail screen itself

type ScreenId = 'home' | 'scan' | 'recognizing' | 'extract' | 'complete' | 'fail'
type Outcome = 'success' | 'fail'

/** Tap target on the screen, in the screenshots' 390 × 844 pixel space. */
type Hotspot = {
  to: ScreenId
  label: string
  x: number
  y: number
  w: number
  h: number
  radius: string
  /** Pulses as the suggested next tap. */
  primary?: boolean
}

const BACK = (to: ScreenId): Hotspot => ({ to, label: '뒤로 가기', x: 10, y: 66, w: 80, h: 40, radius: '9999px' })

const SCREENS: Record<ScreenId, { src: string; alt: string; hint: string; hotspots: Hotspot[] }> = {
  home: {
    src: '/bilzy_new_home.png',
    alt: 'Bilzy 홈 화면: 정산 시작하기, 정산 참여하기와 최근 정산 내역',
    hint: '‘정산 시작하기’를 눌러 영수증 스캔을 시작해 보세요',
    hotspots: [
      { to: 'scan', label: '정산 시작하기', x: 24, y: 214, w: 165, h: 186, radius: '4.2cqw', primary: true },
      { to: 'scan', label: '스캔 탭', x: 120, y: 760, w: 70, h: 60, radius: '3cqw' },
    ],
  },
  scan: {
    src: '/scan.png',
    alt: '영수증 스캔 화면: 결제 정보가 나오게 영수증을 촬영하도록 안내',
    hint: '촬영 버튼을 눌러 영수증을 스캔해 보세요',
    hotspots: [
      { to: 'recognizing', label: '영수증 촬영', x: 159, y: 673, w: 72, h: 72, radius: '9999px', primary: true },
      BACK('home'),
    ],
  },
  recognizing: {
    src: '/recognizing.png',
    alt: '영수증을 인식하는 중이에요 — 영수증 인식 단계 진행 중',
    hint: '영수증을 인식하고 있어요…',
    hotspots: [BACK('scan')],
  },
  extract: {
    src: '/extract.png',
    alt: '영수증 정보를 추출하고 있어요 — 정보 추출 단계 진행 중',
    hint: '메뉴와 금액 정보를 추출하고 있어요…',
    hotspots: [BACK('scan')],
  },
  complete: {
    src: '/complete.png',
    alt: '영수증 내역 확인을 완료했어요 — 세 단계 모두 완료',
    hint: '인식 완료! 실패 시나리오도 확인해 보세요',
    hotspots: [BACK('scan')],
  },
  fail: {
    src: '/fail.png',
    alt: '영수증을 인식하지 못했어요 — 다시 촬영하기 또는 직접 입력 안내',
    hint: '‘다시 촬영하기’를 눌러 재시도해 보세요',
    hotspots: [
      { to: 'scan', label: '다시 촬영하기', x: 26, y: 704, w: 338, h: 55, radius: '4cqw', primary: true },
      BACK('scan'),
    ],
  },
}

const ORDER: ScreenId[] = ['home', 'scan', 'recognizing', 'extract', 'complete', 'fail']

/** Processing screens advance on their own. */
const AUTO_MS = { recognizing: 2000, extract: 1900 } as const

const STEPS: { id: ScreenId; title: string; copy: string }[] = [
  { id: 'home', title: 'Start from Home', copy: '홈에서 바로 정산을 시작해 영수증 스캔으로 진입해요' },
  { id: 'scan', title: 'Capture Receipt', copy: '가이드 프레임에 맞춰 결제 정보가 보이도록 촬영해요' },
  { id: 'recognizing', title: 'Recognize', copy: 'OCR이 영수증을 인식하는 과정을 단계별로 보여줘요' },
  { id: 'extract', title: 'Extract Details', copy: '메뉴와 금액 정보를 자동으로 추출해요' },
  { id: 'complete', title: 'Confirm', copy: '인식한 내역 확인까지 마치면 정산을 이어가요' },
]
const FAIL_STEP = {
  id: 'fail' as const,
  title: 'Error & Retry',
  copy: '인식에 실패하면 원인을 알려주고 재촬영 또는 직접 입력을 제안해요',
}

const INTRO = [
  'OCR 영수증 스캔은 Bilzy 정산 경험의 출발점입니다.',
  '촬영부터 인식, 정보 추출, 내역 확인까지',
  '진행 상황을 단계별로 시각화해 기다림의 불안을 줄이고,',
  '인식에 실패했을 때도 원인과 다음 행동을 명확히 안내하도록 설계했습니다.',
]

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** Position on the success path; failing happens at the recognition step. */
const pathIndex = (s: ScreenId) => (s === 'fail' ? 2 : STEPS.findIndex((step) => step.id === s))

function HotspotButton({ spot, onTap }: { spot: Hotspot; onTap: (to: ScreenId) => void }) {
  return (
    <button
      type="button"
      aria-label={spot.label}
      onClick={() => onTap(spot.to)}
      className={`absolute transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none ${
        spot.primary
          ? 'motion-safe:animate-hotspot border-[1.5px] border-[#6ADB74]/85'
          : 'hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)] focus-visible:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)]'
      }`}
      style={{
        left: `${(spot.x / 390) * 100}%`,
        top: `${(spot.y / 844) * 100}%`,
        width: `${(spot.w / 390) * 100}%`,
        height: `${(spot.h / 844) * 100}%`,
        borderRadius: spot.radius,
      }}
    />
  )
}

function OutcomeSwitch({ value, onChange }: { value: Outcome; onChange: (o: Outcome) => void }) {
  const options: { id: Outcome; label: string; color: string }[] = [
    { id: 'success', label: 'Success', color: GREEN },
    { id: 'fail', label: 'Failure', color: CORAL },
  ]
  return (
    <div role="radiogroup" aria-label="Scan result" className="flex items-center gap-3">
      <span className="text-xs tracking-[0.18em] text-white/40 uppercase">Scan result</span>
      <div className="relative flex rounded-full border border-white/12 bg-white/[0.04] p-1">
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-[translate,background-color] duration-500"
          style={{
            translate: value === 'fail' ? '100% 0' : '0 0',
            backgroundColor: value === 'fail' ? 'rgba(255,122,107,0.16)' : 'rgba(106,219,116,0.16)',
            transitionTimingFunction: EASE,
          }}
        />
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className="relative w-20 rounded-full py-1.5 text-sm font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/50"
            style={{ color: value === o.id ? o.color : 'rgba(255,255,255,0.5)' }}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function StepNode({ state }: { state: 'done' | 'active' | 'error' | 'todo' }) {
  const color = state === 'error' ? CORAL : state === 'todo' ? 'rgba(255,255,255,0.2)' : GREEN
  return (
    <span
      aria-hidden="true"
      className="relative z-10 grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] bg-black transition-[border-color,box-shadow] duration-500"
      style={{
        borderColor: color,
        boxShadow: state === 'active' || state === 'error' ? `0 0 14px ${color}` : 'none',
      }}
    >
      <span
        className="size-1.5 rounded-full transition-[scale,background-color] duration-500"
        style={{ backgroundColor: color, scale: state === 'todo' ? '0' : '1' }}
      />
    </span>
  )
}

export default function ScanFlow() {
  const [headRef, headIn] = useInView<HTMLDivElement>()
  const [stageRef, stageIn] = useInView<HTMLDivElement>()
  const [screen, setScreen] = useState<ScreenId>('home')
  const [outcome, setOutcome] = useState<Outcome>('success')

  // Processing screens move on by themselves; the outcome switch picks the branch.
  useEffect(() => {
    const next: ScreenId | null =
      screen === 'recognizing' ? (outcome === 'fail' ? 'fail' : 'extract') : screen === 'extract' ? 'complete' : null
    if (!next) return
    const t = window.setTimeout(() => setScreen(next), AUTO_MS[screen as keyof typeof AUTO_MS])
    return () => window.clearTimeout(t)
  }, [screen, outcome])

  const jump = (to: ScreenId) => {
    // Picking a branch from the timeline also flips the switch, so the flow stays coherent.
    if (to === 'fail') setOutcome('fail')
    else if (to === 'extract' || to === 'complete') setOutcome('success')
    setScreen(to)
  }

  const current = pathIndex(screen)
  const failed = screen === 'fail'
  const processing = screen === 'recognizing' || screen === 'extract'
  const stepState = (i: number) =>
    failed && i === 2 ? 'error' : i < current ? 'done' : i === current && !failed ? 'active' : 'todo'

  return (
    <section
      aria-labelledby="scanflow-title"
      className="relative isolate overflow-hidden bg-black px-6 py-24 break-keep text-white sm:px-12 sm:py-32 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[auto_1fr] lg:gap-24">
        {/* Copy and timeline */}
        <div ref={headRef} className="order-1 lg:order-2">
          <h2
            id="scanflow-title"
            className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl"
            style={reveal(headIn, 0)}
          >
            Receipt Scan
            <br />
            Flow
          </h2>
          <p
            className="font-kr mt-8 max-w-xl text-[15px] leading-[1.8] font-light text-white/80 sm:text-base"
            style={reveal(headIn, 150)}
          >
            {/* One line per entry. The last is kept whole wherever the column fits it (not on phones,
                nor on lg where the phone mockup narrows the column below its ~530px). */}
            {INTRO.map((line, i) => (
              <span
                key={line}
                className={`block ${i === INTRO.length - 1 ? 'sm:whitespace-nowrap lg:whitespace-normal xl:whitespace-nowrap' : ''}`}
              >
                {line}
              </span>
            ))}
          </p>

          <ol className="relative mt-12 max-w-md" style={reveal(headIn, 300)}>
            {/* Rail behind the nodes, filling green up to the current step */}
            <span aria-hidden="true" className="absolute top-3 bottom-3 left-[8.5px] w-px bg-white/12" />
            <span
              aria-hidden="true"
              className="absolute top-3 left-[8.5px] w-px origin-top transition-[height] duration-700"
              style={{
                height: `calc((100% - 1.5rem) * ${Math.max(0, current) / (STEPS.length - 1)})`,
                background: failed ? `linear-gradient(${GREEN}, ${CORAL})` : GREEN,
                transitionTimingFunction: EASE,
              }}
            />
            {STEPS.map((step, i) => {
              const state = stepState(i)
              const on = state === 'active'
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => jump(step.id)}
                    aria-current={screen === step.id ? 'step' : undefined}
                    className="group flex w-full items-start gap-5 py-3 text-left focus-visible:outline-none"
                  >
                    <StepNode state={state} />
                    <span className="-mt-0.5 flex-1">
                      <span className="flex items-baseline gap-3">
                        <span
                          className="font-montserrat text-xs tabular-nums transition-colors duration-500"
                          style={{ color: state === 'todo' ? 'rgba(255,255,255,0.3)' : state === 'error' ? CORAL : GREEN }}
                        >
                          0{i + 1}
                        </span>
                        <span
                          className={`text-base font-medium tracking-[-0.01em] transition-colors duration-500 ${
                            on ? 'text-white' : 'text-white/50 group-hover:text-white/80 group-focus-visible:text-white/80'
                          }`}
                        >
                          {step.title}
                        </span>
                      </span>
                      <span
                        className="font-kr grid text-sm text-white/60 transition-[grid-template-rows,opacity,margin] duration-500"
                        style={{ gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0, marginTop: on ? 4 : 0 }}
                      >
                        <span className="overflow-hidden">{step.copy}</span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          {/* Exception branch */}
          <div className="mt-4 max-w-md border-t border-dashed border-white/12 pt-4" style={reveal(headIn, 400)}>
            <button
              type="button"
              onClick={() => jump('fail')}
              aria-current={failed ? 'step' : undefined}
              className="group flex w-full items-start gap-5 py-3 text-left focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className="grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] text-[10px] font-bold transition-[border-color,box-shadow,color] duration-500"
                style={{
                  borderColor: failed ? CORAL : 'rgba(255,255,255,0.2)',
                  color: failed ? CORAL : 'rgba(255,255,255,0.35)',
                  boxShadow: failed ? `0 0 14px ${CORAL}` : 'none',
                }}
              >
                !
              </span>
              <span className="-mt-0.5 flex-1">
                <span className="flex items-baseline gap-3">
                  <span className="text-xs tracking-[0.18em] uppercase" style={{ color: failed ? CORAL : 'rgba(255,255,255,0.3)' }}>
                    Exception
                  </span>
                  <span
                    className={`text-base font-medium tracking-[-0.01em] transition-colors duration-500 ${
                      failed ? 'text-white' : 'text-white/50 group-hover:text-white/80 group-focus-visible:text-white/80'
                    }`}
                  >
                    {FAIL_STEP.title}
                  </span>
                </span>
                <span
                  className="font-kr grid text-sm text-white/60 transition-[grid-template-rows,opacity,margin] duration-500"
                  style={{ gridTemplateRows: failed ? '1fr' : '0fr', opacity: failed ? 1 : 0, marginTop: failed ? 4 : 0 }}
                >
                  <span className="overflow-hidden">{FAIL_STEP.copy}</span>
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Phone prototype */}
        <div ref={stageRef} className="order-2 flex flex-col items-center lg:order-1">
          <div className="relative w-[min(72vw,300px)] sm:w-[320px] xl:w-[340px]" style={reveal(stageIn, 100, { distance: 56 })}>
            <div
              aria-hidden="true"
              className="motion-safe:animate-haze pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[190%] -translate-1/2 rounded-full transition-[background] duration-700"
              style={{
                background: failed
                  ? 'radial-gradient(circle, rgba(255,122,107,0.2) 0%, rgba(255,122,107,0.07) 32%, rgba(99,90,255,0.06) 48%, transparent 66%)'
                  : 'radial-gradient(circle, rgba(106,219,116,0.28) 0%, rgba(74,222,128,0.1) 32%, rgba(99,90,255,0.06) 48%, transparent 66%)',
              }}
            />
            <div className="motion-safe:animate-float">
              <IPhone>
                <div role="group" aria-roledescription="prototype" aria-label="Bilzy receipt scan prototype" className="absolute inset-0">
                  {ORDER.map((id) => {
                    const active = id === screen
                    return (
                      <img
                        key={id}
                        src={SCREENS[id].src}
                        alt={SCREENS[id].alt}
                        aria-hidden={!active}
                        draggable={false}
                        className="absolute inset-0 size-full object-cover select-none"
                        style={{
                          opacity: active ? 1 : 0,
                          scale: active ? '1' : '1.015',
                          transition: `opacity 0.5s ${EASE}, scale 0.7s ${EASE}`,
                        }}
                      />
                    )
                  })}

                  {/* Scanner line sweeping the guide frame while processing */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute transition-opacity duration-500"
                    style={{
                      left: `${(30 / 390) * 100}%`,
                      right: `${(30 / 390) * 100}%`,
                      top: `${(150 / 844) * 100}%`,
                      bottom: `${(844 - 645) / 844 * 100}%`,
                      opacity: processing ? 1 : 0,
                    }}
                  >
                    {processing && (
                      <span
                        className="motion-safe:animate-scan-sweep absolute inset-x-0 h-[2px] rounded-full"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${GREEN}, transparent)`,
                          boxShadow: `0 0 18px 3px rgba(106,219,116,0.45)`,
                        } as CSSProperties}
                      />
                    )}
                  </div>

                  {SCREENS[screen].hotspots.map((spot) => (
                    <HotspotButton key={`${screen}-${spot.label}`} spot={spot} onTap={setScreen} />
                  ))}
                </div>
              </IPhone>
            </div>
          </div>

          {/* Hint and controls */}
          <p
            aria-live="polite"
            className="font-kr mt-10 h-6 text-center text-sm transition-colors duration-500"
            style={{ color: failed ? CORAL : 'rgba(255,255,255,0.7)', ...reveal(stageIn, 250) }}
          >
            {SCREENS[screen].hint}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-4" style={reveal(stageIn, 350)}>
            <OutcomeSwitch value={outcome} onChange={setOutcome} />
            <button
              type="button"
              onClick={() => setScreen('home')}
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
