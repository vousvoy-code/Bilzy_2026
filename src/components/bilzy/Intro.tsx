import type { CSSProperties } from 'react'

// Bilzy opening hero, composed like an editorial poster: a large, faint copy of the Bilzy logo
// across the upper right, a huge tilted glass planet bleeding off the left, the white wordmark cutting
// across that backdrop and a short caption on the right. The lower area is left clear.
//
// Everything is fixed in place: no parallax, no float, no hover. The planet layer ignores the
// pointer. The only motion after the entrance fade-up is light flowing inside the planet
// (see Idle motion).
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
// Idle motion: the planet image is drawn once and never filtered, copied, clipped or moved, so the
// ring and the sphere outline always stay one aligned silhouette. Above it sits one flow group
// (FLOW_MASK, screen-blended) holding three plain-gradient light passes that drift like liquid:
//   swirl  violet/blue plasma clouds, slow full rotation + 0.97–1.05 scale breathing (24s)
//   drift  blue/white currents, background-position drift + opacity wave (18s)
//   glint  small white highlights, counter-rotation + opacity wave (28s)
// The passes move; the mask does not. It is two feathered ellipses (the sphere's core above the ring
// and the band below it), checked against the image to be 0 over the ring's front arc and outside
// the rim, so nothing ever lights or shifts the ring.
// A second group (WAVE_MASK) adds a calm ripple on the plasma folds: a soft sine-wave light line,
// tiled sideways, sways back and forth (11s and 13s, opposite directions) over the fold crest above
// the ring and the folds below it. It is a drawn line, not a copy of the image, so it can't ghost.
// All idle motion is skipped for reduced motion.

// Sphere in bilzy_h.png: centre ≈ (49%, 47.5%), radii ≈ 34% of the width and 28% of the height.
const PLANET_MASK: CSSProperties = {
  maskImage: 'radial-gradient(34% 28% at 49% 47.5%, #000 90%, transparent 100%), url(/bilzy_h.png)',
  maskMode: 'alpha, luminance',
  maskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  maskComposite: 'add',
}

// Where the flow may show, in the image's coordinates: the core above the ring's front arc, plus the
// strip of sphere below it. Both feather to 0 before the ring band and the rim.
const FLOW_MASK: CSSProperties = {
  maskImage:
    'radial-gradient(29% 15.5% at 49% 40%, #000 45%, transparent 100%), ' +
    'radial-gradient(15.5% 4.5% at 50% 68.5%, #000 30%, transparent 100%)',
}

// The light passes: plain gradients, positions in the image box. Wide, flat ellipses read as
// streaks of liquid light once they rotate or drift (round blobs read as spots).
const SWIRL =
  'radial-gradient(24% 13% at 35% 38%, rgba(120,95,255,0.85), transparent 70%), ' +
  'radial-gradient(22% 11% at 63% 45%, rgba(70,110,255,0.8), transparent 70%), ' +
  'radial-gradient(18% 8% at 50% 66%, rgba(150,110,255,0.75), transparent 70%), ' +
  'radial-gradient(20% 9% at 55% 28%, rgba(175,160,255,0.7), transparent 70%)'
const DRIFT =
  'radial-gradient(16% 4.5% at 28% 30%, rgba(205,215,255,0.8), transparent 70%), ' +
  'radial-gradient(18% 5% at 70% 58%, rgba(100,140,255,0.8), transparent 70%), ' +
  'radial-gradient(14% 4% at 46% 78%, rgba(190,165,255,0.75), transparent 70%), ' +
  'radial-gradient(16% 4% at 82% 22%, rgba(150,180,255,0.7), transparent 70%)'
const GLINT =
  'radial-gradient(14% 3% at 42% 33%, rgba(255,255,255,0.75), transparent 70%), ' +
  'radial-gradient(12% 2.5% at 58% 48%, rgba(235,235,255,0.65), transparent 70%), ' +
  'radial-gradient(10% 2% at 36% 50%, rgba(220,225,255,0.6), transparent 70%)'

