import { useEffect, useRef } from 'react'

// Custom cursor for the Bilzy page: a small green dot with a soft glow, in the accent of the
// scroll-to-top button. It replaces the native cursor only while this component is mounted and only
// on mouse-like (fine, hover-capable) pointers; touch devices keep their default behaviour.
//
// - The native cursor is hidden via the `bilzy-cursor` class on <html> (see index.css), added on the
//   first pointer move so there is never a moment with no cursor at all, and removed on unmount.
// - The dot eases toward the pointer (rAF lerp); with reduced motion it follows exactly.
// - Over links and buttons it grows and softens; it fades out when the pointer leaves the window.
// - `pointer-events-none` and a top z-index: it never blocks clicks, hovers or scrolling.

const ACCENT = '#67F874'
const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary'

export default function GreenCursor() {
  const dot = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = dot.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    const target = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let frame = 0
    let shown = false

    const render = () => {
      el.style.translate = `${pos.x}px ${pos.y}px`
    }

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.25
      pos.y += (target.y - pos.y) * 0.25
      render()
      const settled = Math.abs(target.x - pos.x) < 0.1 && Math.abs(target.y - pos.y) < 0.1
      frame = settled ? 0 : requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      target.x = e.clientX
      target.y = e.clientY
      if (!shown || reduced) {
        // Jump straight to the pointer the first time (and always, for reduced motion).
        pos.x = target.x
        pos.y = target.y
        render()
      }
      if (!shown) {
        shown = true
        root.classList.add('bilzy-cursor')
      }
      el.style.opacity = '1'
      if (!reduced && !frame) frame = requestAnimationFrame(tick)
    }

    const onOver = (e: PointerEvent) => {
      const active = e.target instanceof Element && e.target.closest(INTERACTIVE) !== null
      el.dataset.active = active ? 'true' : 'false'
    }

    const onLeave = () => {
      el.style.opacity = '0'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
      root.classList.remove('bilzy-cursor')
    }
  }, [])

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] opacity-0 transition-opacity duration-200"
      style={{ translate: '-100px -100px' }}
    >
      {/* Centred on the pointer; scales and softens over interactive elements */}
      <div
        className="size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [[data-active=true]>&]:scale-[2.4] [[data-active=true]>&]:opacity-60"
        style={{ backgroundColor: ACCENT, boxShadow: `0 0 12px 2px ${ACCENT}99, 0 0 28px 4px ${ACCENT}40` }}
      />
    </div>
  )
}
