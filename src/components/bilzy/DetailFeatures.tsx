import type { ReactNode } from 'react'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 05 Core Features, after the reference's keyword cards: a staggered two-column
// grid where the heading takes the top of the left column. Each tall card carries an English title
// with its Korean name, one compact static green object and a one-line description.

type Feature = { title: ReactNode; kr: string; copy: string; art: ReactNode }

const FEATURES: Feature[] = [
  {
    title: (
      <>
        OCR Receipt
        <br />
        Scan
      </>
    ),
    kr: '영수증 OCR 인식',
    copy: '영수증을 찍으면 AI가 메뉴·수량·금액을 읽어 바로 정리해요.',
    art: <OcrArt />,
  },
  {
    title: (
      <>
        Multi-round
        <br />
        Bundling
      </>
    ),
    kr: 'N차 영수증 통합',
    copy: '2차, 3차 영수증을 이어 담아 하나의 정산으로 합쳐요.',
    art: <RoundsArt />,
  },
  {
    title: (
      <>
        QR Room
        <br />
        Invitation
      </>
    ),
    kr: 'QR 정산방 초대',
    copy: 'QR코드나 카카오톡 링크 하나로 참여자를 정산방에 불러요.',
    art: <QrArt />,
  },
  {
    title: (
      <>
        Headcount
        <br />
        Setup
      </>
    ),
    kr: '정산 인원 설정',
    copy: '나눌 인원만 정하면 1/N 금액이 바로 계산돼요.',
    art: <HeadcountArt />,
  },
  {
    title: (
      <>
        Personal Share
        <br />
        Adjustment
      </>
    ),
    kr: '개인별 금액 조정',
    copy: '먹지 않은 메뉴는 빼고, 차수별 내 몫만 정확히 내요.',
    art: <ShareArt />,
  },
]

/** Soft green bloom under each object; static. */
const ART = 'w-[min(86%,380px)]overflow-visible drop-shadow-[0_24px_48px_rgba(106,219,116,0.22)]'

