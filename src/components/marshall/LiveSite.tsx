import type { CSSProperties } from 'react'

// Closing call-to-action linking to the live Marshall site.

const LIVE_URL = 'https://marshall-project-three.vercel.app/'
const CORAL = '#E06542'

export default function LiveSite() {
  return (
    <section aria-label="Live site" className="bg-black px-6 pb-28 text-white sm:px-12 sm:pb-36 xl:px-[3.2%]">
      <div className="h-px bg-[#4D4E51]" />

      <div className="flex flex-col items-center pt-24 text-center sm:pt-32">
        <p className="font-narrow text-xs tracking-[0.35em] text-[#8E877E] uppercase sm:text-sm">Experience it live</p>

        <a
          href={LIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ '--glow': CORAL } as CSSProperties}
          className="font-fahkwang mt-8 inline-flex items-center gap-4 rounded-full border border-white/20 px-10 py-5 text-base tracking-[0.12em] text-white/90 shadow-[0_0_60px_-16px_var(--glow)] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-none sm:px-14 sm:py-6 sm:text-lg"
        >
          Visit Live Site
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 sm:h-5 sm:w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M5 11L11 5M6 5h5v5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="sr-only">(opens in a new tab)</span>
        </a>

        <p className="font-kr mt-7 text-[13px] leading-relaxed font-light tracking-[0.02em] break-keep text-white/50 sm:text-sm">
          사이트에 들어가면 작업한 화면을 볼 수 있습니다
        </p>
        <p className="font-jost mt-2 text-sm text-white/35">marshall-project-three.vercel.app</p>
      </div>
    </section>
  )
}
