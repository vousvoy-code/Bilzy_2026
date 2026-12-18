import DetailHeading from './DetailHeading.tsx'
import { GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 02 Opportunity Ideation: turns the background into direction. Three
// "How might we…" panels in one hairline-ruled row (the first filled with Bilzy green, as in the
// reference's strategy row), each pointing to a Bilzy idea, then the formula they add up to and
// the question that hands over to the Problem section.

const IDEAS = [
  {
    hmw: '영수증을 일일이 입력하지 않아도 된다면?',
    en: 'What if no one had to type receipts in?',
    idea: '영수증 OCR 자동 인식',
  },
  {
    hmw: '여러 차수와 달라지는 인원을 한 번에 다룰 수 있다면?',
    en: 'What if every round and headcount lived in one settlement?',
    idea: 'N차 영수증 통합 · 차수 선택',
  },
  {
    hmw: '각자 먹은 만큼, 내 몫을 직접 맞출 수 있다면?',
    en: 'What if everyone could fine-tune their own share?',
    idea: '메뉴 제외 · 개인별 금액 조정',
  },
]

export default function DetailOpportunity() {
  return (
    <section aria-labelledby="bilzy-opportunity-title" className={`bg-black ${SECTION}`}>
      <div className="mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-opportunity-title"
          index="02"
          eyebrow="기회 탐색"
          title={
            <>
              Opportunity
              <br />
              Ideation
            </>
          }
          lead={
            <>
              N차 모임의 흐름을 그대로 담아,
              <br />
              <span style={{ color: GREEN }}>총무와 참여자 모두가 편한 정산</span>이 필요해요
            </>
          }
          body="배경에서 확인한 세 가지 맥락을 각각 ‘~할 수 있다면?’이라는 질문으로 바꾸고, 질문마다 빌지가 답할 아이디어를 연결했어요."
          en="We need a settlement that follows the night round by round, and lightens the load for the host and every participant alike."
        />

        <ol className="mt-16 grid border-y border-white/10 sm:mt-20 md:grid-cols-3">
          {IDEAS.map((item, i) => {
            const lit = i === 0
            return (
              <li
                key={item.idea}
                className={`flex flex-col gap-y-8 p-7 sm:p-9 md:min-h-[20rem] md:gap-y-0 ${
                  lit ? 'bg-[#6ADB74] text-[#04160A]' : 'border-white/10 max-md:border-t md:border-l'
                }`}
              >
                <p className={`font-montserrat text-xs tabular-nums ${lit ? 'text-[#04160A]/60' : 'text-white/35'}`}>
                  How might we · {String(i + 1).padStart(2, '0')}
                </p>
                <p className="font-kr mt-6 text-[clamp(1.2rem,1.8vw,1.5rem)] leading-[1.5] font-bold tracking-[-0.01em]">
                  {item.hmw}
                </p>
                <p className={`font-montserrat mt-3 text-xs leading-snug ${lit ? 'text-[#04160A]/60' : 'text-white/35'}`}>
                  {item.en}
                </p>
                <div className={`mt-auto flex items-center gap-3 border-t pt-5 ${lit ? 'border-[#04160A]/15' : 'border-white/10'}`}>
                  <span className={`font-montserrat text-xs ${lit ? 'text-[#04160A]/60' : 'text-white/35'}`}>Idea</span>
                  <span className="font-kr text-sm font-bold" style={lit ? undefined : { color: GREEN }}>
                    {item.idea}
                  </span>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="mt-20 text-center sm:mt-24">
          <p className="font-kr text-base font-medium sm:text-lg">자동 인식 + N차 통합 + 개인별 조정 :</p>
          <p className="font-kr mt-3 text-[13px] text-white/45 sm:text-sm">
            입력은 AI가, 계산은 앱이, 내 몫의 확인은 각자가 맡는 정산 구조를 만들어요.
          </p>
          <div aria-hidden="true" className="mx-auto mt-14 h-16 w-px bg-white/15" />
          <p className="font-kr mt-8 text-base font-medium text-white/80 sm:text-lg">
            그렇다면 지금의 정산은, <span style={{ color: GREEN }}>어디에서 막히고 있을까요?</span>
          </p>
        </div>
      </div>
    </section>
  )
}
