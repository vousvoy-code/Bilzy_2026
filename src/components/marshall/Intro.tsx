import ProjectDetails, { type Detail } from '../ProjectDetails.tsx'

// Section 01 — full-screen hero recreating the intro slide in code.

const DETAILS: Detail[] = [
  { label: 'Project Type', value: ['Personal Project'] },
  { label: 'Project Duration', value: ['2 weeks'] },
  { label: 'Scope of Work', value: ['Web Design', 'Interaction', 'Visual Identity', 'Frontend'], wide: true },
  { label: 'Category', value: ['UI/UX Redesign | Case Study'] },
  { label: 'Contribution', value: ['UX/UI Design & Product Planning(100%)'] },
]

export default function Intro() {
  return (
    <section
      aria-label="Introduction"
      className="relative isolate flex min-h-[640px] h-dvh w-full flex-col overflow-hidden bg-black text-white"
    >
      {/* Background photo */}
      <img
        src="/marshall/hero-1920.webp"
        srcSet="/marshall/hero-1280.webp 1280w, /marshall/hero-1920.webp 1920w"
        sizes="100vw"
        alt="A person with eyes closed, listening on Marshall headphones under an open sky"
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_center] sm:object-center"
      />

      {/* Readability overlays: overall dim, top fade for the nav/number, deep bottom fade for the text */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/25" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-black/50 to-transparent" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[75%] bg-gradient-to-t from-black/85 via-black/40 to-transparent sm:h-[65%] sm:from-black/75"
      />

      {/* Top right — section number */}
      <div className="flex justify-end px-6 pt-6 sm:px-12 sm:pt-10 lg:px-16 lg:pt-12">
        <span className="text-5xl font-extralight tracking-tight tabular-nums sm:text-6xl lg:text-7xl">
          01
        </span>
      </div>

      {/* Bottom left — logo and project details */}
      <div className="mt-auto px-6 pb-10 sm:px-12 sm:pb-14 lg:px-16 lg:pb-16">
        <div className="w-[min(62vw,300px)] lg:w-[340px]">
          {/* The PNG has transparent padding around the script (13.4% / 11.6% / 2.2% of its width at
              top / bottom / left). Margin percentages resolve against this wrapper's width, so these
              trim exactly that padding and the spacing below is measured from the script itself. */}
          <img
            src="/marshall-logo.png"
            alt="Marshall"
            className="-mt-[13.4%] -mb-[11.6%] -ml-[2.2%] block w-full max-w-none select-none"
            draggable={false}
          />
        </div>

        <ProjectDetails details={DETAILS} className="mt-12 sm:mt-14 lg:mt-16" />
      </div>
    </section>
  )
}
