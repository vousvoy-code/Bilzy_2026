import { Link } from 'react-router'
import { projects } from '../data/projects.ts'

const year = new Date().getFullYear()

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-between overflow-hidden bg-black px-4 py-10 sm:px-8 sm:py-14">
      <header className="text-center">
        <p className="text-[11px] font-medium tracking-[0.35em] text-white/40 uppercase">
          Portfolio
        </p>
        {/* Viewing note: the case studies are laid out for wide screens */}
        <p className="font-kr mt-4 inline-flex items-center gap-2.5 text-[13px] font-light tracking-[0.06em] text-white/50">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#6ADB74] shadow-[0_0_6px_#6ADB74]" />
          데스크탑 접속을 권장합니다
        </p>
      </header>

      <section
        aria-label="Projects"
        className="grid w-full max-w-5xl grid-cols-1 gap-6 py-12 sm:grid-cols-2 sm:gap-8"
      >
        {projects.map((project) => (
          <Link
            key={project.slug}
            to={`/${project.slug}`}
            className="group flex flex-col items-center gap-5 outline-none"
          >
            <div className="relative aspect-[2/1] w-full">
              <img src={project.logo} alt={`${project.name} logo`} className="h-full w-full object-contain" />
            </div>

            <span className="text-lg font-medium tracking-tight text-white/80 group-focus-visible:text-white group-focus-visible:underline group-focus-visible:underline-offset-4 sm:text-xl">
              {project.name}
            </span>
          </Link>
        ))}
      </section>

      <footer className="text-[11px] tracking-wide text-white/25">© {year}</footer>
    </main>
  )
}
