import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import IPhone from './IPhone.tsx'
import { reveal } from './motion.ts'
import { box, crop } from './prototype.ts'

// Bilzy section 06 — Onboarding Flow.
//
// The four onboarding screens play in an iPhone mockup. Visitors can click a step, the dots or the
// arrows, swipe/drag the screen, or use ←/→ once it has focus. While the section is on screen it
// autoplays: the active step's progress bar fills, and its `animationend` advances to the next
// slide. Hovering or dragging pauses it; with reduced motion there is no autoplay at all.

const GREEN = '#6ADB74'

const STEPS = [
  {
    src: '/onboarding-1.png',
    title: 'All-in-One Settlement',
    copy: '영수증 스캔부터 맞춤 정산까지, Bilzy 하나면 충분해요',
  },
  {
    src: '/onboarding-2.png',
    title: 'AI Receipt Parsing',
    copy: '메뉴와 금액을 AI가 알아서 정리해 정산이 쉬워져요',
  },
  {
    src: '/onboarding-3.png',
    title: 'Pick What You Joined',
    copy: '1·2·3차 중 참여한 정산만 골라 한 번에 끝내요',
  },
  {
    src: '/onboarding-4.png',
    title: 'Stress-Free Wrap-Up',
    copy: '모임이 끝났을 때, 정산도 끝!',
  },
]

const INTRO = [
  '첫 사용자가 Bilzy의 핵심 가치를 빠르게 이해할 수 있도록 4단계 온보딩을 설계했습니다.',
  '캐릭터 일러스트와 간결한 카피로 정산 과정의 부담을 덜고,',
  '영수증 스캔부터 정산 완료까지의 흐름을 자연스럽게 안내합니다.',
]

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Character on the first screen, done the same way as the participant flow's member-wait screen:
// a retouched copy with the eyes and the three drops painted out sits under them, the eyes blink
// by squashing a crop of themselves, and the drops (cut out with alpha) pop in turn. Boxes are
// [x, y, w, h] in the 390 × 844 screenshot.
const SCREEN_H = 844
const FIRST_CLEAN = '/onboarding-1-clean.png'
const FIRST_DROPS = '/onboarding-1-drops.png'
const CHARACTER_PATCH = [164, 320, 124, 110] as const
const EYES = [
  [170, 391, 20, 34],
  [207, 390, 19, 34],
]
const DROPS = [
  [247, 324, 20, 22],
  [262, 335, 21, 17],
  [268, 355, 16, 13],
]

// Camera on the second screen takes a shot each cycle (keyframes in index.css): a green focus ring
// locks onto the lens, the iris snaps shut, the flash bursts with a soft wash over the screen, and
// a crop of the camera and hands kicks about the lens. Mounted only while the screen is showing,
// so the cycle starts fresh each time it slides in.
const LENS = { cx: 226, cy: 444, r: 13 }
const FLASH = { cx: 224, cy: 410 }
const CAMERA = [166, 398, 104, 78] as const
const SHOT_DELAY = '0.5s' // lets the slide settle before the first shot

// Third screen: the two characters (and their shared ring) are cut out with alpha over a copy
// with them painted out, split at their joined hands with a small overlap. Each sways about that
// point, mirrored, so the hands stay together and the ring stays continuous; the drops above pop
// in turn as on the first screen.
const PAIR_CLEAN = '/onboarding-3-clean.png'
const PAIR_PATCH = [53, 335, 283, 161] as const
const HANDS = { x: 197, y: 412 }
const PAIR = [
  { src: '/onboarding-3-left.png', box: [53, 335, 150, 161], dir: 1 },
  { src: '/onboarding-3-right.png', box: [191, 339, 145, 154], dir: -1 },
] as const
const PAIR_DROPS = '/onboarding-3-drops.png'
const PAIR_DROP_BOXES = [
  [174, 337, 15, 24],
  [189, 341, 21, 20],
  [194, 361, 22, 13],
]

// Fourth screen, done the same way: under a copy with them painted out, the character (with its
// ring) drifts up and down, and the sparkles around it twinkle with a green glow, each on its own
// period so they never pulse in step. Sparkles: [x, y, w, h, period s, delay s].
const WRAP_CLEAN = '/onboarding-4-clean.png'
const WRAP_PATCH = [95, 339, 200, 162] as const
const WRAP_CHARACTER = '/onboarding-4-character.png'
const WRAP_SPARKLES = '/onboarding-4-sparkles.png'
const SPARKLES = [
  [117, 350, 22, 23, 3.2, 0],
  [263, 364, 13, 13, 2.6, -1.1],
  [261, 457, 22, 24, 3.6, -1.9],
  [118, 471, 13, 12, 2.9, -0.6],
]

