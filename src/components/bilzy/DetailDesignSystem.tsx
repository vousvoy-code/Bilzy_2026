import type { ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 09 Design System: the dark-mode palette, type scale, buttons and chips, system
// icons, core components and surface layers, as a grid of cards. Every component here is a static
// picture of its state (plain spans and divs, never real controls), so nothing on the page reacts.

const GREENS = [
  { name: 'Green 50', hex: '#E9FFEB' },
  { name: 'Green 100', hex: '#B8F5BE' },
  { name: 'Green 200', hex: '#8FEA97' },
  { name: 'Green 300', hex: '#6ADB74', primary: true },
  { name: 'Green 400', hex: '#3FBF52' },
  { name: 'Green 600', hex: '#1C7A30' },
  { name: 'Green 900', hex: '#0B2A14' },
]

const NEUTRALS = [
  { name: 'Text', hex: '#FFFFFF' },
  { name: 'Text Sub', hex: '#8C8F8D' },
  { name: 'Surface 3', hex: '#1A1C1B' },
  { name: 'Surface 2', hex: '#111213' },
  { name: 'Surface 1', hex: '#0E0F10' },
  { name: 'Base', hex: '#000000' },
]

const TYPE = [
  { role: 'Display', spec: 'Montserrat Medium · 48', sample: 'Bilzy', className: 'font-montserrat text-5xl font-medium tracking-[-0.04em]' },
  { role: 'Headline', spec: 'Noto Sans KR Bold · 24', sample: '오늘 모임 정산', className: 'font-kr text-2xl font-bold tracking-[-0.02em]' },
  { role: 'Number', spec: 'Noto Sans KR Bold · 20 · Tabular', sample: '542,500원', className: 'font-kr text-xl font-bold tabular-nums text-[#6ADB74]' },
  { role: 'Body', spec: 'Noto Sans KR Regular · 15', sample: '참여한 차수만 골라 내 몫을 확인해요', className: 'font-kr text-[15px] text-white/75' },
  { role: 'Caption', spec: 'Noto Sans KR Regular · 12', sample: '영수증 3장 · 정산 1건', className: 'font-kr text-xs text-white/45' },
]

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const ICONS: [string, string][] = [
  ['scan', 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16'],
  ['receipt', 'M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4'],
  ['qr', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 19h1M19 14h1'],
  ['camera', 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z'],
  ['users', 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M18 13.8c2 .8 3 2.6 3 5.2'],
  ['calculator', 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01'],
  ['wallet', 'M4 7a2 2 0 0 1 2-2h12v4M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14.5h.01'],
  ['share', 'M12 15V4M8 8l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6'],
  ['chat', 'M12 4c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-.8 0-1.6-.1-2.3-.3L5.5 19.5l1-3.4C4.6 14.9 3.5 13 3.5 10.8 3.5 7 7.3 4 12 4z'],
  ['link', 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  ['home', 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z'],
  ['history', 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2'],
  ['user', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'],
  ['bell', 'M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0'],
  ['search', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],
  ['trash', 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'],
  ['plus', 'M12 5v14M5 12h14'],
  ['minus', 'M5 12h14'],
  ['check', 'M5 12.5l4.5 4.5L19 7.5'],
  ['close', 'M6 6l12 12M18 6L6 18'],
  ['back', 'M15 5l-7 7 7 7'],
  ['next', 'M9 5l7 7-7 7'],
  ['down', 'M5 9l7 7 7-7'],
  ['more', 'M6 12h.01M12 12h.01M18 12h.01'],
]

const icon = (d: string, className = 'size-5') => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={className} {...stroke}>
    <path d={d} />
  </svg>
)
const ICON = Object.fromEntries(ICONS)

export default function DetailDesignSystem() {
  return (
    <section aria-labelledby="bilzy-ds-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_25%_at_50%_8%,rgba(63,191,82,0.16),transparent_70%),radial-gradient(ellipse_55%_30%_at_85%_70%,rgba(63,191,82,0.1),transparent_70%)]"
      />
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-ds-title"
          index="09"
          eyebrow="디자인 시스템"
          title={
            <span className="bg-gradient-to-r from-[#F1FFF2] via-[#8FEA97] to-[#3FBF52] bg-clip-text text-transparent">
              Design
              <br />
              System
            </span>
          }
          lead={
            <>
              깊은 블랙 위에 하나의 그린으로,
              <br />
              <span style={{ color: GREEN }}>정산의 상태를 또렷하게</span>
            </>
          }
          body="화면의 대부분은 블랙과 차분한 서피스로 비워 두고, 그린은 금액, 진행 상태, 다음 행동처럼 지금 봐야 할 정보에만 사용했어요. 숫자는 고정폭으로 맞춰 금액을 비교하기 쉽게 했어요."
          en="Black and quiet surfaces carry the screen; green is reserved for amounts, progress and the next action. Tabular figures keep amounts easy to compare."
        />

        <div className="mt-16 grid gap-4 sm:mt-20 lg:grid-cols-12">
          {/* Color */}
          <Panel title="Color" className="lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <ul className="space-y-1.5">
                {GREENS.map((c) => (
                  <Swatch key={c.hex} {...c} />
                ))}
              </ul>
              <div className="flex flex-col gap-1.5">
                <ul className="space-y-1.5">
                  {NEUTRALS.map((c) => (
                    <Swatch key={c.hex} {...c} />
                  ))}
                </ul>
                <div className="mt-3 grid flex-1 grid-cols-2 gap-1.5">
                  <div className="flex min-h-24 flex-col justify-end rounded-lg bg-[linear-gradient(135deg,#E9FFEB,#6ADB74_50%,#2E9E46)] p-3">
                    <span className="font-montserrat text-[11px] font-medium text-[#04160A]">Accent Gradient</span>
                  </div>
                  <div className="flex min-h-24 flex-col justify-end rounded-lg border border-white/[0.06] bg-[radial-gradient(circle_at_50%_30%,rgba(106,219,116,0.55),rgba(22,101,52,0.25)_45%,#000_80%)] p-3">
                    <span className="font-montserrat text-[11px] font-medium text-white/80">Glow Gradient</span>
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          {/* Typography */}
          <Panel title="Typography" className="lg:col-span-5">
            <ul className="divide-y divide-white/[0.06]">
              {TYPE.map((t) => (
                <li key={t.role} className="py-4 first:pt-0 last:pb-0">
                  <p className="font-montserrat flex justify-between gap-4 text-[11px] text-white/35">
                    <span>{t.role}</span>
                    <span>{t.spec}</span>
                  </p>
                  <p className={`mt-2 leading-tight ${t.className}`}>{t.sample}</p>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Buttons & chips */}
          <Panel title="Button & Chip" className="lg:col-span-5">
            <div className="font-kr space-y-2.5 text-[15px] font-bold">
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <span className="rounded-xl bg-[#6ADB74] py-3.5 text-center text-[#04160A]">정산 시작하기</span>
                <span className="rounded-xl bg-[#6ADB74] px-5 py-3.5 text-center text-[#04160A]">완료</span>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <span className="rounded-xl border border-white/10 bg-[#1A1C1B] py-3.5 text-center text-white/90">추가 스캔하기</span>
                <span className="rounded-xl border border-white/10 bg-[#1A1C1B] px-5 py-3.5 text-center text-white/90">취소</span>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <span className="rounded-xl border border-white/[0.04] bg-[#111213] py-3.5 text-center text-white/25">정산방 입장하기</span>
                <span className="rounded-xl border border-white/[0.04] bg-[#111213] px-5 py-3.5 text-center text-white/25">완료</span>
              </div>
              <p className="flex justify-around py-2 text-sm" style={{ color: GREEN }}>
                <span>전체보기</span>
                <span>공유하기</span>
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-6">
              <Chip tone="solid">1차</Chip>
              <Chip tone="solid">2차</Chip>
              <Chip>냉면 −7,500원</Chip>
              <Chip tone="muted">1/N 정산</Chip>
              <Chip tone="muted">미참여</Chip>
              <Chip>● 1차</Chip>
            </div>
          </Panel>

          {/* System icons */}
          <Panel title="System Icon" className="lg:col-span-7">
            <ul className="grid grid-cols-6 gap-y-6 text-white/75 sm:grid-cols-8">
              {ICONS.map(([name, d]) => (
                <li key={name} className="flex justify-center">
                  {icon(d, 'size-6')}
                  <span className="sr-only">{name}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-3 border-t border-white/[0.06] pt-6">
              {[ICON.scan, ICON.qr, ICON.users].map((d) => (
                <span key={d} className="flex size-11 items-center justify-center rounded-xl border border-[#6ADB74]/30 bg-[#6ADB74]/10 text-[#8FEA97]">
                  {icon(d)}
                </span>
              ))}
              <span className="font-kr ml-2 text-xs leading-relaxed text-white/40">
                24 × 24 · 1.6px 라인 · 강조가 필요한 곳에만 그린 타일
              </span>
            </div>
          </Panel>

          {/* Components */}
          <Panel title="Component" className="lg:col-span-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <TabBar />
              <ProgressRing />
              <Inputs />
              <div className="flex flex-col gap-4">
                <Stepper />
                <Controls />
              </div>
              <Dialog />
              <ShareRow />
            </div>
          </Panel>

          {/* Surfaces */}
          <Panel title="BG Surface" className="lg:col-span-4">
            <Surfaces />
          </Panel>
        </div>
      </div>
    </section>
  )
}

function Panel({ title, className, children }: { title: string; className: string; children: ReactNode }) {
  return (
    <article className={`${CARD} p-6 sm:p-8 ${className}`}>
      <h3 className="font-montserrat mb-7 text-xs text-white/45">{title}</h3>
      {children}
    </article>
  )
}

function Swatch({ name, hex, primary }: { name: string; hex: string; primary?: boolean }) {
  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={`h-8 w-14 shrink-0 rounded-md border border-white/[0.08] ${primary ? 'shadow-[0_0_18px_-4px_rgba(106,219,116,0.8)]' : ''}`}
        style={{ background: hex }}
      />
      <span className={`font-montserrat flex-1 text-xs ${primary ? 'text-white' : 'text-white/60'}`}>
        {name}
        {primary && (
          <span className="ml-2 text-[10px]" style={{ color: GREEN }}>
            Primary
          </span>
        )}
      </span>
      <span className="font-montserrat text-[11px] text-white/35 uppercase tabular-nums">{hex}</span>
    </li>
  )
}

function Chip({ children, tone = 'line' }: { children: ReactNode; tone?: 'solid' | 'line' | 'muted' }) {
  const look = {
    solid: 'bg-[#6ADB74] text-[#04160A] font-bold',
    line: 'border border-[#6ADB74]/45 bg-[#6ADB74]/10 text-[#8FEA97]',
    muted: 'border border-white/10 bg-white/[0.04] text-white/55',
  }[tone]
  return <span className={`font-kr rounded-full px-3 py-1.5 text-xs leading-none ${look}`}>{children}</span>
}

/** A dark tile holding one component sample. */
function Tile({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-white/[0.05] bg-black/50 p-5 ${className}`}>{children}</div>
}

function TabBar() {
  const tabs = [
    { label: '홈', d: ICON.home, on: true },
    { label: '스캔', d: ICON.scan },
    { label: '정산내역', d: ICON.history },
    { label: '마이페이지', d: ICON.user },
  ]
  return (
    <Tile className="flex flex-col justify-center gap-3">
      {[0, 2].map((active) => (
        <div key={active} className="flex justify-around rounded-2xl border border-white/[0.06] bg-[#1A1C1B] px-2 py-2.5">
          {tabs.map((t, i) => {
            const on = i === active
            return (
              <span
                key={t.label}
                className={`font-kr flex flex-col items-center gap-1 rounded-lg px-2 py-1 text-[10px] ${on ? 'text-[#8FEA97]' : 'text-white/35'}`}
              >
                {icon(t.d, 'size-[18px]')}
                {t.label}
              </span>
            )
          })}
        </div>
      ))}
    </Tile>
  )
}

/** Settlement progress: four of six members done. */
function ProgressRing() {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <Tile className="flex items-center justify-center">
      <div className="relative size-40">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="3" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={GREEN}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${(c * 4) / 6} ${c}`}
            className="drop-shadow-[0_0_6px_rgba(106,219,116,0.8)]"
          />
        </svg>
        <div className="font-kr absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-white/45">정산 완료</span>
          <span className="mt-1 text-2xl font-bold tabular-nums">
            4<span className="text-base text-white/40">/6명</span>
          </span>
        </div>
      </div>
    </Tile>
  )
}

function Inputs() {
  return (
    <Tile className="font-kr space-y-5">
      <div>
        <p className="text-xs text-white/70">
          모임 이름 <span style={{ color: GREEN }}>*</span>
        </p>
        <p className="mt-2 border-b border-white/15 pb-2 text-sm text-white/30">예: 5월 회식</p>
      </div>
      <div>
        <p className="text-xs text-white/70">
          모임 이름 <span style={{ color: GREEN }}>*</span>
        </p>
        <p className="mt-2 flex items-center justify-between border-b border-[#6ADB74] pb-2 text-sm text-white">
          강남역 저녁 정산
          <span className="flex size-4 items-center justify-center rounded-full bg-white/20 text-black">{icon(ICON.close, 'size-2.5')}</span>
        </p>
        <p className="mt-1.5 text-right text-[11px] text-white/35 tabular-nums">9/20</p>
      </div>
    </Tile>
  )
}

function Stepper() {
  const btn = 'flex size-9 items-center justify-center rounded-xl border'
  return (
    <Tile className="font-kr flex items-center justify-between">
      <span className="text-xs text-white/55">정산 인원</span>
      <span className="flex items-center gap-4">
        <span className={`${btn} border-white/10 text-white/60`}>{icon(ICON.minus, 'size-4')}</span>
        <span className="w-10 text-center text-xl font-bold tabular-nums">
          6<span className="text-sm font-normal text-white/50">명</span>
        </span>
        <span className={`${btn} border-[#6ADB74]/50 text-[#8FEA97]`}>{icon(ICON.plus, 'size-4')}</span>
      </span>
    </Tile>
  )
}

function Controls() {
  return (
    <Tile className="flex flex-1 items-center justify-around gap-3">
      <span className="flex h-7 w-12 items-center justify-end rounded-full bg-[#6ADB74] p-1">
        <span className="size-5 rounded-full bg-white" />
      </span>
      <span className="flex h-7 w-12 items-center rounded-full bg-white/15 p-1">
        <span className="size-5 rounded-full bg-white/70" />
      </span>
      <span className="flex size-6 items-center justify-center rounded-full border-2 border-[#6ADB74]">
        <span className="size-2.5 rounded-full bg-[#6ADB74]" />
      </span>
      <span className="size-6 rounded-full border-2 border-white/25" />
      <span className="flex size-6 items-center justify-center rounded-md bg-[#6ADB74] text-[#04160A]">{icon(ICON.check, 'size-4')}</span>
      <span className="size-6 rounded-md border-2 border-white/25" />
    </Tile>
  )
}

function Dialog() {
  return (
    <Tile className="flex items-center justify-center">
      <div className="font-kr w-full max-w-72 rounded-2xl border border-white/[0.08] bg-[#1A1C1B] p-5">
        <p className="text-base font-bold">정산을 완료할까요?</p>
        <p className="mt-1.5 text-xs leading-relaxed text-white/50">완료하면 참여자 모두에게 결과가 공유돼요.</p>
        <p className="mt-5 flex justify-end gap-5 text-sm font-bold">
          <span className="text-white/40">취소</span>
          <span style={{ color: GREEN }}>완료하기</span>
        </p>
      </div>
    </Tile>
  )
}

/** A participant's result row, as on the settlement result screen. */
function ShareRow() {
  return (
    <Tile className="font-kr flex flex-col justify-center">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-bold">
          정민지
          <span className="rounded-full bg-[#6ADB74]/15 px-2 py-0.5 text-[10px] text-[#8FEA97]">나</span>
        </span>
        <span className="text-base font-bold tabular-nums">93,925원</span>
      </div>
      <p className="mt-3 text-xs text-white/50 tabular-nums">1차 · 48,150원</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Chip>냉면 −7,500원</Chip>
        <Chip>공기밥 −1,000원</Chip>
      </div>
      <p className="mt-3 border-t border-white/[0.06] pt-3 text-xs text-white/50 tabular-nums">2차 · 23,400원</p>
    </Tile>
  )
}

/** Four surface layers stacked as plates, with their roles. */
function Surfaces() {
  const layers = [
    { name: 'Surface 3', role: 'Dialog · Tab bar', fill: '#1A1C1B' },
    { name: 'Surface 2', role: 'Card', fill: '#111213' },
    { name: 'Surface 1', role: 'Section band', fill: '#0E0F10' },
    { name: 'Base', role: 'Page', fill: '#000000' },
  ]
  return (
    <div className="flex h-full flex-col">
      <svg aria-hidden="true" viewBox="0 0 200 150" className="mx-auto w-[min(100%,260px)]">
        {[...layers].reverse().map((l, i) => {
          const y = 104 - i * 24
          return (
            <path
              key={l.name}
              d={`M100 ${y - 30}L170 ${y}L100 ${y + 30}L30 ${y}z`}
              fill={l.fill}
              stroke={i === 3 ? GREEN : '#FFFFFF'}
              strokeOpacity={i === 3 ? 0.6 : 0.14}
            />
          )
        })}
      </svg>
      <ul className="mt-8 space-y-3">
        {layers.map((l, i) => (
          <li key={l.name} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`size-4 rounded border ${i === 0 ? 'border-[#6ADB74]/60' : 'border-white/15'}`}
              style={{ background: l.fill }}
            />
            <span className="font-montserrat flex-1 text-xs text-white/75">{l.name}</span>
            <span className="font-kr text-[11px] text-white/40">{l.role}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
