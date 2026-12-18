import type { CSSProperties, ReactNode } from 'react'
import DetailHeading from './DetailHeading.tsx'
import IPhone from './IPhone.tsx'
import { GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 10 Screens: the app walked through screen by screen, in nine chapters after
// the 10MM case-study layout. Each chapter opens with a gradient chapter title, a bold headline and
// Korean/English copy, then shows the real screens in phone mock-ups with captions, label pointers
// or small feature cards. All static. Pointers and cards sit beside the phones from lg up and fall
// into a plain list below them on smaller screens.

/* ── Shared pieces ──────────────────────────────────────────────────────────────────────────── */

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const ICON: Record<string, string> = {
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',
  retry: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4',
  receipt: 'M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4',
  chat: 'M12 4c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-.8 0-1.6-.1-2.3-.3L5.5 19.5l1-3.4C4.6 14.9 3.5 13 3.5 10.8 3.5 7 7.3 4 12 4z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z',
  users: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.2a3 3 0 0 1 0 5.6M18 13.8c2 .8 3 2.6 3 5.2',
  wallet: 'M4 7a2 2 0 0 1 2-2h12v4M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14.5h.01',
  minus: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8 12h8',
  check: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.5 12.5l2.5 2.5 4.5-5',
}

function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} {...stroke}>
      <path d={ICON[name]} />
    </svg>
  )
}

function ChapterHead({
  id,
  chapter,
  title,
  sub,
  en,
  center = false,
}: {
  id: string
  chapter: string
  title: ReactNode
  sub: ReactNode
  en: string
  center?: boolean
}) {
  return (
    <header className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p className="font-montserrat bg-gradient-to-r from-[#E9FFEB] via-[#8FEA97] to-[#3FBF52] bg-clip-text text-xl font-semibold text-transparent sm:text-2xl">
        {chapter}
      </p>
      <h3 id={id} className="font-kr mt-6 text-[clamp(1.75rem,4vw,3.1rem)] leading-[1.3] font-bold tracking-[-0.025em]">
        {title}
      </h3>
      <p className="font-kr mt-7 text-[15px] leading-[1.8] text-white/75 sm:text-base">{sub}</p>
      <p className="font-montserrat mt-3 text-xs leading-relaxed text-white/35 sm:text-sm">{en}</p>
    </header>
  )
}

/** A screen in the phone frame, with a Korean/English caption. `ratio` lengthens the frame to show a
 *  long screen whole. Children (markers, callouts) are laid over the frame alone, so their
 *  percentages exclude the caption. */
function Phone({
  src,
  alt,
  kr,
  en,
  className = '',
  ratio,
  children,
}: {
  src: string
  alt: string
  kr: string
  en: string
  className?: string
  ratio?: string
  children?: ReactNode
}) {
  return (
    <figure className={className}>
      <div className="relative">
        <IPhone ratio={ratio}>
          <img src={src} alt={alt} className="absolute inset-x-0 top-0 w-full" draggable={false} />
        </IPhone>
        {children}
      </div>
      <figcaption className="mt-5 text-center">
        <span className="font-kr block text-sm font-bold text-[#8FEA97]">{kr}</span>
        <span className="font-montserrat mt-0.5 block text-[11px] text-white/40">{en}</span>
      </figcaption>
    </figure>
  )
}

