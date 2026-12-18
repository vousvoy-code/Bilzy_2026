import type { ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import { GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 07 Flow Chart: the app's screen flow as a static diagram, after the reference
// archive chart. A dotted spine runs from the splash screen through green category nodes; each
// category's steps run to the right as grey boxes on dotted elbow lines. Two solid green links mark
// the hand-offs between host and participant (QR invite → room entry, submitted share → waiting screen).
// Everything is laid out on a fixed pixel grid so the SVG lines and the HTML boxes always meet; on
// narrow screens the chart scrolls sideways inside its own frame instead of shrinking.

const W = 150 // node width
const H = 40 // node height
const GAP = 40 // horizontal gap between columns
const ROW = 56 // row pitch
const GROUP_GAP = 30 // extra space between category groups

const colX = (c: number) => c * (W + GAP)

type Kind = 'root' | 'category' | 'screen' | 'exception' | 'done'
type Node = { id: string; label: string; col: number; row: number; kind?: Kind; icon?: string }

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const ICONS: Record<string, string> = {
  scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',
  bundle: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
  room: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z',
  join: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M18 13.8c2 .8 3 2.6 3 5.2',
  settle: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01',
  history: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2',
}

/** Groups top to bottom; `row` inside a group is relative to the group's first row. */
const GROUPS: { rows: number; nodes: (Omit<Node, 'row'> & { row?: number })[] }[] = [
  { rows: 1, nodes: [{ id: 'splash', label: '스플래시', col: 0, kind: 'root' }] },
  {
    rows: 2,
    nodes: [
      { id: 'onboarding', label: '온보딩', col: 0, kind: 'root' },
      { id: 'signup', label: '회원가입', col: 1 },
      { id: 'home', label: '홈', col: 2 },
      { id: 'login', label: '로그인', col: 1, row: 1 },
    ],
  },
  {
    rows: 2,
    nodes: [
      { id: 'scan', label: 'Scan', col: 0, kind: 'category', icon: 'scan' },
      { id: 'shoot', label: '영수증 촬영', col: 1 },
      { id: 'recognizing', label: '인식 중', col: 2 },
      { id: 'extract', label: '정보 추출', col: 3 },
      { id: 'ocr', label: 'OCR 결과 확인', col: 4 },
      { id: 'edit', label: '품목 수정 · 추가', col: 5 },
      { id: 'fail', label: '인식 실패', col: 3, row: 1, kind: 'exception' },
      { id: 'retry', label: '다시 촬영하기', col: 4, row: 1, kind: 'exception' },
    ],
  },
  {
    rows: 1,
    nodes: [
      { id: 'bundle', label: 'Bundle', col: 0, kind: 'category', icon: 'bundle' },
      { id: 'more', label: '추가 스캔 (2·3차)', col: 1 },
      { id: 'list', label: '영수증 목록', col: 2 },
      { id: 'save', label: '영수증 저장', col: 3 },
    ],
  },
  {
    rows: 1,
    nodes: [
      { id: 'room', label: 'Room', col: 0, kind: 'category', icon: 'room' },
      { id: 'headcount', label: '정산 인원 설정', col: 1 },
      { id: 'create', label: '정산방 생성', col: 2 },
      { id: 'invite', label: 'QR · 카카오톡 초대', col: 3 },
    ],
  },
  {
    rows: 1,
    nodes: [
      { id: 'join', label: 'Join', col: 0, kind: 'category', icon: 'join' },
      { id: 'qr', label: 'QR 스캔', col: 1 },
      { id: 'enter', label: '정산방 입장', col: 2 },
      { id: 'name', label: '이름 입력', col: 3 },
      { id: 'rounds', label: '참여 차수 선택', col: 4 },
      { id: 'adjust', label: '메뉴 제외 · 금액 조정', col: 5 },
    ],
  },
  {
    rows: 1,
    nodes: [
      { id: 'settle', label: 'Settle', col: 0, kind: 'category', icon: 'settle' },
      { id: 'wait', label: '대기 · 입력 현황', col: 1 },
      { id: 'allin', label: '전원 입력 완료', col: 2 },
      { id: 'calc', label: '자동 정산 실행', col: 3 },
      { id: 'result', label: '전체 정산 결과', col: 4 },
      { id: 'done', label: '정산 완료 · 송금 계좌', col: 5, kind: 'done' },
    ],
  },
  {
    rows: 1,
    nodes: [
      { id: 'history', label: 'History', col: 0, kind: 'category', icon: 'history' },
      { id: 'recent', label: '최근 정산 내역', col: 1 },
      { id: 'all', label: '정산내역 전체보기', col: 2 },
    ],
  },
]

/** Dotted step lines: [from, to]. Each runs from the right edge of `from` to the left of `to`. */
const STEPS: [string, string][] = [
  ['onboarding', 'signup'],
  ['onboarding', 'login'],
  ['signup', 'home'],
  ['login', 'home'],
  ['scan', 'shoot'],
  ['shoot', 'recognizing'],
  ['recognizing', 'extract'],
  ['extract', 'ocr'],
  ['ocr', 'edit'],
  ['recognizing', 'fail'],
  ['fail', 'retry'],
  ['bundle', 'more'],
  ['more', 'list'],
  ['list', 'save'],
  ['room', 'headcount'],
  ['headcount', 'create'],
  ['create', 'invite'],
  ['join', 'qr'],
  ['qr', 'enter'],
  ['enter', 'name'],
  ['name', 'rounds'],
  ['rounds', 'adjust'],
  ['settle', 'wait'],
  ['wait', 'allin'],
  ['allin', 'calc'],
  ['calc', 'result'],
  ['result', 'done'],
  ['history', 'recent'],
  ['recent', 'all'],
]

/** Solid green hand-offs: [from, to], from the bottom of `from` down into the top of `to`. */
const HANDOFFS: [string, string][] = [
  ['invite', 'enter'],
  ['adjust', 'wait'],
]

// Resolve every node to an absolute row, and every row to its y position.
const NODES: Node[] = []
const ROW_Y: number[] = []
let rowCursor = 0
let yCursor = 0
for (const g of GROUPS) {
  for (let r = 0; r < g.rows; r++) ROW_Y[rowCursor + r] = yCursor + r * ROW
  for (const n of g.nodes) NODES.push({ ...n, row: rowCursor + (n.row ?? 0) })
  yCursor += g.rows * ROW + GROUP_GAP
  rowCursor += g.rows
}
const BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]))
const box = (id: string) => {
  const n = BY_ID[id]
  return { x: colX(n.col), y: ROW_Y[n.row], cx: colX(n.col) + W / 2, cy: ROW_Y[n.row] + H / 2 }
}

