import { createContext, useContext, useState, type CSSProperties } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'
import SectionIntro from './SectionIntro.tsx'
import { GREEN } from './theme.ts'

// Bilzy section 09 — Flow Chart: every screen from splash to settlement on one sheet. Category
// pills on the left, screens in a 5-column grid, dotted indigo arrows for the host's flow and dotted
// green ones where the participant joins it. Drawn as one SVG in the reference's coordinates;
// below lg it keeps its size and scrolls sideways inside its frame.
//
// Motion: the rows rise in top to bottom, then the dotted links fade in and keep marching toward
// their arrowheads.
//
// Interaction: hovering (or focusing) a node lifts it and brightens its fill and edge, and traces
// its path: every node in that step stays lit, the links into and out of the step thicken, and
// the rest of the chart recedes.

const INDIGO = '#6767FF'
const CAT = '#4B4BF2'

type Kind = 'cat' | 'main' | 'screen' | 'exc' | 'done'

const COL = [353, 533, 713, 893, 1073]
const BOX = { w: 150, h: 36 }
const CAT_BOX = { x: 195, w: 112 }

type Node = { col: number; y: number; label: string; kind: Kind }

/** Each row: the category (if any) and its screens left to right, joined by arrows. */
const ROWS: { cat?: string; y: number; nodes: Node[] }[] = [
  {
    y: 368,
    nodes: [
      { col: 0, y: 368, label: '스플래시', kind: 'cat' },
      { col: 1, y: 368, label: '온보딩', kind: 'screen' },
      { col: 2, y: 368, label: '회원가입', kind: 'screen' },
      { col: 3, y: 368, label: '홈', kind: 'main' },
    ],
  },
  { y: 425, nodes: [{ col: 2, y: 425, label: '로그인', kind: 'screen' }] },
  {
    cat: 'Scan',
    y: 548,
    nodes: [
      { col: 0, y: 548, label: '영수증 촬영', kind: 'main' },
      { col: 1, y: 548, label: '인식 중', kind: 'screen' },
      { col: 2, y: 548, label: '정보 추출', kind: 'screen' },
      { col: 3, y: 548, label: 'OCR 결과 확인', kind: 'main' },
      { col: 4, y: 548, label: '품목 수정 · 추가', kind: 'screen' },
    ],
  },
  {
    y: 605,
    nodes: [
      { col: 2, y: 605, label: '인식 실패', kind: 'exc' },
      { col: 3, y: 605, label: '다시 촬영하기', kind: 'exc' },
    ],
  },
  {
    cat: 'Bundle',
    y: 691,
    nodes: [
      { col: 0, y: 691, label: '추가 스캔 (2·3차)', kind: 'screen' },
      { col: 1, y: 691, label: '영수증 목록', kind: 'screen' },
      { col: 2, y: 691, label: '영수증 저장', kind: 'main' },
    ],
  },
  {
    cat: 'Room',
    y: 773,
    nodes: [
      { col: 0, y: 773, label: '정산 인원 설정', kind: 'screen' },
      { col: 1, y: 773, label: '정산방 생성', kind: 'main' },
      { col: 2, y: 773, label: 'QR · 카카오톡 초대', kind: 'main' },
    ],
  },
  {
    cat: 'Join',
    y: 856,
    nodes: [
      { col: 0, y: 856, label: 'QR 스캔', kind: 'screen' },
      { col: 1, y: 856, label: '정산방 입장', kind: 'main' },
      { col: 2, y: 856, label: '이름 입력', kind: 'screen' },
      { col: 3, y: 856, label: '참여 차수 선택', kind: 'screen' },
      { col: 4, y: 856, label: '메뉴 제외 · 금액 조정', kind: 'main' },
    ],
  },
  {
    cat: 'Settle',
    y: 938,
    nodes: [
      { col: 0, y: 938, label: '대기 · 입력 현황', kind: 'main' },
      { col: 1, y: 938, label: '전원 입력 완료', kind: 'screen' },
      { col: 2, y: 938, label: '자동 정산 실행', kind: 'screen' },
      { col: 3, y: 938, label: '전체 정산 결과', kind: 'main' },
      { col: 4, y: 938, label: '정산 완료 · 송금 계좌', kind: 'done' },
    ],
  },
  {
    cat: 'History',
    y: 1021,
    nodes: [
      { col: 0, y: 1021, label: '최근 정산 내역', kind: 'screen' },
      { col: 1, y: 1021, label: '정산내역 전체보기', kind: 'screen' },
    ],
  },
]

