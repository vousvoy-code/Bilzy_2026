import type { ReactNode } from 'react'
import { SPARKLE_PATH } from './Decor.tsx'
import DetailHeading from './DetailHeading.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 08 Branding: the app icon, the wordmark and three brand keywords, then the
// planet character's growth from Lv.1 to MAX as a staggered static card gallery. Every level is
// the same character artwork with the props it has collected along the way (a receipt, the round
// chips, friends, coins, a crown), drawn in SVG here.

const KEYWORDS = [
  { en: 'Friendly', kr: '친근함', copy: '돈 이야기도 모임의 일부처럼 편하게' },
  { en: 'Clear', kr: '투명함', copy: '누가 무엇을 얼마나, 한눈에 보이게' },
  { en: 'Light', kr: '가벼움', copy: '스캔 한 번, 정산은 자리에서 끝나게' },
]

type Level = { lv: string; kr: string; en: string; size: string; glow: number; props: ReactNode }

const LEVELS: Level[] = [
  { lv: 'Lv.1', kr: '첫 정산', en: 'First Split', size: 'w-[40%]', glow: 0.14, props: null },
  {
    lv: 'Lv.2',
    kr: '영수증 수집가',
    en: 'Receipt Keeper',
    size: 'w-[44%]',
    glow: 0.18,
    props: <Receipt className="right-[14%] bottom-[16%] w-[17%] rotate-[14deg]" />,
  },
  {
    lv: 'Lv.3',
    kr: 'N차 탐험가',
    en: 'Round Explorer',
    size: 'w-[47%]',
    glow: 0.22,
    props: (
      <>
        <Receipt className="right-[12%] bottom-[14%] w-[15%] rotate-[14deg]" />
        <RoundChips className="top-[14%] left-[10%] w-[34%] -rotate-[8deg]" />
      </>
    ),
  },
  {
    lv: 'Lv.4',
    kr: '모임 메이트',
    en: 'Party Mate',
    size: 'w-[48%]',
    glow: 0.26,
    props: (
      <>
        <Buddy className="top-[16%] right-[14%] w-[15%]" />
        <Buddy className="bottom-[16%] left-[12%] w-[12%]" />
        <Buddy className="right-[10%] bottom-[22%] w-[10%]" />
        <RoundChips className="top-[12%] left-[8%] w-[30%] -rotate-[8deg]" />
      </>
    ),
  },
  {
    lv: 'Lv.5',
    kr: '정산 마스터',
    en: 'Settle Master',
    size: 'w-[50%]',
    glow: 0.3,
    props: (
      <>
        <Coins className="right-[9%] bottom-[12%] w-[22%]" />
        <Receipt className="bottom-[14%] left-[12%] w-[14%] -rotate-[12deg]" />
        <Buddy className="top-[14%] right-[14%] w-[13%]" />
        <Buddy className="top-[20%] left-[12%] w-[10%]" />
      </>
    ),
  },
  {
    lv: 'Lv.6',
    kr: '모임의 별',
    en: 'Gathering Star · MAX',
    size: 'w-[52%]',
    glow: 0.4,
    props: (
      <>
        <Crown className="top-[9%] left-1/2 w-[22%] -translate-x-1/2" />
        <Coins className="right-[8%] bottom-[11%] w-[20%]" />
        <Buddy className="bottom-[14%] left-[10%] w-[13%]" />
        <Sparkle className="top-[22%] left-[16%] w-[6%]" />
        <Sparkle className="top-[30%] right-[14%] w-[8%]" />
        <Sparkle className="right-[30%] bottom-[10%] w-[4%]" />
      </>
    ),
  },
]

