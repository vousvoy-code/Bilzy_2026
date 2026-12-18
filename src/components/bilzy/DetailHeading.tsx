import type { ReactNode } from 'react'
import { GREEN } from './theme.ts'

// Section opener shared by the Bilzy detail page, after the fintech reference layout: a numbered
// eyebrow, an oversized English title, then a hairline and two columns — the Korean headline on
// the left, the supporting copy (Korean, with a faint English line) on the right.

export default function DetailHeading({
  id,
  index,
  eyebrow,
  title,
  lead,
  body,
  en,
}: {
  id: string
  index: string
  eyebrow: string
  title: ReactNode
  lead: ReactNode
  body: string
  en?: string
}) {
  return (
    <header>
      <p className="font-kr flex items-center gap-3 text-xs text-white/45 sm:text-[13px]">
        <span className="font-montserrat tabular-nums" style={{ color: GREEN }}>
          {index}
        </span>
        <span aria-hidden="true" className="h-px w-8 bg-white/20" />
        {eyebrow}
      </p>
      <h2
        id={id}
        className="font-montserrat mt-8 text-[clamp(2.75rem,8vw,7rem)] leading-[0.98] font-medium tracking-[-0.04em]"
      >
        {title}
      </h2>
      <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:mt-16 md:grid-cols-2 md:gap-16 md:pt-10">
        <p className="font-kr text-[clamp(1.25rem,2.2vw,1.7rem)] leading-[1.5] font-bold tracking-[-0.02em]">{lead}</p>
        <div>
          <p className="font-kr text-sm leading-[1.9] text-white/55 sm:text-[15px]">{body}</p>
          {en && <p className="font-montserrat mt-4 text-xs leading-relaxed text-white/30">{en}</p>}
        </div>
      </div>
    </header>
  )
}
