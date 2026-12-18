import type { CSSProperties } from 'react'

// Section 02 — Project Overview & Goal.
//
// On wide screens (xl+) the diagram is laid out on a 2000 × 700 canvas that mirrors
// the design reference: every x/y below is in those units, and type is sized in
// container-width units (cqw) so the whole composition scales together.
// Below xl the same loop is shown as a vertical flow.

const CORAL = '#E0613D'

const INTRO = [
  'Marshall은 단순한 스피커 브랜드를 넘어 음악과 함께 독자적인 문화와 아이덴티티를 만들어온 브랜드입니다.',
  '이번 리디자인에서는 제품을 보여주는 것에 그치지 않고, Marshall의 브랜드 감성을 사용자가 직접 탐색하고 경험할 수 있도록 구성했습니다.',
  '음악, 아티스트, 제품 콘텐츠를 유기적으로 연결하고 인터랙션을 더해 더욱 몰입감 있는 브랜드 경험을 제공합니다.',
]

const CONCEPT = ['Turn Up', 'The Marshall', 'Experience']

type Stage =
  | { kind: 'keyword'; label: string; x: number; y: number }
  | { kind: 'block'; title: string[]; body: string[]; latin?: boolean; x: number; y: number }

// In loop order: Brand Identity → … → 제품 탐색 방식 → back to Brand Identity.
const FLOW: Stage[] = [
  { kind: 'keyword', label: 'Brand Identity', x: 903, y: 143 },
  {
    kind: 'block',
    latin: true,
    title: ['Experience Marshall', 'Beyond Sound'],
    body: ['제품을 넘어 음악과 아티스트, 브랜드 스토리를', '함께 경험하며 Marshall만의', '문화적 가치를 전달합니다.'],
    x: 1578,
    y: 30,
  },
  { kind: 'keyword', label: 'Music Culture', x: 1613, y: 300 },
  {
    kind: 'block',
    title: ['브랜드에 몰입하는', '인터랙티브 경험'],
    body: [
      '스크롤과 마우스 움직임에 반응하는 인터랙션을 통해',
      '콘텐츠를 탐색하는 과정 자체가',
      '하나의 브랜드 경험이 되도록 설계했습니다.',
    ],
    x: 945,
    y: 516,
  },
  { kind: 'keyword', label: 'Discovery', x: 259, y: 617 },
  {
    kind: 'block',
    title: ['직관적이고 새로운', '제품 탐색 방식'],
    body: ['제품의 특징과 이미지를 중심으로 정보를 재구성해', '사용자가 자연스럽게 탐색하고 비교할 수 있도록 했습니다.'],
    x: 248,
    y: 329,
  },
]

// Hand-drawn arrows between stages, in loop order.
const ARROWS = [
  'M1188 140 Q1350 104 1530 88',
  'M1858 96 C1965 132 1962 212 1860 240',
  'M1532 398 Q1362 458 1188 503',
  'M862 581 Q690 616 512 632',
  'M183 624 C96 592 96 520 183 486',
  'M510 325 Q684 258 860 215',
]

const at = (x: number, y: number): CSSProperties => ({ left: `${x / 20}%`, top: `${y / 7}%` })