export default function DetailBranding() {
  return (
    <section aria-labelledby="bilzy-branding-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_35%_at_15%_0%,rgba(63,191,82,0.16),transparent_70%),radial-gradient(ellipse_50%_30%_at_60%_78%,rgba(63,191,82,0.12),transparent_70%)]"
      />
      <Gradients />
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-branding-title"
          index="08"
          eyebrow="브랜딩"
          title="Branding"
          lead={
            <>
              모임의 마지막 순간까지 즐겁게,
              <br />
              <span style={{ color: GREEN }}>정산은 가볍게</span>
            </>
          }
          body="빌지는 계산을 대신하는 도구를 넘어, 모임의 끝까지 함께하는 친구가 되고자 했어요. 동그란 행성 캐릭터와 부드러운 입체 워드마크로 돈 이야기의 긴장을 풀고, 신뢰감 있는 그린으로 정산의 투명함을 표현했어요."
          en="More than a calculator: a friend that stays until the end of the night. A round planet character and a soft 3D wordmark ease the tension of talking money, while a trustworthy green speaks for a transparent settlement."
        />

        {/* Identity: app icon, wordmark, keywords */}
        <div className="mt-16 grid gap-4 sm:mt-20 md:grid-cols-12">
          <div className={`${CARD} p-7 md:col-span-4 lg:col-span-3`}>
            <Label>App Icon</Label>
            <div className="flex justify-center py-6">
              <div className="relative flex aspect-square w-36 items-center justify-center overflow-hidden rounded-[28%] border border-white/10 bg-[radial-gradient(circle_at_50%_30%,#1C2A20,#070908_75%)] shadow-[0_0_60px_-12px_rgba(106,219,116,0.5)]">
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(106,219,116,0.35),transparent_60%)]" />
                <img src="/bilzy-character.png" alt="빌지 앱 아이콘: 고리를 두른 초록 행성 캐릭터" className="relative w-[72%]" draggable={false} />
              </div>
            </div>
          </div>

          <div className={`${CARD} relative overflow-hidden p-7 md:col-span-8 lg:col-span-5`}>
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_60%,rgba(140,130,255,0.14),transparent_70%)]" />
            <Label>Logo</Label>
            <div className="relative flex items-center justify-center py-8">
              <img src="/bilzy-wordmark.webp" alt="Bilzy 워드마크" width={1514} height={589} className="w-[min(80%,360px)]" draggable={false} />
            </div>
          </div>

          <div className={`${CARD} p-7 md:col-span-12 lg:col-span-4`}>
            <Label>Brand Keywords</Label>
            <ul className="divide-y divide-white/[0.06]">
              {KEYWORDS.map((k) => (
                <li key={k.en} className="flex items-baseline gap-4 py-4 first:pt-1 last:pb-0">
                  <span className="font-montserrat w-20 shrink-0 text-base font-medium" style={{ color: GREEN }}>
                    {k.en}
                  </span>
                  <span className="font-kr text-sm text-white/55">
                    <span className="mr-2 font-bold text-white/90">{k.kr}</span>
                    {k.copy}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Character */}
        <div className="mt-24 grid gap-6 border-t border-white/10 pt-8 sm:mt-32 md:grid-cols-12 md:pt-10">
          <div className="md:col-span-4">
            <p className="font-montserrat text-base font-semibold">Character</p>
            <p className="font-kr mt-2 text-[13px] text-white/40">캐릭터 성장 단계</p>
          </div>
          <div className="md:col-span-8">
            <p className="font-kr text-sm leading-[1.9] text-white/70 sm:text-[15px]">
              빌지 캐릭터는 모임이라는 작은 우주를 도는 행성이에요. 정산을 함께할수록 영수증과 차수, 친구와 코인을 하나씩
              모으며 성장하고, 마지막에는 모임을 빛내는 별이 돼요.
            </p>
            <p className="font-montserrat mt-3 text-xs leading-relaxed text-white/30">
              A planet orbiting the small universe of a get-together. With every settlement it collects receipts, rounds,
              friends and coins, until it becomes the star of the night.
            </p>
          </div>
        </div>

        <ol className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {LEVELS.map((l, i) => (
            <li key={l.lv} className={i === 3 ? 'lg:col-start-2' : ''}>
              <div
                aria-hidden="true"
                className={`${CARD} relative aspect-square overflow-hidden`}
                style={{ backgroundImage: `radial-gradient(circle at 50% 55%, rgba(106,219,116,${l.glow}), transparent 62%)` }}
              >
                <img
                  src="/bilzy-character.png"
                  alt=""
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_16px_28px_rgba(106,219,116,0.35)] ${l.size}`}
                  draggable={false}
                />
                {l.props}
              </div>
              <p className="font-kr mt-4 text-center text-[13px] text-white/80">
                <span className="font-montserrat mr-1.5" style={{ color: GREEN }}>
                  {l.lv}
                </span>
                {l.kr}
              </p>
              <p className="font-montserrat mt-1 text-center text-[11px] text-white/35">{l.en}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <p className="font-montserrat text-xs text-white/45">{children}</p>
}

/* ── Character props ────────────────────────────────────────────────────────────────────────── */

/** Shared gradients for the props, defined once for the whole section. */
function Gradients() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="brand-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1FFF2" />
          <stop offset="1" stopColor="#AFCDB3" />
        </linearGradient>
        <linearGradient id="brand-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D7FBD9" />
          <stop offset="0.5" stopColor="#6ADB74" />
          <stop offset="1" stopColor="#2E9E46" />
        </linearGradient>
        <radialGradient id="brand-sphere" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E9FFEB" />
          <stop offset="0.5" stopColor="#6ADB74" />
          <stop offset="1" stopColor="#1C7A30" />
        </radialGradient>
        <linearGradient id="brand-coin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3FFF4" />
          <stop offset="1" stopColor="#8FEA97" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Prop({ className, viewBox, children }: { className: string; viewBox: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} className={`absolute overflow-visible drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)] ${className}`}>
      {children}
    </svg>
  )
}

function Receipt({ className }: { className: string }) {
  return (
    <Prop className={className} viewBox="0 0 40 52">
      <path d="M2 2h36v44l-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3-4.5 3-4.5-3z" fill="url(#brand-paper)" />
      <rect x="8" y="9" width="16" height="3.5" rx="1.75" fill="#1F2A22" />
      <rect x="8" y="18" width="24" height="2.5" rx="1.25" fill="#5E7463" />
      <rect x="8" y="24" width="18" height="2.5" rx="1.25" fill="#5E7463" />
      <rect x="20" y="34" width="12" height="4" rx="2" fill="#2E9E46" />
    </Prop>
  )
}

function RoundChips({ className }: { className: string }) {
  return (
    <Prop className={`${className} font-kr`} viewBox="0 0 90 22">
      {['1차', '2차', '3차'].map((t, i) => (
        <g key={t} transform={`translate(${i * 30} 0)`}>
          <rect width="26" height="16" rx="8" fill={i === 2 ? 'url(#brand-green)' : '#1F2622'} stroke={GREEN} strokeOpacity="0.6" />
          <text x="13" y="11.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={i === 2 ? '#04160A' : '#8FEA97'}>
            {t}
          </text>
        </g>
      ))}
    </Prop>
  )
}

/** A tiny friend: a small green planet with eyes. */
function Buddy({ className }: { className: string }) {
  return (
    <Prop className={className} viewBox="0 0 30 30">
      <circle cx="15" cy="15" r="13" fill="url(#brand-sphere)" />
      <ellipse cx="11.5" cy="14" rx="1.6" ry="2.6" fill="#0B3016" />
      <ellipse cx="18.5" cy="14" rx="1.6" ry="2.6" fill="#0B3016" />
    </Prop>
  )
}

function Coins({ className }: { className: string }) {
  const coin = (y: number) => (
    <g key={y}>
      <ellipse cx="24" cy={y + 4} rx="20" ry="7" fill="#2E9E46" />
      <ellipse cx="24" cy={y} rx="20" ry="7" fill="url(#brand-coin)" stroke="#3FBF52" strokeWidth="1" />
    </g>
  )
  return (
    <Prop className={className} viewBox="0 0 48 44">
      {[34, 26, 18].map(coin)}
      <text x="24" y="21.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1C7A30">
        ₩
      </text>
    </Prop>
  )
}

function Crown({ className }: { className: string }) {
  return (
    <Prop className={className} viewBox="0 0 48 32">
      <path d="M4 26L2 8l11 8 11-14 11 14 11-8-2 18z" fill="url(#brand-green)" stroke="#E9FFEB" strokeOpacity="0.6" strokeLinejoin="round" />
      <rect x="4" y="25" width="40" height="5" rx="2.5" fill="#2E9E46" />
      <circle cx="24" cy="17" r="3" fill="#E9FFEB" />
    </Prop>
  )
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 10 10" className={`absolute fill-[#B8F5BE] drop-shadow-[0_0_6px_rgba(106,219,116,0.9)] ${className}`}>
      <path d={SPARKLE_PATH} />
    </svg>
  )
}
