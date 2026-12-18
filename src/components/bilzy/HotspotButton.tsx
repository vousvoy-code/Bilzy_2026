import { box, type Hotspot } from './prototype.ts'

/** Tap target over a prototype screenshot; primary ones pulse to show the next step. */
export default function HotspotButton<S extends string, A extends string>({
  spot,
  H,
  onTap,
}: {
  spot: Hotspot<S, A>
  H: number
  onTap: (s: Hotspot<S, A>) => void
}) {
  return (
    <button
      type="button"
      aria-label={spot.label}
      onClick={() => onTap(spot)}
      className={`absolute z-20 transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none active:bg-white/[0.12] ${
        spot.primary
          ? 'motion-safe:animate-hotspot border-[1.5px] border-[#6ADB74]/85'
          : 'hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)] focus-visible:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)]'
      }`}
      style={{ ...box(spot.x, spot.y, spot.w, spot.h, H), borderRadius: spot.radius }}
    />
  )
}
