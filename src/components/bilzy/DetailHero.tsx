import IPhone from './IPhone.tsx'
import { GREEN } from './theme.ts'

// Bilzy detail page hero, after the fintech reference: an oversized green display line cropped by
// both page edges, a large green orb on hairline crosshairs, the project meta beneath it, then two
// upright phones over a second glow. Fully static.

const PHONES = [
  {
    src: '/home.png',
    alt: '홈 화면: 오늘 모임 정산, 자리에서 바로 끝내요 — 정산 시작하기(영수증 스캔), 정산 참여하기(QR 스캔), 최근 정산 내역',
    offset: '',
  },
  {
    src: '/room-invite.png',
    alt: '정산방 초대 화면: QR코드를 스캔하여 정산방에 들어가세요 — 강남역 저녁 정산 QR코드와 카카오톡·QR코드 공유하기, 정산방 입장하기',
    offset: 'mt-[14%]',
  },
]

const ORB =
  'radial-gradient(circle at 66% 42%, #C9F7CD 0%, #7FE389 11%, #3BAF52 28%, #146B30 48%, #07240F 70%, #020703 100%)'

export default function DetailHero() {
  return (
    <section aria-labelledby="bilzy-detail-title" className="relative isolate overflow-hidden bg-black text-white">
      {/* Display line, wider than the page and centred so both edges crop it */}
      <p
        aria-hidden="true"
        className="font-montserrat relative z-10 left-1/2 w-max -translate-x-1/2 pt-24 text-[15vw] leading-[0.85] font-semibold tracking-[-0.05em] whitespace-nowrap select-none sm:pt-28"
        style={{ color: GREEN }}
      >
        Social Settlement
      </p>

      {/* Orb stage, with crosshairs and faint outline rings running across the full width */}
      <div className="relative -mt-[6vw]">
        <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-white/[0.07]" />
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-white/[0.07]" />
        <div
          aria-hidden="true"
          className="absolute top-[12%] -left-[34%] aspect-square w-[60%] rounded-full border border-white/[0.07] sm:-left-[22%] sm:w-[42%]"
        />
        <div
          aria-hidden="true"
          className="absolute top-[12%] -right-[34%] aspect-square w-[60%] rounded-full border border-white/[0.07] sm:-right-[22%] sm:w-[42%]"
        />

        {/* The orb's outer glow, as a gradient box rather than a box-shadow, so the blurred phone
            glow layers below can't clip it into a straight edge */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 aspect-square w-[min(150vw,1100px)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(106,219,116,0.2),rgba(106,219,116,0.07)_80%,transparent)] sm:w-[min(108vw,1100px)]"
        />
        <div
          aria-hidden="true"
          className="relative mx-auto aspect-square w-[min(112vw,820px)] rounded-full border border-white/[0.08] sm:w-[min(80vw,820px)]"
          style={{ background: ORB, boxShadow: 'inset 0 -80px 140px rgba(0,0,0,0.65)' }}
        >
          {/* Concentric rings on the orb's shaded side */}
          {[38, 26, 14].map((s) => (
            <span
              key={s}
              className="absolute top-1/2 left-[24%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]"
              style={{ width: `${s}%` }}
            />
          ))}
        </div>
      </div>

      {/* Project meta */}
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-6 pt-12 sm:-mt-44 sm:grid-cols-3 sm:items-end sm:px-12 sm:pt-0 lg:px-16">
        <div className="break-keep">
          <p className="font-montserrat text-xs text-white/50">Bilzy</p>
          <h1 id="bilzy-detail-title" className="font-kr mt-5 text-[clamp(1.35rem,2.4vw,1.75rem)] leading-[1.45] font-bold tracking-[-0.02em]">
            빌지, N차 모임을 위한
            <br />
            소셜 정산 서비스
          </h1>
          <p className="font-kr mt-4 text-[13px] text-white/55">
            <span className="text-white/85">AI 영수증 인식</span> 기반의 모임 정산 플랫폼
          </p>
        </div>
        <div aria-hidden="true" className="hidden flex-col items-center gap-1 text-white/45 sm:flex">
          <span className="font-montserrat text-xs">Scroll</span>
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M3 6l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="font-montserrat text-xs text-white/50 sm:text-right">Fintech · Mobile App</p>
      </div>

      {/* Phones over a rising glow */}
      <div className="relative mx-auto mt-28 max-w-4xl px-6 pb-28 sm:mt-40 sm:px-12 sm:pb-40">
        {/* Glow, static, in three layers: a wide halo spreading out and down, the arch, and its
            pale crown. Every gradient fades to nothing inside its own box, and one shared mask on
            an oversized wrapper fades the whole light into the black, so no blur edge is clipped. */}
        <div
          aria-hidden="true"
          className="absolute -top-64 bottom-0 left-1/2 -z-10 w-[220vw] -translate-x-1/2 [mask-image:linear-gradient(to_bottom,transparent,black_16%,black_50%,transparent_90%)]"
        >
          <div className="absolute top-0 left-1/2 aspect-[1.05] w-[min(200vw,1320px)] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(74,222,128,0.34),rgba(34,150,70,0.17)_40%,rgba(10,50,25,0.06)_68%,transparent_88%)] blur-[70px]" />
          <div className="absolute top-60 left-1/2 aspect-square w-[min(124vw,740px)] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(170,240,176,0.8),rgba(106,219,116,0.6)_48%,rgba(59,175,82,0.32)_72%,rgba(20,107,48,0.08)_90%,transparent_100%)] blur-[28px]" />
          <div className="absolute top-64 left-1/2 aspect-[1.7] w-[min(84vw,500px)] -translate-x-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(235,255,237,0.6),rgba(184,245,190,0.2)_55%,transparent_100%)] blur-2xl" />
        </div>
        <div className="flex items-start justify-center gap-5 pt-[26%] sm:gap-10 sm:pt-44">
          {PHONES.map((p) => (
            <div key={p.src} className={`w-[44%] max-w-[260px] ${p.offset}`}>
              <IPhone>
                <img src={p.src} alt={p.alt} className="absolute inset-x-0 top-0 w-full" draggable={false} />
              </IPhone>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