// Where the ripple may show: the plasma fold crest above the ring, and the folds below it. Checked
// against the image to be 0 over the ring's front arc and outside the rim.
const WAVE_MASK: CSSProperties = {
  maskImage:
    'radial-gradient(25% 5% at 49% 48%, #000 35%, transparent 100%), ' +
    'radial-gradient(15% 4.2% at 50% 68.5%, #000 30%, transparent 100%)',
}

// One wavelength of a soft sine line (a blurred violet stroke with a faint white core), drawn over
// three periods and clipped to the middle one so the blur is whole at the tile edges: it repeats
// sideways without seams.
const WAVE_PATH = 'M-100 10C-87.5 2-62.5 2-50 10S-12.5 18 0 10S37.5 2 50 10S87.5 18 100 10S137.5 2 150 10S187.5 18 200 10'
const WAVE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20" preserveAspectRatio="none">' +
  '<defs>' +
  '<filter id="s" filterUnits="userSpaceOnUse" x="-120" y="-10" width="340" height="40"><feGaussianBlur stdDeviation="1.8"/></filter>' +
  '<filter id="c" filterUnits="userSpaceOnUse" x="-120" y="-10" width="340" height="40"><feGaussianBlur stdDeviation="0.6"/></filter>' +
  '</defs>' +
  `<path d="${WAVE_PATH}" fill="none" stroke="rgb(140,130,255)" stroke-width="4" filter="url(#s)"/>` +
  `<path d="${WAVE_PATH}" fill="none" stroke="rgb(225,225,255)" stroke-width="1" opacity="0.6" filter="url(#c)"/>` +
  '</svg>'
const WAVE = `url("data:image/svg+xml,${encodeURIComponent(WAVE_SVG)}")`

// Test aid: open the page with ?planet-debug to run the idle motion 5x faster and outline the masks.
const PLANET_DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('planet-debug')

const layer = 'pointer-events-none absolute inset-0'

export default function Intro() {
  return (
    <section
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
              {/* Idle: fluid light flowing inside the sphere (gradients only; the image is untouched) */}
              <div
                className="pointer-events-none absolute inset-0 mix-blend-screen motion-reduce:hidden"
                style={{ ...FLOW_MASK, ...(PLANET_DEBUG && ({ '--flow-speed': 0.2 } as CSSProperties)) }}
              >
                <div
                  className="absolute inset-0 origin-[49%_45%] mix-blend-screen motion-safe:animate-flow-swirl"
                  style={{ backgroundImage: SWIRL }}
                />
                <div
                  className="absolute inset-0 bg-size-[200%_200%] mix-blend-screen motion-safe:animate-flow-drift"
                  style={{ backgroundImage: DRIFT }}
                />
                <div
                  className="absolute inset-0 origin-[49%_40%] mix-blend-screen motion-safe:animate-flow-glint"
                  style={{ backgroundImage: GLINT }}
                />
              </div>
              {/* Idle: calm ripple swaying along the plasma folds (a drawn line; the image is untouched) */}
              <div
                className="pointer-events-none absolute inset-0 mix-blend-screen motion-reduce:hidden"
                style={{ ...WAVE_MASK, ...(PLANET_DEBUG && ({ '--flow-speed': 0.2 } as CSSProperties)) }}
              >
                <div
                  className="absolute inset-0 bg-repeat-x bg-size-[24%_5%] opacity-80 motion-safe:animate-wave-upper"
                  style={{ backgroundImage: WAVE, backgroundPosition: '0% 48%' }}
                />
                <div
                  className="absolute inset-0 bg-repeat-x bg-size-[18%_4%] opacity-70 motion-safe:animate-wave-lower"
                  style={{ backgroundImage: WAVE, backgroundPosition: '0% 68.5%' }}
                />
              </div>
              {PLANET_DEBUG && (
                <>
                  <div className="pointer-events-none absolute top-[43%] left-[24%] h-[10%] w-[50%] rounded-[50%] border-2 border-dashed border-[#F8E067]" />
                  <div className="pointer-events-none absolute top-[24.5%] left-[20%] h-[31%] w-[58%] rounded-[50%] border-2 border-dashed border-[#67F874]" />
                  <div className="pointer-events-none absolute top-[64%] left-[34.5%] h-[9%] w-[31%] rounded-[50%] border-2 border-dashed border-[#67F874]" />
                </>
              )}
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
