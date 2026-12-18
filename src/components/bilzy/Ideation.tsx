import type { PointerEvent } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { ReceiptArt, RoundsArt, ShareArt } from './IdeationArt.tsx'
import { reveal } from './motion.ts'
import { Accent } from './SectionIntro.tsx'

// Bilzy section 05 — Opportunity Ideation. Three "what if" questions as edge-to-edge panels,
// each over an abstract circle graphic (the first on Bilzy purple), then the formula they add up to.
// The graphics are the reference artwork redrawn as SVG (IdeationArt.tsx) so their circles move.
//
// Motion: heading, panels and formula rise in on scroll.
//
// The circles drift, float and tilt on their own tempos the whole time.
//
// Interaction: a hovered panel lifts a touch, the question slides right, its edge sharpens to a
// hairline and a soft glow comes up over the graphic. Inside, the circles follow the pointer in
// parallax (near shapes more, far ones less, some against it) and each graphic answers in its
// own way: the striped sun's bands fan apart, the rings spread from their shared point, the mint
// coin settles into its slot.

const PURPLE = '#825EFA'

const IDEAS = [
  { q: ['영수증을 일일이', '입력하지 않아도 된다면?'], Art: ReceiptArt },
  { q: ['여러 차수와 달라지는 인원을', '한 번에 다룰 수 있다면?'], Art: RoundsArt },
  { q: ['각자 먹은 만큼,', '내 몫을 직접 선택할 수 있다면?'], Art: ShareArt },
]

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Feeds the card's graphic its pointer position as --mx / --my (-1…1) for the parallax layers. */
function track(e: PointerEvent<HTMLElement>) {
  if (REDUCED || e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
  el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
}

function untrack(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--mx', '0')
  e.currentTarget.style.setProperty('--my', '0')
}

export default function Ideation() {
  const [headRef, headIn] = useInView<HTMLElement>()
  const [listRef, listIn] = useInView<HTMLOListElement>()
  const [sumRef, sumIn] = useInView<HTMLDivElement>()

  return (
    <section
      aria-labelledby="ideation-title"
      className="@container relative isolate overflow-hidden bg-black py-20 break-keep text-white sm:py-28 lg:py-[7cqw]"
    >
      <header
        ref={headRef}
        className="flex flex-col gap-8 px-6 sm:px-12 lg:flex-row lg:items-end lg:gap-0 lg:px-[8.5cqw]"
      >
        <h2
          id="ideation-title"
          className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl lg:w-[36.6cqw] lg:shrink-0 lg:text-[5.3cqw] lg:leading-[0.97]"
          style={reveal(headIn, 0)}
        >
          Opportunity
          <br />
          Ideation
        </h2>
        <p
          className="font-kr text-lg leading-[1.65] sm:text-xl lg:pb-[0.4cqw] lg:text-[max(15px,1.24cqw)]"
          style={reveal(headIn, 200)}
        >
          모임의 흐름을 그대로 담아,
          <br />
          총무와 참여자 <Accent>모두가 편한 정산</Accent>이 필요합니다.
        </p>
      </header>

      <ol ref={listRef} className="mt-14 grid gap-4 sm:mt-20 lg:mt-[10cqw] lg:grid-cols-3 lg:gap-0">
        {IDEAS.map((idea, i) => (
          <li
            key={idea.q[0]}
            className={`group relative flex aspect-[480/364] flex-col overflow-hidden rounded-md hover:-translate-y-1.5 ${
              i === 0
                ? 'hover:shadow-[0_30px_70px_-30px_rgba(130,94,250,0.85)]'
                : 'hover:shadow-[0_30px_70px_-40px_rgba(194,232,200,0.35)]'
            }`}
            style={{
              ...(i === 0 ? { background: PURPLE } : undefined),
              ...reveal(listIn, i * 160, { distance: 40, hover: true }),
            }}
            onPointerMove={track}
            onPointerLeave={untrack}
          >
            {/* Glow over the graphic (screen-blended, so it only brightens) */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-3/4 opacity-0 mix-blend-screen transition-opacity duration-700 group-hover:opacity-100 ${
                i === 0
                  ? 'bg-[radial-gradient(60%_70%_at_70%_100%,rgba(255,255,255,0.18),transparent)]'
                  : 'bg-[radial-gradient(55%_70%_at_75%_100%,rgba(194,232,200,0.14),transparent)]'
              }`}
            />
            <p className="font-kr relative z-10 px-6 pt-6 text-base leading-[1.6] transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 sm:px-8 sm:pt-8 sm:text-lg lg:px-[2.4cqw] lg:pt-[2.6cqw] lg:text-[max(13px,1.2cqw)]">
              {idea.q[0]}
              <br />
              {idea.q[1]}
            </p>
            <idea.Art />
            {/* Crisp hairline edge, on top of everything */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-shadow duration-500 ${
                i === 0
                  ? 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0)] group-hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]'
                  : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0)] group-hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]'
              }`}
            />
          </li>
        ))}
      </ol>

      <div ref={sumRef} className="mt-14 px-6 text-center sm:mt-20 lg:mt-[4.4cqw]">
        <p className="font-kr text-base font-bold sm:text-lg lg:text-[max(14px,1.3cqw)]" style={reveal(sumIn, 0)}>
          자동 인식 + N차 통합 + 개인별 조정:
        </p>
        <p
          className="font-kr mt-2 text-sm text-white/55 sm:text-base lg:mt-[0.8cqw] lg:text-[max(13px,1.3cqw)]"
          style={reveal(sumIn, 150)}
        >
          입력은 AI가, 계산은 Bilzy가, 내 몫의 확인은 각자가 맡는 정산 구조를 만들어요.
        </p>
      </div>
    </section>
  )
}
