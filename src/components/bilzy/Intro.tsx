import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'

// Bilzy opening hero, composed like an editorial poster: a large, faint copy of the Bilzy logo
// across the upper right, a huge tilted glass planet bleeding off the left, the white wordmark cutting
// across that backdrop and a short caption on the right. The lower area is left clear.
//
// Everything is fixed in place: no parallax, no float, no hover. The planet layer ignores the
// pointer. The only motion after the entrance fade-up is inside the planet (see Idle motion).
//
// Planet wrappers: position box (`translate`, vertical centring) → entrance (`transform`, fade-up)
// → planet (`rotate`, the -16° tilt).
//
// Stacking: backdrop logo and accent z-0, planet z-10, wordmark and caption z-20.
//
// bilzy_h.png has an opaque black background. PLANET_MASK cuts the box away while keeping the planet
// solid: a filled ellipse over the sphere (so the planet occludes the backdrop logo) added to a
// luminance mask made from the image itself (so the ring and glow stay and the black drops out).
//
// Idle motion (always on, layered inside the rotated planet wrapper, above the base image):
//   currents  a copy of the image masked to the sphere's interior (feathered well inside the rim)
//             runs through its own turbulence displacement (#planet-current): the noise field
//             morphs and flows (feOffset drift), so the fluid inside visibly undulates while the
//             glass outline and ring stay crisp. Its wrapper breathes in brightness (animate-planet-glow).
//   sheen     a soft lavender highlight, screen-blended and clipped to the sphere, drifting across
//             it (animate-planet-sheen).
// The currents loop runs at ~30fps and pauses while the hero is off screen.
// All idle motion is skipped for reduced motion.

// Sphere in bilzy_h.png: centre ≈ (49%, 47.5%), radii ≈ 34% of the width and 28% of the height.
const PLANET_MASK: CSSProperties = {
  maskImage: 'radial-gradient(34% 28% at 49% 47.5%, #000 90%, transparent 100%), url(/bilzy_h.png)',
  maskMode: 'alpha, luminance',
  maskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  maskComposite: 'add',
}

// Interior of the sphere only: same centre, smaller radii, long feather so the rim is never moved.
const CURRENTS_MASK: CSSProperties = {
  maskImage: 'radial-gradient(31% 25.5% at 49% 47.5%, #000 55%, transparent 100%)',
}

// Sheen highlight, clipped to the sphere (the sheen element itself drifts inside this clip).
const SHEEN_CLIP: CSSProperties = {
  maskImage: 'radial-gradient(33% 27% at 49% 47.5%, #000 80%, transparent 100%)',
}

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Drives the interior currents filter: the noise field morphs (baseFrequency), flows (feOffset) and
 * swells (scale). ~30fps, paused while the hero is off screen.
 */
function useIdleCurrents(section: RefObject<HTMLElement | null>) {
  const turbulence = useRef<SVGFETurbulenceElement>(null)
  const offset = useRef<SVGFEOffsetElement>(null)
  const displacement = useRef<SVGFEDisplacementMapElement>(null)

  useEffect(() => {
    const el = section.current
    if (!el || REDUCED) return

    let frame = 0
    let last = 0
    const start = performance.now()

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 33) return
      last = now
      const t = (now - start) / 1000
      const fx = 0.0055 + 0.0025 * Math.sin(t * 0.55)
      const fy = 0.0085 + 0.003 * Math.cos(t * 0.43)
      turbulence.current?.setAttribute('baseFrequency', `${fx.toFixed(5)} ${fy.toFixed(5)}`)
      offset.current?.setAttribute('dx', (40 * Math.sin(t * 0.35)).toFixed(1))
      offset.current?.setAttribute('dy', (30 * Math.cos(t * 0.28)).toFixed(1))
      const scale = 26 + 10 * Math.sin(t * 0.9)
      displacement.current?.setAttribute('scale', scale.toFixed(2))
    }

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      frame = entry.isIntersecting ? requestAnimationFrame(tick) : 0
    })
    io.observe(el)

    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [section])

  return { turbulence, offset, displacement }
}

const layer = 'pointer-events-none absolute inset-0'

