export type Detail = {
  label: string
  /** One entry per line; lines run together on phones. */
  value: string[]
  /** The tall third column on desktop (e.g. Scope of Work); full-width last row on phones. */
  wide?: boolean
}

// Project facts grid shared by the case-study intro sections.
// Order is row-major for the 3-column desktop grid, so the `wide` item belongs third:
// it sits in column 3 and spans both rows, matching the intro slides.
export default function ProjectDetails({ details, className = '' }: { details: Detail[]; className?: string }) {
  return (
    <dl
      className={`grid max-w-4xl grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-[auto_auto_1fr] md:gap-x-16 lg:gap-x-24 ${className}`}
    >
      {details.map(({ label, value, wide }) => (
        <div key={label} className={wide ? 'order-last col-span-2 md:order-none md:col-span-1 md:row-span-2' : ''}>
          <dt className="text-sm font-semibold sm:text-base">{label}:</dt>
          <dd
            className={`mt-1 text-sm leading-relaxed font-light text-white/85 sm:text-base ${
              wide ? 'max-md:flex max-md:flex-wrap max-md:gap-x-3' : ''
            }`}
          >
            {value.map((line, i) => (
              <span key={line} className="block max-md:inline">
                {line}
                {i < value.length - 1 &&
                  (wide ? <span className="text-white/40 md:hidden"> ·</span> : <span className="md:hidden"> </span>)}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}