/** Small floating feature card. `place` positions it from lg up; below lg it sits in normal flow. */
function MiniCard({
  icon,
  label,
  children,
  place = '',
}: {
  icon: string
  label: string
  children: ReactNode
  place?: string
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border border-white/10 bg-[#111213]/90 px-5 py-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md ${place}`}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#6ADB74]/30 bg-[#6ADB74]/10 text-[#8FEA97]">
        <Icon name={icon} />
      </span>
      <span className="font-kr min-w-0">
        <span className="block text-[11px] text-white/40">{label}</span>
        <span className="mt-0.5 block text-[15px] font-medium whitespace-nowrap text-white/90">{children}</span>
      </span>
    </div>
  )
}

/** Annotation for the home screen: text with a dashed leader line and dot towards the phone (lg+). */
function Pointer({ side, n, title, children }: { side: 'left' | 'right'; n?: number; title: string; children: ReactNode }) {
  return (
    <div className={`flex items-center gap-3 ${side === 'right' ? 'lg:flex-row-reverse' : ''}`}>
      <div className={`min-w-0 lg:max-w-[15rem] ${side === 'left' ? 'lg:text-right' : ''}`}>
        <p
          className={`font-kr flex items-center gap-2 text-lg font-bold ${side === 'left' ? 'lg:flex-row-reverse' : ''}`}
          style={{ color: GREEN }}
        >
          {n !== undefined && (
            <span className="font-montserrat flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] text-[#04160A]">
              {n}
            </span>
          )}
          {title}
        </p>
        <p className="font-kr mt-2 text-[13px] leading-[1.7] text-white/55">{children}</p>
      </div>
      <span aria-hidden="true" className="hidden h-px flex-1 border-t border-dashed border-[#6ADB74]/40 lg:block" />
      <span aria-hidden="true" className="hidden size-2.5 shrink-0 rounded-full bg-[#6ADB74] ring-4 ring-[#6ADB74]/20 lg:block" />
    </div>
  )
}

/** Numbered callout anchored beside a phone frame at `y`% of its height, with a dashed leader line
 *  to the frame's edge. Rendered inside the frame wrapper, so the percentage is of the frame alone. */
function Callout({ side, n, title, y, copy }: { side: 'left' | 'right'; n: number; title: string; y: number; copy: string }) {
  const left = side === 'left'
  return (
    <div
      className={`absolute top-(--y) z-20 flex w-[20rem] -translate-y-1/2 items-center gap-3 ${
        left ? 'right-full mr-1' : 'left-full ml-1 flex-row-reverse'
      }`}
      style={{ '--y': `${y}%` } as CSSProperties}
    >
      <div className={`w-[12.5rem] shrink-0 ${left ? 'text-right' : ''}`}>
        <p className={`font-kr flex items-center gap-2 text-base font-bold ${left ? 'flex-row-reverse' : ''}`} style={{ color: GREEN }}>
          <span className="font-montserrat flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] text-[#04160A]">
            {n}
          </span>
          {title}
        </p>
        <p className="font-kr mt-1.5 text-[13px] leading-[1.65] text-white/55">{copy}</p>
      </div>
      <span aria-hidden="true" className="h-px flex-1 border-t border-dashed border-[#6ADB74]/45" />
      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-[#6ADB74] ring-4 ring-[#6ADB74]/20" />
    </div>
  )
}

/** Soft green light behind a chapter's phones. */
function Glow({ at }: { at: string }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10"
      style={{ background: `radial-gradient(ellipse 45% 35% at ${at}, rgba(63,191,82,0.2), rgba(22,101,52,0.06) 55%, transparent 75%)` }}
    />
  )
}

/* ── Chapters ───────────────────────────────────────────────────────────────────────────────── */

const ONBOARDING = [
  { src: '/onboarding-1.png', kr: '맞춤 정산', en: 'Tailored Split', alt: '온보딩 1: 영수증 스캔부터 맞춤 정산까지, Bilzy 하나면 충분해요!' },
  { src: '/onboarding-2.png', kr: 'AI 자동 정리', en: 'AI Parsing', alt: '온보딩 2: 일일이 입력하지 않아도, 정산이 쉬워져요 — 메뉴와 금액을 AI가 알아서 정리' },
  { src: '/onboarding-3.png', kr: '차수 선택', en: 'Pick Your Rounds', alt: '온보딩 3: 참여한 것만 골라서 한 번에 정산해요' },
  { src: '/onboarding-4.png', kr: '정산 끝', en: 'All Settled', alt: '온보딩 4: 모임이 끝났을 때, 정산도 끝!' },
]

function OnboardingHome() {
  return (
    <section aria-labelledby="screens-home-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="50% 72%" />
      <div className="mx-auto max-w-6xl">
        <ChapterHead
          id="screens-home-title"
          center
          chapter="Onboarding & Home"
          title={
            <>
              모임이 끝나는 그 자리에서,
              <br />
              정산까지 바로 시작해요
            </>
          }
          sub={
            <>
              네 장의 온보딩으로 빌지가 덜어주는 수고를 먼저 보여주고,
              <br className="hidden sm:block" /> 홈에서는 결제자와 참여자가 각자의 시작점을 바로 찾을 수 있어요.
            </>
          }
          en="Four onboarding cards show what Bilzy takes off your hands; on the home screen, the host and each participant find their own starting point right away."
        />

        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-x-5 gap-y-12 sm:mt-20 sm:grid-cols-4 sm:gap-x-6">
          {ONBOARDING.map((s) => (
            <Phone key={s.src} {...s} />
          ))}
        </div>

        <div className="mt-24 grid items-center gap-12 sm:mt-32 lg:grid-cols-[1fr_minmax(0,300px)_1fr] lg:gap-0">
          <div className="order-2 flex flex-col gap-10 lg:order-1 lg:gap-28">
            <Pointer side="left" title="정산 시작하기">
              결제자 카드 · 영수증을 스캔해
              <br className="hidden lg:block" /> 정산방을 만들어요
            </Pointer>
            <Pointer side="left" title="최근 정산 내역">
              지난 모임의 날짜, 인원, 금액을
              <br className="hidden lg:block" /> 홈에서 바로 다시 확인해요
            </Pointer>
          </div>
          <Phone
            src="/home.png"
            alt="홈 화면: 오늘 모임 정산, 자리에서 바로 끝내요 — 정산 시작하기(영수증 스캔으로 정산방 만들기), 정산 참여하기(QR 스캔으로 정산방 입장), 최근 정산 내역, 하단 탭 바"
            kr="홈"
            en="Home"
            className="order-1 mx-auto w-[min(70vw,300px)] lg:order-2"
          />
          <div className="order-3 flex flex-col gap-10 lg:gap-28">
            <Pointer side="right" title="정산 참여하기">
              참여자 카드 · QR을 스캔해
              <br className="hidden lg:block" /> 정산방에 바로 입장해요
            </Pointer>
            <Pointer side="right" title="하단 탭 바">
              홈 · 스캔 · 정산내역 · 마이페이지로
              <br className="hidden lg:block" /> 어디서든 한 번에 이동해요
            </Pointer>
          </div>
        </div>
      </div>
    </section>
  )
}

const SCAN = [
  { src: '/scan.png', kr: '영수증 스캔', en: 'Scan', alt: '스캔 화면: 정산해야 하는 영수증의 결제 정보가 나오게 찍어주세요, QR 스캔과 영수증 스캔 전환', offset: '' },
  { src: '/recognizing.png', kr: '영수증 인식', en: 'Recognizing', alt: '인식 중 화면: 영수증을 인식하는 중이에요, 인식·추출·확인 3단계 표시와 촬영 팁', offset: 'lg:mt-14' },
  { src: '/extract.png', kr: '정보 추출', en: 'Extracting', alt: '추출 중 화면: 영수증 정보를 추출하고 있어요, 두 번째 단계 진행', offset: 'lg:mt-7' },
  { src: '/ocr-result.png', kr: 'OCR 결과', en: 'Result', alt: 'OCR 결과 화면: 1차 영수증 8개 품목의 수량과 금액, 합계 310,000원, 추가 스캔하기와 완료하기 버튼', offset: 'lg:mt-20' },
]

function OcrScan() {
  return (
    <section aria-labelledby="screens-ocr-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="70% 65%" />
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <ChapterHead
            id="screens-ocr-title"
            chapter="OCR Receipt Scan"
            title={
              <>
                영수증을 찍기만 하면,
                <br />
                AI가 메뉴와 금액을 읽어요
              </>
            }
            sub="스캔 화면에서 영수증을 촬영하면 인식 → 추출 → 확인 세 단계가 진행 상황과 함께 표시되고, 결과는 품목·수량·금액 표로 정리돼 바로 고칠 수 있어요."
            en="Snap the receipt and three steps — recognise, extract, confirm — show their progress; the result lands as an editable table of items, quantities and prices."
          />
          <div className="flex flex-col gap-3 lg:pb-2">
            <MiniCard icon="bulb" label="TIP">
              밝은 곳에서 찍으면 인식률이 올라가요
            </MiniCard>
            <MiniCard icon="retry" label="인식 실패 시">
              다시 촬영하기 · 직접 입력할게요
            </MiniCard>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-12 sm:mt-20 lg:grid-cols-4 lg:gap-x-8">
          {SCAN.map(({ offset, ...s }) => (
            <Phone key={s.src} {...s} className={offset} />
          ))}
        </div>
      </div>
    </section>
  )
}

const ROUND_RECEIPTS = [
  { round: '1차', place: '정담 한식당', amount: '310,000원' },
  { round: '2차', place: '노원 포차', amount: '143,000원' },
  { round: '3차', place: '노원 노래방', amount: '89,500원' },
]

function Bundling() {
  return (
    <section aria-labelledby="screens-bundle-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="30% 50%" />
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
        {/* Phone stage with a large outline circle behind it */}
        <div className="relative order-2 lg:order-1">
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[min(100%,560px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08] bg-[radial-gradient(circle_at_50%_40%,rgba(106,219,116,0.12),transparent_65%)]"
          />
          <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-center lg:gap-0">
            <Phone
              src="/multi-receipts.png"
              alt="영수증 목록 화면: 1차 정담 한식당 310,000원, 2차 노원 포차 143,000원, 3차 노원 노래방 89,500원 — 영수증 총 3건, 영수증 저장하기와 정산 인원 설정하기 버튼"
              kr="영수증 목록"
              en="Receipt List"
              className="w-[min(70vw,280px)] shrink-0"
            />
            <ul className="flex w-full max-w-sm flex-col gap-3 lg:z-10 lg:-ml-14 lg:w-64">
              {ROUND_RECEIPTS.map((r) => (
                <li
                  key={r.round}
                  className="font-kr flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111213]/90 px-4 py-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
                >
                  <span className="rounded-md bg-[#6ADB74] px-2 py-0.5 text-[11px] font-bold text-[#04160A]">{r.round}</span>
                  <span className="flex-1 text-[13px] text-white/75">{r.place}</span>
                  <span className="text-[13px] font-medium tabular-nums">{r.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <ChapterHead
            id="screens-bundle-title"
            chapter="Multi-round Bundling"
            title={
              <>
                1차, 2차, 3차 영수증을
                <br />
                하나의 정산으로 묶어요
              </>
            }
            sub="OCR 결과 화면에서 ‘추가 스캔하기’를 누르면 다음 차수 영수증이 이어서 쌓여요. 차수별 가게와 금액, 영수증 수를 한 화면에서 확인하고 그대로 저장해요."
            en="Tap ‘add scan’ on the OCR result and the next round's receipt stacks on. Each round's place and amount, and the receipt count, sit on one screen, ready to save."
          />
        </div>
      </div>
    </section>
  )
}

function RoomInvite() {
  return (
    <section aria-labelledby="screens-room-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="50% 70%" />
      <div className="mx-auto max-w-6xl">
        <ChapterHead
          id="screens-room-title"
          center
          chapter="QR Room & Headcount"
          title={
            <>
              인원을 정하고 QR 하나로
              <br />
              모두를 정산방에 불러요
            </>
          }
          sub={
            <>
              결제자는 함께 나눌 인원을 정해 정산방을 만들고 QR코드나 카카오톡으로 공유해요.
              <br className="hidden sm:block" /> 참여자는 QR을 스캔하고 이름만 입력하면 바로 합류해요.
            </>
          }
          en="The host sets the headcount, opens a room and shares it by QR code or KakaoTalk. Participants scan, type a name and they're in."
        />

        <div className="relative mt-16 sm:mt-24">
          <div className="mx-auto grid max-w-4xl grid-cols-3 items-end gap-4 sm:gap-8">
            <Phone
              src="/set-headcount.png"
              alt="정산 인원 설정 화면: 총 몇 명과 나눌까요? 인원 스테퍼와 직접 숫자 입력하기, 정산방 만들기 버튼"
              kr="인원 설정"
              en="Headcount"
            />
            <Phone
              src="/room-invite.png"
              alt="정산방 초대 화면: QR코드를 스캔하여 정산방에 들어가세요 — 강남역 저녁 정산 QR코드, 카카오톡 공유하기와 QR코드 공유하기"
              kr="정산방 초대"
              en="Room Invite"
              className="lg:-mx-6 lg:-mb-6"
            />
            <Phone
              src="/participant-input.png"
              alt="참여자 입력 화면: 이름을 입력해주세요 — 입력한 이름으로 다른 참여자에게 표시돼요"
              kr="참여자 입력"
              en="Join with a Name"
            />
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-3 lg:contents">
            <MiniCard icon="chat" label="공유 방법 1" place="lg:absolute lg:top-[12%] lg:left-0">
              카카오톡 공유하기
            </MiniCard>
            <MiniCard icon="qr" label="공유 방법 2" place="lg:absolute lg:top-[30%] lg:left-6">
              QR코드 공유하기
            </MiniCard>
            <MiniCard icon="users" label="모인 멤버" place="lg:absolute lg:top-[20%] lg:right-0">
              6 / 6명 합류 완료
            </MiniCard>
          </div>
        </div>
      </div>
    </section>
  )
}

type Note = { title: string; copy: string }

/** Numbered legend matching the markers laid over a step's phones. */
function NoteList({ notes, cols = 'lg:grid-cols-3' }: { notes: Note[]; cols?: string }) {
  return (
    <ol className={`mt-14 grid gap-x-10 gap-y-6 sm:grid-cols-2 ${cols}`}>
      {notes.map((note, i) => (
        <li key={note.title} className="flex gap-4">
          <span className="font-montserrat flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] font-bold text-[#04160A]">
            {i + 1}
          </span>
          <div>
            <p className="font-kr text-[15px] font-bold">{note.title}</p>
            <p className="font-kr mt-1.5 text-[13px] leading-[1.7] text-white/55">{note.copy}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

const STEP2_NOTES: Note[] = [
  { title: '정산 완료 현황', copy: '6명 중 몇 명이 입력을 마쳤는지 진행 막대와 숫자로 보여줘요.' },
  { title: '프로필 현황', copy: '입력을 마친 사람은 체크와 함께, 남은 사람은 흐리게 프로필로 표시돼요.' },
  { title: '남은 참여자 안내', copy: '최*수, 강*호님처럼 아직 입력하지 않은 사람의 이름을 알려주고, 모두 완료되면 정산이 자동으로 시작돼요.' },
]

const ROUND_NOTES: Note[] = [
  { title: '선택한 차수', copy: '함께한 1차와 2차 카드를 누르면 테두리로 강조돼, 고른 차수가 한눈에 보여요.' },
  { title: '선택하지 않은 차수', copy: '3차처럼 고르지 않은 차수는 내 정산에서 빠지고, 결과 화면에 0원 · 미참여로 표시돼요.' },
  { title: '선택 완료', copy: '차수를 고르면 버튼이 활성화되고, 제출하면 금액 조정 화면으로 넘어가요.' },
]

function RoundSelect() {
  return (
    <section aria-labelledby="screens-rounds-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="65% 60%" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_minmax(0,540px)] lg:gap-16">
        <div>
          <ChapterHead
            id="screens-rounds-title"
            chapter="Step 1 · Select Rounds"
            title={
              <>
                정산방에 들어오면,
                <br />
                먼저 함께한 차수부터
              </>
            }
            sub="정산방에 입장한 참여자는 1·2·3차 영수증 중 실제로 함께한 차수만 골라요. 고르지 않은 차수는 처음부터 내 정산에서 빠지고, 선택을 마치면 금액 조정으로 넘어가요."
            en="On entering the room, each participant first picks only the rounds they were actually at. Rounds left unpicked drop out of their share from the start; submitting moves on to the adjust screen."
          />
          <NoteList notes={ROUND_NOTES} cols="lg:grid-cols-1" />
        </div>
        <div className="grid grid-cols-2 items-start gap-5 sm:gap-8">
          <Phone
            src="/room-list-before.png"
            alt="나의 정산 목록 화면, 선택 전: 참여한 차수만 정산할 수 있어요 — 1차 정담 한식당 310,000원, 2차 노원 포차 143,000원, 3차 노원 노래방 89,500원, 비활성화된 선택 완료 버튼"
            kr="선택 전"
            en="Before"
          />
          <Phone
            src="/room-list-after.png"
            alt="나의 정산 목록 화면, 선택 후: 1차 정담 한식당과 2차 노원 포차가 선택되어 강조, 3차 노원 노래방은 선택 안 됨, 활성화된 선택 완료 버튼"
            kr="선택 후"
            en="After"
            className="mt-16"
          >
            <Marker n={1} x={96} y={50} />
            <Marker n={2} x={96} y={76.5} />
            <Marker n={3} x={78} y={91} />
          </Phone>
        </div>
      </div>
    </section>
  )
}

/** The chips on the adjust screen, in its order. */
const MENU = ['삼겹살', '냉면', '공기밥', '계란찜', '된장찌개', '사이다', '소주', '맥주']

/** Three moments of the same 1차 adjustment, using the figures that end up on the result screen
 *  (정민지: 냉면 −7,500원, 공기밥 −1,000원 → 1차 48,150원). */
const STATES = [
  { label: '체크 전', picked: [] as string[], off: '−0원', amount: '56,650', note: '기본 1/N (6명)에서 시작' },
  { label: '냉면 체크', picked: ['냉면'], off: '−7,500원', amount: '49,150', note: '냉면만큼 바로 차감' },
  { label: '공기밥까지 체크', picked: ['냉면', '공기밥'], off: '−8,500원', amount: '48,150', note: '내 1차 금액 확정' },
]

/** Callouts for the tall adjust-screen phone; `y` is % of the phone frame's height. */
const ADJUST_CALLOUTS: { side: 'left' | 'right'; n: number; title: string; y: number; copy: string }[] = [
  { side: 'left', n: 1, title: '영수증 내역', y: 31.6, copy: '차수의 품목·수량·금액을 표로 보여주고, ✕로 잘못 인식된 품목을 지워요' },
  { side: 'left', n: 2, title: '품목 추가', y: 48.5, copy: '빠진 메뉴는 + 품목 추가로 더해 합계 310,000원을 맞춰요' },
  { side: 'left', n: 3, title: '기본 1/N 금액', y: 62.1, copy: '6명 기준 56,650원에서 출발하고, 차감액은 오른쪽 배지에 −금액으로 표시돼요' },
  { side: 'right', n: 4, title: 'AI가 찾은 항목', y: 75.6, copy: '영수증에서 읽은 메뉴가 칩으로 나열돼, 안 먹은 메뉴만 골라 체크해요' },
  { side: 'right', n: 5, title: '차감 규칙 안내', y: 86.7, copy: '선택한 메뉴는 1인분 가격만큼 빠지고, 주류는 차감 대상에서 제외돼요' },
  { side: 'left', n: 6, title: '다음 차수로', y: 93.5, copy: '‘2차로 넘어가기’로 참여한 차수마다 같은 방식으로 이어서 조정해요' },
]

function AdjustShare() {
  return (
    <section aria-labelledby="screens-adjust-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="50% 42%" />
      <Glow at="50% 92%" />
      <div className="mx-auto max-w-6xl">
        <ChapterHead
          id="screens-adjust-title"
          center
          chapter="Step 2 · Adjust Share"
          title={
            <>
              먹지 않은 메뉴를 체크하면,
              <br />
              내 몫이 그만큼 줄어들어요
            </>
          }
          sub={
            <>
              금액 조정 화면은 차수별 영수증 내역과 기본 1/N 금액에서 시작해요.
              <br className="hidden sm:block" /> AI가 영수증에서 찾은 항목 중 먹지 않은 메뉴를 체크할 때마다 내 금액이 즉시 다시 계산돼,
              내가 낼 몫을 정확하게 맞출 수 있어요.
            </>
          }
          en="The adjust screen starts from the round's receipt and the base 1/N share. Every dish you check off among the items AI found is taken off at once, so your share lands exactly where it should."
        />

        {/* The whole adjust screen (390 × 1224) in one tall phone. Everything anchored to the screen is
            passed into the frame, so its percentages are of the frame alone: two of the screen's own
            cards break out enlarged (sm+), and numbered callouts sit level with what they describe
            (xl+). Below xl the callouts become a plain list under the phone. */}
        <div className="mx-auto mt-16 w-[min(78vw,360px)] sm:mt-24">
          <Phone
            src="/amount-adjust.png"
            alt="금액 조정하기 화면 전체: 영수증 내역 표(삼겹살 8개 160,000원, 냉면 5개 45,000원, 공기밥 6개 6,000원, 계란찜 2개 12,000원, 된장찌개 2개 12,000원, 사이다 3개 9,000원, 소주 5개 30,000원, 맥주 6개 36,000원)와 품목별 삭제 버튼, + 품목 추가, 합계 310,000원, 기본 1/N(6명) 56,650원과 −0원 배지, AI가 영수증에서 찾은 항목 칩, 선택한 항목은 내 금액에서 1인분 가격이 빠져요(주류 제외), 2차로 넘어가기 버튼"
            kr="금액 조정"
            en="Adjust Share · Full Screen"
            ratio="390 / 1224"
          >
            <div
              aria-hidden="true"
              className="font-kr absolute top-[62.1%] -right-[9%] -left-[9%] z-10 hidden -translate-y-1/2 items-center justify-between rounded-2xl border border-[#8C84FF]/35 bg-[#1D1E4A] px-6 py-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95),0_0_40px_-12px_rgba(140,132,255,0.5)] sm:flex"
            >
              <span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3A3A8C] px-2.5 py-1 text-[11px] text-white/85">
                  <Icon name="users" className="size-3.5" />
                  기본 1/N (6명)
                </span>
                <span className="mt-2 block text-[28px] leading-none font-bold tabular-nums">
                  56,650<span className="ml-1 text-base font-normal text-white/60">원</span>
                </span>
              </span>
              <span className="rounded-full border border-[#6ADB74]/70 bg-[#6ADB74]/10 px-3 py-1 text-sm text-[#8FEA97]">−0원</span>
            </div>
            <div
              aria-hidden="true"
              className="font-kr absolute top-[75.6%] -right-[9%] -left-[9%] z-10 hidden -translate-y-1/2 rounded-2xl border border-white/15 bg-[#0B0D33] px-6 py-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)] sm:block"
            >
              <span className="block text-[17px] font-bold">AI가 영수증에서 찾은 항목</span>
              <span className="mt-1 block text-xs text-[#9C97FF]">내가 안 먹은 메뉴를 선택하면 그만큼 차감돼요</span>
              <span className="mt-4 grid grid-cols-4 gap-2">
                {MENU.map((m) => (
                  <span key={m} className="rounded-full border border-white/55 py-1.5 text-center text-xs text-white/90">
                    {m}
                  </span>
                ))}
              </span>
            </div>
            <div className="hidden xl:block">
              {ADJUST_CALLOUTS.map((c) => (
                <Callout key={c.n} {...c} />
              ))}
            </div>
          </Phone>
        </div>
        <ol className="mx-auto mt-12 grid max-w-2xl gap-7 sm:grid-cols-2 xl:hidden">
          {ADJUST_CALLOUTS.map((c) => (
            <li key={c.n}>
              <p className="font-kr flex items-center gap-2 text-base font-bold" style={{ color: GREEN }}>
                <span className="font-montserrat flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] text-[#04160A]">
                  {c.n}
                </span>
                {c.title}
              </p>
              <p className="font-kr mt-1.5 text-[13px] leading-[1.65] text-white/55">{c.copy}</p>
            </li>
          ))}
        </ol>

        {/* How the share moves as dishes are checked, drawn statically in three moments */}
        <div className="mt-28 sm:mt-36">
          <div className="text-center">
            <p className="font-montserrat bg-gradient-to-r from-[#E9FFEB] to-[#6ADB74] bg-clip-text text-base font-semibold text-transparent sm:text-lg">
              How Your Share Moves
            </p>
            <h4 className="font-kr mt-4 text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.4] font-bold tracking-[-0.02em]">
              체크할 때마다, 내 금액이 바로 바뀌어요
            </h4>
            <p className="font-kr mt-4 text-sm text-white/55 sm:text-[15px]">정민지님의 1차 정산을 예로, 메뉴를 체크하는 순서대로 금액이 줄어드는 모습이에요.</p>
          </div>

          <ol className="mt-12 grid gap-4 lg:grid-cols-3 lg:gap-0">
            {STATES.map((s, i) => (
              <li key={s.label} className="flex flex-col items-center lg:flex-row">
                <div
                  className={`w-full rounded-2xl border bg-[#111213] p-6 ${
                    i === STATES.length - 1 ? 'border-[#6ADB74]/50 shadow-[0_0_50px_-20px_rgba(106,219,116,0.6)]' : 'border-white/[0.07]'
                  }`}
                >
                  <p className="font-kr flex items-center justify-between text-xs text-white/45">
                    <span className="font-montserrat font-semibold text-[#8FEA97]">{String(i + 1).padStart(2, '0')}</span>
                    {s.label}
                  </p>
                  <ul className="font-kr mt-5 flex flex-wrap gap-1.5 text-[11px]">
                    {MENU.map((m) => {
                      const on = s.picked.includes(m)
                      return (
                        <li
                          key={m}
                          className={`rounded-full px-2.5 py-1 ${on ? 'bg-[#6ADB74] font-bold text-[#04160A]' : 'border border-white/15 text-white/55'}`}
                        >
                          {m}
                          {on && <span className="sr-only"> (체크됨)</span>}
                        </li>
                      )
                    })}
                  </ul>
                  <div className="font-kr mt-5 rounded-xl border border-white/[0.07] bg-black/50 p-4">
                    <p className="text-[11px] text-white/45">{s.note}</p>
                    <p className="mt-1.5 flex items-baseline justify-between">
                      <span className="text-2xl font-bold tabular-nums">
                        {s.amount}
                        <span className="ml-1 text-sm font-normal text-white/50">원</span>
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs tabular-nums ${
                          s.picked.length ? 'border-[#6ADB74]/60 bg-[#6ADB74]/10 text-[#8FEA97]' : 'border-white/15 text-white/45'
                        }`}
                      >
                        {s.off}
                      </span>
                    </p>
                  </div>
                </div>
                {i < STATES.length - 1 && (
                  <span aria-hidden="true" className="my-1 h-6 w-px bg-[#6ADB74]/50 lg:mx-3 lg:my-0 lg:h-px lg:w-6 lg:shrink-0" />
                )}
              </li>
            ))}
          </ol>

          <p className="font-kr mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border border-white/[0.07] bg-[#111213] px-6 py-4 text-sm tabular-nums">
            <span className="text-white/60">56,650원</span>
            <span className="text-[#8FEA97]">− 냉면 7,500원</span>
            <span className="text-[#8FEA97]">− 공기밥 1,000원</span>
            <span className="text-white/40">=</span>
            <span className="text-lg font-bold" style={{ color: GREEN }}>
              48,150원
            </span>
            <span className="w-full text-center text-xs text-white/40">정산 결과 화면에 표시되는 정민지님의 1차 금액과 같아요</span>
          </p>
        </div>
      </div>
    </section>
  )
}

function Waiting() {
  return (
    <section aria-labelledby="screens-wait-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="30% 60%" />
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-20">
          <Phone
            src="/calculating-wait.png"
            alt="대기 화면: 대기 중이에요, 나머지 인원의 입력을 기다리고 있어요 — 정산 완료 현황 4/6명, 정민지·김민준·이서연·박현우 완료, 최지수·강승호 미완료, 최*수·강*호님이 아직 입력하지 않았어요, 모두 완료되면 자동으로 정산이 시작돼요"
            kr="입력 대기"
            en="Waiting for Everyone"
            className="order-2 mx-auto w-[min(70vw,320px)] lg:order-1"
          >
            <Marker n={1} x={92} y={57.5} />
            <Marker n={2} x={92} y={66.5} />
            <Marker n={3} x={90} y={78} />
          </Phone>
          <div className="order-1 lg:order-2">
            <ChapterHead
              id="screens-wait-title"
              chapter="Step 3 · Waiting & Live Status"
              title={
                <>
                  제출하면 대기 화면에서
                  <br />
                  모두의 입력 현황을 확인해요
                </>
              }
              sub="금액 조정까지 제출하면 대기 화면으로 넘어가요. 누가 입력을 마쳤고 누가 아직인지 프로필과 이름으로 보여줘, 기다리는 동안에도 정산이 어디까지 왔는지 알 수 있어요."
              en="After submitting, a waiting screen shows who has finished and who hasn't, by name, until everyone is in."
            />
            <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <MiniCard icon="users" label="정산 완료 현황">
                4 / 6명 입력 완료
              </MiniCard>
              <MiniCard icon="chat" label="남은 참여자 안내">
                최*수, 강*호님 입력 전
              </MiniCard>
            </div>
            <NoteList notes={STEP2_NOTES} cols="lg:grid-cols-1" />
          </div>
        </div>

        {/* Hand-off to Step 4 */}
        <div className="font-kr mt-20 flex flex-wrap items-center justify-center gap-3 text-[13px] sm:mt-24">
          <span className="rounded-full border border-white/10 bg-[#111213] px-4 py-2 text-white/70">6 / 6명 입력 완료</span>
          <span aria-hidden="true" className="h-px w-8 bg-[#6ADB74]/60" />
          <span className="rounded-full border border-[#6ADB74]/50 bg-[#6ADB74]/10 px-4 py-2 font-medium text-[#8FEA97]">자동 정산 실행</span>
          <span aria-hidden="true" className="h-px w-8 bg-[#6ADB74]/60" />
          <span className="rounded-full bg-[#6ADB74] px-4 py-2 font-bold text-[#04160A]">전체 정산 결과</span>
        </div>
      </div>
    </section>
  )
}

const COMPLETE_NOTES: Note[] = [
  { title: '정산 총액', copy: '모임 이름, 인원(5월 정기 회식 · 6명)과 함께 총 524,500원이 표시돼요.' },
  { title: '내가 낼 금액', copy: '차감까지 반영된 내 최종 금액, 총 93,925원을 가장 먼저 보여줘요.' },
  { title: '차수별 내역과 제외 메뉴', copy: '1차 48,150원에는 냉면 −7,500원, 공기밥 −1,000원이 배지로 남고, 2·3차는 1/N 정산으로 표시돼요.' },
  { title: '송금 계좌', copy: '결제자의 은행, 계좌번호, 예금주(정민지)가 함께 표시돼 바로 송금할 수 있어요.' },
  { title: '정산 종료하기', copy: '송금까지 마쳤다면 버튼을 눌러 이번 정산을 마무리해요.' },
]

function SettlementComplete() {
  return (
    <section aria-labelledby="screens-complete-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="72% 50%" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_minmax(0,340px)] lg:gap-20">
        <div>
          <ChapterHead
            id="screens-complete-title"
            chapter="Step 5 · Settlement Complete"
            title={
              <>
                마지막으로 내 몫만 남겨,
                <br />
                바로 송금해요
              </>
            }
            sub="전체 정산 결과에서 ‘정산 완료하기’를 누르면 나만의 정산 완료 화면이 열려요. 총액과 내가 낼 금액, 차수별 내역과 제외한 메뉴, 송금 계좌까지 한 장에 담겨, 이 화면만 보고 바로 송금할 수 있어요."
            en="Tapping ‘complete’ on the full result opens your own completion screen: the total, what you owe, each round with the dishes taken off, and the account to pay into — everything needed to transfer right away."
          />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <MiniCard icon="wallet" label="내가 낼 금액">
              총 93,925원
            </MiniCard>
            <MiniCard icon="check" label="송금 계좌">
              신한 · 예금주 정민지
            </MiniCard>
          </div>
          <NoteList notes={COMPLETE_NOTES} cols="lg:grid-cols-1" />
        </div>
        <Phone
          src="/settlement-complete.png"
          alt="정산 완료 화면: 정산 완료! 524,500원, 5월 정기 회식 · 6명 — 내가 낼 금액 총 93,925원, 1차 48,150원(냉면 −7,500원, 공기밥 −1,000원), 2차 23,400원 1/N 정산, 3차 22,375원 1/N 정산, 송금 계좌 신한 1101256784100 정민지, 정산 종료하기 버튼"
          kr="정산 완료"
          en="Settlement Complete"
          className="mx-auto w-[min(72vw,340px)]"
        >
          <Marker n={1} x={77} y={40.5} />
          <Marker n={2} x={88} y={51.5} />
          <Marker n={3} x={76} y={60} />
          <Marker n={4} x={93} y={82} />
          <Marker n={5} x={86} y={92.4} />
        </Phone>
      </div>
    </section>
  )
}

/** Every participant from the result screen: rounds joined, items excluded, final share. */
const PEOPLE = [
  { name: '정민지', me: true, rounds: [1, 2, 3], skipped: ['냉면', '공기밥'], total: '93,925원' },
  { name: '김민준', rounds: [1, 2, 3], skipped: ['주류', '사이다', '황도', '사이다'], total: '89,325원' },
  { name: '이서연', rounds: [1], skipped: ['사이다'], total: '50,150원' },
  { name: '박현우', rounds: [1, 2], skipped: ['계란찜', '된장찌개', '사이다'], total: '76,750원' },
  { name: '최지수', rounds: [1, 2, 3], skipped: ['계란찜'], total: '101,125원' },
  { name: '강승호', rounds: [1, 2, 3], skipped: [], total: '103,125원' },
]

const RESULT_ROUNDS = [
  { round: '1차', people: '6명', amount: '310,000원' },
  { round: '2차', people: '5명', amount: '143,000원' },
  { round: '3차', people: '4명', amount: '89,500원' },
]

function Marker({ n, x, y }: { n: number; x: number; y: number }) {
  // Screen percentages → frame percentages (the frame adds ~4.3% of its width around the screen).
  return (
    <span
      aria-hidden="true"
      className="font-montserrat absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] font-bold text-[#04160A] shadow-[0_0_0_4px_rgba(106,219,116,0.25),0_0_18px_rgba(106,219,116,0.7)]"
      style={{ left: `${4.3 + x * 0.914}%`, top: `${2.1 + y * 0.958}%` }}
    >
      {n}
    </span>
  )
}

/** A detail panel beside the long result phone. From xl up it hangs off the frame at `y`% of its
 *  height with a leader line to the edge; below xl it stacks under the phone. */
function ResultPanel({
  side,
  n,
  title,
  y,
  children,
}: {
  side: 'left' | 'right'
  n: number
  title: string
  y: number
  children: ReactNode
}) {
  const left = side === 'left'
  return (
    <div
      className={`xl:absolute xl:top-(--y) xl:z-20 xl:flex xl:w-[25rem] xl:-translate-y-1/2 xl:items-center xl:gap-3 ${
        left ? 'xl:right-full xl:mr-1' : 'xl:left-full xl:ml-1 xl:flex-row-reverse'
      }`}
      style={{ '--y': `${y}%` } as CSSProperties}
    >
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#111213] p-6 xl:w-[21rem] xl:shrink-0">
        <p className="font-kr flex items-center gap-2 text-[15px] font-bold">
          <span className="font-montserrat flex size-6 shrink-0 items-center justify-center rounded-full bg-[#6ADB74] text-[11px] text-[#04160A]">
            {n}
          </span>
          {title}
        </p>
        <div className="mt-5">{children}</div>
      </div>
      <span aria-hidden="true" className="hidden h-px flex-1 border-t border-dashed border-[#6ADB74]/45 xl:block" />
      <span aria-hidden="true" className="hidden size-2.5 shrink-0 rounded-full bg-[#6ADB74] ring-4 ring-[#6ADB74]/20 xl:block" />
    </div>
  )
}

function SettlementResult() {
  return (
    <section aria-labelledby="screens-settled-title" className={`relative isolate overflow-hidden bg-black ${SECTION}`}>
      <Glow at="50% 18%" />
      <Glow at="50% 70%" />
      <div className="mx-auto max-w-6xl">
        <ChapterHead
          id="screens-settled-title"
          center
          chapter="Step 4 · Settlement Result"
          title={
            <>
              모두 입력을 마치면,
              <br />
              모임 전체의 정산이 한 화면에
            </>
          }
          sub="마지막 참여자의 입력과 함께 정산이 자동으로 실행돼요. 모임 요약부터 6명 각자의 최종 금액과 차수별 내역까지, 한 화면을 내려보며 모두가 같은 결과를 확인해요."
          en="With the last submission the settlement runs on its own. From the gathering summary to each of the six people's final amount and per-round breakdown, everyone scrolls through the same result."
        />

        {/* The full result screen (390 × 2705) as one continuous phone, with four panels anchored to it */}
        <div className="relative mx-auto mt-16 w-[min(72vw,300px)] sm:mt-24">
          <Phone
            src="/settlement-result.png"
            alt="정산 결과 화면 전체: 5월 정기 회식 2026.05.24 총 542,500원, 1차 6명 310,000원, 2차 5명 143,000원, 3차 4명 89,500원, 정민지 전액 결제·받을 금액 448,570원. 참여자 정산 내역 — 정민지(나) 93,925원, 김민준 89,325원, 이서연 50,150원, 박현우 76,750원, 최지수 101,125원, 강승호 103,125원, 각자의 차수별 금액과 제외한 메뉴, 미참여 차수 표시, 정산 완료하기 버튼"
            kr="정산 결과 · 전체 화면"
            en="Settlement Result · Full Scroll"
            ratio="390 / 2705"
          >
            <div className="hidden xl:block">
              <ResultPanels />
            </div>
          </Phone>
        </div>

        <div className="mx-auto mt-14 grid max-w-3xl gap-4 xl:hidden">
          <ResultPanels />
        </div>
      </div>
    </section>
  )
}

/** The four panels: inside the frame wrapper from xl up (positioned beside it, `y` in frame %),
 *  and as a plain stack under the phone below xl. */
function ResultPanels() {
  return (
    <>
      <ResultPanel side="left" n={1} title="모임 요약" y={11.6}>
        <p className="font-kr text-[11px] text-white/45">5월 정기 회식 · 2026.05.24</p>
        <p className="font-kr mt-1 text-[28px] leading-none font-bold tabular-nums">
          542,500<span className="ml-1 text-sm font-normal text-white/50">원</span>
        </p>
        <ul className="font-kr mt-5 grid grid-cols-3 gap-2 text-center">
          {RESULT_ROUNDS.map((r) => (
            <li key={r.round} className="rounded-xl border border-white/[0.07] bg-black/40 px-1 py-2.5">
              <span className="block text-[11px] text-[#8FEA97]">
                {r.round} · {r.people}
              </span>
              <span className="mt-1 block text-[13px] font-bold tabular-nums">{r.amount}</span>
            </li>
          ))}
        </ul>
        <p className="font-kr mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4 text-[13px]">
          <span className="text-white/55">정민지 전액 결제 · 받을 금액</span>
          <span className="font-bold tabular-nums" style={{ color: GREEN }}>
            448,570원
          </span>
        </p>
      </ResultPanel>

      <ResultPanel side="right" n={2} title="참여자별 최종 금액" y={24}>
        <ul className="font-kr divide-y divide-white/[0.06]">
          {PEOPLE.map((p) => (
            <li
              key={p.name}
              className={`flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 ${
                p.me ? '-mx-3 rounded-xl border-0 bg-[#6ADB74]/10 px-3 !py-2.5 ring-1 ring-[#6ADB74]/40' : ''
              }`}
            >
              <span className="flex w-[4.5rem] shrink-0 items-center gap-1.5 text-sm font-bold">
                {p.name}
                {p.me && <span className="rounded-full bg-[#6ADB74] px-1.5 py-px text-[10px] text-[#04160A]">나</span>}
              </span>
              <span className="flex flex-1 gap-1" aria-label={`참여 차수: ${p.rounds.map((r) => `${r}차`).join(', ')}`}>
                {[1, 2, 3].map((r) => (
                  <span
                    key={r}
                    aria-hidden="true"
                    className={`rounded px-1 text-[10px] leading-4 ${
                      p.rounds.includes(r) ? 'bg-[#6ADB74]/80 font-bold text-[#04160A]' : 'border border-white/10 text-white/25'
                    }`}
                  >
                    {r}차
                  </span>
                ))}
              </span>
              <span className={`text-sm font-bold tabular-nums ${p.me ? 'text-[#8FEA97]' : ''}`}>{p.total}</span>
            </li>
          ))}
        </ul>
      </ResultPanel>

      <ResultPanel side="left" n={3} title="차수별 내역 읽는 법" y={51}>
        <p className="font-kr text-[13px] leading-relaxed text-white/55">
          참여자 카드마다 1·2·3차 금액이 줄로 나뉘고, 그 아래 배지로 금액이 정해진 이유를 보여줘요.
        </p>
        <dl className="font-kr mt-4 space-y-2.5 text-[13px]">
          <div className="flex items-center gap-3">
            <dt className="w-[6.5rem] shrink-0">
              <span className="rounded-full bg-[#2E5A3A] px-2.5 py-1 text-[11px] text-[#8FEA97]">냉면 −7,500원</span>
            </dt>
            <dd className="text-white/70">제외한 메뉴와 차감액</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt className="w-[6.5rem] shrink-0">
              <span className="rounded-full bg-[#2E5A3A] px-2.5 py-1 text-[11px] text-[#8FEA97]">1/N 정산</span>
            </dt>
            <dd className="text-white/70">조정 없이 똑같이 나눈 차수</dd>
          </div>
          <div className="flex items-center gap-3">
            <dt className="w-[6.5rem] shrink-0">
              <span className="rounded-full bg-[#2E5A3A] px-2.5 py-1 text-[11px] text-[#8FEA97]">미참여</span>
            </dt>
            <dd className="text-white/70">함께하지 않은 차수 · 0원</dd>
          </div>
        </dl>
      </ResultPanel>

      <ResultPanel side="right" n={4} title="정산 완료하기" y={96.7}>
        <p className="font-kr text-[13px] leading-relaxed text-white/55">
          모두의 내역을 확인한 뒤 누르면, 내가 낼 금액과 송금 계좌를 담은 정산 완료 화면으로 넘어가요.
        </p>
      </ResultPanel>
    </>
  )
}

export default function DetailScreens() {
  return (
    <div>
      <section aria-labelledby="bilzy-screens-title" className={`bg-black ${SECTION} pb-0 sm:pb-0`}>
        <div className="mx-auto max-w-6xl">
          <DetailHeading
            id="bilzy-screens-title"
            index="10"
            eyebrow="화면 소개"
            title="Screens"
            lead={
              <>
                온보딩부터 정산 완료까지,
                <br />
                <span style={{ color: GREEN }}>실제 화면</span>으로 살펴봐요
              </>
            }
            body="첫 실행과 홈, 영수증 스캔, N차 통합, 정산방 초대에 이어 참여자의 차수 선택, 금액 조정, 대기, 전체 정산 결과와 정산 완료까지 아홉 장면으로 나누어 각 화면이 정산의 어느 순간을 맡는지 소개해요."
            en="Nine scenes — first run and home, receipt scan, multi-round bundling and the room invite, then the participant's round pick, share adjustment, wait, the full result and the completion screen — each showing the moment of the settlement it handles."
          />
        </div>
      </section>
      <OnboardingHome />
      <OcrScan />
      <Bundling />
      <RoomInvite />
      <RoundSelect />
      <AdjustShare />
      <Waiting />
      <SettlementResult />
      <SettlementComplete />
    </div>
  )
}