export default function Intro() {
  const ref = useRef<HTMLElement>(null)
  const {
    turbulence: currentTurbulence,
    offset: currentOffset,
    displacement: currentDisplacement,
  } = useIdleCurrents(ref)

  return (
    <section
      ref={ref}
      aria-label="Bilzy"
      className="relative isolate h-dvh min-h-[600px] w-full overflow-hidden bg-black text-white"
    >
      <svg aria-hidden="true" className="absolute size-0">
        {/* Outline filter for the backdrop logo: dilate the logo's alpha by 1px, cut the original
            shape out of it, and fill what is left (a hairline around every stroke) with white. */}
        <filter id="bilzy-outline" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grown" />
          <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
          <feFlood floodColor="#fff" />
          <feComposite in2="ring" operator="in" />
        </filter>

        {/* Idle interior currents; baseFrequency and scale are animated by useIdleCurrents. */}
        <filter id="planet-current" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={currentTurbulence} type="fractalNoise" baseFrequency="0.0055 0.0085" numOctaves={1} seed={3} result="raw" />
          <feOffset ref={currentOffset} in="raw" dx="0" dy="0" result="noise" />
          <feDisplacementMap ref={currentDisplacement} in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {/* 1 — Backdrop logo, upper right (fixed): the same Bilzy mark as the foreground, a faint fill
          with a hairline outline echo offset down-right. */}
      <div aria-hidden="true" className={`${layer} z-0`}>
        <div className="absolute top-[3vh] right-[2vw] w-[78vw] select-none motion-safe:animate-fade-in sm:top-[0.5vw] sm:right-[1vw] sm:w-[54vw]">
          <img src="/bilzy_name.png" alt="" width={3288} height={1373} className="h-auto w-full opacity-[0.09]" />
          <img
            src="/bilzy_name.png"
            alt=""
            width={3288}
            height={1373}
            className="absolute top-[4%] left-[2%] h-auto w-full opacity-[0.2] [filter:url(#bilzy-outline)]"
          />
        </div>
      </div>

      {/* 2 — A single faint asterisk accent, upper middle (fixed) */}
      <div aria-hidden="true" className={`${layer} z-0`}>
        <span className="absolute top-[30vh] left-[44vw] text-lg text-white/30 motion-safe:animate-twinkle">*</span>
      </div>

      {/* 3 — Planet, huge and tilted, bleeding off the left; masked so it occludes the backdrop logo */}
      <div aria-hidden="true" className={`${layer} z-10`}>
        <div className="absolute top-[54%] -left-[34vw] -translate-y-1/2 sm:top-1/2 sm:-left-[9vw]">
          <div className="motion-safe:animate-fade-up motion-safe:[animation-delay:200ms]">
            <div className="relative -rotate-16">
              <img
                src="/bilzy_h.png"
                alt=""
                style={PLANET_MASK}
                width={1122}
                height={1402}
                className="h-auto w-[150vw] max-w-none object-contain sm:w-[min(74vw,130dvh)]"
              />
              {/* Idle: drifting interior currents with a breathing glow */}
              <div className="pointer-events-none absolute inset-0 motion-safe:animate-planet-glow motion-reduce:hidden">
                <img
                  src="/bilzy_h.png"
                  alt=""
                  width={1122}
                  height={1402}
                  style={CURRENTS_MASK}
                  className="h-full w-full [filter:url(#planet-current)]"
                />
              </div>
              {/* Idle: soft sheen drifting across the sphere */}
              <div className="pointer-events-none absolute inset-0 mix-blend-screen motion-reduce:hidden" style={SHEEN_CLIP}>
                <div className="absolute inset-0 bg-[radial-gradient(18%_14%_at_40%_34%,rgba(190,180,255,0.32),transparent_70%),radial-gradient(22%_16%_at_60%_62%,rgba(120,110,255,0.18),transparent_75%)] motion-safe:animate-planet-sheen" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 — Wordmark + caption (fixed): one right-aligned stack sharing a single right edge. On phones
          the stack spans top to bottom with the caption pushed down; from sm up the caption follows
          the wordmark. */}
      <div className={`${layer} z-20`}>
        <div className="pointer-events-auto absolute top-[calc(4vh+14vw)] right-6 bottom-[22vh] flex flex-col items-end justify-between text-right sm:top-[8vw] sm:right-[6vw] sm:bottom-auto sm:justify-start">
          <h1 className="m-0 motion-safe:animate-fade-up motion-safe:[animation-delay:450ms]">
            <img
              src="/bilzy_name.png"
              alt="Bilzy"
              width={3288}
              height={1373}
              className="ml-auto block h-auto w-[55vw] object-contain drop-shadow-[0_0_24px_rgba(0,0,0,0.85)] sm:w-[clamp(13rem,30vw,36rem)]"
            />
          </h1>

          <div className="max-w-[16rem] motion-safe:animate-fade-up motion-safe:[animation-delay:650ms] sm:mt-[clamp(2.5rem,14vh,10rem)] sm:max-w-[min(24vw,22rem)]">
            <p className="text-[clamp(1rem,1.55vw,1.5rem)] leading-snug font-medium tracking-[-0.01em] [text-shadow:0_0_18px_#000]">
              Social settlement platform for multi-round gatherings.
            </p>
            <p className="mt-6 text-[11px] leading-relaxed text-white/50 [text-shadow:0_0_12px_#000] sm:mt-[6vh]">
              Capstone Project
              <br />
              Planning · Design · Development
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