function FeatureCard({ n, f, order }: { n: number; f: Feature; order: string }) {
  return (
    <article
      className={`${CARD} relative flex aspect-[4/5] flex-col overflow-hidden p-7 sm:p-8 md:aspect-[7/10] ${order}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_62%,rgba(63,191,82,0.13),transparent_70%)]"
      />
      <header className="relative flex items-start justify-between gap-4">
        <div>
          <h3 className="font-montserrat text-[clamp(1.2rem,1.7vw,1.45rem)] leading-[1.3] font-medium tracking-[-0.01em]">
            {f.title}
          </h3>
          <p className="font-kr mt-3 text-xs text-white/40">{f.kr}</p>
        </div>
        <span className="font-montserrat text-xs tabular-nums" style={{ color: GREEN }}>
          {String(n).padStart(2, '0')}
        </span>
      </header>
      <div aria-hidden="true" className="relative flex flex-1 items-center justify-center py-6">
        {f.art}
      </div>
      <p className="font-kr relative text-sm leading-[1.75] text-white/55">{f.copy}</p>
    </article>
  )
}

export default function DetailFeatures() {
  // Desktop: two staggered columns (heading, 02, 04 | 01, 03, 05). Below md the columns dissolve
  // (`contents`) and `order` puts everything back in reading order: heading, 01 … 05.
  const col = 'max-md:contents md:flex md:flex-1 md:flex-col md:gap-4'
  const card = (i: number, order: string) => <FeatureCard n={i + 1} f={FEATURES[i]} order={order} />
  return (
    <section aria-labelledby="bilzy-features-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row">
        <div className={col}>
          <header className="order-0 flex flex-col pb-8 md:aspect-square md:pr-8 md:pb-0">
            <p className="font-kr flex items-center gap-3 text-xs text-white/45 sm:text-[13px]">
              <span className="font-montserrat tabular-nums" style={{ color: GREEN }}>
                05
              </span>
              <span aria-hidden="true" className="h-px w-8 bg-white/20" />
              핵심 기능
            </p>
            <h2
              id="bilzy-features-title"
              className="font-montserrat mt-8 text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.03em]"
            >
              Core Features
            </h2>
            <p className="font-kr mt-8 text-[clamp(1.15rem,1.8vw,1.4rem)] leading-[1.5] font-bold tracking-[-0.01em]">
              N차 모임 정산에 필요한 모든 과정을
              <br />
              <span style={{ color: GREEN }}>하나의 흐름</span>으로 담았어요
            </p>
            <p className="font-kr mt-5 max-w-md text-sm leading-[1.9] text-white/50">
              영수증 스캔부터 각자의 최종 금액 확인까지, <span className="text-white/85">다섯 가지 기능</span>이 하나의
              정산 흐름으로 이어져요.
            </p>
          </header>
          {card(1, 'max-md:order-2')}
          {card(3, 'max-md:order-4')}
        </div>
        <div className={col}>
          {card(0, 'max-md:order-1')}
          {card(2, 'max-md:order-3')}
          {card(4, 'max-md:order-5')}
        </div>
      </div>
    </section>
  )
}

/* ── Static objects ─────────────────────────────────────────────────────────────────────────── */

/** A receipt inside scan-frame corners, crossed by a green scan beam. */
function OcrArt() {
  const lines = [66, 80, 94, 108]
  return (
    <svg viewBox="0 0 240 200" className={ART}>
      <defs>
        <linearGradient id="ocr-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1FFF2" />
          <stop offset="1" stopColor="#AFCDB3" />
        </linearGradient>
        <linearGradient id="ocr-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#6ADB74" stopOpacity="0" />
          <stop offset="0.5" stopColor="#B8F5BE" />
          <stop offset="1" stopColor="#6ADB74" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ocr-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ADB74" stopOpacity="0" />
          <stop offset="1" stopColor="#6ADB74" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 120 100)">
        <path
          d="M80 28h80v134l-10 6-10-6-10 6-10-6-10 6-10-6-10 6-10-6z"
          fill="url(#ocr-paper)"
        />
        <rect x="92" y="42" width="44" height="7" rx="3.5" fill="#1F2A22" />
        {lines.map((y) => (
          <g key={y} fill="#5E7463">
            <rect x="92" y={y} width="34" height="5" rx="2.5" />
            <rect x="130" y={y} width="18" height="5" rx="2.5" />
          </g>
        ))}
        <rect x="92" y="130" width="56" height="2" rx="1" fill="#5E7463" opacity="0.5" />
        <rect x="118" y="140" width="30" height="8" rx="4" fill="#2E9E46" />
      </g>
      <rect x="54" y="74" width="132" height="24" fill="url(#ocr-haze)" />
      <rect x="50" y="97" width="140" height="3" rx="1.5" fill="url(#ocr-beam)" />
      <path
        d="M56 38V22h16M184 38V22h-16M56 162v16h16M184 162v16h-16"
        fill="none"
        stroke={GREEN}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Three receipts fanned out, the front one carrying the bundled total. */
function RoundsArt() {
  return (
    <svg viewBox="0 0 240 200" className={`${ART} font-kr`}>
      <defs>
        <linearGradient id="rounds-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B8F5BE" />
          <stop offset="0.45" stopColor="#6ADB74" />
          <stop offset="1" stopColor="#2E9E46" />
        </linearGradient>
        <linearGradient id="rounds-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A302C" />
          <stop offset="1" stopColor="#151816" />
        </linearGradient>
      </defs>
      {[
        { label: '1차', r: -18 },
        { label: '2차', r: -6 },
      ].map((c) => (
        <g key={c.label} transform={`rotate(${c.r} 120 190)`}>
          <rect x="74" y="36" width="92" height="124" rx="14" fill="url(#rounds-back)" stroke="#FFFFFF" strokeOpacity="0.12" />
          <text x="86" y="58" fontSize="11" fill="#FFFFFF" fillOpacity="0.55">
            {c.label}
          </text>
          <rect x="86" y="70" width="44" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.12" />
          <rect x="86" y="82" width="30" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.12" />
        </g>
      ))}
      <g transform="rotate(9 120 190)">
        <rect x="74" y="36" width="92" height="124" rx="14" fill="url(#rounds-front)" />
        <text x="86" y="58" fontSize="11" fontWeight="700" fill="#04160A" fillOpacity="0.7">
          1·2·3차
        </text>
        <text x="86" y="126" fontSize="10" fill="#04160A" fillOpacity="0.6">
          정산 1건
        </text>
        <text x="86" y="145" fontSize="15" fontWeight="700" fill="#04160A">
          542,500
        </text>
      </g>
    </svg>
  )
}

// A decorative QR-style mark (not a scannable code): three finder squares plus a fixed scatter of
// modules on a 21 × 21 grid.
const QR_MODULES = Array.from({ length: 21 * 21 }, (_, i) => i).filter((i) => {
  const x = i % 21
  const y = Math.floor(i / 21)
  const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)
  return !inFinder && (x * 7 + y * 13 + ((x * y) % 5)) % 3 === 0
})

/** A glowing QR tile with a share bubble tucked behind its corner. */
function QrArt() {
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.4} fill="#DFFFE2" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={1} fill="#0D120E" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.6} fill={GREEN} />
    </g>
  )
  return (
    <svg viewBox="0 0 240 200" className={ART}>
      <defs>
        <linearGradient id="qr-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1C241E" />
          <stop offset="1" stopColor="#0A0D0B" />
        </linearGradient>
        <linearGradient id="qr-bubble" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B8F5BE" />
          <stop offset="1" stopColor="#3FBF52" />
        </linearGradient>
      </defs>
      <g transform="translate(150 34)">
        <path d="M0 18a18 18 0 0 1 18-18h26a18 18 0 0 1 18 18v8a18 18 0 0 1-18 18H22l-12 10 2-11A18 18 0 0 1 0 26z" fill="url(#qr-bubble)" />
        <circle cx="20" cy="22" r="3" fill="#04160A" />
        <circle cx="31" cy="22" r="3" fill="#04160A" />
        <circle cx="42" cy="22" r="3" fill="#04160A" />
      </g>
      <rect x="62" y="40" width="116" height="116" rx="22" fill="url(#qr-tile)" stroke={GREEN} strokeOpacity="0.55" strokeWidth="1.5" />
      <g transform="translate(76 54) scale(4.1)">
        {QR_MODULES.map((i) => (
          <rect key={i} x={i % 21} y={Math.floor(i / 21)} width={0.86} height={0.86} rx={0.2} fill="#DFFFE2" fillOpacity="0.85" />
        ))}
        {[finder(0, 0), finder(14, 0), finder(0, 14)]}
      </g>
    </svg>
  )
}

/** Six members on an orbit around the headcount. */
function HeadcountArt() {
  const cx = 120
  const cy = 104
  const at = (deg: number) => {
    const t = (deg * Math.PI) / 180
    return { x: cx + 100 * Math.cos(t), y: cy + 34 * Math.sin(t), back: Math.sin(t) < 0 }
  }
  const members = [174, 240, 300, 8, 60, 120].map(at)
  const avatar = (m: { x: number; y: number; back: boolean }, i: number) => (
    <circle key={i} cx={m.x} cy={m.y} r={m.back ? 8 : 10} fill="url(#hc-member)" opacity={m.back ? 0.55 : 1} />
  )
  return (
    <svg viewBox="0 0 240 200" className={`${ART} font-montserrat`}>
      <defs>
        <radialGradient id="hc-member" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E9FFEB" />
          <stop offset="0.5" stopColor="#6ADB74" />
          <stop offset="1" stopColor="#1C7A30" />
        </radialGradient>
        <radialGradient id="hc-core" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#E9FFEB" />
          <stop offset="0.4" stopColor="#8FEA97" />
          <stop offset="1" stopColor="#2E9E46" />
        </radialGradient>
      </defs>
      {members.filter((m) => m.back).map(avatar)}
      <ellipse cx={cx} cy={cy} rx="100" ry="34" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" />
      <ellipse cx={cx} cy={cy} rx="62" ry="21" fill="none" stroke="#FFFFFF" strokeOpacity="0.08" />
      <circle cx={cx} cy={cy - 10} r="34" fill="url(#hc-core)" />
      <text x={cx} y={cy + 3} textAnchor="middle" fontSize="34" fontWeight="600" fill="#04160A">
        6
      </text>
      {members.filter((m) => !m.back).map(avatar)}
    </svg>
  )
}

/** A split ring with one share lifted out in green — my portion of the bill. */
function ShareArt() {
  const cx = 120
  const cy = 100
  const r = 62
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => {
      const t = ((a - 90) * Math.PI) / 180
      return `${cx + r * Math.cos(t)} ${cy + r * Math.sin(t)}`
    }
    return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`
  }
  // Six shares; mine (63°–117°, centred on 3 o'clock) is lifted outwards to the right.
  const segments = Array.from({ length: 6 }, (_, i) => ({ a0: i * 60 + 3, a1: i * 60 + 57, mine: i === 1 }))
  return (
    <svg viewBox="0 0 240 200" className={`${ART} font-kr`}>
      <defs>
        <linearGradient id="share-mine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B8F5BE" />
          <stop offset="1" stopColor="#3FBF52" />
        </linearGradient>
      </defs>
      {segments.map((s) => (
        <path
          key={s.a0}
          d={arc(s.a0, s.a1)}
          fill="none"
          strokeWidth="24"
          stroke={s.mine ? 'url(#share-mine)' : '#2A302C'}
          transform={s.mine ? 'translate(12 0)' : undefined}
        />
      ))}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="11" fill="#FFFFFF" fillOpacity="0.5">
        내 몫
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>
        93,925원
      </text>
      <g transform="translate(176 150)">
        <rect width="54" height="22" rx="11" fill="#6ADB74" fillOpacity="0.14" stroke={GREEN} strokeOpacity="0.5" />
        <text x="27" y="15" textAnchor="middle" fontSize="10" fill="#8FEA97">
          −7,500
        </text>
      </g>
    </svg>
  )
}