const STYLE: Record<Kind, { fill: string; stroke: string; text: string; weight: number; dash?: string }> = {
  cat: { fill: CAT, stroke: CAT, text: '#fff', weight: 600 },
  main: { fill: '#0B0B16', stroke: INDIGO, text: '#fff', weight: 600 },
  screen: { fill: 'rgba(255,255,255,0.04)', stroke: 'rgba(255,255,255,0.12)', text: 'rgba(255,255,255,0.5)', weight: 400 },
  exc: { fill: 'none', stroke: 'rgba(255,255,255,0.28)', text: 'rgba(255,255,255,0.5)', weight: 400, dash: '4 3' },
  done: { fill: 'rgba(106,219,116,0.14)', stroke: 'rgba(106,219,116,0.7)', text: GREEN, weight: 600 },
}

/** Hover colours per kind, fed to the rect/text as CSS variables (CSS beats SVG attributes). */
const HOVER: Record<Kind, { fill: string; stroke: string; text: string }> = {
  cat: { fill: '#6262FF', stroke: '#8A8AFF', text: '#fff' },
  main: { fill: '#17173A', stroke: '#9C9CFF', text: '#fff' },
  screen: { fill: 'rgba(255,255,255,0.09)', stroke: 'rgba(255,255,255,0.32)', text: 'rgba(255,255,255,0.85)' },
  exc: { fill: 'rgba(255,255,255,0.04)', stroke: 'rgba(255,255,255,0.55)', text: 'rgba(255,255,255,0.85)' },
  done: { fill: 'rgba(106,219,116,0.26)', stroke: GREEN, text: '#A6F0AD' },
}

/** The row (by y) under the pointer, and its setter, shared by boxes and links. */
const Active = createContext<{ y: number | null; set: (y: number | null) => void }>({ y: null, set: () => {} })

function Box({
  x,
  y,
  w,
  label,
  kind,
  inView,
  delay,
}: {
  x: number
  y: number
  w: number
  label: string
  kind: Kind
  inView: boolean
  delay: number
}) {
  const s = STYLE[kind]
  const h = HOVER[kind]
  const active = useContext(Active)
  const faded = active.y !== null && active.y !== y
  return (
    // Outer group enters with its row; the inner one owns the hover so the two transitions don't mix
    <g style={reveal(inView, delay, { distance: 10, blur: false })}>
      <g
        tabIndex={0}
        aria-label={label}
        className="group/box cursor-default outline-none hover:-translate-y-0.5 focus-visible:-translate-y-0.5"
        style={
          {
            '--hf': h.fill,
            '--hs': h.stroke,
            '--ht': h.text,
            opacity: faded ? 0.28 : 1,
            transition: 'opacity 0.35s ease, translate 0.3s ease-out',
          } as CSSProperties
        }
        onPointerEnter={() => active.set(y)}
        onPointerLeave={() => active.set(null)}
        onFocus={() => active.set(y)}
        onBlur={() => active.set(null)}
      >
        <rect
          x={x}
          y={y - BOX.h / 2}
          width={w}
          height={BOX.h}
          rx={3}
          fill={s.fill}
          stroke={s.stroke}
          strokeWidth={kind === 'main' ? 1.5 : 1}
          strokeDasharray={s.dash}
          className="transition-[fill,stroke] duration-300 group-hover/box:fill-(--hf) group-hover/box:stroke-(--hs) group-focus-visible/box:fill-(--hf) group-focus-visible/box:stroke-(--hs)"
        />
        <text
          x={x + w / 2}
          y={y}
          dy="0.35em"
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={s.weight}
          fill={s.text}
          className="pointer-events-none transition-[fill] duration-300 group-hover/box:fill-(--ht) group-focus-visible/box:fill-(--ht)"
        >
          {label}
        </text>
      </g>
    </g>
  )
}

