import IPhone from './IPhone.tsx'
import { CARD, GREEN, SECTION } from './theme.ts'

// Bilzy detail page overview, after the reference's editorial grid: an "Overview" label beside the
// headline and body, then key features and a wide showcase card of three app screens.

const BODY = [
  'Bilzy는 모임의 결제부터 정산까지 한 곳에서 끝내는 소셜 정산 플랫폼이에요.',
  '영수증을 찍으면 AI가 메뉴와 금액을 읽어 정리하고, 1차·2차·3차마다 참여한 사람만 골라 금액을 나눠요.',
  '먹지 않은 메뉴는 빼고 송금 계좌까지 한 번에 공유해, 누구도 계산기를 꺼낼 필요 없는 정산 경험을 만들어요.',
]

const KEY_FEATURES = [
  'AI OCR로 영수증의 메뉴·수량·금액을 자동 인식',
  '1·2·3차 영수증을 하나의 정산으로 통합',
  '메뉴 제외와 개인별 금액 조정으로 투명한 1/N',
]

const SCREENS = [
  { src: '/ocr-result.png', alt: 'OCR 결과 화면: 1차 영수증 내역 8개 품목, 합계 310,000원', offset: 'mt-[9%]' },
  { src: '/multi-receipts.png', alt: '영수증 목록 화면: 1차 정담 한식당, 2차 노원 포차, 3차 노원 노래방 — 영수증 총 3건', offset: '' },
  { src: '/settlement-result.png', alt: '정산 결과 화면: 5월 정기 회식 총 542,500원, 참여자별 차수 금액과 제외 메뉴', offset: 'mt-[9%]' },
]

export default function DetailOverview() {
  return (
    <section aria-labelledby="bilzy-overview-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-12">
          <h2 id="bilzy-overview-title" className="font-montserrat text-base font-semibold md:col-span-4">
            Overview
          </h2>
          <div className="md:col-span-8">
            <p className="font-kr text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.45] font-bold tracking-[-0.02em]">
              흩어진 영수증과 복잡한 계산을,
              <br />
              스캔 한 번으로 <span style={{ color: GREEN }}>깔끔하게 나눠요</span>
            </p>
            <div className="font-kr mt-8 space-y-3 text-[15px] leading-[1.9] text-white/55 sm:text-base">
              {BODY.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-12 md:gap-8">
          <h3 className="font-montserrat text-base font-semibold md:col-span-4">Key Features</h3>
          <ul className="font-kr space-y-3 text-[15px] text-white/85 md:col-span-8 sm:text-base">
            {KEY_FEATURES.map((f, i) => (
              <li key={f} className="flex gap-4">
                <span className="font-montserrat w-6 shrink-0 text-sm tabular-nums" style={{ color: GREEN }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {f}
              </li>
            ))}
          </ul>

          {/* Showcase: three screens rising from the bottom edge of a dark card */}
          <div
            className={`${CARD} relative mt-6 aspect-[4/3] overflow-hidden sm:aspect-[16/10] md:col-span-8 md:col-start-5`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(63,191,82,0.35),transparent_70%)]"
            />
            <div className="relative flex h-full items-start justify-center gap-[4%] pt-[9%]">
              {SCREENS.map((s) => (
                <div key={s.src} className={`w-[27%] ${s.offset}`}>
                  <IPhone>
                    <img src={s.src} alt={s.alt} className="absolute inset-x-0 top-0 w-full" draggable={false} />
                  </IPhone>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
