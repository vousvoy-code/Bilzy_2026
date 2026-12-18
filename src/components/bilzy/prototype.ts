import { useEffect, type CSSProperties, type RefObject } from 'react'

// Shared pieces of the clickable phone prototypes (host settlement flow, participant flow).
// Screenshots are 390 wide; positions are given in their own pixel space.

export const GREEN = '#6ADB74'
export const SCREEN_BG = '#020A2F' // flat background of the screenshots, used for the live overlays
export const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** Tap target in the screenshot's own pixel space (390 wide). */
export type Hotspot<S extends string, A extends string> = {
  label: string
  x: number
  y: number
  w: number
  h: number
  radius: string
  to?: S
  act?: A
  primary?: boolean
}

/** Box in a screenshot's pixel space → percentage position inside its content wrapper. */
export function box(x: number, y: number, w: number, h: number, H: number): CSSProperties {
  return { left: `${(x / 390) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / 390) * 100}%`, height: `${(h / H) * 100}%` }
}

/** Background showing the `w × h` region at (x, y) of a 390 × H screenshot, sized to fill its box. */
export function crop(src: string, x: number, y: number, w: number, h: number, H: number): CSSProperties {
  return {
    backgroundImage: `url(${src})`,
    backgroundSize: `${(390 / w) * 100}% auto`,
    backgroundPosition: `${(x / (390 - w)) * 100}% ${(y / (H - h)) * 100}%`,
  }
}

/** Eased scroll that gives up as soon as the visitor scrolls themselves. */
export function useDemoScroll(ref: RefObject<HTMLDivElement | null>, active: boolean, durationMs = 1800) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.scrollTop = 0
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let cancelled = false
    const cancel = () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
    const start = window.setTimeout(() => {
      const from = el.scrollTop
      const to = el.scrollHeight - el.clientHeight
      const t0 = performance.now()
      const step = (now: number) => {
        if (cancelled) return
        const t = Math.min(1, (now - t0) / durationMs)
        el.scrollTop = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, 1100)
    el.addEventListener('wheel', cancel, { passive: true })
    el.addEventListener('pointerdown', cancel, { passive: true })
    el.addEventListener('touchstart', cancel, { passive: true })
    return () => {
      window.clearTimeout(start)
      cancel()
      el.removeEventListener('wheel', cancel)
      el.removeEventListener('pointerdown', cancel)
      el.removeEventListener('touchstart', cancel)
    }
  }, [ref, active, durationMs])
}
