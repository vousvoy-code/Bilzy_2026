import type { ReactNode } from 'react'
import IPhone from './IPhone.tsx'
import { GREEN } from './theme.ts'

// Static flow section shared by the Bilzy screen walkthroughs (onboarding, receipt scan,
// settlement, participant): the heading and intro, then every screen of the flow side by side as
// an iPhone mockup with its step number, title and caption. Nothing moves and nothing is clickable.
//
// Screenshots are 390 wide; taller ones (scrolling screens) show their top 390 × 844.

export type Screen = { src: string; alt: string; title: string; copy: string }

export default function ScreenGallery({
  id,
  title,
  intro,
  screens,
}: {
  id: string
  title: ReactNode
  intro: ReactNode
  screens: Screen[]
}) {
  return (
    <section
      aria-labelledby={id}
      className="relative isolate overflow-hidden bg-black px-6 py-24 break-keep text-white sm:px-12 sm:py-32 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <h2 id={id} className="font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl">
          {title}
        </h2>
        <div className="font-kr mt-8 max-w-3xl text-[15px] leading-[1.8] font-light text-white/80 sm:text-base">{intro}</div>

        <ol className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-14 sm:mt-20 lg:gap-x-8">
          {screens.map((s, i) => (
            <li key={s.src + s.title} className="w-[calc(50%-0.75rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.5rem)]">
              <IPhone>
                <img src={s.src} alt={s.alt} className="absolute inset-x-0 top-0 w-full" draggable={false} />
              </IPhone>
              <p className="font-montserrat mt-6 text-sm tabular-nums" style={{ color: GREEN }}>
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-1 text-base font-medium tracking-[-0.01em] sm:text-lg">{s.title}</h3>
              {s.copy && <p className="font-kr mt-2 text-[13px] leading-relaxed text-white/60 sm:text-sm">{s.copy}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
