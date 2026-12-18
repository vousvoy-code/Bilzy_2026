import type { CSSProperties } from 'react'

// Fixed bottom-right button that jumps back to the top of the page. It keeps a dark backing so it
// stays legible over photos and the light sections; `accent` tints its ring and glow to the page's
// own colour. Static: always shown, no hover effects, and the jump is instant.

export default function BackToTopButton({ accent }: { accent: string }) {
  return (
    <div className="fixed right-6 bottom-6 z-30 sm:right-12 sm:bottom-10 lg:right-16 lg:bottom-12">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
        aria-label="Scroll to top"
        style={{ '--accent': accent } as CSSProperties}
        className="flex size-12 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] bg-black/70 text-(--accent) shadow-[0_0_24px_-6px_var(--accent)] backdrop-blur-md focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-4 focus-visible:ring-offset-black focus-visible:outline-none sm:size-14"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 13V3M4 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
