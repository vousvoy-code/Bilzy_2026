import type { CSSProperties, ReactNode } from 'react'

// Section 04 — Typography.
//
// xl+: every element sits on a 2000 × 1125 canvas at the design reference's coordinates
// (x = left edge, cap = top of the capital letters, size = font size, all in slide pixels).
// Type is sized in cqw so the whole slide scales together. Below xl it becomes a stacked flow.

const SPECIMEN = '#D4775C'
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'
const HANGUL = '가나다라마바사아자차카타파하'

// Stacked-layout tracking: tighter on phones so each alphabet fits on one line.
const SERIF_TRACK = 'tracking-[0.1em] sm:tracking-[0.18em]'
const SANS_TRACK = 'tracking-[0.03em] sm:tracking-[0.1em]'

const LOGO_COPY = [
  'Marshall을 상징하는 스크립트 로고는 브랜드 특유의 자유로운 에너지를 가장 직접적으로 보여주는 요소입니다.',
  '기존 로고의 형태와 아이덴티티는 유지하면서,',
  '웹 전반의 타이포그래피는 로고와 대비되는 세리프·산세리프 조합으로 구성했습니다.',
]

const WEB_COPY = [
  '강한 인상을 주는 세리프 타입은 헤드라인과 브랜드 메시지에 사용하고,',
  '간결한 산세리프 타입은 내비게이션과 정보 영역에 적용했습니다.',
  '서로 다른 두 스타일의 대비를 통해 Marshall이 가진 클래식한 분위기와 현대적인 디지털 감성을 동시에 표현했습니다.',
]

const FONTS = [
  { name: 'Instrument Serif', role: 'Display · Italic', x: 91 },
  { name: 'Jost', role: 'Body · 300 / 400', x: 289 },
  { name: 'Arial Narrow', role: 'Labels · Tracked', x: 497 },
]

// Distance from the top of a `leading-none` line box to the cap height, as a fraction of the
// font size, per family (calibrated against the reference render).
const CAP_OFFSET = { fahkwang: 0.2, jost: 0.24, instrument: 0.25, kr: 0.16, narrow: 0.22 }

function place(x: number, cap: number, size: number, offset: number): CSSProperties {
  return {
    left: `${x / 20}%`,
    top: `${((cap - offset * size) / 1125) * 100}%`,
    fontSize: `${size / 20}cqw`,
  }
}

function Lines({ lines }: { lines: string[] }) {
  return lines.map((line) => (
    <span key={line} className="block">
      {line}
    </span>
  ))
}

function Logo({ className = '', style }: { className?: string; style?: CSSProperties }) {
  // Margins trim the PNG's transparent padding (see Intro.tsx); they resolve against this wrapper's width.
  return (
    <div className={className} style={style}>
      <img
        src="/marshall-logo.png"
        alt="Marshall script logo"
        className="-mt-[13.4%] -mb-[11.6%] -ml-[2.2%] block w-full max-w-none select-none"
        draggable={false}
      />
    </div>
  )
}

function Desktop() {
  const o = CAP_OFFSET
  const abs = 'absolute leading-none whitespace-nowrap'

  return (
    <div className="relative hidden aspect-[2000/1125] w-full xl:block">
      <h2 id="typography-title" className={`${abs} font-fahkwang font-medium tracking-tight`} style={place(88, 104, 46, o.fahkwang)}>
        Typography
      </h2>

      {/* Dividers */}
      <div className="absolute h-px bg-[#4D4E51]" style={{ left: '3.2%', right: '3.2%', top: `${(214 / 1125) * 100}%` }} />
      <div className="absolute h-px bg-[#4D4E51]" style={{ left: '3.2%', right: '3.2%', top: `${(630 / 1125) * 100}%` }} />

      {/* Brand Logo */}
      <div className="absolute inset-0">
        <h3 className={`${abs} font-fahkwang font-light`} style={place(89, 252, 26, o.fahkwang)}>
          Brand Logo
        </h3>
        <p className="font-jost absolute leading-[1.72] whitespace-nowrap text-[#C0C0C4]" style={place(88, 302, 16.7, o.jost + 0.36)}>
          <Lines lines={LOGO_COPY} />
        </p>
        <Logo className="absolute" style={{ left: '4.3%', top: `${(453 / 1125) * 100}%`, width: '13.65%' }} />
      </div>

      <div className="absolute inset-0">
        <p className={`${abs} font-instrument`} style={{ ...place(1053, 381, 116, o.instrument), color: SPECIMEN }}>
          Aa
        </p>
        <p
          className="font-instrument absolute leading-[1.54] whitespace-nowrap tracking-[0.135em]"
          style={{ ...place(1327, 380, 27, o.instrument + 0.27), color: SPECIMEN }}
        >
          <Lines lines={[UPPER, LOWER, DIGITS]} />
        </p>
      </div>

      {/* Web Typography */}
      <div className="absolute inset-0">
        <h3 className={`${abs} font-fahkwang font-light`} style={place(88, 667, 26, o.fahkwang)}>
          Web Typography
        </h3>
        {FONTS.map((f) => (
          <div key={f.name}>
            <p className={`${abs} font-jost text-white`} style={place(f.x, 744, 21, o.jost)}>
              {f.name}
            </p>
            <p className={`${abs} font-narrow tracking-[0.04em] text-[#8E877E]`} style={place(f.x, 780, 19, o.narrow)}>
              {f.role}
            </p>
          </div>
        ))}
        <p className="font-jost absolute leading-[1.72] whitespace-nowrap text-[#C0C0C4]" style={place(88, 855, 16.7, o.jost + 0.36)}>
          <Lines lines={WEB_COPY} />
        </p>
      </div>

      <div className="absolute inset-0">
        <p className={`${abs} font-jost`} style={{ ...place(1044, 695, 110, o.jost), color: SPECIMEN }}>
          Aa
        </p>
        <p
          className="font-jost absolute leading-[1.66] whitespace-nowrap tracking-[0.01em]"
          style={{ ...place(1327, 681, 25, o.jost + 0.33), color: SPECIMEN }}
        >
          <Lines lines={[UPPER, LOWER, DIGITS]} />
        </p>

        <p className={`${abs} font-kr font-extralight`} style={{ ...place(1038, 855, 96, o.kr), color: SPECIMEN }}>
          가<span className="text-[0.55em]">나</span>
        </p>
        <p className="font-kr absolute leading-[1.55] whitespace-nowrap tracking-[0.115em]" style={{ ...place(1331, 859, 21, o.kr + 0.275), color: SPECIMEN }}>
          <span className="block font-bold">{HANGUL}</span>
          <span className="block font-medium">{HANGUL}</span>
          <span className="block font-light">{HANGUL}</span>
        </p>
      </div>
    </div>
  )
}