/** Square box of side 2r centred on (cx, cy). */
const around = (cx: number, cy: number, r: number) => box(cx - r, cy - r, r * 2, r * 2, SCREEN_H)

function CameraShot({ src }: { src: string }) {
  const timing = { animationDelay: SHOT_DELAY }
  return (
    <>
      {/* Kick: the camera and hands, edges feathered so the crop blends into the shot */}
      <div
        aria-hidden="true"
        className="motion-safe:animate-shutter-kick absolute"
        style={{
          ...box(...CAMERA, SCREEN_H),
          ...crop(src, ...CAMERA, SCREEN_H),
          ...timing,
          transformOrigin: `${((LENS.cx - CAMERA[0]) / CAMERA[2]) * 100}% ${((LENS.cy - CAMERA[1]) / CAMERA[3]) * 100}%`,
          maskImage: 'radial-gradient(closest-side, #000 72%, transparent)',
        }}
      />
      {/* Iris blades closing over the glass */}
      <span
        aria-hidden="true"
        className="motion-safe:animate-iris absolute rounded-full"
        style={{
          ...around(LENS.cx, LENS.cy, LENS.r),
          ...timing,
          scale: '0',
          background:
            'radial-gradient(circle, #0d0838 0 18%, transparent 19%), repeating-conic-gradient(from 12deg, #231779 0 30deg, #33289c 30deg 60deg)',
          boxShadow: 'inset 0 0 0 1px rgba(160,150,255,0.35)',
        }}
      />
      {/* Focus ring locking on */}
      <span
        aria-hidden="true"
        className="motion-safe:animate-focus-lock absolute rounded-full border border-[#6ADB74] opacity-0"
        style={{ ...around(LENS.cx, LENS.cy, LENS.r + 9), ...timing, boxShadow: `0 0 8px ${GREEN}, inset 0 0 6px rgba(106,219,116,0.5)` }}
      />
      {/* Wash of light over the screen, brightest at the camera */}
      <div
        aria-hidden="true"
        className="motion-safe:animate-flash-wash pointer-events-none absolute inset-0 opacity-0 mix-blend-screen"
        style={{
          ...timing,
          background: `radial-gradient(circle at ${(FLASH.cx / 390) * 100}% ${(FLASH.cy / SCREEN_H) * 100}%, rgba(255,255,255,0.75), rgba(196,188,255,0.25) 22%, transparent 55%)`,
        }}
      />
      {/* Flash burst: bright core with a cross glint */}
      <span
        aria-hidden="true"
        className="motion-safe:animate-flash-burst absolute opacity-0 mix-blend-screen"
        style={{ ...around(FLASH.cx, FLASH.cy, 30), ...timing }}
      >
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#fff_0_8%,rgba(214,208,255,0.85)_18%,rgba(150,135,255,0.3)_38%,transparent_66%)]" />
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,transparent,#fff,transparent)]" />
        <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[linear-gradient(180deg,transparent,#fff,transparent)]" />
      </span>
    </>
  )
}

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? 'Previous screen' : 'Next screen'}
      className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 hover:border-[#6ADB74]/60 hover:text-[#6ADB74] focus-visible:border-[#6ADB74] focus-visible:outline-none"
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path
          d={dir < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

export default function Onboarding() {
  const [headRef, headIn] = useInView<HTMLDivElement>()
  const [stageRef, stageIn] = useInView<HTMLDivElement>()
  const [index, setIndex] = useState(0)
  // Bumped on every manual navigation so the progress animation restarts even on the same step.
  const [cycle, setCycle] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; w: number } | null>(null)

  const last = STEPS.length - 1
  const paused = !stageIn || hovered || dragging

  const go = (i: number) => {
    setIndex((i + STEPS.length) % STEPS.length)
    setCycle((c) => c + 1)
  }
  const advance = () => setIndex((i) => (i + 1) % STEPS.length)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, w: e.currentTarget.getBoundingClientRect().width }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    // Rubber-band past the first and last screens.
    setDragX((index === 0 && dx > 0) || (index === last && dx < 0) ? dx / 3 : dx)
  }
  const onPointerUp = () => {
    if (!drag.current) return
    const { w } = drag.current
    if (Math.abs(dragX) > w * 0.18) {
      const next = index + (dragX < 0 ? 1 : -1)
      if (next >= 0 && next <= last) go(next)
    }
    drag.current = null
    setDragX(0)
    setDragging(false)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1)
    else if (e.key === 'ArrowLeft') go(index - 1)
  }

  const progressClass = 'motion-safe:animate-step-progress absolute inset-0 origin-left rounded-full'
  const progressStyle = { background: GREEN, animationPlayState: paused ? 'paused' : 'running' } as const

  return (
    <section
      aria-labelledby="onboarding-title"
      className="relative isolate overflow-hidden bg-black px-6 py-24 break-keep text-white sm:px-12 sm:py-32 lg:px-16"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1fr_auto] lg:gap-24">
        {/* Copy and step list */}
        <div ref={headRef} className="order-1">
          <h2
            id="onboarding-title"
            className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl"
            style={reveal(headIn, 0)}
          >
            Onboarding
            <br />
            Flow
          </h2>
          <p
            className="font-kr mt-8 max-w-xl text-[15px] leading-[1.8] font-light text-white/80 sm:text-base"
            style={reveal(headIn, 150)}
          >
            {INTRO.slice(0, -1).join(' ')}
            {/* Closing clause on a line of its own */}
            <span className="block">{INTRO.at(-1)}</span>
          </p>

          <ol className="mt-12 hidden max-w-md border-t border-white/10 lg:block" style={reveal(headIn, 300)}>
            {STEPS.map((step, i) => {
              const active = i === index
              return (
                <li key={step.src} className="border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    onPointerEnter={() => setHovered(true)}
                    onPointerLeave={() => setHovered(false)}
                    aria-current={active ? 'step' : undefined}
                    className="group relative flex w-full items-start gap-5 py-5 text-left focus-visible:outline-none"
                  >
                    <span
                      className="font-montserrat pt-0.5 text-sm tabular-nums transition-colors duration-500"
                      style={{ color: active ? GREEN : 'rgba(255,255,255,0.35)' }}
                    >
                      0{i + 1}
                    </span>
                    <span className="flex-1">
                      <span
                        className={`block text-lg font-medium tracking-[-0.01em] transition-colors duration-500 ${
                          active ? 'text-white' : 'text-white/45 group-hover:text-white/75 group-focus-visible:text-white/75'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span
                        className="font-kr grid text-sm text-white/60 transition-[grid-template-rows,opacity,margin] duration-500"
                        style={{ gridTemplateRows: active ? '1fr' : '0fr', opacity: active ? 1 : 0, marginTop: active ? 6 : 0 }}
                      >
                        <span className="overflow-hidden">{step.copy}</span>
                      </span>
                    </span>
                    {/* Progress along the row's bottom edge */}
                    <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px overflow-hidden">
                      {active && <span key={cycle} className={progressClass} style={progressStyle} />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Phone */}
        <div ref={stageRef} className="order-2 flex flex-col items-center">
          <div className="relative w-[min(72vw,300px)] sm:w-[320px] xl:w-[340px]" style={reveal(stageIn, 100, { distance: 56 })}>
            {/* Green glow behind the device */}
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
                <div
                  role="group"
                  aria-roledescription="carousel"
                  aria-label="Bilzy onboarding screens"
                  tabIndex={0}
                  onKeyDown={onKeyDown}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onPointerEnter={() => setHovered(true)}
                  onPointerLeave={() => setHovered(false)}
                  className="absolute inset-0 touch-pan-y outline-none select-none focus-visible:ring-2 focus-visible:ring-[#6ADB74] focus-visible:ring-inset"
                >
                  <div
                    className="flex h-full"
                    style={{
                      transform: `translateX(calc(${-index * 100}% + ${dragX}px))`,
                      transition: dragging ? 'none' : `transform 0.8s ${EASE}`,
                    }}
                  >
                    {STEPS.map((step, i) => (
                      <div key={step.src} className="relative h-full w-full shrink-0">
                        <img
                          src={step.src}
                          alt={`Onboarding ${i + 1} of ${STEPS.length}: ${step.copy}`}
                          aria-hidden={i !== index}
                          draggable={false}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {i === 0 && (
                          <>
                            {/* Character: eyes and drops painted out, then layered back on to move */}
                            <div
                              aria-hidden="true"
                              className="absolute"
                              style={{ ...box(...CHARACTER_PATCH, SCREEN_H), ...crop(FIRST_CLEAN, ...CHARACTER_PATCH, SCREEN_H) }}
                            />
                            {EYES.map(([x, y, w, h]) => (
                              <span
                                key={x}
                                aria-hidden="true"
                                className="motion-safe:animate-blink absolute origin-[50%_55%]"
                                style={{ ...box(x, y, w, h, SCREEN_H), ...crop(step.src, x, y, w, h, SCREEN_H) }}
                              />
                            ))}
                            {DROPS.map(([x, y, w, h], n) => (
                              <span
                                key={x}
                                aria-hidden="true"
                                className="motion-safe:animate-drop-pop absolute"
                                style={{ ...box(x, y, w, h, SCREEN_H), ...crop(FIRST_DROPS, x, y, w, h, SCREEN_H), animationDelay: `${n * 0.22}s` }}
                              />
                            ))}
                          </>
                        )}
                        {i === 1 && index === 1 && <CameraShot src={step.src} />}
                        {i === 2 && (
                          <>
                            <div
                              aria-hidden="true"
                              className="absolute"
                              style={{ ...box(...PAIR_PATCH, SCREEN_H), ...crop(PAIR_CLEAN, ...PAIR_PATCH, SCREEN_H) }}
                            />
                            {PAIR.map(({ src, box: [x, y, w, h], dir }) => (
                              <span
                                key={src}
                                aria-hidden="true"
                                className="motion-safe:animate-greet absolute"
                                style={
                                  {
                                    ...box(x, y, w, h, SCREEN_H),
                                    ...crop(src, x, y, w, h, SCREEN_H),
                                    '--dir': dir,
                                    transformOrigin: `${((HANDS.x - x) / w) * 100}% ${((HANDS.y - y) / h) * 100}%`,
                                  } as CSSProperties
                                }
                              />
                            ))}
                            {PAIR_DROP_BOXES.map(([x, y, w, h], n) => (
                              <span
                                key={x}
                                aria-hidden="true"
                                className="motion-safe:animate-drop-pop absolute"
                                style={{ ...box(x, y, w, h, SCREEN_H), ...crop(PAIR_DROPS, x, y, w, h, SCREEN_H), animationDelay: `${n * 0.22}s` }}
                              />
                            ))}
                          </>
                        )}
                        {i === 3 && (
                          <>
                            <div
                              aria-hidden="true"
                              className="absolute"
                              style={{ ...box(...WRAP_PATCH, SCREEN_H), ...crop(WRAP_CLEAN, ...WRAP_PATCH, SCREEN_H) }}
                            />
                            <span
                              aria-hidden="true"
                              className="motion-safe:animate-hover-drift absolute"
                              style={{ ...box(...WRAP_PATCH, SCREEN_H), ...crop(WRAP_CHARACTER, ...WRAP_PATCH, SCREEN_H) }}
                            />
                            {SPARKLES.map(([x, y, w, h, period, delay]) => (
                              <span
                                key={x}
                                aria-hidden="true"
                                className="motion-safe:animate-twinkle absolute drop-shadow-[0_0_3px_rgba(106,219,116,0.85)]"
                                style={{
                                  ...box(x, y, w, h, SCREEN_H),
                                  ...crop(WRAP_SPARKLES, x, y, w, h, SCREEN_H),
                                  animationDuration: `${period}s`,
                                  animationDelay: `${delay}s`,
                                }}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </IPhone>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-12 flex items-center gap-6" style={reveal(stageIn, 300)}>
            <Arrow dir={-1} onClick={() => go(index - 1)} />
            <div className="flex items-center gap-2.5">
              {STEPS.map((step, i) => {
                const active = i === index
                return (
                  <button
                    key={step.src}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show screen ${i + 1}: ${step.title}`}
                    aria-current={active ? 'step' : undefined}
                    className="group grid h-6 place-items-center focus-visible:outline-none"
                  >
                    <span
                      className="relative block h-1.5 overflow-hidden rounded-full bg-white/25 transition-[width,background-color] duration-500 group-hover:bg-white/50 group-focus-visible:bg-white/50"
                      style={{ width: active ? 36 : 6, transitionTimingFunction: EASE }}
                    >
                      {active && (
                        <span
                          key={cycle}
                          className={progressClass}
                          style={progressStyle}
                          onAnimationEnd={advance}
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
            <Arrow dir={1} onClick={() => go(index + 1)} />
          </div>

          {/* Step caption (the full step list replaces this on lg+) */}
          <div className="mt-8 h-16 text-center lg:hidden" aria-live="polite">
            <p className="font-montserrat text-sm tabular-nums" style={{ color: GREEN }}>
              0{index + 1} / 0{STEPS.length}
            </p>
            <p className="mt-1.5 text-lg font-medium tracking-[-0.01em]">{STEPS[index].title}</p>
            <p className="font-kr mt-1 text-sm text-white/60">{STEPS[index].copy}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