/** Dotted connector with an arrowhead at its end; its dots march toward the arrow. `rows` are the
 *  steps it touches: it thickens while one of them is active and recedes while another is. */
function Link({
  points,
  rows,
  color = INDIGO,
  arrow = true,
}: {
  points: string
  rows: number[]
  color?: string
  arrow?: boolean
}) {
  const { y } = useContext(Active)
  const on = y !== null && rows.includes(y)
  return (
    <polyline
      points={points}
      fill="none"
      stroke={color}
      strokeDasharray="2 3"
      markerEnd={arrow ? `url(#fc-arrow-${color === GREEN ? 'green' : 'indigo'})` : undefined}
      className="motion-safe:animate-dash-march"
      style={{
        strokeWidth: on ? 1.8 : 1,
        opacity: y === null || on ? 1 : 0.2,
        transition: 'opacity 0.35s ease, stroke-width 0.35s ease',
      }}
    />
  )
}

const left = (col: number) => COL[col]
const right = (col: number) => COL[col] + BOX.w
const mid = (col: number) => COL[col] + BOX.w / 2

const LEGEND: { label: string; kind?: Kind }[] = [
  { label: '카테고리', kind: 'cat' },
  { label: '주요 화면', kind: 'main' },
  { label: '화면', kind: 'screen' },
  { label: '예외 흐름', kind: 'exc' },
  { label: '완료', kind: 'done' },
  { label: '결제자 ↔ 참여자 연결' },
]
const LEGEND_Y = 1091

