import type { ReactNode } from 'react'
import { useInView } from '../../hooks/useInView.ts'
import { reveal } from './motion.ts'
import { GREEN } from './theme.ts'

// Section opener for the /bilzy case study, matching Challenge & Opportunity: an oversized
// Montserrat title, then the Korean lead on the left and the grey supporting copy on the right.
// Sizes on lg+ are in cqw, so the section using it must be an `@container`. Title, lead and copy
// rise in one after another as the header scrolls into view.
//
// `compact` (lg+) sizes the title and lead in the section's `--u` unit instead of cqw, with a tighter
// gap, for sections that must fit in one viewport (the section defines `--u`).

export function Accent({ children }: { children: ReactNode }) {
  return <span style={{ color: GREEN }}>{children}</span>
}

export default function SectionIntro({
  id,
  title,
  lead,
  body,
  compact = false,
}: {
  id: string
  title: ReactNode
  lead: ReactNode
  body?: string[]
  compact?: boolean
}) {
  const [ref, inView] = useInView<HTMLElement>()

  return (
    <header ref={ref}>
      <h2
        id={id}
        className={`font-montserrat text-5xl leading-[0.95] font-normal tracking-[-0.01em] sm:text-6xl lg:leading-[0.97] ${compact ? 'lg:text-[calc(var(--u)*4.2)]' : 'lg:text-[5.3cqw]'}`}
        style={reveal(inView, 0)}
      >
        {title}
      </h2>
      <div className={`mt-8 flex flex-col gap-6 lg:flex-row lg:gap-0 ${compact ? 'lg:mt-[calc(var(--u)*2)]' : 'lg:mt-[3cqw]'}`}>
        <p
          className={`font-kr text-lg leading-[1.65] text-white sm:text-xl lg:w-[35.6cqw] lg:shrink-0 ${compact ? 'lg:text-[max(14px,calc(var(--u)*1.1))] lg:leading-[1.6]' : 'lg:text-[max(15px,1.24cqw)]'}`}
          style={reveal(inView, 150)}
        >
          {lead}
        </p>
        {body && (
          <p
            className="font-kr max-w-3xl text-sm leading-[1.7] font-light text-white/60 sm:text-[15px] lg:max-w-none lg:text-[max(12px,1cqw)] lg:leading-[1.6]"
            style={reveal(inView, 300)}
          >
            {body.map((line) => (
              <span key={line} className="lg:block xl:whitespace-nowrap">
                {line}{' '}
              </span>
            ))}
          </p>
        )}
      </div>
    </header>
  )
}