function Specimen({ sample, rows, className }: { sample: ReactNode; rows: { text: string; className?: string }[]; className: string }) {
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10 ${className}`} style={{ color: SPECIMEN }}>
      <div className="shrink-0 text-7xl leading-none sm:text-8xl">{sample}</div>
      <div className="min-w-0 space-y-2 text-[15px] leading-snug break-all sm:text-lg">
        {rows.map((r) => (
          <p key={r.text + r.className} className={r.className}>
            {r.text}
          </p>
        ))}
      </div>
    </div>
  )
}

function Stacked() {
  return (
    <div className="xl:hidden">
      <h2 id="typography-title-sm" className="font-fahkwang text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl">
        Typography
      </h2>

      <div className="mt-10 border-t border-[#4D4E51] pt-10">
        <h3 className="font-fahkwang text-2xl font-light">Brand Logo</h3>
        <p className="font-jost mt-4 text-[15px] leading-[1.8] text-[#C0C0C4] sm:text-base">{LOGO_COPY.join(' ')}</p>
        <Logo className="mt-10 w-[min(60vw,280px)]" />
        <Specimen
          className="font-instrument mt-12"
          sample="Aa"
          rows={[{ text: UPPER, className: SERIF_TRACK }, { text: LOWER, className: SERIF_TRACK }, { text: DIGITS, className: SERIF_TRACK }]}
        />
      </div>

      <div className="mt-14 border-t border-[#4D4E51] pt-10">
        <h3 className="font-fahkwang text-2xl font-light">Web Typography</h3>
        <dl className="mt-6 grid grid-cols-3 gap-4">
          {FONTS.map((f) => (
            <div key={f.name}>
              <dt className="font-jost text-[15px] text-white sm:text-lg">{f.name}</dt>
              <dd className="font-narrow mt-1 text-sm tracking-[0.04em] text-[#8E877E] sm:text-base">{f.role}</dd>
            </div>
          ))}
        </dl>
        <p className="font-jost mt-8 text-[15px] leading-[1.8] text-[#C0C0C4] sm:text-base">{WEB_COPY.join(' ')}</p>

        <Specimen
          className="font-jost mt-12"
          sample="Aa"
          rows={[{ text: UPPER, className: SANS_TRACK }, { text: LOWER, className: SANS_TRACK }, { text: DIGITS, className: SANS_TRACK }]}
        />
        <Specimen
          className="font-kr mt-10"
          sample={
            <span className="font-extralight">
              가<span className="text-[0.55em]">나</span>
            </span>
          }
          rows={[
            { text: HANGUL, className: 'font-bold' },
            { text: HANGUL, className: 'font-medium' },
            { text: HANGUL, className: 'font-light' },
          ]}
        />
      </div>
    </div>
  )
}

export default function Typography() {

  return (
    <section
      aria-labelledby="typography-title"
      className="@container bg-black font-fahkwang break-keep px-6 py-20 text-white sm:px-12 sm:py-28 xl:p-0"
    >
      <div>
        <Desktop />
        <Stacked />
      </div>
    </section>
  )
}