function Diagram({ inView }: { inView: boolean }) {
  const [activeY, setActiveY] = useState<number | null>(null)
  const categories = ROWS.filter((r) => r.cat)
  const rowDelay = (y: number) => ROWS.findIndex((r) => r.y === y) * 90
  // Links appear once the rows are in
  const linksIn: CSSProperties = { opacity: inView ? 1 : 0, transition: 'opacity 1s ease-out 700ms' }
  // Legend items laid out left to right, spaced by their label length
  let lx = 195
  const legend = LEGEND.map((item) => {
    const x = lx
    lx += 54 + item.label.length * 11
    return { ...item, x }
  })

  return (
    <Active.Provider value={{ y: activeY, set: setActiveY }}>
      <svg viewBox="160 330 1160 790" className="font-kr block w-full" role="img" aria-labelledby="flowchart-svg-title">
        <title id="flowchart-svg-title">
          Bilzy 화면 흐름도: 스플래시에서 홈까지, 이어서 Scan, Bundle, Room, Join, Settle, History 단계의 화면 흐름
        </title>
        <defs>
          {[
            ['indigo', INDIGO],
            ['green', GREEN],
          ].map(([id, c]) => (
            <marker key={id} id={`fc-arrow-${id}`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0.5 6 3 0 5.5z" fill={c} />
            </marker>
          ))}
        </defs>

        <g style={linksIn}>
          {/* Start */}
          <text x={298} y={368} dy="0.35em" textAnchor="end" fontSize={14} fontWeight={500} fill={INDIGO} className="font-sans">
            Start
          </text>
          <circle cx={314} cy={368} r={3} fill={INDIGO} />
          <Link rows={[368]} points={`318,368 ${left(0) - 4},368`} />

          {/* Left spine to every category */}
          <polyline
            points={`173,${categories[0].y} 173,${categories[categories.length - 1].y}`}
            fill="none"
            stroke={INDIGO}
            strokeOpacity={0.45}
            strokeDasharray="2 3"
          />
          {categories.map((r) => (
            <line key={r.cat} x1={173} y1={r.y} x2={CAT_BOX.x} y2={r.y} stroke={INDIGO} strokeOpacity={0.45} strokeDasharray="2 3" />
          ))}

          {/* Row arrows */}
          {ROWS.map((r) =>
            r.nodes.slice(1).map((n, i) => (
              <Link key={`${r.y}-${n.col}`} rows={[r.y]} points={`${right(r.nodes[i].col) + 6},${r.y} ${left(n.col) - 4},${r.y}`} />
            )),
          )}
          {categories.map((r) => (
            <Link key={`cat-${r.cat}`} rows={[r.y]} points={`${CAT_BOX.x + CAT_BOX.w + 6},${r.y} ${left(r.nodes[0].col) - 4},${r.y}`} />
          ))}

          {/* Branches */}
          <Link rows={[368, 425]} points={`${mid(1)},386 ${mid(1)},425 ${left(2) - 4},425`} />
          <Link rows={[368, 548]} points={`${mid(3)},386 ${mid(3)},478 251,478 251,${548 - BOX.h / 2 - 4}`} />
          <Link rows={[548, 605]} points={`${mid(1)},566 ${mid(1)},605 ${left(2) - 4},605`} />
          <Link rows={[605]} points={`${right(2) + 6},605 ${left(3) - 4},605`} />

          {/* Host → participant hand-offs */}
          <Link color={GREEN} rows={[773, 856]} points={`${mid(2)},791 ${mid(2)},813 ${mid(1)},813 ${mid(1)},${856 - BOX.h / 2 - 4}`} />
          <Link color={GREEN} rows={[856, 938]} points={`${mid(4)},874 ${mid(4)},897 ${mid(0)},897 ${mid(0)},${938 - BOX.h / 2 - 4}`} />

          {/* End */}
          <Link color={GREEN} arrow={false} rows={[938]} points={`${right(4) + 6},938 1252,938`} />
          <circle cx={1257} cy={938} r={3} fill={GREEN} />
          <text x={1266} y={938} dy="0.35em" fontSize={14} fontWeight={500} fill={GREEN} className="font-sans">
            End
          </text>
        </g>

        {categories.map((r) => (
          <Box
            key={r.cat}
            x={CAT_BOX.x}
            y={r.y}
            w={CAT_BOX.w}
            label={r.cat!}
            kind="cat"
            inView={inView}
            delay={rowDelay(r.y)}
          />
        ))}
        {ROWS.flatMap((r) => r.nodes).map((n) => (
          <Box
            key={`${n.y}-${n.col}`}
            x={left(n.col)}
            y={n.y}
            w={BOX.w}
            label={n.label}
            kind={n.kind}
            inView={inView}
            delay={rowDelay(n.y) + n.col * 40}
          />
        ))}

        {/* Legend */}
        <g style={linksIn}>
          {legend.map(({ label, kind, x }) => {
            const s = kind && STYLE[kind]
            return (
              <g key={label}>
                {s ? (
                  <rect x={x} y={LEGEND_Y - 6} width={21} height={12} rx={2} fill={s.fill} stroke={s.stroke} strokeDasharray={s.dash} />
                ) : (
                  <line x1={x} y1={LEGEND_Y} x2={x + 21} y2={LEGEND_Y} stroke="rgba(255,255,255,0.4)" strokeDasharray="2 3" />
                )}
                <text x={x + 28} y={LEGEND_Y} dy="0.35em" fontSize={11} fill="rgba(255,255,255,0.5)">
                  {label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </Active.Provider>
  )
}

export default function FlowChart() {
  const [ref, inView] = useInView<HTMLDivElement>()

  return (
    <section
      aria-labelledby="flowchart-title"
      className="@container relative isolate overflow-hidden bg-black px-6 py-20 break-keep text-white sm:px-12 sm:py-28 lg:px-[8.5cqw] lg:py-[7cqw]"
    >
      <SectionIntro
        id="flowchart-title"
        title="Flow Chart"
        lead={
          <span className="font-bold">
            첫 화면부터 정산 완료까지,
            <br />
            모든 화면의 흐름을 한 장에
          </span>
        }
        body={[
          '스플래시와 온보딩을 거쳐 영수증 스캔, N차 통합, 정산방 생성까지는',
          '결제자의 흐름으로 진행됩니다. QR 초대를 기점으로 참여자가 차수 선택과',
          '금액 조정을 마치고 대기 화면에 합류하면, 최종 입력과 함께',
          '자동 정산이 실행되어 하나의 결과로 공유됩니다.',
        ]}
      />

      <div className="-mx-6 mt-14 overflow-x-auto px-6 sm:-mx-12 sm:px-12 lg:mx-0 lg:mt-[5cqw] lg:overflow-visible lg:px-0">
        <div ref={ref} className="min-w-[880px] lg:min-w-0">
          <Diagram inView={inView} />
        </div>
      </div>
    </section>
  )
}
