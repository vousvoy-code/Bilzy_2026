import DetailHeading from './DetailHeading.tsx'
import { GREEN, SECTION } from './theme.ts'

// Bilzy detail page — 04 Insight: on a slightly lifted charcoal band, the section opener and a
// three-circle diagram (Problem → Transform → Solution) joined by hairlines, with a static green
// crescent of light behind the right half, after the reference's challenge diagram.

const NODES = [
  { label: 'Problem', sub: '총무에게 쏠린 입력과 계산', accent: true },
  { label: 'Transform', sub: '입력은 AI, 계산은 앱이', accent: false },
  { label: 'Solution', sub: '모두가 납득하는 정산', accent: true },
]

export default function DetailInsight() {
  return (
    <section aria-labelledby="bilzy-insight-title" className={`relative isolate overflow-hidden bg-[#0E0F10] ${SECTION}`}>
      <div className="relative mx-auto max-w-6xl">
        <DetailHeading
          id="bilzy-insight-title"
          index="04"
          eyebrow="인사이트"
          title="Insight"
          lead={
            <>
              영수증 한 장에서 시작해,
              <br />
              <span style={{ color: GREEN }}>모두가 납득하는 정산</span>으로
            </>
          }
          body="입력과 계산을 사람이 아닌 앱이 맡고, 각자 자신의 몫을 직접 확인할 수 있다면 정산은 더 이상 총무 한 사람의 일이 아니게 돼요."
          en="From a single receipt to a settlement everyone can trust."
        />

        <div className="relative mt-20 sm:mt-28">
          {/* Crescent of light: the inner left edge of a very large circle */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-[62%] -z-10 hidden aspect-square w-[72rem] -translate-y-1/2 rounded-full shadow-[inset_56px_0_90px_-56px_rgba(106,219,116,0.55)] md:block"
          />

          <ol className="flex flex-col items-center md:flex-row md:justify-between">
            {NODES.map((n, i) => (
              <li key={n.label} className="contents">
                {i > 0 && <span aria-hidden="true" className="h-10 w-px shrink-0 bg-white/15 md:h-px md:w-auto md:flex-1" />}
                <div className="flex size-52 shrink-0 flex-col items-center justify-center rounded-full border border-white/10 text-center lg:size-64">
                  <p
                    className={`font-montserrat font-semibold tracking-[-0.02em] ${n.accent ? 'text-2xl lg:text-[1.75rem]' : 'text-[1.75rem] lg:text-[2rem]'}`}
                    style={n.accent ? { color: GREEN } : undefined}
                  >
                    {n.label}
                  </p>
                  <p className="font-kr mt-2 px-6 text-[13px] text-white/70">{n.sub}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
