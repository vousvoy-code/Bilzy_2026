import type { CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'
import SectionIntro, { Accent } from './SectionIntro.tsx'

// Bilzy section 06 — How Bilzy simplifies your settlement. Three columns, each running from the
// pain it removes, down a hairline, to the step name and what Bilzy does, over a glowing green
// 3D icon set in a faint disc.
//
// Motion: the steps enter left to right (copy first, then the icon). A spark keeps running down
// each hairline into a softly pulsing dot, and the icons float on offset cycles over a breathing disc.
//
// Interaction: hovering a step runs the column top to bottom — its number turns green, the
// hairline fills green and the dot swells, the title tightens, then the disc picks up a green
// halo and a fine ring while the icon rises. The other two columns recede slightly.
//
// Fit (lg+): the section is one viewport tall with its content centred. Sizes use `--u`, which is
// 1cqw but capped at 1.7dvh, so on wide or short screens everything scales down to fit the height.

const FIT = { '--u': 'min(1cqw, 1.7dvh)' } as CSSProperties

const STEPS = [
  {
    key: 'connect',
    title: 'Connect',
    pain: ['영수증 계산과 관리의', '번거로움을 줄입니다.'],
    does: ['AI OCR로 영수증을', '데이터화합니다.'],
    alt: '여러 장의 영수증이 하나의 노드로 모이는 초록색 3D 아이콘',
  },
  {
    key: 'customize',
    title: 'Customize',
    pain: ['일괄적인 1/N 정산의', '불합리함을 해소합니다.'],
    does: ['먹지 않은 메뉴는 제외하고,', '개인에 맞춰 자동 계산합니다.'],
    alt: '영수증에서 나뉜 조각 그래프로 이어지는 초록색 3D 아이콘',
  },
  {
    key: 'report',
    title: 'Report',
    pain: ['복잡한 설명 없이', '정산을 마무리합니다.'],
    does: ['차수별 내역/개인별 금액을', '투명하게 공유합니다.'],
    alt: '차트가 담긴 리포트와 공유 버튼의 초록색 3D 아이콘',
  },
]

export default function HowItWorks() {
  const [listRef, listIn] = useInView<HTMLOListElement>()

  return (
    <section
      aria-labelledby="how-title"
      style={FIT}
      className="@container relative isolate overflow-hidden bg-black px-6 pt-20 pb-10 break-keep text-white sm:px-12 sm:pt-28 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:px-0 lg:py-[calc(var(--u)*2.5)]"
    >
      <div className="lg:px-[8.5cqw]">
        <SectionIntro
          id="how-title"
          compact
          title={
            <>
              How Bilzy simplifies
              <br />
              your settlement
            </>
          }
          lead={
            <>
              복잡한 정산 과정을
              <br />
              <Accent>더 쉽고, 빠르고, 투명하게</Accent>
            </>
          }
        />
      </div>

      <ol
        ref={listRef}
        className="mt-16 grid gap-16 lg:mt-[calc(var(--u)*3)] lg:grid-cols-3 lg:gap-0 lg:[&:has(>li:hover)>li:not(:hover)]:opacity-50"
      >
        {STEPS.map((s, i) => {
          const d = i * 220
          return (
            <li key={s.key} className="group flex flex-col items-center text-center transition-opacity duration-500">
              <div className="flex flex-col items-center" style={reveal(listIn, d)}>
                <p className="font-kr text-sm text-white/55 transition-colors duration-300 group-hover:text-[#6ADB74] lg:text-[max(12px,var(--u))]">
                  ({i + 1})
                </p>
                <p className="font-kr mt-3 text-sm leading-[1.75] text-white/60 transition-colors duration-500 group-hover:text-white/85 sm:text-base lg:mt-[calc(var(--u)*0.6)] lg:text-[max(12px,calc(var(--u)*1.1))] lg:leading-[1.6]">
                  {s.pain[0]}
                  <br />
                  {s.pain[1]}
                </p>
                <div aria-hidden="true" className="mt-3 flex flex-col items-center lg:mt-[calc(var(--u)*0.5)]">
                  <span className="relative h-20 w-px overflow-hidden bg-gradient-to-b from-transparent to-white/60 lg:h-[calc(var(--u)*4.2)]">
                    {/* Green fill, poured top to bottom on hover */}
                    <span className="absolute inset-0 origin-top scale-y-0 bg-gradient-to-b from-[#6ADB74]/0 to-[#6ADB74] transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100" />
                    {/* Spark running down the hairline */}
                    <span
                      className="absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-transparent to-[#8FEA97] opacity-0 motion-safe:animate-line-drop"
                      style={{ animationDelay: `${0.9 + i * 0.5}s` }}
                    />
                  </span>
                  <span className="relative size-1.5">
                    <span
                      className="absolute inset-0 rounded-full bg-[#8FEA97] opacity-0 motion-safe:animate-beacon"
                      style={{ animationDelay: `${1.6 + i * 0.5}s` }}
                    />
                    <span className="absolute inset-0 rounded-full bg-white transition-[scale,background-color] delay-0 duration-300 group-hover:scale-[1.7] group-hover:bg-[#6ADB74] group-hover:delay-200" />
                  </span>
                </div>
              </div>
              <h3
                className="font-montserrat mt-6 text-3xl font-semibold tracking-[-0.01em] lg:mt-[calc(var(--u)*1.4)] lg:text-[calc(var(--u)*2)] lg:leading-[1.25]"
                style={reveal(listIn, d + 120)}
              >
                {/* Inner span: the h3's inline style owns its transition (the entrance) */}
                <span className="inline-block transition-[letter-spacing,color] duration-500 group-hover:tracking-[-0.025em] group-hover:text-[#E7FBEA]">
                  {s.title}
                </span>
              </h3>
              <p
                className="font-kr relative z-10 mt-4 text-base leading-[1.7] sm:text-lg lg:mt-[calc(var(--u)*0.9)] lg:text-[max(13px,calc(var(--u)*1.2))] lg:leading-[1.6]"
                style={reveal(listIn, d + 220)}
              >
                {s.does[0]}
                <br />
                {s.does[1]}
              </p>
              {/* Faint disc behind the icon; it rises behind the copy above it */}
              <div
                className="relative -mt-6 aspect-square w-72 lg:-mt-[var(--u)] lg:w-[calc(var(--u)*13.5)]"
                style={reveal(listIn, d + 320, { distance: 40, blur: false })}
              >
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,#0e110f_60%,#090909_92%,transparent)] motion-safe:animate-breathe" />
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(106,219,116,0.12),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:delay-150" />
                {/* Fine ring that settles into place */}
                <div className="absolute inset-[9%] scale-95 rounded-full border border-[#6ADB74]/0 transition-[scale,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:border-[#6ADB74]/25 group-hover:delay-150" />
                <div
                  className="relative flex size-full items-center justify-center motion-safe:animate-float"
                  style={{ animationDelay: `${-i * 2.2}s` }}
                >
                  <img
                    src={`/bilzy-how-${s.key}.webp`}
                    alt={s.alt}
                    className="w-[78%] transition-[scale,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [mask-image:radial-gradient(closest-side,#000_72%,transparent)] group-hover:-translate-y-1.5 group-hover:scale-[1.04]"
                    draggable={false}
                  />
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
