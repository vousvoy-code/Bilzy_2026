import type { ReactNode } from 'react'

// Bilzy's iPhone mockup (titanium band, bezel, Dynamic Island, home indicator, glass glare), sized
// to 390 × 844 screens by default. Everything scales with the phone's own width, so a taller
// `ratio` (a long, scrolled screen) only lengthens the body; the buttons and island keep their size.

/** iPhone frame; the screen content is passed in. Sizes are in cqw of the phone's own width. */
export default function IPhone({ children, ratio = '390 / 844' }: { children: ReactNode; ratio?: string }) {
  const side = 'absolute w-[1.1cqw] rounded-[0.6cqw] bg-gradient-to-b from-[#55585e] via-[#2a2c30] to-[#55585e]'
  return (
    <div className="@container relative w-full">
      {/* Side buttons: action + volume on the left, power on the right */}
      <span aria-hidden="true" className={`${side} top-[35cqw] -left-[0.9cqw] h-[12.4cqw]`} />
      <span aria-hidden="true" className={`${side} top-[53.7cqw] -left-[0.9cqw] h-[22.7cqw]`} />
      <span aria-hidden="true" className={`${side} top-[80.5cqw] -left-[0.9cqw] h-[22.7cqw]`} />
      <span aria-hidden="true" className={`${side} top-[61.9cqw] -right-[0.9cqw] h-[33cqw]`} />

      {/* Titanium band */}
      <div
        className="rounded-[16.5cqw] p-[1.1cqw]"
        style={{
          background: 'linear-gradient(145deg, #6b6e74 0%, #2b2d31 22%, #1a1b1e 50%, #2b2d31 78%, #73767c 100%)',
          boxShadow:
            'inset 0 0 0 1px rgba(255,255,255,0.14), 0 50px 90px -30px rgba(0,0,0,0.95), 0 0 140px -30px rgba(106,219,116,0.35)',
        }}
      >
        {/* Black bezel */}
        <div className="rounded-[15.4cqw] bg-black p-[3.2cqw] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
          <div className="relative overflow-hidden rounded-[12.4cqw] bg-[#020A2F]" style={{ aspectRatio: ratio }}>
            {children}
            {/* Dynamic Island */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[2.6cqw] left-1/2 h-[8.7cqw] w-[32.3%] -translate-x-1/2 rounded-full bg-black"
            />
            {/* Home indicator */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[2cqw] left-1/2 h-[1.2cqw] w-[34%] -translate-x-1/2 rounded-full bg-white/75"
            />
            {/* Glass glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_28%,transparent_42%)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
