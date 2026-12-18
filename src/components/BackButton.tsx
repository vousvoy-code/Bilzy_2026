import { Link } from 'react-router'

/** `solid` gives the button a dark backing so it stays legible over photos and light sections. */
export default function BackButton({ solid = false, to = '/', label = 'Back to Home' }: { solid?: boolean; to?: string; label?: string }) {
  const surface = solid ? 'border-white/15 bg-black/60 text-white/90 shadow-lg shadow-black/20' : 'border-white/10 bg-white/[0.03] text-white/70'

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm backdrop-blur focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none ${surface}`}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M13 8H3M7 4L3 8l4 4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </Link>
  )
}