const WIDTH = colX(5) + W
const HEIGHT = Math.max(...NODES.map((n) => ROW_Y[n.row])) + H
const SPINE_END = box('history').cy

function stepPath(from: string, to: string) {
  const a = box(from)
  const b = box(to)
  const x1 = a.x + W
  const x2 = b.x
  if (a.cy === b.cy) return `M${x1} ${a.cy}H${x2}`
  const mid = x2 - GAP / 2
  return `M${x1} ${a.cy}H${mid}V${b.cy}H${x2}`
}

function handoffPath(from: string, to: string) {
  const a = box(from)
  const b = box(to)
  const y1 = a.y + H
  const y2 = b.y
  const mid = y2 - GROUP_GAP / 2 - 6
  const r = 8
  const dir = b.cx < a.cx ? -1 : 1
  return `M${a.cx} ${y1}V${mid - r}q0 ${r} ${dir * r} ${r}H${b.cx - dir * r}q${dir * r} 0 ${dir * r} ${r}V${y2}`
}

export default function DetailFlowChart() {
  return (
    <section aria-labelledby="bilzy-flowchart-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_40%_35%_at_88%_80%,rgba(63,191,82,0.14),transparent_70%),radial-gradient(ellipse_45%_25%_at_10%_35%,rgba(63,191,82,0.08),transparent_70%)]"
      />
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-flowchart-title"
          index="07"
          eyebrow="플로우 차트"
          title={
            <>
              Flow
              <br />
              Chart
            </>
          }
          lead={
            <>
              첫 화면부터 정산 완료까지,
              <br />
              <span style={{ color: GREEN }}>모든 화면의 흐름</span>을 한 장에
            </>
          }
          body="스플래시와 온보딩을 지나 영수증 스캔, N차 통합, 정산방 생성까지는 결제자의 흐름이에요. QR 초대를 기점으로 참여자가 차수 선택과 금액 조정을 마치고 대기 화면으로 모이면, 마지막 입력과 함께 자동 정산이 실행돼 하나의 결과로 공유돼요."
          en="From splash to a settled bill: the host scans, bundles and opens a room; the QR invite hands over to participants, and their inputs merge back into one result."
        />

        <figure className="mt-16 sm:mt-20">
          <div
            tabIndex={0}
            role="group"
            aria-label="빌지 화면 흐름도"
            className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#0B0C0C]/80 p-6 focus-visible:ring-2 focus-visible:ring-[#6ADB74]/60 focus-visible:outline-none sm:p-10"
          >
            <p className="font-montserrat mb-8 flex items-baseline gap-3 text-sm font-semibold">
              Flow Chart
              {/* The chart only fits from xl up; below that it scrolls inside this frame */}
              <span className="font-kr text-[11px] font-normal text-white/35 xl:hidden">좌우로 스크롤해 전체 흐름 보기 →</span>
            </p>
            <div className="relative" style={{ width: WIDTH, height: HEIGHT }}>
              <svg aria-hidden="true" width={WIDTH} height={HEIGHT} className="absolute inset-0 overflow-visible">
                {/* Spine */}
                <path d={`M${W / 2} ${H}V${SPINE_END}`} stroke="#FFFFFF" strokeOpacity="0.16" strokeDasharray="2 4" />
                {/* Steps */}
                <g stroke="#FFFFFF" strokeOpacity="0.22" strokeDasharray="2 3" fill="none">
                  {STEPS.map(([a, b]) => (
                    <path key={`${a}-${b}`} d={stepPath(a, b)} />
                  ))}
                </g>
                <g fill="#FFFFFF" fillOpacity="0.4">
                  {STEPS.map(([a, b]) => {
                    const t = box(b)
                    return <circle key={`${a}-${b}`} cx={t.x - 3} cy={t.cy} r="1.8" />
                  })}
                </g>
                {/* Hand-offs */}
                <g stroke={GREEN} strokeOpacity="0.7" strokeWidth="1.2" fill="none" className="drop-shadow-[0_0_4px_rgba(106,219,116,0.7)]">
                  {HANDOFFS.map(([a, b]) => (
                    <path key={`${a}-${b}`} d={handoffPath(a, b)} />
                  ))}
                </g>
                <g fill={GREEN}>
                  {HANDOFFS.map(([a, b]) => {
                    const t = box(b)
                    return <path key={`${a}-${b}`} d={`M${t.cx - 4} ${t.y - 6}L${t.cx} ${t.y - 1}L${t.cx + 4} ${t.y - 6}z`} />
                  })}
                </g>
              </svg>

              <ol>
                {NODES.map((n) => (
                  <li
                    key={n.id}
                    className="absolute"
                    style={{ left: colX(n.col), top: ROW_Y[n.row], width: W, height: H }}
                  >
                    <NodeBox kind={n.kind ?? 'screen'} icon={n.icon}>
                      {n.label}
                    </NodeBox>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <figcaption className="font-kr mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/50">
            <Legend swatch="h-3 w-5 rounded bg-[#6ADB74]">카테고리</Legend>
            <Legend swatch="h-3 w-5 rounded border border-white/15 bg-[#161817]">화면</Legend>
            <Legend swatch="h-3 w-5 rounded border border-dashed border-white/25">예외 흐름</Legend>
            <Legend swatch="h-3 w-5 rounded border border-[#6ADB74]/70 bg-[#6ADB74]/10">완료</Legend>
            <Legend swatch="h-px w-6 bg-[#6ADB74]">결제자 ↔ 참여자 연결</Legend>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function NodeBox({ kind, icon, children }: { kind: Kind; icon?: string; children: ReactNode }) {
  const look = {
    root: 'border border-white/12 bg-[#1A1C1B] text-white/85',
    category:
      'bg-[#6ADB74] font-semibold text-[#04160A] font-montserrat shadow-[0_0_24px_-6px_rgba(106,219,116,0.7)]',
    screen: 'border border-white/10 bg-[#161817] text-white/80',
    exception: 'border border-dashed border-white/25 text-white/45',
    done: 'border border-[#6ADB74]/70 bg-[#6ADB74]/10 font-bold text-[#8FEA97] shadow-[0_0_20px_-6px_rgba(106,219,116,0.6)]',
  }[kind]
  return (
    <span className={`font-kr flex size-full items-center justify-center gap-1.5 rounded-lg px-2 text-center text-[13px] whitespace-nowrap ${look}`}>
      {icon && (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" {...stroke}>
          <path d={ICONS[icon]} />
        </svg>
      )}
      {children}
    </span>
  )
}

function Legend({ swatch, children }: { swatch: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={swatch} />
      {children}
    </span>
  )
}
