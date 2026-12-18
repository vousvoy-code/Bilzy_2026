import type { CSSProperties } from 'react'

// Shared motion for the Bilzy case study.
//
// `reveal` drives the scroll-in entrance with `transform`, `opacity` and `filter`. Hover lifts use
// Tailwind's `translate`/`scale` utilities, which are separate CSS properties, so they compose with
// the entrance instead of fighting it — and they transition without the entrance's stagger delay.

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const HOVER_PROPS = ['translate', 'scale', 'box-shadow', 'border-color', 'background-color']

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

type RevealOptions = {
  /** Slide distance in px. */
  distance?: number
  /** Soften in from a light blur. */
  blur?: boolean
  /** Also transition the properties hover states change. */
  hover?: boolean
}

export function reveal(
  visible: boolean,
  delayMs: number,
  { distance = 28, blur = true, hover = false }: RevealOptions = {},
): CSSProperties {
  const hoverTransitions = hover ? HOVER_PROPS.map((p) => `${p} 0.5s ${EASE}`) : []
  if (REDUCED) return hover ? { transition: hoverTransitions.join(', ') } : {}
  const enter = ['opacity', 'transform', 'filter'].map((p) => `${p} 1.2s ${EASE} ${delayMs}ms`)
  return {
    opacity: visible ? 1 : 0,
    transform: visible ? 'none' : `translateY(${distance}px)`,
    filter: visible || !blur ? 'none' : 'blur(6px)',
    transition: [...enter, ...hoverTransitions].join(', '),
  }
}