function Diagram() {
  return (
    <div className="relative hidden aspect-[2000/700] w-full xl:block">
      <svg viewBox="0 0 2000 700" className="absolute inset-0 h-full w-full" aria-hidden="true" fill="none">
        <defs>
          <marker
            id="overview-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
            markerUnits="strokeWidth"
          >
            <path d="M0 1 L10 5 L0 9 L3 5 Z" fill="#111" />
          </marker>
        </defs>
        {ARROWS.map((d) => (
          <path
            key={d}
            d={d}
            stroke="#111"
            strokeWidth={2.2}
            strokeLinecap="round"
            markerEnd="url(#overview-arrow)"
          />
        ))}
      </svg>

      {FLOW.map((stage) =>
        stage.kind === 'keyword' ? (
          <p
            key={stage.label}
            className="font-fahkwang absolute text-[1.6cqw] leading-none whitespace-nowrap text-[#111]"
            style={at(stage.x, stage.y)}
          >
            {stage.label}
          </p>
        ) : (
          <div key={stage.title[0]} className="absolute" style={at(stage.x, stage.y)}>
            <h3
              className={`text-[1.08cqw] leading-[1.62] whitespace-nowrap text-[#111] ${
                stage.latin ? 'font-fahkwang font-medium' : 'font-fahkwang font-bold'
              }`}
            >
              {stage.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h3>
            <p className="font-fahkwang mt-[0.9cqw] text-[max(11px,0.76cqw)] leading-[1.75] whitespace-nowrap text-[#555]">
              {stage.body.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
        ),
      )}

      <p
        className="font-fahkwang absolute -translate-x-1/2 text-center text-[1.9cqw] leading-[1.45] whitespace-nowrap"
        style={{ ...at(1020, 274), color: CORAL }}
      >
        {CONCEPT.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
    </div>
  )
}

function DownArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 48" className="mx-auto my-5 h-10 w-5" fill="none" stroke="#111" strokeWidth="1.4">
      <path d="M12 2 C 6 16, 18 30, 12 44" strokeLinecap="round" />
      <path d="M7.5 39 L12 45 L16.5 39" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Flow() {
  return (
    <div className="mx-auto mt-14 max-w-xl xl:hidden">
      <p className="font-fahkwang text-center text-3xl leading-snug sm:text-4xl" style={{ color: CORAL }}>
        {CONCEPT.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>

      <ol className="mt-12 text-center">
        {FLOW.map((stage) => (
          <li key={stage.kind === 'keyword' ? stage.label : stage.title[0]}>
            <DownArrow />
            {stage.kind === 'keyword' ? (
              <p className="font-fahkwang text-2xl text-[#111] sm:text-[1.7rem]">{stage.label}</p>
            ) : (
              <div className="rounded-2xl border border-black/[0.06] bg-white/50 px-6 py-6">
                <h3
                  className={`text-lg leading-snug text-[#111] ${stage.latin ? 'font-fahkwang font-medium' : 'font-fahkwang font-bold'}`}
                >
                  {stage.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h3>
                <p className="font-fahkwang mt-3 text-sm leading-relaxed text-[#555]">{stage.body.join(' ')}</p>
              </div>
            )}
          </li>
        ))}
        <li aria-label="Back to Brand Identity">
          <DownArrow />
          <p className="font-fahkwang text-xs tracking-[0.3em] text-[#111]/50 uppercase">↺ Back to Brand Identity</p>
        </li>
      </ol>
    </div>
  )
}

export default function Overview() {
  return (
    <section
      aria-labelledby="overview-title"
      className="@container bg-[#F5F2EB] font-fahkwang break-keep px-6 py-20 text-[#111] sm:px-12 sm:py-28 xl:px-0 xl:pt-[4.6cqw] xl:pb-[4cqw]"
    >
      <div className="xl:px-[4.4cqw]">
        <h2
          id="overview-title"
          className="font-fahkwang text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl xl:text-[2.3cqw]"
        >
          Project
          <br />
          Overview &amp; Goal
        </h2>
        <p
          className="font-fahkwang mt-6 max-w-3xl text-[15px] leading-[1.8] text-[#222] sm:text-base xl:mt-[1cqw] xl:max-w-none xl:text-[max(14px,0.97cqw)] xl:leading-[1.72]"
        >
          {INTRO.map((line) => (
            <span key={line} className="xl:block xl:whitespace-nowrap">
              {line}{' '}
            </span>
          ))}
        </p>
      </div>

      <div className="xl:mt-[1.7cqw]">
        <Diagram />
        <Flow />
      </div>
    </section>
  )
}
